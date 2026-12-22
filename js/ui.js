import { DRAFT_POOL_A, DRAFT_POOL_B, DRAFT_POOL_C } from "./data.js";

const CARD_BADGES = {
  newcomer: "🆕",
  talent: "⭐",
  dog: "🐶",
  champion: "👑",
  treasure: "🧰",
  merman: "🧜",
  sailor: "⛵",
  parrot: "🦜",
  cook: "👨‍🍳",
  lifeguard: "🛟",
  navigator: "🧭",
  shark: "🦈",
  siren: "🧜‍♀️",
  submarine: "🌊",
  kraken: "🐙",
  hermit: "🧙",
  jester: "🃏",
  stable_boy: "🐎",
  pig: "🐷",
  blacksmith: "🔨",
  sorcerer: "🔮",
  knight: "⚔️",
  horse: "🐴",
  prince: "🤴",
  bard: "🎶",
  dragon: "🐉",
  ufo: "🛸",
  necromancer: "🕯️",
  illusionist: "🎭",
  alpha: "🤖"
};

const SET_BADGES = {
  Starter: "🛡️",
  Sea: "🌊",
  City: "🏙️",
  Castle: "🏰",
  Show: "🎪",
  Haunted: "👻",
  Lab: "🧪",
  Space: "🛸",
  Robot: "🤖",
  Solo: "🎯"
};

function cardPortrait(card) {
  if (!card) return `<span class="portrait-badge" aria-hidden="true">⚔️</span>`;
  const icon = CARD_BADGES[card.key] || SET_BADGES[card.set] || "⚔️";
  return `<span class="portrait-badge" aria-hidden="true">${icon}</span>`;
}

