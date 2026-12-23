// Controlador principal de Me Resbala (v0.1-prueba)
(() => {
  const state = {
    presenterId: "arturo",
    playerName: "Ikeriano",
    cast: [], // 7 cómicos: player + 6 famosos
    scores: {},
    mode: "libre", // "gala" | "libre"
    galaQueue: [],
    galaStep: 0,
    activeCleanup: null
  };

  const $ = (id) => document.getElementById(id);

  function getPresenter() {
    return MR_DATA.presenters.find(p => p.id === state.presenterId) || MR_DATA.presenters[0];
  }

  function buildCast() {
    const others = [...MR_DATA.comedians].sort(() => Math.random() - 0.5).slice(0, 6);
    state.cast = [state.playerName || "Ikeriano", ...others];
    state.scores = {};
    state.cast.forEach(c => { state.scores[c] = 0; });
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
  }

  let toastT = null;
  function toast(msg, good = false) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "show" + (good ? " good" : "");
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.className = ""; }, 2300);
  }

  function hostSay(text) {
    const p = getPresenter();
    $("host-avatar").innerHTML = p.svg;
    $("host-name").textContent = `${p.name} · ${p.era}`;
    $("host-text").textContent = text;
    MR_AUDIO.speakHost(text, p);
  }

  function updateTopbar() {
    const p = getPresenter();
    $("top-presenter").textContent = "🎙️ " + p.name;
    $("top-score").textContent = `⭐ ${state.scores[state.cast[0]] || 0} pts`;
  }

  function renderLobby() {
    // Presenters
    const pRow = $("presenters-row");
    pRow.innerHTML = MR_DATA.presenters.map(p => `
      <div class="presenter-card ${p.id === state.presenterId ? "selected" : ""}" data-pid="${p.id}">
        <div class="presenter-avatar">${p.svg}</div>
        <div class="presenter-name">${p.name}</div>
        <div class="presenter-era">${p.era}</div>
      </div>
    `).join("");
    pRow.querySelectorAll(".presenter-card").forEach(card => {
      card.onclick = () => {
        state.presenterId = card.dataset.pid;
        renderLobby();
        updateTopbar();
        const p = getPresenter();
        MR_AUDIO.playGood();
        hostSay(p.greeting);
      };
    });

    // Cast chips
    $("cast-chips").innerHTML = state.cast.map((name, idx) =>
      `<span class="chip ${idx===0?"you":""}">${idx===0?"🌟 ":""}${name}</span>`
    ).join("");

    // Trials grid
    $("trials-grid").innerHTML = MR_DATA.trials.map(t => `
      <button class="trial-card ${t.star?"star":""}" data-tid="${t.id}" type="button">
        <div class="trial-icon">${t.icon}</div>
        <div>
          <div class="trial-name">${t.name}</div>
          <div class="trial-tag">${t.tag}</div>
        </div>
      </button>
    `).join("");
    $("trials-grid").querySelectorAll(".trial-card").forEach(btn => {
      btn.onclick = () => {
        state.mode = "libre";
        launchTrial(btn.dataset.tid);
      };
    });
  }

  function stopCurrentTrial() {
    if (state.activeCleanup) {
      state.activeCleanup.run();
      state.activeCleanup = null;
    }
    MR_AUDIO.stopVoice();
  }

  function launchTrial(trialId) {
    stopCurrentTrial();
    MR_AUDIO.stopShowMusic();
    const meta = MR_DATA.trials.find(t => t.id === trialId);
    $("game-title").textContent = `${meta.icon} ${meta.name}`;
    $("game-mode-badge").textContent = state.mode === "gala"
      ? `🎬 Gala · Prueba ${state.galaStep + 1} de ${state.galaQueue.length}`
      : "🎮 Modo Prueba Libre";
    showScreen("screen-game");
    updateTopbar();

    const ctx = {
      playerName: state.cast[0],
      getPartner: () => state.cast[1 + Math.floor(Math.random() * (state.cast.length - 1))],
      toast,
      hostSay,
      addScore(pts) {
        state.scores[state.cast[0]] = (state.scores[state.cast[0]] || 0) + pts;
        updateTopbar();
      },
      cheatPenalty(msg) {
        state.scores[state.cast[0]] = Math.max(0, (state.scores[state.cast[0]] || 0) - 15);
        updateTopbar();
        toast("🚨 AMONESTACIÓN: " + msg, false);
        hostSay(getPresenter().quipCheat);
      },
      finishTrial(earned, summary) {
        stopCurrentTrial();
        // Other 6 comedians also score funny gala points
        state.cast.slice(1).forEach(c => {
          state.scores[c] = (state.scores[c] || 0) + 25 + Math.floor(Math.random() * 65);
        });
        updateTopbar();
        showResult(meta, earned, summary);
      }
    };

    const fn = MR_GAMES[trialId];
    if (fn) state.activeCleanup = fn($("game-stage"), ctx);
  }

  function showResult(meta, earned, summary) {
    MR_AUDIO.playApplause();
    $("res-title").textContent = `${meta.icon} ${meta.name} — ¡Prueba terminada!`;
    $("res-summary").textContent = `${summary} Has sumado +${earned} puntos de diversión.`;
    const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
    $("res-scores").innerHTML = sorted.map((name, i) => `
      <div class="score-row ${name === state.cast[0] ? "you" : ""}">
        <span>#${i+1} ${name === state.cast[0] ? "🌟 " : ""}${name}</span>
        <span style="color:var(--gold);">${state.scores[name] || 0} pts</span>
      </div>
    `).join("");

    const nextBtn = $("btn-next-step");
    if (state.mode === "gala") {
      if (state.galaStep + 1 < state.galaQueue.length) {
        nextBtn.textContent = "➡️ Siguiente Prueba de la Gala";
        nextBtn.onclick = () => {
          state.galaStep++;
          launchTrial(state.galaQueue[state.galaStep]);
        };
      } else {
        nextBtn.textContent = "🏆 Votación del Público · Tapa de Alcantarilla";
        nextBtn.onclick = showFinale;
      }
    } else {
      nextBtn.textContent = "🔁 Repetir esta prueba";
      nextBtn.onclick = () => launchTrial(meta.id);
    }

    showScreen("screen-result");
    hostSay(earned >= 40 ? getPresenter().quipGood : getPresenter().quipBad);
  }

  function showFinale() {
    stopCurrentTrial();
    MR_AUDIO.playVictory();
    const voter = MR_DATA.audienceVoters[Math.floor(Math.random() * MR_DATA.audienceVoters.length)];
    const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
    const winner = sorted[0];

    $("fin-voter").textContent = `🎤 Persona del público elegida al azar: ${voter}`;
    $("fin-winner").textContent = `🏆 ¡${winner.toUpperCase()} GANA LA TAPA DE ALCANTARILLA!`;
    $("fin-scores").innerHTML = sorted.map((name, i) => `
      <div class="score-row ${i===0 ? "winner" : (name===state.cast[0]?"you":"")}">
        <span>${i===0 ? "👑 " : "#" + (i+1) + " "}${name}</span>
        <span style="color:var(--gold);">${state.scores[name] || 0} pts</span>
      </div>
    `).join("");

    showScreen("screen-finale");
    hostSay(`¡El público ha hablado! ${voter} entrega la Tapa de Alcantarilla a ${winner}! ¡A cantar y bailar todos!`);
  }

  function startGala() {
    buildCast();
    const others = MR_DATA.trials.filter(t => t.id !== "pendiente").map(t => t.id).sort(() => Math.random() - 0.5).slice(0, 4);
    // Teatro de Pendiente siempre en la gala como prueba estrella
    state.galaQueue = ["pendiente", ...others];
    state.galaStep = 0;
    state.mode = "gala";
    updateTopbar();
    launchTrial(state.galaQueue[0]);
  }

  // Init
  buildCast();
  renderLobby();
  updateTopbar();

  $("btn-enter").onclick = () => {
    MR_AUDIO.unlock();
    $("splash").classList.add("hidden");
    MR_AUDIO.playFanfare();
    setTimeout(() => MR_AUDIO.startShowMusic(), 1100);
    hostSay(getPresenter().greeting);
  };

  $("player-name").oninput = (e) => {
    state.playerName = e.target.value.trim() || "Ikeriano";
    state.cast[0] = state.playerName;
    state.scores[state.playerName] = state.scores[state.playerName] || 0;
    renderLobby();
  };

  $("btn-shuffle-cast").onclick = () => {
    buildCast();
    renderLobby();
    MR_AUDIO.playGood();
    toast("🎭 ¡Nuevo reparto de 7 cómicos listo!", true);
  };

  $("btn-start-gala").onclick = startGala;
  $("btn-quick-pendiente").onclick = () => { state.mode = "libre"; launchTrial("pendiente"); };
  $("btn-back-lobby").onclick = () => { stopCurrentTrial(); showScreen("screen-lobby"); MR_AUDIO.startShowMusic(); };
  $("btn-res-lobby").onclick = () => { showScreen("screen-lobby"); MR_AUDIO.startShowMusic(); };
  $("btn-fin-lobby").onclick = () => { showScreen("screen-lobby"); MR_AUDIO.startShowMusic(); };
  $("brand-home").onclick = () => { stopCurrentTrial(); showScreen("screen-lobby"); };

  $("btn-mute").onclick = () => {
    const next = !MR_AUDIO.isMuted();
    MR_AUDIO.setMuted(next);
    $("btn-mute").textContent = next ? "🔇 Sonido OFF" : "🔊 Sonido ON";
  };

  $("btn-voice").onclick = () => {
    const next = !MR_AUDIO.isVoiceOn();
    MR_AUDIO.setVoice(next);
    $("btn-voice").textContent = next ? "🎙️ Voz ON" : "🎙️ Voz OFF";
  };

  // Helper hooks for demo verification
  window.__ME_RESBALA = {
    enter: () => $("btn-enter").click(),
    launchTrial: (id) => { state.mode = "libre"; launchTrial(id); },
    startGala,
    showFinale,
    selectPresenter: (id) => { state.presenterId = id; renderLobby(); updateTopbar(); }
  };
})();
