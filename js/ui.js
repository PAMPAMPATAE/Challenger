const CARD_BADGES = {
  recruit: "🛡️",
  champion: "👑",
  hermit: "🏰",
  jester: "🃏",
  stable_boy: "🐎",
  ufo: "🛸",
  necromancer: "🕯️",
  illusionist: "🎭"
};

export function cardPortrait(card) {
  const icon = CARD_BADGES[card.key] || "⚔️";
  return `<span class="portrait-badge" aria-hidden="true">${icon}</span>`;
}

export function renderGame(state, localPlayerId, callbacks) {
  document.getElementById("display-room-code").textContent = state.roomCode;
  document.getElementById("display-round").textContent = state.round;
  document.getElementById("display-phase").textContent = state.phase.toUpperCase();

  const isHost = state.hostId === localPlayerId;
  document.getElementById("btn-start-game").classList.toggle("hidden", !(state.phase === "lobby" && isHost && state.players.length >= 2));
  document.getElementById("btn-add-bot").classList.toggle("hidden", !(state.phase === "lobby" && isHost && state.players.length < 8));

  // Standings
  const list = document.getElementById("players-list");
  list.innerHTML = "";
  [...state.players].sort((a, b) => b.trophies - a.trophies).forEach(p => {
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

  document.getElementById("game-log").innerHTML = state.logs.map(l => `<li>${l}</li>`).join("");

  // Toggle panels
  ["lobby-panel", "draft-panel", "match-panel", "final-panel"].forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });

  if (state.phase === "lobby") {
    document.getElementById("lobby-panel").classList.remove("hidden");
  } else if (state.phase === "draft") {
    document.getElementById("draft-panel").classList.remove("hidden");
    document.getElementById("draft-round-num").textContent = state.round;
    const grid = document.getElementById("draft-cards");
    grid.innerHTML = "";
    const me = state.players.find(p => p.id === localPlayerId);
    const alreadyPicked = me && me.draftPickedRound >= state.round;

    state.draftChoices.forEach(c => {
      const card = document.createElement("div");
      card.className = "unit-card";
      card.style.opacity = alreadyPicked ? "0.5" : "1";
      card.innerHTML = `
        <span class="unit-set">${c.set}</span>
        <div class="unit-power">⚡ ${c.power}</div>
        <div class="unit-name">${c.name}</div>
        <div class="unit-desc">${c.ability || "ไม่มีความสามารถพิเศษ"}</div>
      `;
      if (!alreadyPicked) card.onclick = () => callbacks.onPickDraft(c.id);
      grid.appendChild(card);
    });

    // Show player's current cards for combo planning
    let deckBox = document.getElementById("draft-my-deck");
    if (!deckBox) {
      deckBox = document.createElement("div");
      deckBox.id = "draft-my-deck";
      deckBox.className = "current-deck-box";
      document.getElementById("draft-panel").appendChild(deckBox);
    }
    const myCards = me ? me.deck : [];
    deckBox.innerHTML = `
      <h3>การ์ดในกองของคุณ (${myCards.length} ใบ) — ดูคอมโบก่อนเลือก</h3>
      <div class="mini-card-strip">
        ${myCards.map(c => `
          <div class="mini-card">
            <strong>⚡${c.power}</strong> ${c.name} <span class="muted">[${c.set}]</span>
          </div>
        `).join("")}
      </div>
    `;
  } else if (state.phase === "match" && state.currentMatch) {
    const m = state.currentMatch;
    document.getElementById("match-panel").classList.remove("hidden");
    const p1 = state.players.find(p => p.id === m.p1Id);
    const p2 = state.players.find(p => p.id === m.p2Id);
    document.getElementById("match-p1-name").textContent = p1.name;
    document.getElementById("match-p2-name").textContent = p2.name;
    document.getElementById("p1-bench-label").textContent = p1.name;
    document.getElementById("p2-bench-label").textContent = p2.name;
    document.getElementById("p1-deck-count").textContent = m.p1Deck.length;
    document.getElementById("p2-deck-count").textContent = m.p2Deck.length;
    document.getElementById("p1-bench-count").textContent = m.p1Bench;
    document.getElementById("p2-bench-count").textContent = m.p2Bench;

    const ownerName = m.flagOwner === p1.id ? p1.name : p2.name;
    document.getElementById("flag-status").textContent = `🚩 ผู้ถือธง: ${ownerName}`;
    document.getElementById("flag-card-slot").innerHTML = m.flagCard
      ? `<div class="unit-power">⚡ ${m.flagCard.power}</div><strong>${m.flagCard.name}</strong><small>${m.flagCard.ability || ""}</small>`
      : "รอวางการ์ด";

    const stack = Array.isArray(m.challengerStack) ? m.challengerStack : [];
    const totalPower = stack.reduce((sum, c) => sum + c.power, 0);
    document.getElementById("challenger-status").textContent = stack.length
      ? `ผู้ท้าชิง (รวม ${totalPower} แต้ม)`
      : "ผู้ท้าชิง";

    document.getElementById("challenger-card-slot").innerHTML = stack.length
      ? `
        <div class="card-stack">
          ${stack.map((c, idx) => `
            <div class="stack-card" style="z-index: ${idx + 1};">
              <div class="stack-card-meta">
                <strong>${c.name}</strong>
                <div class="muted">${c.set}</div>
              </div>
              <div class="stack-card-power">⚡ ${c.power}</div>
            </div>
          `).join("")}
        </div>
        <div class="stack-total">รวมพลัง: ${totalPower}</div>
      `
      : m.statusText;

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
      .map((p, idx) => `<div style="padding:8px; font-size:1.1rem;">#${idx + 1} <strong>${p.name}</strong> — 🏆 ${p.trophies} ถ้วย</div>`)
      .join("");
  }
}
