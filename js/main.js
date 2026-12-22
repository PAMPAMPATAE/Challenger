import { createStarterDeck } from "./data.js";
import {
  startGame,
  pickDraftCard,
  stepBattle,
  autoFinishBattle,
  nextRound
} from "./rules.js";
import { renderGame } from "./ui.js";
import * as fb from "./firebase.js";
import * as st from "./state.js";

const STORAGE_RESUME_KEY = "challengers_resume_room";
const ROOM_PREFIX = "challengers_room_";

let localPlayerId = getOrCreatePlayerId();
let currentRoomCode = null;
let gameState = null;
let unsubscribeRoom = null;

function getOrCreatePlayerId() {
  const saved = localStorage.getItem("challengers_player_id");
  if (saved) return saved;
  const created = `p_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem("challengers_player_id", created);
  return created;
}

function $(id) {
  return document.getElementById(id);
}

function setLobbyStatus(msg, isError = false) {
  const el = $("lobby-status");
  if (!el) return;
  el.textContent = msg || "";
  el.style.color = isError ? "#f87171" : "#fbbf24";
}

function setSaveStatus(text) {
  const el = $("save-status");
  if (el) el.textContent = text;
}

function showView(viewName) {
  $("lobby-view")?.classList.toggle("hidden", viewName !== "lobby");
  $("game-view")?.classList.toggle("hidden", viewName !== "game");
}

function createInitialState(roomCode, hostPlayer) {
  if (typeof st.createInitialState === "function") {
    const built = st.createInitialState(roomCode, hostPlayer);
    return {
      mapCard: null,
      maxRounds: 7,
      logs: [],
      draftChoices: [],
      currentMatch: null,
      ...built,
      roomCode
    };
  }

  return {
    roomCode,
    hostId: hostPlayer.id,
    round: 1,
    maxRounds: 7,
    phase: "lobby",
    mapCard: null,
    players: [hostPlayer],
    draftChoices: [],
    currentMatch: null,
    logs: [`สร้างห้อง ${roomCode} โดย ${hostPlayer.name}`]
  };
}

function createPlayer(name, isBot = false) {
  const id = isBot ? `bot_${Math.random().toString(36).slice(2, 8)}` : localPlayerId;
  return {
    id,
    name,
    isBot,
    trophies: 0,
    wins: 0,
    deck: createStarterDeck(id),
    draftPickedRound: 0
  };
}

async function readRoom(roomCode) {
  if (typeof fb.getRoom === "function") {
    return await fb.getRoom(roomCode);
  }
  const raw = localStorage.getItem(`${ROOM_PREFIX}${roomCode}`);
  return raw ? JSON.parse(raw) : null;
}

async function writeRoom(roomCode, state) {
  setSaveStatus("กำลังบันทึก...");
  if (typeof fb.saveRoom === "function") {
    await fb.saveRoom(roomCode, state);
  } else if (typeof fb.setRoomState === "function") {
    await fb.setRoomState(roomCode, state);
  } else {
    localStorage.setItem(`${ROOM_PREFIX}${roomCode}`, JSON.stringify(state));
  }
  setSaveStatus("บันทึกแล้ว");
}

function watchRoom(roomCode, onUpdate) {
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  if (typeof fb.subscribeRoom === "function") {
    unsubscribeRoom = fb.subscribeRoom(roomCode, onUpdate);
    return;
  }

  const onStorage = (e) => {
    if (e.key === `${ROOM_PREFIX}${roomCode}` && e.newValue) {
      onUpdate(JSON.parse(e.newValue));
    }
  };
  window.addEventListener("storage", onStorage);
  unsubscribeRoom = () => window.removeEventListener("storage", onStorage);
}

const uiCallbacks = {
  onPickDraft: async (cardId) => {
    if (!gameState || !currentRoomCode) return;
    const me = gameState.players.find((p) => p.id === localPlayerId);
    if (!me) return;
    pickDraftCard(gameState, me, cardId);
    await syncState();
  }
};

function paint() {
  if (!gameState) return;
  renderGame(gameState, localPlayerId, uiCallbacks);
}

async function syncState() {
  if (!gameState || !currentRoomCode) return;
  paint();
  await writeRoom(currentRoomCode, gameState);
}

function enterRoomSession(roomCode, state) {
  currentRoomCode = roomCode;
  gameState = state;
  localStorage.setItem(
    STORAGE_RESUME_KEY,
    JSON.stringify({ roomCode, playerName: getPlayerName() })
  );
  showView("game");
  paint();

  watchRoom(roomCode, (remoteState) => {
    if (!remoteState) return;
    gameState = remoteState;
    paint();
  });
}

function getPlayerName() {
  return $("player-name-input")?.value.trim() || "";
}

function getRoomCode() {
  return $("room-code-input")?.value.trim().toUpperCase() || "";
}

async function handleCreateRoom() {
  const name = getPlayerName();
  const code = getRoomCode();
  if (!name || !code) {
    setLobbyStatus("กรุณากรอกชื่อผู้เล่นและรหัสห้อง", true);
    return;
  }

  try {
    setLobbyStatus(`กำลังสร้างห้อง ${code}...`);
    if (typeof fb.ensureAuth === "function") {
      await fb.ensureAuth();
    }

    const existing = await readRoom(code);
    if (existing && existing.players && existing.players.length > 0) {
      setLobbyStatus(`ห้อง ${code} มีอยู่แล้ว ลองกด "เข้าห้อง"`, true);
      return;
    }

    const host = createPlayer(name, false);
    const initialState = createInitialState(code, host);
    await writeRoom(code, initialState);
    setLobbyStatus("");
    enterRoomSession(code, initialState);
  } catch (err) {
    console.error("[createRoom]", err);
    setLobbyStatus(`สร้างห้องไม่สำเร็จ: ${err?.code || err?.message || err}`, true);
  }
}

async function handleJoinRoom() {
  const name = getPlayerName();
  const code = getRoomCode();
  if (!name || !code) {
    setLobbyStatus("กรุณากรอกชื่อผู้เล่นและรหัสห้อง", true);
    return;
  }

  try {
    setLobbyStatus(`กำลังเข้าห้อง ${code}...`);
    if (typeof fb.ensureAuth === "function") {
      await fb.ensureAuth();
    }

    const existing = await readRoom(code);
    if (!existing) {
      setLobbyStatus(`ไม่พบห้อง ${code}`, true);
      return;
    }

    const players = Array.isArray(existing.players) ? existing.players : [];
    const alreadyIn = players.some((p) => p.id === localPlayerId);
    if (!alreadyIn) {
      if (players.length >= 8) {
        setLobbyStatus("ห้องเต็มแล้ว (สูงสุด 8 คน)", true);
        return;
      }
      players.push(createPlayer(name, false));
    }

    players.forEach((p) => {
      if (p.id === localPlayerId) p.name = name;
      if (!Array.isArray(p.deck) || p.deck.length === 0) {
        p.deck = createStarterDeck(p.id);
      }
    });

    const nextState = {
      mapCard: null,
      maxRounds: 7,
      logs: [],
      draftChoices: [],
      currentMatch: null,
      ...existing,
      players
    };

    await writeRoom(code, nextState);
    setLobbyStatus("");
    enterRoomSession(code, nextState);
  } catch (err) {
    console.error("[joinRoom]", err);
    setLobbyStatus(`เข้าห้องไม่สำเร็จ: ${err?.code || err?.message || err}`, true);
  }
}

async function handleAddBot() {
  if (!gameState || gameState.phase !== "lobby") return;
  if (gameState.players.length >= 8) return;
  const botNum = gameState.players.filter((p) => p.isBot).length + 1;
  gameState.players.push(createPlayer(`บอท ${botNum}`, true));
  await syncState();
}

async function handleStartGame() {
  if (!gameState || gameState.players.length < 2) return;
  startGame(gameState);
  await syncState();
}

async function handleSkipDraft() {
  if (!gameState || gameState.phase !== "draft") return;
  const me = gameState.players.find((p) => p.id === localPlayerId);
  if (!me) return;
  pickDraftCard(gameState, me, null);
  await syncState();
}

async function handleStepBattle() {
  if (!gameState || gameState.phase !== "match" || !gameState.currentMatch) return;
  if (gameState.currentMatch.winnerId) {
    if (gameState.round < gameState.maxRounds) {
      nextRound(gameState);
    } else {
      gameState.phase = "finished";
    }
  } else {
    stepBattle(gameState);
  }
  await syncState();
}

async function handleAutoBattle() {
  if (!gameState || gameState.phase !== "match" || !gameState.currentMatch) return;
  autoFinishBattle(gameState);
  await syncState();
}

function handleLeaveRoom() {
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }
  currentRoomCode = null;
  gameState = null;
  localStorage.removeItem(STORAGE_RESUME_KEY);
  $("resume-banner")?.classList.add("hidden");
  showView("lobby");
}

function setupResumeBanner() {
  const raw = localStorage.getItem(STORAGE_RESUME_KEY);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    if (!saved?.roomCode) return;
    const banner = $("resume-banner");
    if (banner) banner.classList.remove("hidden");
    if (saved.playerName && $("player-name-input")) {
      $("player-name-input").value = saved.playerName;
    }
    if ($("room-code-input")) {
      $("room-code-input").value = saved.roomCode;
    }
    $("btn-resume-game")?.addEventListener("click", handleJoinRoom);
  } catch {
    localStorage.removeItem(STORAGE_RESUME_KEY);
  }
}

function bindEvents() {
  $("btn-create-room")?.addEventListener("click", handleCreateRoom);
  $("btn-join-room")?.addEventListener("click", handleJoinRoom);
  $("btn-add-bot")?.addEventListener("click", handleAddBot);
  $("btn-start-game")?.addEventListener("click", handleStartGame);
  $("btn-leave-room")?.addEventListener("click", handleLeaveRoom);
  $("btn-skip-draft")?.addEventListener("click", handleSkipDraft);
  $("btn-step-battle")?.addEventListener("click", handleStepBattle);
  $("btn-auto-battle")?.addEventListener("click", handleAutoBattle);
}

window.addEventListener("DOMContentLoaded", () => {
  showView("lobby");
  bindEvents();
  setupResumeBanner();
});
