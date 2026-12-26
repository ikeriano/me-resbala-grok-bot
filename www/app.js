/* Controlador Principal de Me Resbala v1.0 — Plató 3D Oficial + Emisión TV + Piper es_ES */
(() => {
  const STORAGE_KEY = "mr_v1_state";

  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  const saved = loadSaved();

  // Todas las opciones nuevas APAGADAS / NORMAL por defecto
  const state = {
    presenterId: saved.presenterId || "arturo",
    playerName: saved.playerName || "Ikeriano",
    cast: [],
    scores: {},
    mode: "libre", // gala | libre
    galaQueue: [],
    galaStep: 0,
    activeCleanup: null,
    laughLevel: 35,
    // Normas comunes (apagadas por defecto)
    tvBroadcast: true,
    shopEnabled: false,
    multiEnabled: false,
    multiPlayers: ["Ikeriano", "Silvia Abril"],
    multiTurnIdx: 0,
    specialId: "normal",
    quality3D: "light",
    coins: typeof saved.coins === "number" ? saved.coins : 150,
    ownedItems: Array.isArray(saved.ownedItems) ? saved.ownedItems : [],
    equippedAcc: saved.equippedAcc || ""
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        presenterId: state.presenterId,
        playerName: state.playerName,
        coins: state.coins,
        ownedItems: state.ownedItems,
        equippedAcc: state.equippedAcc
      }));
    } catch {}
  }

  const $ = (id) => document.getElementById(id);

  function getPresenter() {
    return MR_DATA.presenters.find((p) => p.id === state.presenterId) || MR_DATA.presenters[0];
  }

  function currentPlayerName() {
    if (state.multiEnabled && state.multiPlayers.length >= 2) {
      return state.multiPlayers[state.multiTurnIdx % state.multiPlayers.length];
    }
    return state.playerName || "Ikeriano";
  }

  function buildCast() {
    const basePlayers = state.multiEnabled && state.multiPlayers.length >= 2
      ? [...state.multiPlayers]
      : [state.playerName || "Ikeriano"];
    const need = Math.max(0, 7 - basePlayers.length);
    const others = [...MR_DATA.comedians]
      .filter((c) => !basePlayers.includes(c))
      .sort(() => Math.random() - 0.5)
      .slice(0, need);
    state.cast = [...basePlayers, ...others];
    state.scores = {};
    state.cast.forEach((c) => { state.scores[c] = 0; });
    renderCast();
    updateTopScore();
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const el = $(id);
    if (el) el.classList.add("active");
    if (window.MR_3D) {
      if (id === "screen-lobby") MR_3D.setCamera("lobby");
      else if (id === "screen-finale") MR_3D.setCamera("finale");
      else if (id === "screen-trials" || id === "screen-result") MR_3D.setCamera("stage");
    }
  }

  let toastT = null;
  function toast(msg, good = false) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "show" + (good ? " good" : "");
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.className = ""; }, 2300);
  }

  function hostSay(text, speakNow = true) {
    const p = getPresenter();
    if ($("host-avatar")) $("host-avatar").innerHTML = p.svg;
    if ($("host-name")) $("host-name").textContent = `${p.name} · ${p.era}`;
    if ($("host-text")) $("host-text").textContent = text;
    if (speakNow) MR_AUDIO.speak(text);
  }

  function updateTopScore() {
    const me = currentPlayerName();
    if ($("top-score")) $("top-score").textContent = `⭐ ${state.scores[me] || 0} pts`;
    if ($("top-coins")) {
      $("top-coins").style.display = state.shopEnabled ? "inline-flex" : "none";
      $("top-coins").textContent = `🪙 ${state.coins}`;
    }
    if ($("shop-balance")) $("shop-balance").textContent = `🪙 ${state.coins} monedas (sin dinero real)`;
  }

  function bumpLaugh(delta) {
    state.laughLevel = Math.max(15, Math.min(100, state.laughLevel + delta));
    const fill = $("laugh-fill");
    if (fill) fill.style.width = state.laughLevel + "%";
  }

  // === EMISIÓN TV (Hashtag + Autopromo + Mosca Oficial) ===
  let promoIdx = 0;
  function updateTvOverlay() {
    const wrap = $("tv-broadcast");
    if (wrap) wrap.classList.toggle("hidden", !state.tvBroadcast);
    const sp = (MR_DATA.specials || []).find((x) => x.id === state.specialId);
    if ($("tv-hashtag-text")) $("tv-hashtag-text").textContent = sp ? sp.hashtag : "#MeResbala";

    const img = $("tv-mosca-img");
    const la1 = $("tv-mosca-la1");
    if (img && la1) {
      if (state.presenterId === "lara") {
        img.src = "assets/mosca_telecinco.png";
        img.style.display = "block";
        la1.style.display = "none";
      } else if (state.presenterId === "yolanda") {
        img.style.display = "none";
        la1.style.display = "inline-block";
      } else {
        img.src = "assets/mosca_antena3.png";
        img.style.display = "block";
        la1.style.display = "none";
      }
    }
  }

  function rotateAutopromo() {
    const list = MR_DATA.autopromos || [];
    if (!list.length) return;
    const item = list[promoIdx % list.length];
    promoIdx++;
    if ($("tv-promo-tag")) $("tv-promo-tag").textContent = item.tag;
    if ($("tv-promo-title")) $("tv-promo-title").textContent = item.title;
  }
  setInterval(rotateAutopromo, 6500);

  // === RENDER PRESENTADORES, REPARTO Y PRUEBAS ===
  function renderPresenters() {
    const row = $("presenters-row");
    if (!row) return;
    row.innerHTML = MR_DATA.presenters.map((p) => `
      <button type="button" class="pres-pill ${p.id === state.presenterId ? "selected" : ""}" data-pres="${p.id}">
        🎙️ ${p.name}
      </button>
    `).join("");
    row.querySelectorAll("[data-pres]").forEach((btn) => {
      btn.onclick = () => {
        state.presenterId = btn.dataset.pres;
        persist();
        const p = getPresenter();
        if ($("top-presenter")) $("top-presenter").textContent = `🎙️ ${p.name}`;
        renderPresenters();
        updateTvOverlay();
        if (window.MR_3D) MR_3D.setPresenter(p.id);
        MR_AUDIO.sfxClick();
        hostSay(`¡Hola ${currentPlayerName()}! ${p.greeting}`);
      };
    });
  }

  function renderCast() {
    const box = $("cast-chips");
    if (!box) return;
    const activeNames = state.multiEnabled ? state.multiPlayers : [state.playerName || "Ikeriano"];
    box.innerHTML = state.cast.map((name) => {
      const isHuman = activeNames.includes(name);
      return `<span class="chip ${isHuman ? "you" : ""}">${isHuman ? "⭐ " : "🎭 "}${name} (${state.scores[name] || 0})</span>`;
    }).join("");
  }

  function renderTrials() {
    const grid = $("trials-grid");
    if (!grid) return;
    grid.innerHTML = MR_DATA.trials.map((t) => `
      <button type="button" class="trial-card ${t.star ? "star" : ""}" data-trial="${t.id}">
        <div class="trial-icon">${t.icon}</div>
        <div>
          <div class="trial-name">${t.name}</div>
          <div class="trial-tag">${t.tag}</div>
        </div>
      </button>
    `).join("");
    grid.querySelectorAll("[data-trial]").forEach((btn) => {
      btn.onclick = () => {
        MR_AUDIO.sfxClick();
        state.mode = "libre";
        launchTrialWithCurtain(btn.dataset.trial);
      };
    });
  }

  // === CORTINILLA / CABECERA ANIMADA ANTES DE CADA PRUEBA ===
  let curtainTimer = null;
  function launchTrialWithCurtain(trialId) {
    const tInfo = MR_DATA.trials.find((t) => t.id === trialId) || MR_DATA.trials[0];
    const cInfo = (MR_DATA.curtains && MR_DATA.curtains[trialId]) || {
      title: tInfo.name,
      sub: tInfo.tag,
      bg: "linear-gradient(135deg,#0c4a6e,#1d4ed8,#7c3aed)",
      badge: "PRUEBA OFICIAL"
    };

    const curtain = $("trial-curtain");
    curtain.style.background = cInfo.bg;
    $("curtain-badge").textContent = cInfo.badge;
    $("curtain-title").textContent = cInfo.title;
    $("curtain-sub").textContent = cInfo.sub;
    curtain.classList.add("show");

    MR_AUDIO.sfxCurtain();
    if (window.MR_3D) {
      MR_3D.setBanner(cInfo.title, cInfo.sub);
      MR_3D.react("applause");
    }

    const proceed = () => {
      clearTimeout(curtainTimer);
      curtain.classList.remove("show");
      startTrialNow(trialId);
    };

    $("btn-skip-curtain").onclick = proceed;
    clearTimeout(curtainTimer);
    curtainTimer = setTimeout(proceed, 2100);
  }

  function cleanupActiveTrial() {
    if (state.activeCleanup) {
      try {
        if (typeof state.activeCleanup === "function") state.activeCleanup();
        else if (typeof state.activeCleanup.run === "function") state.activeCleanup.run();
      } catch {}
      state.activeCleanup = null;
    }
  }

  function startTrialNow(trialId) {
    cleanupActiveTrial();
    const tInfo = MR_DATA.trials.find((t) => t.id === trialId);
    const fn = MR_GAMES[trialId];
    if (!tInfo || !fn) return;

    const activePlayer = currentPlayerName();
    state.laughLevel = 40;
    bumpLaugh(0);

    $("game-title").textContent = `${tInfo.icon} ${tInfo.name}`;
    $("game-mode-badge").textContent = state.mode === "gala"
      ? `🏆 Gala ${state.galaStep + 1}/${state.galaQueue.length} · ${activePlayer}`
      : `🎮 Libre · ${activePlayer}`;

    showScreen("screen-game");
    if (window.MR_3D) {
      MR_3D.setCamera(trialId === "pendiente" ? "pendiente" : "stage");
      MR_3D.setBanner(tInfo.name, `Juega ${activePlayer}`);
    }

    const stage = $("game-stage");
    stage.innerHTML = "";

    const ctx = {
      playerName: activePlayer,
      hostSay: (txt) => hostSay(txt),
      toast: (m, g) => toast(m, g),
      addScore: (pts) => {
        const bonus = state.ownedItems.includes("risa_extra") ? Math.round(pts * 0.15) : 0;
        state.scores[activePlayer] = Math.max(0, (state.scores[activePlayer] || 0) + pts + bonus);
        updateTopScore();
        bumpLaugh(pts > 0 ? 12 : -5);
      },
      cheatPenalty: () => {
        const p = getPresenter();
        state.scores[activePlayer] = Math.max(0, (state.scores[activePlayer] || 0) - 15);
        updateTopScore();
        MR_AUDIO.playBuzzer();
        hostSay(p.quipCheat);
        toast("⚠️ ¡Amonestación por trampa! -15 pts", false);
      },
      getPartner: () => {
        const others = state.cast.filter((c) => c !== activePlayer);
        return others[Math.floor(Math.random() * others.length)] || "Silvia Abril";
      },
      finishTrial: (earned, summary) => {
        cleanupActiveTrial();
        // Simular puntos de los demás cómicos del reparto
        state.cast.forEach((c) => {
          if (c !== activePlayer) {
            state.scores[c] = (state.scores[c] || 0) + Math.floor(20 + Math.random() * 65);
          }
        });
        // Recompensa en monedas si la tienda está activada
        const gainedCoins = Math.max(15, Math.round(earned * 0.6));
        if (state.shopEnabled) {
          state.coins += gainedCoins;
          persist();
          MR_AUDIO.sfxCoin();
        }
        if (state.ownedItems.includes("confeti_vip") && window.MR_3D) {
          MR_3D.react("win");
        }
        updateTopScore();
        renderCast();

        $("res-title").textContent = `${tInfo.icon} ¡${tInfo.name} completada por ${activePlayer}!`;
        $("res-summary").textContent = summary + (state.shopEnabled ? ` (+🪙 ${gainedCoins} monedas)` : "");

        const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
        $("res-scores").innerHTML = sorted.map((name, i) => `
          <div class="score-row ${name === activePlayer ? "you" : ""}">
            <span>#${i + 1} ${name}</span>
            <strong>${state.scores[name] || 0} pts</strong>
          </div>
        `).join("");

        if (state.multiEnabled) {
          state.multiTurnIdx = (state.multiTurnIdx + 1) % state.multiPlayers.length;
        }

        const nextBtn = $("btn-next-step");
        if (state.mode === "gala") {
          nextBtn.textContent = state.galaStep + 1 < state.galaQueue.length
            ? `➡️ Siguiente prueba (${state.galaStep + 2}/${state.galaQueue.length})`
            : "🏆 ¡IR A LA TAPA DE ALCANTARILLA!";
        } else {
          nextBtn.textContent = "🔄 Jugar otra vez";
        }
        nextBtn.dataset.lastTrial = trialId;

        showScreen("screen-result");
        MR_AUDIO.playApplause();
        const p = getPresenter();
        hostSay(`¡Bravo ${activePlayer}! Has sumado ${earned} puntos en ${tInfo.name}. ${p.quipGood}`);
      }
    };

    state.activeCleanup = fn(stage, ctx);
  }

  function showFinale() {
    showScreen("screen-finale");
    const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
    const winner = sorted[0];
    const voter = MR_DATA.audienceVoters[Math.floor(Math.random() * MR_DATA.audienceVoters.length)];

    $("fin-voter").textContent = `🗳️ Votación del público (${voter}):`;
    $("fin-winner").textContent = `🏆 ¡${winner.toUpperCase()} GANA LA TAPA DE ALCANTARILLA!`;
    $("fin-scores").innerHTML = sorted.map((name, i) => `
      <div class="score-row ${i === 0 ? "you" : ""}">
        <span>${i === 0 ? "👑" : "#" + (i + 1)} ${name}</span>
        <strong>${state.scores[name] || 0} pts</strong>
      </div>
    `).join("");

    MR_AUDIO.sfxFanfare();
    if (window.MR_3D) {
      MR_3D.setBanner("¡CAMPEÓN DE LA TAPA!", winner);
      MR_3D.react("win");
    }
    hostSay(`¡Y la Tapa de Alcantarilla de esta gala es para ${winner}! ¡Aplauso enorme del público!`);
  }

  // === MODALES (CHAT, MULTIJUGADOR, ESPECIALES, TIENDA GOSSIP HARBOR, AJUSTES) ===
  function openModal(id) {
    MR_AUDIO.sfxClick();
    const el = $(id);
    if (el) el.classList.add("open");
  }
  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.remove("open");
  }
  document.querySelectorAll("[data-close-modal]").forEach((b) => {
    b.onclick = () => closeModal(b.dataset.closeModal);
  });

  // 1. Chat con el Plató (texto o voz)
  function appendChat(who, text, isMe = false) {
    const log = $("chat-log");
    if (!log) return;
    const div = document.createElement("div");
    div.className = "chat-msg " + (isMe ? "me" : "bot");
    div.innerHTML = `<strong>${who}:</strong> ${text}`;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function sendChatMessage(raw) {
    const txt = String(raw || "").trim();
    if (!txt) return;
    const me = currentPlayerName();
    appendChat(me, txt, true);
    const p = getPresenter();
    const pool = (MR_DATA.chatReplies && MR_DATA.chatReplies[p.id]) || MR_DATA.chatReplies.arturo;
    const reply = pool[Math.floor(Math.random() * pool.length)].replace(/\{player\}/g, me);
    setTimeout(() => {
      appendChat(p.name, reply, false);
      hostSay(reply, true);
      if (window.MR_3D) MR_3D.react("laugh");
    }, 350);
  }

  // 2. Especiales Decorados (Normal por defecto)
  function renderSpecials() {
    const grid = $("specials-grid");
    if (!grid) return;
    grid.innerHTML = MR_DATA.specials.map((sp) => `
      <div class="special-item ${sp.id === state.specialId ? "active" : ""}">
        <div style="font-size:1.5rem;">${sp.icon} <strong>${sp.name}</strong></div>
        <div style="font-size:0.78rem;color:var(--muted);">${sp.desc}</div>
        <button type="button" class="btn" data-special="${sp.id}" style="padding:7px 10px;font-size:0.8rem;">
          ${sp.id === state.specialId ? "✅ Activo" : "Activar en el Plató 3D"}
        </button>
      </div>
    `).join("");
    grid.querySelectorAll("[data-special]").forEach((b) => {
      b.onclick = () => {
        state.specialId = b.dataset.special;
        const sp = MR_DATA.specials.find((x) => x.id === state.specialId);
        if (window.MR_3D) MR_3D.setSpecial(state.specialId);
        updateTvOverlay();
        $("btn-open-specials").textContent = `🎉 Especiales: ${sp ? sp.icon + " " + sp.name.split(" ")[0] : "Normal"} 🆕 INVENTADO`;
        renderSpecials();
        MR_AUDIO.sfxGood();
        toast(`Plató cambiado a ${sp ? sp.name : "Normal"}`, true);
      };
    });
  }

  // 3. Tienda de Monedas estilo Gossip Harbor (apagada por defecto, sin dinero real)
  function renderShop() {
    const grid = $("shop-grid");
    if (!grid) return;
    updateTopScore();
    grid.innerHTML = MR_DATA.shopItems.map((it) => {
      const owned = state.ownedItems.includes(it.id);
      const equipped = state.equippedAcc === it.id;
      return `
        <div class="shop-item ${owned ? "owned" : ""}">
          <div style="font-size:1.45rem;">${it.icon} <strong>${it.name}</strong></div>
          <div style="font-size:0.77rem;color:var(--muted);">${it.desc}</div>
          <button type="button" class="btn" data-shop-id="${it.id}" style="padding:7px 10px;font-size:0.8rem;">
            ${equipped ? "✅ Equipado en 3D" : owned ? (it.type === "acc" ? "👕 Equipar en 3D" : "✅ Activado") : `🪙 Canjear (${it.price})`}
          </button>
        </div>
      `;
    }).join("");
    grid.querySelectorAll("[data-shop-id]").forEach((b) => {
      b.onclick = () => {
        const it = MR_DATA.shopItems.find((x) => x.id === b.dataset.shopId);
        if (!it) return;
        const owned = state.ownedItems.includes(it.id);
        if (!owned) {
          if (state.coins < it.price) {
            MR_AUDIO.sfxBad();
            toast("¡Te faltan monedas! Juega pruebas para ganar más.", false);
            return;
          }
          state.coins -= it.price;
          state.ownedItems.push(it.id);
          MR_AUDIO.sfxCoin();
          toast(`🎉 ¡Desbloqueado ${it.name}!`, true);
        }
        if (it.type === "acc") {
          state.equippedAcc = it.id;
          if (window.MR_3D) MR_3D.setPlayerAccessory(it.id);
        }
        persist();
        renderShop();
      };
    });
  }

  // 4. Sincronización de toggles (todas las opciones nuevas apagadas por defecto)
  function syncSettingsUI() {
    const tvBtn = $("set-tv-mode");
    if (tvBtn) { tvBtn.textContent = state.tvBroadcast ? "ON" : "OFF"; tvBtn.classList.toggle("on", state.tvBroadcast); }

    const shBtn = $("set-shop-mode");
    if (shBtn) { shBtn.textContent = state.shopEnabled ? "ON" : "OFF"; shBtn.classList.toggle("on", state.shopEnabled); }
    if ($("btn-open-shop")) $("btn-open-shop").style.display = state.shopEnabled ? "inline-block" : "none";

    const mpBtn = $("set-multi-mode");
    const mpToggle = $("toggle-multi");
    if (mpBtn) { mpBtn.textContent = state.multiEnabled ? "ON" : "OFF"; mpBtn.classList.toggle("on", state.multiEnabled); }
    if (mpToggle) { mpToggle.textContent = state.multiEnabled ? "ON" : "OFF"; mpToggle.classList.toggle("on", state.multiEnabled); }
    if ($("btn-open-multi")) {
      $("btn-open-multi").textContent = `👥 Multijugador (${state.multiEnabled ? state.multiPlayers.length + "J ON" : "OFF"}) 🆕 INVENTADO`;
    }

    const qBtn = $("set-3d-quality");
    if (qBtn) {
      qBtn.textContent = state.quality3D === "high" ? "Alta" : "Ligera (Redmi A2)";
      qBtn.classList.toggle("on", state.quality3D === "light");
    }

    updateTvOverlay();
    updateTopScore();
  }

  // === EVENTOS PRINCIPALES ===
  $("btn-enter").onclick = () => {
    $("splash").style.display = "none";
    MR_AUDIO.startBgm(0.54);
    MR_AUDIO.sfxApplause();
    const p = getPresenter();
    hostSay(`¡Buenas noches, ${currentPlayerName()}! ${p.greeting}`);
  };

  $("brand-home").onclick = () => {
    cleanupActiveTrial();
    showScreen("screen-lobby");
    if (window.MR_3D) MR_3D.setBanner("ME RESBALA", "PLATÓ OFICIAL 3D");
  };

  $("btn-voice").onclick = () => {
    const next = !MR_AUDIO.isVoiceOn();
    MR_AUDIO.setVoiceOn(next);
    $("btn-voice").textContent = next ? "🎙️ Voz ON" : "🔇 Voz OFF";
  };

  $("btn-mute").onclick = () => {
    const next = !MR_AUDIO.isMuted();
    MR_AUDIO.setMuted(next);
    $("btn-mute").textContent = next ? "🔇 Sonido OFF" : "🔊 Sonido ON";
  };

  $("btn-settings").onclick = () => openModal("modal-settings");
  $("btn-open-trials").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-trials"); };
  $("btn-trials-back").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };
  $("btn-back-lobby").onclick = () => { cleanupActiveTrial(); showScreen("screen-lobby"); };
  $("btn-res-lobby").onclick = () => showScreen("screen-lobby");
  $("btn-fin-lobby").onclick = () => { buildCast(); showScreen("screen-lobby"); };

  $("btn-quick-pendiente").onclick = () => {
    state.mode = "libre";
    launchTrialWithCurtain("pendiente");
  };

  $("btn-start-gala").onclick = () => {
    buildCast();
    state.mode = "gala";
    const pool = MR_DATA.trials.filter((t) => t.id !== "pendiente").sort(() => Math.random() - 0.5).slice(0, 4);
    state.galaQueue = ["pendiente", ...pool.map((t) => t.id)];
    state.galaStep = 0;
    launchTrialWithCurtain(state.galaQueue[0]);
  };

  $("btn-next-step").onclick = () => {
    if (state.mode === "gala") {
      state.galaStep++;
      if (state.galaStep < state.galaQueue.length) {
        launchTrialWithCurtain(state.galaQueue[state.galaStep]);
      } else {
        showFinale();
      }
    } else {
      const last = $("btn-next-step").dataset.lastTrial || "pendiente";
      launchTrialWithCurtain(last);
    }
  };

  $("player-name").value = state.playerName;
  $("player-name").onchange = () => {
    state.playerName = $("player-name").value.trim() || "Ikeriano";
    persist();
    buildCast();
  };

  $("btn-say-name").onclick = () => {
    state.playerName = $("player-name").value.trim() || "Ikeriano";
    persist();
    buildCast();
    hostSay(`¡Un aplauso enorme en el plató de Me Resbala para ${state.playerName}!`);
    if (window.MR_3D) MR_3D.react("applause");
  };

  $("btn-shuffle-cast").onclick = () => {
    buildCast();
    MR_AUDIO.sfxClick();
    toast("🎭 Nuevo reparto de 7 cómicos listo", true);
  };

  // Extras
  $("btn-open-chat").onclick = () => {
    openModal("modal-chat");
    if (!$("chat-log").children.length) {
      appendChat(getPresenter().name, `¡Hola ${currentPlayerName()}! Escríbeme o háblame por el micro y te contesto aquí mismo en el plató.`, false);
    }
  };
  $("btn-chat-send").onclick = () => {
    sendChatMessage($("chat-input").value);
    $("chat-input").value = "";
  };
  $("chat-input").onkeydown = (e) => {
    if (e.key === "Enter") { sendChatMessage($("chat-input").value); $("chat-input").value = ""; }
  };
  $("btn-chat-mic").onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast("Escribe tu mensaje en el cuadro de texto", false); return; }
    const rec = new SR();
    rec.lang = "es-ES";
    rec.onresult = (ev) => {
      const said = ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
      if (said) sendChatMessage(said);
    };
    rec.start();
    toast("🎤 Escuchando en español...", true);
  };

  $("btn-open-multi").onclick = () => openModal("modal-multi");
  const toggleMultiFn = () => {
    state.multiEnabled = !state.multiEnabled;
    state.multiTurnIdx = 0;
    syncSettingsUI();
    buildCast();
  };
  $("toggle-multi").onclick = toggleMultiFn;
  $("set-multi-mode").onclick = toggleMultiFn;
  $("btn-save-multi").onclick = () => {
    const names = ["mp-1", "mp-2", "mp-3", "mp-4"]
      .map((id) => $(id).value.trim())
      .filter(Boolean);
    state.multiPlayers = names.length >= 2 ? names : ["Ikeriano", "Silvia Abril"];
    state.multiEnabled = true;
    state.multiTurnIdx = 0;
    syncSettingsUI();
    buildCast();
    closeModal("modal-multi");
    hostSay(`¡Modo multijugador activado! Bienvenidos al plató ${state.multiPlayers.join(", ")}.`);
  };

  $("btn-open-specials").onclick = () => { renderSpecials(); openModal("modal-specials"); };
  $("btn-open-shop").onclick = () => { renderShop(); openModal("modal-shop"); };

  $("set-tv-mode").onclick = () => { state.tvBroadcast = !state.tvBroadcast; syncSettingsUI(); };
  $("set-shop-mode").onclick = () => {
    state.shopEnabled = !state.shopEnabled;
    syncSettingsUI();
    if (state.shopEnabled) toast("🛍️ Tienda de Monedas activada (sin dinero real)", true);
  };
  $("set-3d-quality").onclick = () => {
    state.quality3D = state.quality3D === "light" ? "high" : "light";
    if (window.MR_3D) MR_3D.setQuality(state.quality3D);
    syncSettingsUI();
  };

  // Inicialización
  renderPresenters();
  renderTrials();
  buildCast();
  rotateAutopromo();
  syncSettingsUI();
  if (state.equippedAcc && window.MR_3D) MR_3D.setPlayerAccessory(state.equippedAcc);
})();
