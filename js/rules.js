import {
  MAP_CARDS,
  createStarterDeck,
  getDraftTierForRound,
  getDraftPoolForRound,
  cloneDeckWithIds,
  shuffle
} from "./data.js";

function log(state, msg) {
  state.logs.unshift(`[R${state.round}] ${msg}`);
  if (state.logs.length > 40) state.logs.pop();
}

export function startGame(state) {
  state.round = 1;
  state.mapCard = shuffle(MAP_CARDS)[0];
  state.players.forEach((p) => {
    if (!Array.isArray(p.deck) || p.deck.length === 0) {
      p.deck = createStarterDeck(p.id);
    }
  });
  log(state, `สุ่มแผนที่: ${state.mapCard.name} (${state.mapCard.ability})`);
  beginDraftPhase(state);
}

export function beginDraftPhase(state) {
  if (!state.mapCard) {
    state.mapCard = shuffle(MAP_CARDS)[0];
  }
  state.phase = "draft";
  const tier = getDraftTierForRound(state.round, state.mapCard);
  const pool = getDraftPoolForRound(state.round, state.mapCard);
  state.draftChoices = cloneDeckWithIds(shuffle(pool).slice(0, 4), `draft_r${state.round}`);

  state.players.filter((p) => p.isBot).forEach((bot) => {
    const pick = state.draftChoices[Math.floor(Math.random() * state.draftChoices.length)];
    bot.deck.push({ ...pick, id: `${bot.id}_r${state.round}_${Math.random().toString(36).slice(2, 5)}` });
    bot.draftPickedRound = state.round;
  });

  log(state, `รอบที่ ${state.round}: เริ่มเฟสจัดทัพ (ชุด ${tier} ตามแผนที่ ${state.mapCard.color})`);
}

export function pickDraftCard(state, player, cardId) {
  if (player.draftPickedRound >= state.round) return;
  if (cardId) {
    const card = state.draftChoices.find((c) => c.id === cardId);
    if (card) {
      player.deck.push({ ...card, id: `${player.id}_d${Date.now()}` });
      log(state, `${player.name} รับ "${card.name}" (พลัง ${card.power}) เข้ากอง`);
    }
  } else {
    log(state, `${player.name} ข้ามการเลือกการ์ด`);
  }
  player.draftPickedRound = state.round;

  const allDone = state.players.every((p) => p.isBot || p.draftPickedRound >= state.round);
  if (allDone) {
    beginMatchPhase(state);
  }
}

export function beginMatchPhase(state) {
  state.phase = "match";
  const p1 = state.players[0];
  const p2 = state.players[1] || state.players[0];
  state.currentMatch = {
    p1Id: p1.id,
    p2Id: p2.id,
    p1Deck: shuffle(p1.deck),
    p2Deck: shuffle(p2.deck),
    p1Bench: 0,
    p2Bench: 0,
    p1BenchCards: [],
    p2BenchCards: [],
    flagOwner: p1.id,
    flagCard: null,
    challengerStack: [],
    winnerId: null,
    statusText: `${p1.name} ถือธงเริ่มต้น!`
  };
  log(state, `เริ่มศึกชิงธง: ${p1.name} VS ${p2.name}`);
}

function getCardPower(card, role, mapCard) {
  if (!card) return 0;
  let power = card.power || 0;
  const ability = card.ability || "";

  if (role === "flag" && (ability.includes("ถือธง") || ability.includes("ป้องกัน"))) {
    power += 1;
  }
  if (role === "challenger" && (ability.includes("แย่งธง") || ability.includes("โจมตี"))) {
    power += 1;
  }

  if (mapCard) {
    if (role === "flag") power += mapCard.defenderBonus || 0;
    if (role === "challenger") power += mapCard.attackerBonus || 0;
    if (mapCard.setBonus && mapCard.setBonus.sets.includes(card.set)) {
      power += mapCard.setBonus.bonus || 0;
    }
  }
  return power;
}

export function stepBattle(state) {
  const m = state.currentMatch;
  if (!m || m.winnerId) return;

  m.p1BenchCards = Array.isArray(m.p1BenchCards) ? m.p1BenchCards : [];
  m.p2BenchCards = Array.isArray(m.p2BenchCards) ? m.p2BenchCards : [];
  m.challengerStack = Array.isArray(m.challengerStack) ? m.challengerStack : [];

  const p1 = state.players.find((p) => p.id === m.p1Id);
  const p2 = state.players.find((p) => p.id === m.p2Id);

  if (!m.flagCard) {
    const deck = m.flagOwner === p1.id ? m.p1Deck : m.p2Deck;
    if (deck.length === 0) return finishMatch(state, m.flagOwner === p1.id ? p2 : p1, "กองการ์ดหมด!");
    m.flagCard = deck.pop();
    m.challengerStack = [];
    const ownerName = m.flagOwner === p1.id ? p1.name : p2.name;
    m.statusText = `${ownerName} วาง ${m.flagCard.name} (${getCardPower(m.flagCard, "flag", state.mapCard)} แต้ม) ถือธง!`;
    return;
  }

  const isP1Flag = m.flagOwner === p1.id;
  const attacker = isP1Flag ? p2 : p1;
  const defender = isP1Flag ? p1 : p2;
  const attDeck = isP1Flag ? m.p2Deck : m.p1Deck;

  if (attDeck.length === 0) {
    return finishMatch(state, defender, `${attacker.name} การ์ดหมดกอง!`);
  }

  const drawn = attDeck.pop();
  m.challengerStack.push(drawn);

  const flagPower = getCardPower(m.flagCard, "flag", state.mapCard);
  const stackPower = m.challengerStack.reduce(
    (sum, c) => sum + getCardPower(c, "challenger", state.mapCard),
    0
  );

  if (stackPower >= flagPower) {
    if (isP1Flag) {
      m.p1BenchCards.push(m.flagCard);
      m.p1Bench = m.p1BenchCards.length;
    } else {
      m.p2BenchCards.push(m.flagCard);
      m.p2Bench = m.p2BenchCards.length;
    }
    m.statusText = `${attacker.name} รวมพลัง ${stackPower} >= ${flagPower} แย่งธงจาก ${defender.name} สำเร็จ!`;
    m.flagOwner = attacker.id;
    m.flagCard = drawn;
    m.challengerStack = [];

    if (m.p1Bench > 6) return finishMatch(state, p2, `${p1.name} ม้านั่งเต็ม (>6)!`);
    if (m.p2Bench > 6) return finishMatch(state, p1, `${p2.name} ม้านั่งเต็ม (>6)!`);
  } else {
    m.statusText = `${attacker.name} จั่ว ${drawn.name} — รวม ${stackPower} / ${flagPower} แต้ม`;
  }
}

export function autoFinishBattle(state) {
  let guard = 0;
  while (state.currentMatch && !state.currentMatch.winnerId && guard < 60) {
    stepBattle(state);
    guard++;
  }
}

function finishMatch(state, winner, reason) {
  state.currentMatch.winnerId = winner.id;
  const reward = 1 + Math.floor(state.round / 2);
  winner.trophies += reward;
  winner.wins += 1;
  state.currentMatch.statusText = `🏆 ${winner.name} ชนะ! (${reason})`;
  log(state, `${winner.name} ชนะรอบที่ ${state.round} (+${reward} ถ้วย)`);

  if (state.round >= state.maxRounds) {
    state.phase = "finished";
    log(state, "จบการแข่งขันทั้ง 7 รอบ!");
  }
}

export function nextRound(state) {
  state.round++;
  beginDraftPhase(state);
}
