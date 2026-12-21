import { ensureAuth, loadRoom, saveRoom, subscribeRoom } from "./firebase.js";
import {
  createInitialGameState,
  createPlayer,
  saveLocalSession,
  getLocalSession,
  clearLocalSession
} from "./state.js";
import { startGame, pickDraftCard, stepBattle, autoFinishBattle, nextRound } from "./rules.js";
import { renderGame } from "./ui.js";

let currentState = null;
let localPlayerId = null;
let unsubscribe = null;

function setStatus(msg) {
  document.getElementById("lobby-status").textContent = msg;
}

const uiCallbacks = {
  onPickDraft: async (cardId) => {
    const me = currentState.players.find(p => p.id === localPlayerId);
    if (!me) return;
    pickDraftCard(currentState, me, cardId);
    await syncSave();
  }
};

// Auto-resume saved session
const saved = getLocalSession();
if (saved && saved.roomCode) {
  document.getElementById("resume-banner").classList.remove("hidden");
  document.getElementById("saved-room-label").textContent = `${saved.roomCode} (${saved.playerName})`;
  document.getElementById("btn-resume-session").onclick = async () => {
    const uid = await ensureAuth();
    enterRoom(saved.roomCode, uid, saved.playerName);
  };
}

document.getElementById("btn-create-room").onclick = async () => {
  const name = document.getElementById("player-name").value.trim();
  const room = document.getElementById("room-code").value.trim().toUpperCase();
  if (!name || !room) return setStatus("กรุณาใส่ชื่อและรหัสห้อง");
  setStatus("กำลังสร้างห้อง...");
  try {
    const uid = await ensureAuth();
    const existing = await loadRoom(room);
    if (existing) return setStatus("มีห้องนี้อยู่แล้ว กดเข้าห้องได้เลย");
    const state = createInitialGameState(room, createPlayer(uid, name, false));
    await saveRoom(room, state);
    setStatus("");
    enterRoom(room, uid, name);
  } catch (err) {
    setStatus("Error: " + (err.code || err.message));
  }
};

document.getElementById("btn-join-room").onclick = async () => {
  const name = document.getElementById("player-name").value.trim();
  const room = document.getElementById("room-code").value.trim().toUpperCase();
  if (!name || !room) return setStatus("กรุณาใส่ชื่อและรหัสห้อง");
  setStatus("กำลังเข้าห้อง...");
  try {
    const uid = await ensureAuth();
    const existing = await loadRoom(room);
    if (!existing) return setStatus("ไม่พบห้องนี้");
    const already = existing.players.find(p => p.id === uid || p.name === name);
    if (!already) {
      if (existing.players.length >= 8) return setStatus("ห้องเต็มแล้ว (สูงสุด 8 คน)");
      existing.players.push(createPlayer(uid, name, false));
      if (!existing.playerUids) existing.playerUids = [];
      if (!existing.playerUids.includes(uid)) existing.playerUids.push(uid);
      existing.logs.unshift(`${name} เข้าร่วมห้อง`);
      await saveRoom(room, existing);
    }
    setStatus("");
    enterRoom(room, already ? already.id : uid, name);
  } catch (err) {
    setStatus("Error: " + (err.code || err.message));
  }
};

function enterRoom(roomCode, playerId, playerName) {
  localPlayerId = playerId;
  saveLocalSession(roomCode, playerId, playerName);
  document.getElementById("lobby-view").classList.add("hidden");
  document.getElementById("game-view").classList.remove("hidden");
  if (unsubscribe) unsubscribe();
  unsubscribe = subscribeRoom(roomCode, (state) => {
    currentState = state;
    renderGame(state, localPlayerId, uiCallbacks);
  });
}

async function syncSave() {
  const el = document.getElementById("save-indicator");
  el.textContent = "กำลังบันทึก...";
  await saveRoom(currentState.roomCode, currentState);
  el.textContent = "● บันทึกแล้ว";
}

document.getElementById("btn-add-bot").onclick = async () => {
  const botNum = currentState.players.filter(p => p.isBot).length + 1;
  currentState.players.push(createPlayer(`bot_${Date.now()}`, `Bot #${botNum}`, true));
  currentState.logs.unshift(`เพิ่ม Bot #${botNum} เข้าห้อง`);
  await syncSave();
};

document.getElementById("btn-start-game").onclick = async () => {
  startGame(currentState);
  await syncSave();
};

document.getElementById("btn-skip-draft").onclick = async () => {
  const me = currentState.players.find(p => p.id === localPlayerId);
  if (!me) return;
  pickDraftCard(currentState, me, null);
  await syncSave();
};

document.getElementById("btn-step-battle").onclick = async () => {
  if (currentState.currentMatch?.winnerId) {
    if (currentState.round < currentState.maxRounds) {
      nextRound(currentState);
    }
  } else {
    stepBattle(currentState);
  }
  await syncSave();
};

document.getElementById("btn-auto-battle").onclick = async () => {
  autoFinishBattle(currentState);
  await syncSave();
};

document.getElementById("btn-leave-room").onclick = () => {
  clearLocalSession();
  location.reload();
};
