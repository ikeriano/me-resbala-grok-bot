/* Controlador Principal de Me Resbala v1.1 — Estilo ¡Ahora Caigo! 3D + Plató Oficial + Piper es_ES */
(() => {
  const STORAGE_KEY = "mr_v11_state";
  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  }
  const saved = loadSaved();

  // Todas las opciones extra INVENTADAS empiezan APAGADAS / NORMAL por defecto
  const state = {
    presenterId: saved.presenterId || "arturo",
    playerName: saved.playerName || "Ikeriano",
    cast: [],
    scores: {},
    mode: "libre",
    galaQueue: [],
    galaStep: 0,
    activeCleanup: null,
    laughLevel: 35,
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
    if (window.MR_3D && MR_3D.setCastNames) MR_3D.setCastNames(state.cast);
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const el = $(id);
    if (el) el.classList.add("active");
    if (window.MR_3D) {
      if (id === "screen-lobby") {
        MR_3D.setCamera("lobby");
        MR_3D.showOfficialLogo();
      } else if (id === "screen-finale") {
        MR_3D.setCamera("finale");
      } else if (id === "screen-explore") {
        MR_3D.setCamera("explore");
        MR_3D.showOfficialLogo();
      } else if (id === "screen-trials" || id === "screen-result") {
        MR_3D.setCamera("stage");
      }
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

  let bubbleTimer = null;
  function hostSay(text, speakNow = true) {
    const p = getPresenter();
    if ($("host-name")) $("host-name").textContent = `${p.name} · ${p.era}`;
    if ($("host-text")) $("host-text").textContent = text;
    const bub = $("host-bubble");
    if (bub) {
      bub.style.display = "block";
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => { bub.style.display = "none"; }, 4800);
    }
    if (window.MR_3D && MR_3D.hostTalk) MR_3D.hostTalk();
    if (speakNow && window.MR_AUDIO) MR_AUDIO.speak(text, p);
  }

  function updateTopScore() {
    const me = currentPlayerName();
    if ($("top-score")) $("top-score").textContent = `⭐ ${state.scores[me] || 0} pts`;
    if ($("top-coins")) {
      $("top-coins").style.display = state.shopEnabled ? "inline-flex" : "none";
      $("top-coins").textContent = `🪙 ${state.coins}`;
    }
    if ($("shop-balance")) $("shop-balance").textContent = `🪙 ${state.coins} monedas`;
    const p = getPresenter();
    if ($("top-presenter")) $("top-presenter").textContent = `🎙️ ${p.name} · ${p.era.split(" (")[0]}`;
  }

  function bumpLaugh(delta) {
    state.laughLevel = Math.max(8, Math.min(100, state.laughLevel + delta));
    const fill = $("laugh-fill");
    if (fill) fill.style.width = state.laughLevel + "%";
  }

  // === EMISIÓN TV (HASHTAG + AUTOPROMO + MOSCA OFICIAL) ===
  let promoIdx = 0;
  function updateTvOverlay() {
    const box = $("tv-broadcast");
    if (box) box.classList.toggle("hidden", !state.tvBroadcast);
    const sp = (MR_DATA.specials || []).find((s) => s.id === state.specialId);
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
        la1.style.display = "flex";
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

  // === RENDER PRESENTADORES, REPARTO Y 10 PRUEBAS ===
  function renderPresenters() {
    const row = $("presenters-row");
    if (!row) return;
    row.innerHTML = MR_DATA.presenters.map((p) => `
      <button type="button" class="mbtn ${p.id === state.presenterId ? "gold" : "blue"}" data-pres="${p.id}">
        <span class="mico">🎙️</span>
        <span class="mtxt"><b>${p.name}</b><small>${p.era}</small></span>
      </button>
    `).join("");
    row.querySelectorAll("[data-pres]").forEach((btn) => {
      btn.onclick = () => {
        state.presenterId = btn.dataset.pres;
        persist();
        const p = getPresenter();
        renderPresenters();
        updateTopScore();
        updateTvOverlay();
        if (window.MR_3D) MR_3D.setHost(p.id);
        MR_AUDIO.sfxClick();
        closeModal("modal-hosts");
        hostSay(`¡Hola ${currentPlayerName()}! ${p.greeting}`);
      };
    });
  }

  function renderCast() {
    const activeNames = state.multiEnabled ? state.multiPlayers : [state.playerName || "Ikeriano"];
    const html = state.cast.map((name, i) => {
      const isHuman = activeNames.includes(name);
      return `<span class="chip ${isHuman ? "you" : ""}">${i + 1}. ${isHuman ? "⭐ " : "🎭 "}${name} (${state.scores[name] || 0})</span>`;
    }).join("");
    if ($("cast-chips")) $("cast-chips").innerHTML = html;
    if ($("modal-cast-list")) $("modal-cast-list").innerHTML = html;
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

  // === CORTINILLA OFICIAL ===
  let curtainTimer = null;
  function launchTrialWithCurtain(trialId) {
    const tInfo = MR_DATA.trials.find((t) => t.id === trialId) || MR_DATA.trials[0];
    const cInfo = (MR_DATA.curtains && MR_DATA.curtains[trialId]) || {
      title: tInfo.name, sub: tInfo.tag, badge: "PRUEBA OFICIAL"
    };
    const curtain = $("trial-curtain");
    $("curtain-badge").textContent = cInfo.badge || "PRUEBA OFICIAL";
    $("curtain-title").textContent = cInfo.title;
    $("curtain-sub").textContent = cInfo.sub;
    curtain.classList.add("show");

    MR_AUDIO.sfxCurtain();
    if (window.MR_3D) {
      MR_3D.setScreenText(cInfo.title, cInfo.sub);
      MR_3D.cheer(1.2);
    }

    const proceed = () => {
      clearTimeout(curtainTimer);
      curtain.classList.remove("show");
      startTrialNow(trialId);
    };
    $("btn-skip-curtain").onclick = proceed;
    clearTimeout(curtainTimer);
    curtainTimer = setTimeout(proceed, 1800);
  }

  function cleanupActiveTrial() {
    if (state.activeCleanup) {
      try {
        if (typeof state.activeCleanup === "function") state.activeCleanup();
        else if (typeof state.activeCleanup.run === "function") state.activeCleanup.run();
      } catch {}
      state.activeCleanup = null;
    }
    if (window.MR_3D) {
      MR_3D.setBasculante(false);
      MR_3D.resetLeftScreen();
    }
  }

  function startTrialNow(trialId) {
    cleanupActiveTrial();
    const tInfo = MR_DATA.trials.find((t) => t.id === trialId);
    const fn = MR_GAMES[trialId];
    if (!tInfo || !fn) return;

    const activePlayer = currentPlayerName();
    state.laughLevel = 42;
    bumpLaugh(0);

    $("game-title").textContent = `${tInfo.icon} ${tInfo.name}`;
    $("game-mode-badge").textContent = state.mode === "gala"
      ? `🏆 Gala (${state.galaStep + 1}/${state.galaQueue.length}) · ${activePlayer}`
      : `🎮 Libre · ${activePlayer}`;

    document.body.dataset.trial = trialId;
    const stage = $("game-stage");
    stage.innerHTML = "";
    showScreen("screen-game");

    if (window.MR_3D) {
      if (trialId === "pendiente") MR_3D.setCamera("pendiente");
      else if (trialId === "corrientes") MR_3D.setCamera("corrientes");
      else if (trialId === "alfabody") { MR_3D.setCamera("alfabody"); if (MR_3D.showAlfabody) MR_3D.showAlfabody("A"); }
      else MR_3D.setCamera("stage");
      MR_3D.setScreenText(tInfo.name, `JUEGA ${activePlayer.toUpperCase()}`);
    }

    let trialEarned = 0;
    const ctx = {
      playerName: activePlayer,
      presenter: getPresenter(),
      getPartner: () => {
        const others = state.cast.filter((c) => c !== activePlayer);
        return others[Math.floor(Math.random() * others.length)] || "El Monaguillo";
      },
      hostSay: (txt, speak = true) => hostSay(txt, speak),
      say: (txt) => hostSay(txt, true),
      toast,
      addScore: (pts) => {
        const d = Math.round(pts || 0);
        trialEarned = Math.max(0, trialEarned + d);
        state.scores[activePlayer] = (state.scores[activePlayer] || 0) + d;
        updateTopScore();
        bumpLaugh(d >= 0 ? 12 : -8);
        if (window.MR_3D && d > 0) MR_3D.cheer(0.9);
      },
      cheatPenalty: () => {
        bumpLaugh(-18);
        MR_AUDIO.sfxBoo();
        hostSay(getPresenter().quipCheat);
        toast("🚨 ¡AMONESTACIÓN POR TRAMPA! (-10 pts)", false);
      },
      laugh: (d) => { bumpLaugh(d); if (window.MR_3D && d > 0) MR_3D.cheer(0.9); },
      finishTrial: (summary) => finishTrial(tInfo, trialEarned, summary, activePlayer),
      onFinish: (pts, summary) => finishTrial(tInfo, pts ?? trialEarned, summary, activePlayer)
    };

    state.activeCleanup = fn(stage, ctx);
  }

  function finishTrial(tInfo, pts, summary, activePlayer) {
    cleanupActiveTrial();
    const earned = Math.max(0, Math.round(pts || 0));
    state.scores[activePlayer] = (state.scores[activePlayer] || 0) + earned;
    state.cast.forEach((c) => {
      if (c !== activePlayer) state.scores[c] = (state.scores[c] || 0) + 15 + Math.floor(Math.random() * 45);
    });
    if (state.shopEnabled) {
      state.coins += Math.max(10, Math.round(earned * 0.6));
      persist();
    }
    if (state.multiEnabled) state.multiTurnIdx++;

    updateTopScore();
    renderCast();

    const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
    $("res-title").textContent = `${tInfo.icon} ${tInfo.name} — ¡Terminada!`;
    $("res-points").textContent = `+${earned} pts para ${activePlayer}`;
    $("res-comment").textContent = summary || getPresenter().quipGood;
    $("res-ranking").innerHTML = sorted.map((c, idx) => `
      <div class="rank-row ${c === activePlayer ? "me" : ""}">
        <span>#${idx + 1} ${c}</span><strong>${state.scores[c] || 0} pts</strong>
      </div>
    `).join("");

    const nextBtn = $("btn-res-next");
    if (state.mode === "gala") {
      state.galaStep++;
      nextBtn.querySelector("b").textContent = state.galaStep < state.galaQueue.length ? "Siguiente Prueba" : "🏆 Gran Final (La Tapa)";
      nextBtn.onclick = () => {
        MR_AUDIO.sfxClick();
        if (state.galaStep < state.galaQueue.length) launchTrialWithCurtain(state.galaQueue[state.galaStep]);
        else showFinale();
      };
    } else {
      nextBtn.querySelector("b").textContent = "Jugar otra vez";
      nextBtn.onclick = () => { MR_AUDIO.sfxClick(); launchTrialWithCurtain(tInfo.id); };
    }

    showScreen("screen-result");
    MR_AUDIO.sfxApplause();
    hostSay(earned >= 40 ? getPresenter().quipGood : getPresenter().quipBad);
  }

  function showFinale() {
    const sorted = [...state.cast].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
    const winner = sorted[0] || currentPlayerName();
    $("finale-winner").textContent = `¡GANADOR: ${winner.toUpperCase()}!`;
    $("finale-desc").textContent = `Un espectador elegido al azar del público entrega la Tapa de Alcantarilla a ${winner}.`;
    $("finale-ranking").innerHTML = sorted.map((c, idx) => `
      <div class="rank-row ${idx === 0 ? "me" : ""}">
        <span>${idx === 0 ? "🏆 " : "#" + (idx + 1) + " "}${c}</span><strong>${state.scores[c] || 0} pts</strong>
      </div>
    `).join("");
    showScreen("screen-finale");
    MR_AUDIO.sfxApplause();
    if (window.MR_3D) {
      MR_3D.setScreenText("¡CAMPEÓN DE LA TAPA!", winner);
      MR_3D.cheer(1.6);
    }
    hostSay(`¡Y la Tapa de Alcantarilla de esta gala es para ${winner}! ¡Aplauso enorme del público!`);
  }

  // === MODALES ===
  function openModal(id) { MR_AUDIO.sfxClick(); const el = $(id); if (el) el.classList.add("open"); }
  function closeModal(id) { const el = $(id); if (el) el.classList.remove("open"); }

  function appendChat(who, text) {
    const feed = $("chat-feed");
    if (!feed) return;
    const d = document.createElement("div");
    d.style.marginBottom = "5px";
    d.innerHTML = `<strong style="color:#facc15;">${who}:</strong> ${text}`;
    feed.appendChild(d);
    feed.scrollTop = feed.scrollHeight;
  }

  function renderSpecials() {
    const grid = $("specials-grid");
    if (!grid) return;
    grid.innerHTML = MR_DATA.specials.map((sp) => `
      <button type="button" class="mbtn ${sp.id === state.specialId ? "gold" : "blue"}" data-special="${sp.id}">
        <span class="mico">${sp.icon}</span>
        <span class="mtxt"><b>${sp.name}</b><small>${sp.desc}</small></span>
      </button>
    `).join("");
    grid.querySelectorAll("[data-special]").forEach((b) => {
      b.onclick = () => {
        state.specialId = b.dataset.special;
        const sp = MR_DATA.specials.find((x) => x.id === state.specialId);
        if (window.MR_3D) MR_3D.setSpecial(state.specialId);
        updateTvOverlay();
        const btnSp = $("btn-open-specials");
        if (btnSp) btnSp.querySelector("b").innerHTML = `Especiales: ${sp ? sp.name.split(" ")[0] : "Normal"} <span class="inv-tag">🆕 INVENTADO</span>`;
        renderSpecials();
        MR_AUDIO.sfxGood();
        toast(`Plató cambiado a ${sp ? sp.name : "Normal"}`, true);
      };
    });
  }

  function renderMulti() {
    const list = $("multi-list");
    if (list) {
      list.innerHTML = state.multiPlayers.map((n, i) => `
        <span class="ac-mini-pill gold">${i + 1}. ${n} ${state.multiPlayers.length > 2 ? `<button data-rm-mp="${i}" style="background:none;border:none;color:#fff;cursor:pointer;">✖</button>` : ""}</span>
      `).join("");
      list.querySelectorAll("[data-rm-mp]").forEach((b) => {
        b.onclick = () => {
          state.multiPlayers.splice(Number(b.dataset.rmMp), 1);
          buildCast();
          renderMulti();
        };
      });
    }
    if ($("tog-multi")) $("tog-multi").textContent = state.multiEnabled ? "ON" : "OFF";
    const btnMp = $("btn-open-multi");
    if (btnMp) btnMp.querySelector("b").innerHTML = `Multijugador (${state.multiEnabled ? state.multiPlayers.length + "J ON" : "OFF"}) <span class="inv-tag">🆕 INVENTADO</span>`;
  }

  function renderShop() {
    const grid = $("shop-grid");
    if (!grid) return;
    updateTopScore();
    grid.innerHTML = MR_DATA.shopItems.map((it) => {
      const owned = state.ownedItems.includes(it.id);
      return `
        <div style="background:rgba(15,23,42,0.85);border:1.5px solid ${owned ? "#4ade80" : "#60a5fa"};border-radius:12px;padding:8px;text-align:center;">
          <div style="font-size:22px;">${it.icon}</div>
          <div style="font:900 12px Arial,sans-serif;margin:3px 0;">${it.name}</div>
          <button type="button" class="ac-btn-pill ${owned ? "" : "gold"}" data-shop-id="${it.id}" style="width:100%;margin-top:4px;">
            ${owned ? "✅ Tuyo" : "🪙 " + it.price}
          </button>
        </div>
      `;
    }).join("");
    grid.querySelectorAll("[data-shop-id]").forEach((b) => {
      b.onclick = () => {
        const it = MR_DATA.shopItems.find((x) => x.id === b.dataset.shopId);
        if (!it || state.ownedItems.includes(it.id)) return;
        if (state.coins < it.price) { MR_AUDIO.sfxBad(); toast("¡Te faltan monedas! Abre el cofre gratis o juega.", false); return; }
        state.coins -= it.price;
        state.ownedItems.push(it.id);
        persist();
        MR_AUDIO.sfxCoin();
        renderShop();
        toast(`¡Desbloqueado ${it.name}!`, true);
      };
    });
  }

  function syncSettingsUI() {
    if ($("tog-tv")) $("tog-tv").textContent = state.tvBroadcast ? "ON" : "OFF";
    if ($("tog-quality")) $("tog-quality").textContent = state.quality3D === "high" ? "Alta" : "Ligera";
    if ($("tog-shop")) $("tog-shop").textContent = state.shopEnabled ? "ON" : "OFF";
    if ($("btn-open-shop")) $("btn-open-shop").style.display = state.shopEnabled ? "flex" : "none";
    updateTvOverlay();
    updateTopScore();
    renderMulti();
  }

  // === JOYSTICK VIRTUAL PARA MODO EXPLORAR PLATÓ 3D ===
  const joy = $("joy");
  const joyKnob = $("joyKnob");
  if (joy && joyKnob) {
    let jActive = false;
    const updateJoy = (e) => {
      const r = joy.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const maxR = 34;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.left = (32 + dx) + "px";
      joyKnob.style.top = (32 + dy) + "px";
      if (window.MR_3D && MR_3D.setExploreJoy) MR_3D.setExploreJoy(dx / maxR, dy / maxR);
    };
    joy.addEventListener("pointerdown", (e) => { jActive = true; joy.setPointerCapture(e.pointerId); updateJoy(e); });
    joy.addEventListener("pointermove", (e) => { if (jActive) updateJoy(e); });
    const endJoy = () => {
      jActive = false;
      joyKnob.style.left = "32px"; joyKnob.style.top = "32px";
      if (window.MR_3D && MR_3D.setExploreJoy) MR_3D.setExploreJoy(0, 0);
    };
    joy.addEventListener("pointerup", endJoy);
    joy.addEventListener("pointercancel", endJoy);
  }

  // === EVENTOS PRINCIPALES ===
  function enterStudio() {
    const sp = $("splash");
    if (sp && !sp.classList.contains("hide")) {
      sp.classList.add("hide");
      showScreen("screen-lobby");
      setTimeout(() => { sp.style.display = "none"; }, 360);
      MR_AUDIO.startBgm(0.5);
      MR_AUDIO.sfxApplause();
      if (window.MR_3D) {
        MR_3D.setCamera("lobby");
        MR_3D.showOfficialLogo();
        MR_3D.cheer(1.2);
      }
      const p = getPresenter();
      hostSay(`¡Buenas noches, ${currentPlayerName()}! ${p.greeting}`);
    }
  }
  $("splash").onclick = enterStudio;
  $("btn-enter").onclick = (e) => { e.stopPropagation(); enterStudio(); };

  $("btn-start-gala").onclick = () => {
    MR_AUDIO.sfxClick();
    state.mode = "gala";
    const others = MR_DATA.trials.filter((t) => t.id !== "pendiente" && t.id !== "corrientes").sort(() => Math.random() - 0.5).slice(0, 3).map((t) => t.id);
    state.galaQueue = ["pendiente", "corrientes", ...others];
    state.galaStep = 0;
    buildCast();
    launchTrialWithCurtain(state.galaQueue[0]);
  };
  $("btn-quick-pendiente").onclick = () => { MR_AUDIO.sfxClick(); state.mode = "libre"; launchTrialWithCurtain("pendiente"); };
  $("btn-quick-corrientes").onclick = () => { MR_AUDIO.sfxClick(); state.mode = "libre"; launchTrialWithCurtain("corrientes"); };
  $("btn-open-trials").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-trials"); };
  $("btn-trials-back").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };
  $("btn-open-explore").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-explore"); };

  $("btn-exp-plato").onclick = () => { if (window.MR_3D) MR_3D.setCamera("lobby"); };
  $("btn-exp-pend").onclick = () => { if (window.MR_3D) MR_3D.setCamera("pendiente"); };
  $("btn-exp-silla").onclick = () => { if (window.MR_3D) MR_3D.setCamera("corrientes"); };
  $("btn-exp-host").onclick = () => { if (window.MR_3D) MR_3D.setCamera("host"); };
  $("btn-exp-back").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };

  $("btn-back-lobby").onclick = () => { cleanupActiveTrial(); MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };
  $("btn-res-lobby").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };
  $("btn-finale-lobby").onclick = () => { MR_AUDIO.sfxClick(); showScreen("screen-lobby"); };
  $("btn-finale-again").onclick = () => { $("btn-start-gala").click(); };

  $("btn-open-hosts").onclick = () => openModal("modal-hosts");
  $("btn-close-hosts").onclick = () => closeModal("modal-hosts");
  $("btn-open-cast").onclick = () => openModal("modal-cast");
  $("btn-close-cast").onclick = () => closeModal("modal-cast");
  $("btn-settings").onclick = () => openModal("modal-settings");
  $("btn-close-settings").onclick = () => closeModal("modal-settings");
  $("btn-open-chat").onclick = () => openModal("modal-chat");
  $("btn-close-chat").onclick = () => closeModal("modal-chat");
  $("btn-open-multi").onclick = () => openModal("modal-multi");
  $("btn-close-multi").onclick = () => closeModal("modal-multi");
  $("btn-open-specials").onclick = () => openModal("modal-specials");
  $("btn-close-specials").onclick = () => closeModal("modal-specials");
  $("btn-open-shop").onclick = () => { renderShop(); openModal("modal-shop"); };
  $("btn-close-shop").onclick = () => closeModal("modal-shop");

  $("player-name").value = state.playerName;
  $("player-name").oninput = (e) => {
    state.playerName = e.target.value.trim() || "Ikeriano";
    persist();
    buildCast();
  };
  $("btn-say-name").onclick = () => {
    const nm = $("player-name").value.trim() || "Ikeriano";
    state.playerName = nm;
    persist();
    buildCast();
    hostSay(`¡Un aplauso gigante en el plató de Me Resbala para ${nm}!`);
  };
  $("btn-shuffle-cast").onclick = () => {
    MR_AUDIO.sfxClick();
    buildCast();
    toast("¡Nuevo reparto de 7 cómicos listo!", true);
  };

  $("btn-voice").onclick = () => {
    const on = MR_AUDIO.toggleVoice();
    $("btn-voice").textContent = on ? "🎙️ Voz ON" : "🎙️ OFF";
  };
  $("btn-mute").onclick = () => {
    const m = MR_AUDIO.toggleMute();
    $("btn-mute").textContent = m ? "🔇 OFF" : "🔊 ON";
  };

  $("tog-tv").onclick = () => { state.tvBroadcast = !state.tvBroadcast; syncSettingsUI(); };
  $("tog-quality").onclick = () => {
    state.quality3D = state.quality3D === "light" ? "high" : "light";
    if (window.MR_3D) MR_3D.setQuality(state.quality3D);
    syncSettingsUI();
  };
  $("tog-shop").onclick = () => { state.shopEnabled = !state.shopEnabled; syncSettingsUI(); };
  $("btn-test-voice").onclick = () => hostSay(`¡Hola ${currentPlayerName()}! Voz española oficial de Me Resbala lista en directo.`);

  $("btn-chat-send").onclick = () => {
    const inp = $("chat-input");
    const txt = (inp.value || "").trim();
    if (!txt) return;
    inp.value = "";
    appendChat(currentPlayerName(), txt);
    const p = getPresenter();
    const pool = (MR_DATA.chatReplies && MR_DATA.chatReplies[p.id]) || ["¡Qué crack eres, {player}!"];
    const reply = pool[Math.floor(Math.random() * pool.length)].replace(/\{player\}/g, currentPlayerName());
    setTimeout(() => { appendChat(p.name, reply); hostSay(reply); }, 300);
  };
  $("chat-photo").onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      if (window.MR_3D && MR_3D.showChatPhotoOnScreen) MR_3D.showChatPhotoOnScreen(rd.result, `FOTO DE ${currentPlayerName().toUpperCase()}`);
      toast("¡Foto puesta en la pantalla gigante del plató!", true);
      closeModal("modal-chat");
    };
    rd.readAsDataURL(f);
  };
  $("btn-chat-reset-led").onclick = () => {
    if (window.MR_3D) MR_3D.showOfficialLogo();
    toast("Logo oficial restaurado en la pantalla del plató", true);
  };

  $("tog-multi").onclick = () => { state.multiEnabled = !state.multiEnabled; buildCast(); syncSettingsUI(); };
  $("btn-multi-add").onclick = () => {
    const v = ($("multi-new-name").value || "").trim();
    if (!v || state.multiPlayers.length >= 4) return;
    state.multiPlayers.push(v);
    $("multi-new-name").value = "";
    buildCast();
    renderMulti();
  };

  $("btn-free-chest").onclick = () => {
    state.coins += 60;
    persist();
    MR_AUDIO.sfxCoin();
    renderShop();
    toast("🎁 ¡+60 monedas gratis!", true);
  };

  // === ARRANQUE ===
  renderPresenters();
  renderTrials();
  renderSpecials();
  buildCast();
  syncSettingsUI();
  rotateAutopromo();
  if (window.MR_3D) {
    MR_3D.setHost(state.presenterId);
    MR_3D.setCamera("splash");
  }
})();
