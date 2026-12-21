import { STARTER_CARDS, cloneDeckWithIds } from "./data.js";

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
    players: [hostPlayer],
    draftChoices: [],
    currentMatch: null,
    logs: [`ห้อง ${roomCode} ถูกสร้างโดย ${hostPlayer.name}`],
    updatedAt: Date.now()
  };
}
