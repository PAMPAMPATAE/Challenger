import { PLAYER_COLORS, createShuffledDeck } from "./data.js";

const SESSION_KEY = "brass_birmingham_session";

export function saveLocalSession(roomCode, playerId, playerName) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ roomCode, playerId, playerName }));
}

export function getLocalSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function clearLocalSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function createPlayer(id, name, colorIndex) {
  return {
    id,
    name,
    color: PLAYER_COLORS[colorIndex % PLAYER_COLORS.length],
    money: 17,
    spentThisRound: 0,
    incomeLevel: 10,
    vp: 0,
    hand: [],
    developedLevel: 0
  };
}

export function createInitialGameState(roomCode, hostPlayer) {
  return {
    roomCode,
    phase: "lobby",
    era: "canal",
    round: 1,
    hostId: hostPlayer.id,
    playerUids: [hostPlayer.id],
    players: [hostPlayer],
    turnOrder: [hostPlayer.id],
    currentTurnIndex: 0,
    actionsLeft: 2,
    deck: createShuffledDeck(),
    market: {
      coal: 13,
      iron: 8
    },
    boardIndustries: {},
    boardLinks: {},
    logs: [`Room ${roomCode} created by ${hostPlayer.name}.`],
    updatedAt: Date.now()
  };
}