function renderBenchCards(cards) {
  if (!cards || cards.length === 0) {
    return `<div class="muted">ไม่มีการ์ดบนม้านั่ง</div>`;
  }
  return `
    <div class="bench-card-list">
      ${cards
        .map(
          (c) => `
        <div class="bench-mini-card">
          ${cardPortrait(c)} <strong>⚡${c.power}</strong> ${c.name}
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

function renderMapBadge(mapCard) {
  if (!mapCard) return "";
  const colorClass = `map-${(mapCard.color || "blue").toLowerCase()}`;
  return `
    <div id="top-map-card" class="top-map-card ${colorClass}" title="${mapCard.ability || ""}">
      <span class="map-dot"></span>
      <div>
        <div class="map-title">${mapCard.name}</div>
        <div class="map-sub">${mapCard.ability || ""}</div>
      </div>
    </div>
  `;
}

function renderMapScheduleCard(mapCard, activeRound) {
  if (!mapCard) return "";
  const tiers = mapCard.roundTiers || ["A", "A", "B", "B", "B", "C", "C"];
  const colorClass = `map-${(mapCard.color || "red").toLowerCase()}`;
  return `
    <div class="map-sheet-card ${colorClass}">
      <div class="map-sheet-header">
        <span class="map-dot"></span>
        <strong>${mapCard.name}</strong>
      </div>
      <div class="map-sub">${mapCard.ability || ""}</div>
      <div class="round-schedule-strip" aria-label="ตารางชุดการ์ดตามรอบ">
        ${tiers
          .map((t, i) => {
            const r = i + 1;
            const active = r === activeRound ? "is-active" : "";
            return `<span class="round-pill ${active}">R${r}: <b>${t}</b></span>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderTrayStack(tier, count, isActive) {
  return `
    <div class="deck-tray ${isActive ? "is-active" : ""}">
      <div class="tray-label">${tier}</div>
      <div class="tray-cards">
        <div class="tray-back">CHALLENGERS!</div>
        <div class="tray-count">${count} ใบ</div>
      </div>
    </div>
  `;
}

export function renderGame(state, localPlayerId, callbacks) {
  document.getElementById("display-room-code").textContent = state.roomCode;
  document.getElementById("display-round").textContent = state.round;
  document.getElementById("display-phase").textContent = state.phase.toUpperCase();

  const topActions = document.querySelector(".top-actions");
  let mapSlot = document.getElementById("top-map-slot");
  if (!mapSlot && topActions) {
    mapSlot = document.createElement("div");
    mapSlot.id = "top-map-slot";
    topActions.appendChild(mapSlot);
  }
  if (mapSlot) {
    mapSlot.innerHTML = renderMapBadge(state.mapCard);
  }

  const isHost = state.hostId === localPlayerId;
  document.getElementById("btn-start-game").classList.toggle(
    "hidden",
    !(state.phase === "lobby" && isHost && state.players.length >= 2)
  );
  document.getElementById("btn-add-bot").classList.toggle(
    "hidden",
    !(state.phase === "lobby" && isHost && state.players.length < 8)
  );

  const list = document.getElementById("players-list");
  list.innerHTML = "";
  [...state.players]
    .sort((a, b) => b.trophies - a.trophies)
    .forEach((p) => {
      const el = document.createElement("div");
      el.className = "player-card";
      el.innerHTML = `
        <div><strong>${p.name}</strong> ${p.isBot ? "(AI)" : ""} ${p.id === localPlayerId ? "⭐" : ""}</div>
        <div class="player-stats">
          <span>🏆 ${p.trophies}</span>
          <span>ชนะ: ${p.wins}</span>
          <span>กอง: ${p.deck.length} ใบ</span>
        </div>
      `;
      list.appendChild(el);
    });

  document.getElementById("game-log").innerHTML = state.logs.map((l) => `<li>${l}</li>`).join("");

  ["lobby-panel", "draft-panel", "match-panel", "final-panel"].forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });

  if (state.phase === "lobby") {
    document.getElementById("lobby-panel").classList.remove("hidden");
  } else if (state.phase === "draft") {
    const draftPanel = document.getElementById("draft-panel");
    draftPanel.classList.remove("hidden");
    document.getElementById("draft-round-num").textContent = state.round;

    const grid = document.getElementById("draft-cards");
    grid.innerHTML = "";
    const me = state.players.find((p) => p.id === localPlayerId);
    const alreadyPicked = me && me.draftPickedRound >= state.round;

    const tiers = state.mapCard?.roundTiers || ["A", "A", "B", "B", "B", "C", "C"];
    const activeTier = tiers[Math.max(0, Math.min(6, (state.round || 1) - 1))];

    let boardWrap = document.getElementById("tabletop-draft-board");
    if (!boardWrap) {
      boardWrap = document.createElement("div");
      boardWrap.id = "tabletop-draft-board";
      boardWrap.className = "tabletop-board";
      grid.parentNode.insertBefore(boardWrap, grid);
      boardWrap.innerHTML = `
        <div id="draft-trays" class="draft-trays-col"></div>
        <div id="draft-mat-area" class="draft-mat-col"></div>
      `;
    }

    document.getElementById("draft-trays").innerHTML = [
      renderTrayStack("C", DRAFT_POOL_C.length, activeTier === "C"),
      renderTrayStack("B", DRAFT_POOL_B.length, activeTier === "B"),
      renderTrayStack("A", DRAFT_POOL_A.length, activeTier === "A")
    ].join("");

    const matArea = document.getElementById("draft-mat-area");
    matArea.innerHTML = `
      ${renderMapScheduleCard(state.mapCard, state.round)}
      <div class="playmat-banner">
        <span class="playmat-flag">🚩</span>
        <span>กองที่ต้องเลือกตามแผนที่รอบนี้: <strong>Deck ${activeTier}</strong></span>
      </div>
    `;
    matArea.appendChild(grid);

    state.draftChoices.forEach((c) => {
      const card = document.createElement("div");
      card.className = "unit-card";
      card.style.opacity = alreadyPicked ? "0.5" : "1";
      card.innerHTML = `
        <div class="card-top-row">
          <span class="unit-set">${c.set || c.tier || ""}</span>
          ${cardPortrait(c)}
        </div>
        <div class="unit-power">⚡ ${c.power}</div>
        <div class="unit-name">${c.name}</div>
        <div class="unit-desc">${c.ability || "ไม่มีความสามารถพิเศษ"}</div>
      `;
      if (!alreadyPicked) card.onclick = () => callbacks.onPickDraft(c.id);
      grid.appendChild(card);
    });

    let deckBox = document.getElementById("draft-my-deck");
    if (!deckBox) {
      deckBox = document.createElement("div");
      deckBox.id = "draft-my-deck";
      deckBox.className = "current-deck-box";
    }
    draftPanel.appendChild(deckBox);

    const myCards = me ? me.deck : [];
    deckBox.innerHTML = `
      <h3>การ์ดในกองของคุณ (${myCards.length} ใบ) — ดูคอมโบก่อนเลือก</h3>
      <div class="mini-card-strip">
        ${myCards
          .map(
            (c) => `
          <div class="mini-card">
            ${cardPortrait(c)} <strong>⚡${c.power}</strong> ${c.name} <span class="muted">[${c.set || ""}]</span>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else if (state.phase === "match" && state.currentMatch) {
    const m = state.currentMatch;
    const matchPanel = document.getElementById("match-panel");
    matchPanel.classList.remove("hidden");

    const p1 = state.players.find((p) => p.id === m.p1Id);
    const p2 = state.players.find((p) => p.id === m.p2Id);

    document.getElementById("match-p1-name").textContent = p1.name;
    document.getElementById("match-p2-name").textContent = p2.name;
    document.getElementById("p1-bench-label").textContent = p1.name;
    document.getElementById("p2-bench-label").textContent = p2.name;
    document.getElementById("p1-deck-count").textContent = m.p1Deck.length;
    document.getElementById("p2-deck-count").textContent = m.p2Deck.length;
    document.getElementById("p1-bench-count").textContent = m.p1Bench;
    document.getElementById("p2-bench-count").textContent = m.p2Bench;

    const flagZone = matchPanel.querySelector(".flag-zone");
    const mapColor = `map-${(state.mapCard?.color || "red").toLowerCase()}`;
    if (flagZone && !flagZone.parentElement.classList.contains("battle-playmat")) {
      const mat = document.createElement("div");
      mat.className = `battle-playmat ${mapColor}`;
      mat.innerHTML = `<div class="playmat-center-token">🚩</div>`;
      flagZone.parentNode.insertBefore(mat, flagZone);
      mat.appendChild(flagZone);
    } else if (flagZone?.parentElement.classList.contains("battle-playmat")) {
      flagZone.parentElement.className = `battle-playmat ${mapColor}`;
    }

    const isP1Flag = m.flagOwner === p1.id;
    const p1Slot = document.getElementById("flag-card-slot");
    const p2Slot = document.getElementById("challenger-card-slot");

    const stack = Array.isArray(m.challengerStack) ? m.challengerStack : [];
    const stackHtml = stack.length
      ? `
        <div class="card-stack">
          ${stack
            .map(
              (c, idx) => `
            <div class="stack-card" style="z-index: ${idx + 1};">
              <div class="stack-card-meta">
                ${cardPortrait(c)} <strong>${c.name}</strong>
                <div class="muted">${c.set || ""}</div>
              </div>
              <div class="stack-card-power">⚡ ${c.power}</div>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="stack-total">รวมพลัง: ${stack.reduce((sum, c) => sum + c.power, 0)}</div>
      `
      : `<div class="muted">รอจั่วการ์ดผู้ท้าชิง</div>`;

    const flagHtml = m.flagCard
      ? `
        ${cardPortrait(m.flagCard)}
        <div class="unit-power">⚡ ${m.flagCard.power}</div>
        <strong>${m.flagCard.name}</strong>
        <small>${m.flagCard.ability || ""}</small>
      `
      : `<div class="muted">รอวางการ์ดธง</div>`;

    document.getElementById("flag-status").textContent = isP1Flag
      ? `🚩 ${p1.name} (ถือธง)`
      : `⚔️ ${p1.name} (ผู้ท้าชิง)`;
    document.getElementById("challenger-status").textContent = !isP1Flag
      ? `🚩 ${p2.name} (ถือธง)`
      : `⚔️ ${p2.name} (ผู้ท้าชิง)`;

    p1Slot.innerHTML = isP1Flag ? flagHtml : stackHtml;
    p2Slot.innerHTML = !isP1Flag ? flagHtml : stackHtml;

    let benchBox = document.getElementById("side-benches-box");
    const benchRow = matchPanel.querySelector(".bench-row");
    if (!benchBox && benchRow) {
      benchBox = document.createElement("div");
      benchBox.id = "side-benches-box";
      benchBox.className = "side-benches-grid";
      benchRow.insertAdjacentElement("afterend", benchBox);
    }
    if (benchBox) {
      benchBox.innerHTML = `
        <div class="bench-column">
          <h4>ม้านั่ง ${p1.name} (${(m.p1BenchCards || []).length}/6)</h4>
          ${renderBenchCards(m.p1BenchCards)}
        </div>
        <div class="bench-column">
          <h4>ม้านั่ง ${p2.name} (${(m.p2BenchCards || []).length}/6)</h4>
          ${renderBenchCards(m.p2BenchCards)}
        </div>
      `;
    }

    const resEl = document.getElementById("match-result");
    const stepBtn = document.getElementById("btn-step-battle");
    const autoBtn = document.getElementById("btn-auto-battle");
    if (m.winnerId) {
      resEl.classList.remove("hidden");
      resEl.textContent = m.statusText;
      stepBtn.textContent = state.round < state.maxRounds ? "ไปรอบถัดไป ➔" : "ดูผลสรุป 🏆";
      autoBtn.classList.add("hidden");
    } else {
      resEl.classList.add("hidden");
      stepBtn.textContent = "จั่วการ์ดปะทะ!";
      autoBtn.classList.remove("hidden");
    }
  } else if (state.phase === "finished") {
    document.getElementById("final-panel").classList.remove("hidden");
    const box = document.getElementById("final-standings");
    box.innerHTML = [...state.players]
      .sort((a, b) => b.trophies - a.trophies)
      .map(
        (p, idx) =>
          `<div style="padding:8px; font-size:1.1rem;">#${idx + 1} <strong>${p.name}</strong> — 🏆 ${p.trophies} ถ้วย</div>`
      )
      .join("");
  }
}
