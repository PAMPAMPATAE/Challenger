import { STARTER_CARDS, cloneDeckWithIds } from "./data.js";

const SESSION_KEY = "challengers_session";

export function saveLocalSession(roomCode, playerId, playerName) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ roomCode, playerId, playerName }));
}
export function getLocalSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
export function clearLocalSession() { localStorage.removeItem(SESSION_KEY); }

export function createPlayer(id, name, isBot = false) {
  return {
    id,
    name,
    isBot,
    trophies: 0,
    wins: 0,
    deck: cloneDeckWithIds(STARTER_CARDS, id),
    draftPickedRound: 0
  };
}

export function createInitialGameState(roomCode, hostPlayer) {
  return {
    roomCode,
    phase: "lobby", // "lobby" | "draft" | "match" | "finished"
    round: 1,
    maxRounds: 7,
    hostId: hostPlayer.id,
    playerUids: [hostPlayer.id],
    players: [hostPlayer],
    draftChoices: [],
    currentMatch: null,
    logs: [`ห้อง ${roomCode} ถูกสร้างโดย ${hostPlayer.name}`],
    updatedAt: Date.now()
  };
}
