import { ensureAuth, loadRoom, saveRoom, subscribeRoom } from "./firebase.js";
import {
  createInitialGameState,
  createPlayer,
  saveLocalSession,
  getLocalSession,
  clearLocalSession
} from "./state.js";
import {
  startGame,
  getCurrentPlayer,
  performLoan,
  performDevelop,
  performNetwork,
  performBuild,
  performSell,
  performScout
} from "./rules.js";
import { renderGame } from "./ui.js";
import { INDUSTRY_COSTS } from "./data.js";

let currentState = null;
let localPlayerId = null;
let unsubscribe = null;
const uiSelection = { cardId: null, action: null };

function setStatus(msg) {
  document.getElementById("lobby-status").textContent = msg;
}

const uiCallbacks = {
  onSelectCard: (cardId) => {
    uiSelection.cardId = cardId;
    if (currentState) {
      renderGame(currentState, localPlayerId, uiSelection, uiCallbacks);
    }
  },
  onClickLink: handleLinkClick,
  onClickCity: handleCityClick
};

// Check for saved session on load
const saved = getLocalSession();
if (saved && saved.roomCode) {
  document.getElementById("resume-banner").classList.remove("hidden");
  document.getElementById("saved-room-label").textContent = `${saved.roomCode} (${saved.playerName})`;
  document.getElementById("btn-resume-session").onclick = async () => {
    try {
      const uid = await ensureAuth();
      enterRoom(saved.roomCode, uid, saved.playerName);
    } catch (err) {
      setStatus("Auth error: " + err.message);
    }
  };
}

document.getElementById("btn-create-room").onclick = async () => {
  const name = document.getElementById("player-name").value.trim();
  const room = document.getElementById("room-code").value.trim().toUpperCase();
  if (!name || !room) return setStatus("Enter both name and room code.");

  setStatus("Creating room...");
  try {
    const uid = await ensureAuth();
    const existing = await loadRoom(room);
    if (existing) return setStatus("Room already exists. Click Join instead.");

    const state = createInitialGameState(room, createPlayer(uid, name, 0));
    await saveRoom(room, state);
    setStatus("");
    enterRoom(room, uid, name);
  } catch (err) {
    console.error("Create room failed:", err);
    setStatus("Error: " + (err.code || err.message));
  }
};

document.getElementById("btn-join-room").onclick = async () => {
  const name = document.getElementById("player-name").value.trim();
  const room = document.getElementById("room-code").value.trim().toUpperCase();
  if (!name || !room) return setStatus("Enter both name and room code.");

  setStatus("Joining room...");
  try {
    const uid = await ensureAuth();
    const existing = await loadRoom(room);
    if (!existing) return setStatus("Room not found.");

    const existingPlayer = existing.players.find(p => p.id === uid || p.name === name);
    if (!existingPlayer && existing.players.length >= 4) {
      return setStatus("Room is full (max 4 players).");
    }

    if (!existingPlayer) {
      existing.players.push(createPlayer(uid, name, existing.players.length));
      existing.turnOrder.push(uid);
      if (!existing.playerUids) existing.playerUids = [];
      if (!existing.playerUids.includes(uid)) existing.playerUids.push(uid);
      existing.logs.unshift(`${name} joined the room.`);
      await saveRoom(room, existing);
    }
    setStatus("");
    enterRoom(room, existingPlayer ? existingPlayer.id : uid, name);
  } catch (err) {
    console.error("Join room failed:", err);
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
    renderGame(state, localPlayerId, uiSelection, uiCallbacks);
  });
}

async function syncSave() {
  const indicator = document.getElementById("save-indicator");
  indicator.textContent = "Saving...";
  await saveRoom(currentState.roomCode, currentState);
  indicator.textContent = "● Saved";
}

function isMyTurn() {
  if (!currentState || currentState.phase !== "playing") return false;
  const active = getCurrentPlayer(currentState);
  return active && active.id === localPlayerId;
}

document.getElementById("btn-start-game").onclick = async () => {
  startGame(currentState);
  await syncSave();
};

document.getElementById("btn-leave-room").onclick = () => {
  clearLocalSession();
  location.reload();
};

document.querySelectorAll(".action-btn").forEach(btn => {
  btn.onclick = async () => {
    if (!isMyTurn()) return alert("It's not your turn!");
    if (!uiSelection.cardId) return alert("Select a card from your hand first!");

    const action = btn.dataset.action;
    const player = getCurrentPlayer(currentState);

    if (action === "loan") {
      performLoan(currentState, player, uiSelection.cardId);
      resetSelection();
      await syncSave();
    } else if (action === "develop") {
      performDevelop(currentState, player, uiSelection.cardId);
      resetSelection();
      await syncSave();
    } else if (action === "sell") {
      performSell(currentState, player, uiSelection.cardId);
      resetSelection();
      await syncSave();
    } else if (action === "scout") {
      performScout(currentState, player, uiSelection.cardId);
      resetSelection();
      await syncSave();
    } else {
      uiSelection.action = action;
      renderGame(currentState, localPlayerId, uiSelection, uiCallbacks);
    }
  };
});

async function handleLinkClick(linkId) {
  if (!isMyTurn() || uiSelection.action !== "network" || !uiSelection.cardId) return;
  const player = getCurrentPlayer(currentState);
  if (performNetwork(currentState, player, uiSelection.cardId, linkId)) {
    resetSelection();
    await syncSave();
  }
}

function handleCityClick(city) {
  if (!isMyTurn() || uiSelection.action !== "build" || !uiSelection.cardId || city.isMerchant) return;
  const modal = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = `Build in ${city.name}`;
  const body = document.getElementById("modal-body");
  body.innerHTML = "";

  city.slots.forEach(type => {
    const info = INDUSTRY_COSTS[type];
    const btn = document.createElement("button");
    btn.className = "btn primary";
    btn.style.margin = "4px 0";
    btn.style.width = "100%";
    btn.textContent = `${info.label} (£${info.money} • +${info.vp} VP)`;
    btn.onclick = async () => {
      const player = getCurrentPlayer(currentState);
      if (performBuild(currentState, player, uiSelection.cardId, city.id, type)) {
        modal.classList.add("hidden");
        resetSelection();
        await syncSave();
      } else {
        alert("Not enough money!");
      }
    };
    body.appendChild(btn);
  });

  modal.classList.remove("hidden");
}

document.getElementById("modal-close").onclick = () => {
  document.getElementById("modal-overlay").classList.add("hidden");
};

function resetSelection() {
  uiSelection.cardId = null;
  uiSelection.action = null;
}
