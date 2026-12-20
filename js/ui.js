import { CITIES, LINKS } from "./data.js";
import { getCurrentPlayer } from "./rules.js";

export function renderGame(state, localPlayerId, uiSelection, callbacks) {
  document.getElementById("display-room-code").textContent = state.roomCode;
  document.getElementById("display-era").textContent = `${state.era.toUpperCase()} ERA`;
  document.getElementById("display-round").textContent = state.round;
  document.getElementById("market-coal").textContent = state.market.coal;
  document.getElementById("market-iron").textContent = state.market.iron;

  const startBtn = document.getElementById("btn-start-game");
  if (state.phase === "lobby" && state.hostId === localPlayerId) {
    startBtn.classList.remove("hidden");
  } else {
    startBtn.classList.add("hidden");
  }

  // Players List
  const playersList = document.getElementById("players-list");
  playersList.innerHTML = "";
  const activePlayer = state.phase === "playing" ? getCurrentPlayer(state) : null;

  state.turnOrder.forEach(pid => {
    const p = state.players.find(x => x.id === pid);
    if (!p) return;
    const card = document.createElement("div");
    card.className = "player-card" + (activePlayer && activePlayer.id === p.id ? " active" : "");
    card.style.borderLeftColor = p.color;
    card.innerHTML = `
      <div><strong>${p.name}</strong> ${p.id === localPlayerId ? "(You)" : ""}</div>
      <div class="player-stats">
        <span>£${p.money}</span>
        <span>VP: ${p.vp}</span>
        <span>Inc: ${p.incomeLevel - 10}</span>
      </div>
    `;
    playersList.appendChild(card);
  });

  // Logs
  const logEl = document.getElementById("game-log");
  logEl.innerHTML = state.logs.map(l => `<li>${l}</li>`).join("");

  // Turn Indicator
  const turnInd = document.getElementById("turn-indicator");
  if (state.phase === "lobby") {
    turnInd.textContent = `Waiting in lobby (${state.players.length}/4 players)...`;
  } else if (state.phase === "finished") {
    turnInd.textContent = "Game Finished!";
  } else if (activePlayer) {
    const isMyTurn = activePlayer.id === localPlayerId;
    turnInd.textContent = isMyTurn
      ? `Your Turn — ${state.actionsLeft} action(s) left`
      : `${activePlayer.name}'s Turn (${state.actionsLeft} left)`;
  }

  // Hand
  const me = state.players.find(p => p.id === localPlayerId);
  const handEl = document.getElementById("hand-container");
  handEl.innerHTML = "";
  if (me && state.phase === "playing") {
    me.hand.forEach(card => {
      const el = document.createElement("div");
      el.className = "card" + (uiSelection.cardId === card.id ? " selected" : "");
      el.innerHTML = `<span class="card-type">${card.kind}</span><strong>${card.label}</strong>`;
      el.onclick = () => callbacks.onSelectCard(card.id);
      handEl.appendChild(el);
    });
  }

  // Action Buttons highlight
  document.querySelectorAll(".action-btn").forEach(btn => {
    btn.classList.toggle("selected", btn.dataset.action === uiSelection.action);
  });

  // SVG Board
  renderBoard(state, callbacks);
}

function renderBoard(state, callbacks) {
  const svg = document.getElementById("board-svg");
  const NS = "http://www.w3.org/2000/svg";
  svg.innerHTML = "";

  // Draw links
  LINKS.forEach(link => {
    const a = CITIES.find(c => c.id === link.from);
    const b = CITIES.find(c => c.id === link.to);
    const built = state.boardLinks[link.id];
    const line = document.createElementNS(NS, "line");
    line.setAttribute("x1", a.x);
    line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x);
    line.setAttribute("y2", b.y);
    line.setAttribute("class", "link-line");

    if (built) {
      const owner = state.players.find(p => p.id === built.ownerId);
      line.style.stroke = owner ? owner.color : "#d4a359";
      line.style.strokeWidth = "8";
    }
    line.onclick = () => callbacks.onClickLink(link.id);
    svg.appendChild(line);
  });

  // Draw cities
  CITIES.forEach(city => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "city-node");
    g.onclick = () => callbacks.onClickCity(city);

    const circle = document.createElementNS(NS, "circle");
    circle.setAttribute("cx", city.x);
    circle.setAttribute("cy", city.y);
    circle.setAttribute("r", city.isMerchant ? 20 : 24);
    circle.setAttribute("fill", city.isMerchant ? "#5a2a27" : "#2c241d");
    circle.setAttribute("stroke", city.isMerchant ? "#d4a359" : "#8b7355");
    circle.setAttribute("stroke-width", "3");
    g.appendChild(circle);

    // Count built industries
    const builtList = state.boardIndustries[city.id] || [];
    if (builtList.length > 0) {
      const badge = document.createElementNS(NS, "text");
      badge.setAttribute("x", city.x);
      badge.setAttribute("y", city.y + 5);
      badge.setAttribute("fill", "#d4a359");
      badge.setAttribute("font-size", "13");
      badge.setAttribute("font-weight", "bold");
      badge.setAttribute("text-anchor", "middle");
      badge.textContent = builtList.length;
      g.appendChild(badge);
    }

    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", city.x);
    label.setAttribute("y", city.y + 40);
    label.setAttribute("class", "city-label");
    label.textContent = city.name;
    g.appendChild(label);

    svg.appendChild(g);
  });
}
