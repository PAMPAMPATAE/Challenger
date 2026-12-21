import { DRAFT_POOL, cloneDeckWithIds, shuffle } from "./data.js";

function log(state, msg) {
  state.logs.unshift(`[R${state.round}] ${msg}`);
  if (state.logs.length > 40) state.logs.pop();
}

export function startGame(state) {
  state.round = 1;
  beginDraftPhase(state);
}

export function beginDraftPhase(state) {
  state.phase = "draft";
  state.draftChoices = cloneDeckWithIds(shuffle(DRAFT_POOL).slice(0, 4), `draft_r${state.round}`);
  // Bots auto-draft immediately
  state.players.filter(p => p.isBot).forEach(bot => {
    const pick = state.draftChoices[Math.floor(Math.random() * state.draftChoices.length)];
    bot.deck.push({ ...pick, id: `${bot.id}_r${state.round}_${Math.random().toString(36).slice(2, 5)}` });
    bot.draftPickedRound = state.round;
  });
  log(state, `รอบที่ ${state.round}: เริ่มเฟสจัดทัพ (เลือกการ์ด 1 ใบ)`);
}

export function pickDraftCard(state, player, cardId) {
  if (player.draftPickedRound >= state.round) return;
  if (cardId) {
    const card = state.draftChoices.find(c => c.id === cardId);
    if (card) {
      player.deck.push({ ...card, id: `${player.id}_d${Date.now()}` });
      log(state, `${player.name} รับ "${card.name}" (พลัง ${card.power}) เข้ากอง`);
    }
  } else {
    log(state, `${player.name} ข้ามการเลือกการ์ด`);
  }
  player.draftPickedRound = state.round;

  // Check if all human players picked
  const allDone = state.players.every(p => p.isBot || p.draftPickedRound >= state.round);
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
    flagOwner: p1.id,
    flagCard: null,
    challengerCard: null,
    winnerId: null,
    statusText: `${p1.name} ถือธงเริ่มต้น!`
  };
  log(state, `เริ่มศึกชิงธง: ${p1.name} VS ${p2.name}`);
}

export function stepBattle(state) {
  const m = state.currentMatch;
  if (!m || m.winnerId) return;

  const p1 = state.players.find(p => p.id === m.p1Id);
  const p2 = state.players.find(p => p.id === m.p2Id);

  // If no flag card yet, flag owner plays first
  if (!m.flagCard) {
    const deck = m.flagOwner === p1.id ? m.p1Deck : m.p2Deck;
    if (deck.length === 0) return finishMatch(state, m.flagOwner === p1.id ? p2 : p1, "กองการ์ดหมด!");
    m.flagCard = deck.pop();
    m.statusText = `${m.flagOwner === p1.id ? p1.name : p2.name} วาง ${m.flagCard.name} (${m.flagCard.power}) ถือธง!`;
    return;
  }

  // Challenger attacks
  const isP1Flag = m.flagOwner === p1.id;
  const attacker = isP1Flag ? p2 : p1;
  const defender = isP1Flag ? p1 : p2;
  const attDeck = isP1Flag ? m.p2Deck : m.p1Deck;

  if (attDeck.length === 0) {
    return finishMatch(state, defender, `${attacker.name} การ์ดหมดกอง!`);
  }

  const drawn = attDeck.pop();
  m.challengerCard = drawn;

  const bonus = drawn.ability.includes("ผู้ท้าชิง") || drawn.ability.includes("แย่งธง") ? 1 : 0;
  const attPower = drawn.power + bonus;
  const defBonus = m.flagCard.ability.includes("ป้องกัน") || m.flagCard.ability.includes("ถือธง") ? 1 : 0;
  const defPower = m.flagCard.power + defBonus;

  if (attPower >= defPower) {
    // Flag captured! Old flag card goes to defender's bench
    if (isP1Flag) m.p1Bench++; else m.p2Bench++;
    m.statusText = `${attacker.name} (${drawn.name} ${attPower}) แย่งธงจาก ${defender.name} (${m.flagCard.name} ${defPower}) สำเร็จ!`;
    m.flagOwner = attacker.id;
    m.flagCard = drawn;
    m.challengerCard = null;

    if (m.p1Bench > 6) return finishMatch(state, p2, `${p1.name} ม้านั่งเต็ม (>6)!`);
    if (m.p2Bench > 6) return finishMatch(state, p1, `${p2.name} ม้านั่งเต็ม (>6)!`);
  } else {
    // Attack failed! Card goes to attacker's bench
    if (isP1Flag) m.p2Bench++; else m.p1Bench++;
    m.statusText = `${defender.name} ป้องกันธงไว้ได้! (${attPower} < ${defPower})`;
    if (m.p1Bench > 6) return finishMatch(state, p2, `${p1.name} ม้านั่งเต็ม (>6)!`);
    if (m.p2Bench > 6) return finishMatch(state, p1, `${p2.name} ม้านั่งเต็ม (>6)!`);
  }
}

export function autoFinishBattle(state) {
  let guard = 0;
  while (state.currentMatch && !state.currentMatch.winnerId && guard < 40) {
    stepBattle(state);
    guard++;
  }
}

function finishMatch(state, winner, reason) {
  state.currentMatch.winnerId = winner.id;
  winner.trophies += 1 + Math.floor(state.round / 2);
  winner.wins += 1;
  state.currentMatch.statusText = `🏆 ${winner.name} ชนะ! (${reason})`;
  log(state, `${winner.name} ชนะรอบที่ ${state.round} (+${1 + Math.floor(state.round / 2)} ถ้วย)`);

  if (state.round >= state.maxRounds) {
    state.phase = "finished";
    log(state, "จบการแข่งขันทั้ง 7 รอบ!");
  }
}

export function nextRound(state) {
  state.round++;
  beginDraftPhase(state);
}
