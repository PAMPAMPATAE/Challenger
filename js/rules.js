import { INDUSTRY_COSTS, createShuffledDeck } from "./data.js";

function log(state, message) {
  state.logs.unshift(`[R${state.round}] ${message}`);
  if (state.logs.length > 40) state.logs.pop();
}

export function getCurrentPlayer(state) {
  const id = state.turnOrder[state.currentTurnIndex];
  return state.players.find(p => p.id === id);
}

export function startGame(state) {
  state.phase = "playing";
  state.era = "canal";
  state.round = 1;
  state.deck = createShuffledDeck();
  state.turnOrder = state.players.map(p => p.id);
  state.currentTurnIndex = 0;
  state.actionsLeft = state.round === 1 ? 1 : 2;

  // Deal 8 cards to each player
  state.players.forEach(p => {
    p.hand = [];
    for (let i = 0; i < 8 && state.deck.length > 0; i++) {
      p.hand.push(state.deck.pop());
    }
  });
  log(state, "Game started! Canal Era — Round 1 (1 action each).");
}

function advanceTurn(state) {
  const player = getCurrentPlayer(state);
  // Draw back up to 8 cards at end of turn
  while (player.hand.length < 8 && state.deck.length > 0) {
    player.hand.push(state.deck.pop());
  }

  state.currentTurnIndex++;
  if (state.currentTurnIndex >= state.turnOrder.length) {
    endRound(state);
  } else {
    state.actionsLeft = 2;
  }
}

function endRound(state) {
  // Turn order: whoever spent the LEAST goes first
  state.turnOrder = [...state.players]
    .sort((a, b) => a.spentThisRound - b.spentThisRound)
    .map(p => p.id);

  // Collect income & reset spent
  state.players.forEach(p => {
    const income = Math.max(0, p.incomeLevel - 10);
    p.money += income;
    p.spentThisRound = 0;
  });

  state.round++;
  state.currentTurnIndex = 0;
  state.actionsLeft = 2;
  log(state, `Round ${state.round} begins. Turn order updated by lowest spend.`);

  // Simple era transition when deck runs out
  if (state.deck.length === 0 && state.players.every(p => p.hand.length === 0)) {
    if (state.era === "canal") {
      state.era = "rail";
      state.round = 1;
      state.boardLinks = {}; // Clear canals
      state.deck = createShuffledDeck();
      state.players.forEach(p => {
        for (let i = 0; i < 8 && state.deck.length > 0; i++) {
          p.hand.push(state.deck.pop());
        }
      });
      log(state, "CANAL ERA ENDED! Welcome to the Rail Era.");
    } else {
      state.phase = "finished";
      log(state, "GAME OVER! Final scores calculated.");
    }
  }
}

function spendCardAndAction(state, player, cardId) {
  const idx = player.hand.findIndex(c => c.id === cardId);
  if (idx !== -1) player.hand.splice(idx, 1);

  state.actionsLeft--;
  if (state.actionsLeft <= 0) {
    advanceTurn(state);
  }
}

export function performLoan(state, player, cardId) {
  player.money += 30;
  player.incomeLevel = Math.max(0, player.incomeLevel - 3);
  log(state, `${player.name} took a £30 Loan (-3 income).`);
  spendCardAndAction(state, player, cardId);
}

export function performDevelop(state, player, cardId) {
  if (state.market.iron <= 0) {
    player.money += 0; // simplified fallback
  } else {
    state.market.iron--;
  }
  player.developedLevel++;
  player.vp += 1;
  log(state, `${player.name} developed an industry tile.`);
  spendCardAndAction(state, player, cardId);
}

export function performNetwork(state, player, cardId, linkId) {
  if (state.boardLinks[linkId]) return false;
  const cost = state.era === "canal" ? 3 : 5;
  if (player.money < cost) return false;

  player.money -= cost;
  player.spentThisRound += cost;
  state.boardLinks[linkId] = { ownerId: player.id, era: state.era };
  player.vp += 2;
  log(state, `${player.name} built a ${state.era} link (£${cost}).`);
  spendCardAndAction(state, player, cardId);
  return true;
}

export function performBuild(state, player, cardId, cityId, industryType) {
  const info = INDUSTRY_COSTS[industryType];
  if (!info || player.money < info.money) return false;

  player.money -= info.money;
  player.spentThisRound += info.money;

  if (!state.boardIndustries[cityId]) state.boardIndustries[cityId] = [];
  state.boardIndustries[cityId].push({
    type: industryType,
    ownerId: player.id,
    flipped: false
  });
  player.vp += info.vp;
  player.incomeLevel += 1;
  log(state, `${player.name} built ${info.label} in ${cityId} (£${info.money}).`);
  spendCardAndAction(state, player, cardId);
  return true;
}

export function performSell(state, player, cardId) {
  player.vp += 4;
  player.incomeLevel += 2;
  log(state, `${player.name} sold goods to the market (+4 VP).`);
  spendCardAndAction(state, player, cardId);
}

export function performScout(state, player, cardId) {
  player.hand.push({ id: `wild_loc_${Date.now()}`, kind: "location", value: "wild", label: "Wild Location" });
  log(state, `${player.name} scouted a Wild Card.`);
  spendCardAndAction(state, player, cardId);
}
