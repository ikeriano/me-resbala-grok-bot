/* Pruebas extra jugables Me Resbala v1.0: ¿Está Consuelo? (A Oscuras) y Fotomímica Express */
(function () {
  if (!window.MR_GAMES) return;
  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

  MR_GAMES.consuelo = function startConsuelo(stage, ctx) {
    let roundIdx = 0;
    let score = 0;
    let found = 0;
    let traps = 0;
    let finished = false;
    const rounds = shuffle(MR_DATA.consueloRounds);

    function render() {
      if (finished) return;
      if (roundIdx >= rounds.length) {
        finished = true;
        ctx.finishTrial(score, `Encontraste ${found}/${rounds.length} objetos a oscuras (${traps} tropiezos cómicos).`);
        return;
      }
      const r = rounds[roundIdx];
      const items = shuffle(r.items);
      stage.innerHTML = `
        <div class="trial-bar">
          <span class="pill">🔦 Sala ${roundIdx + 1}/${rounds.length}: ${r.room}</span>
          <span class="pill gold">⭐ ${score} pts</span>
        </div>
        <div class="trial-prompt"><strong>Misión a oscuras:</strong> ${r.mission}</div>
        <div class="dark-grid" id="consuelo-grid">
          ${items.map((it, idx) => `
            <button type="button" class="dark-tile" data-idx="${idx}">
              <span class="dark-mask">❓</span>
              <span class="dark-reveal" style="display:none;">${it.emoji}<small>${it.label}</small></span>
            </button>
          `).join("")}
        </div>
        <div id="consuelo-msg" class="trial-feedback">Toca las zonas oscuras con tu linterna para buscar el objetivo.</div>
      `;

      const grid = stage.querySelector("#consuelo-grid");
      const msg = stage.querySelector("#consuelo-msg");
      let locked = false;

      grid.querySelectorAll(".dark-tile").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked || btn.classList.contains("revealed")) return;
          const it = items[Number(btn.dataset.idx)];
          btn.classList.add("revealed");
          btn.querySelector(".dark-mask").style.display = "none";
          btn.querySelector(".dark-reveal").style.display = "flex";

          if (it.target) {
            locked = true;
            found++;
            score += 35;
            ctx.addScore(35);
            btn.classList.add("good");
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            msg.textContent = `🎉 ¡Lo encontraste! ${it.emoji} ${it.label} (+35 pts)`;
            ctx.toast("🎉 ¡Objetivo encontrado!", true);
            setTimeout(() => { roundIdx++; render(); }, 950);
          } else if (it.trap) {
            traps++;
            btn.classList.add("bad");
            MR_AUDIO.playSlip();
            MR_AUDIO.playLaugh();
            msg.textContent = `💥 ¡AY! Pisaste ${it.emoji} ${it.label} a oscuras. ¡El público se parte de risa!`;
            ctx.toast("💥 ¡Tropiezo a oscuras!", false);
          } else {
            score += 5;
            ctx.addScore(5);
            MR_AUDIO.sfxClick();
            msg.textContent = `🔦 Tocaste ${it.emoji} ${it.label}... ¡sigue buscando!`;
          }
        });
      });
    }

    ctx.hostSay("¡Luces fuera! Arranca ¿Está Consuelo? Encuentra los objetos a oscuras sin tropezar.");
    render();
    return { run() { finished = true; } };
  };

  MR_GAMES.fotomimica = function startFotomimica(stage, ctx) {
    let idx = 0;
    let score = 0;
    let hits = 0;
    let timeLeft = 32;
    let finished = false;
    const rounds = shuffle(MR_DATA.fotomimicaRounds).slice(0, 5);

    const timer = setInterval(() => {
      if (finished) return;
      timeLeft--;
      const tEl = stage.querySelector("#fm-time");
      if (tEl) tEl.textContent = `⏱️ ${timeLeft}s`;
      if (timeLeft <= 0) {
        finished = true;
        clearInterval(timer);
        ctx.finishTrial(score, `Acertaste ${hits}/${rounds.length} poses de Fotomímica Express.`);
      }
    }, 1000);

    function render() {
      if (finished) return;
      if (idx >= rounds.length) {
        finished = true;
        clearInterval(timer);
        ctx.addScore(timeLeft);
        ctx.finishTrial(score + timeLeft, `¡Pleno de reflejos! ${hits}/${rounds.length} aciertos (+${timeLeft} bonus tiempo).`);
        return;
      }
      const r = rounds[idx];
      const opts = shuffle(r.options);
      stage.innerHTML = `
        <div class="trial-bar">
          <span class="pill">📸 Foto ${idx + 1}/${rounds.length}</span>
          <span class="pill" id="fm-time">⏱️ ${timeLeft}s</span>
          <span class="pill gold">⭐ ${score} pts</span>
        </div>
        <div class="mimic-card">
          <div class="mimic-pose">${r.pose}</div>
          <div class="mimic-clue">${r.clue}</div>
        </div>
        <div class="options-grid">
          ${opts.map((o) => `<button type="button" class="opt-btn">${o}</button>`).join("")}
        </div>
      `;
      stage.querySelectorAll(".opt-btn").forEach((b) => {
        b.addEventListener("click", () => {
          if (finished) return;
          if (b.textContent === r.answer) {
            hits++;
            score += 25;
            ctx.addScore(25);
            b.classList.add("good");
            MR_AUDIO.playGood();
            ctx.toast("✅ ¡Clavado! +25 pts", true);
          } else {
            b.classList.add("bad");
            MR_AUDIO.playBuzzer();
            MR_AUDIO.playLaugh();
            ctx.toast("❌ ¡Casi! Era: " + r.answer, false);
          }
          setTimeout(() => { idx++; render(); }, 650);
        });
      });
    }

    ctx.hostSay("¡Flash y acción! Adivina qué escena está imitando el cómico en Fotomímica Express.");
    render();
    return { run() { finished = true; clearInterval(timer); } };
  };

  function liveButtons(stage, title, prompt, options, onPick) {
    stage.innerHTML = `
      <div class="pill gold" style="margin-bottom:4px;">${title}</div>
      <div style="color:#fff;font-weight:800;font-size:11px;text-shadow:0 1px 3px #000;margin-bottom:4px;">${prompt}</div>
      <div class="choices-grid">${options.map((o,i)=>`<button class="choice-btn" data-i="${i}" type="button">${o}</button>`).join("")}</div>`;
    stage.querySelectorAll(".choice-btn").forEach((b) => { b.onclick = () => onPick(Number(b.dataset.i), b); });
  }

  MR_GAMES.mansion = function startMansion(stage, ctx) {
    if (window.MR_3D) { MR_3D.setCamera("stage"); MR_3D.setScreenText("LA MANSIÓN DE SHIN LU", "CÁMARA DE INFRARROJOS"); }
    const items = [
      { ask: "Arturo pide: encuentra el jarrón robado", opts: ["Ir a la izquierda", "Abrir el armario", "Mirar bajo la mesa", "Subir la escalera"], ok: 1 },
      { ask: "Arturo pide: encuentra la corona", opts: ["Detrás de la cortina", "Dentro del piano", "En la chimenea", "Bajo la alfombra"], ok: 2 },
      { ask: "¡Los secuaces de Shin Lu se acercan!", opts: ["Esconderse", "Correr a la puerta", "Coger la linterna", "Quedarse quieto"], ok: 0 }
    ];
    let i = 0, score = 0;
    function render() {
      if (i >= items.length) { ctx.finishTrial(score, "¡Saliste de la Mansión de Shin Lu!"); return; }
      const r = items[i];
      liveButtons(stage, "🏚️ Mansión " + (i+1) + "/3", r.ask, r.opts, (k, b) => {
        if (k === r.ok) { score += 40; ctx.addScore(40); MR_AUDIO.playGood(); MR_AUDIO.playApplause(); if (window.MR_3D) MR_3D.cheer(1.2); ctx.toast("✅ ¡Objeto encontrado! +40", true); }
        else { MR_AUDIO.playLaugh(); if (window.MR_3D) MR_3D.react("laugh"); ctx.toast("👻 ¡Un secuaz te asusta!", false); ctx.hostSay("¡Cuidado, que Shin Lu anda cerca!"); }
        i++; setTimeout(render, 700);
      });
    }
    ctx.hostSay("¡Entráis en la Mansión de Shin Lu! No veis nada, pero el público lo ve todo con infrarrojos.");
    render();
    return { run() {} };
  };

  MR_GAMES.dibujodromo = function startDibu(stage, ctx) {
    if (window.MR_3D) { MR_3D.setCamera("stage"); MR_3D.setScreenText("DIBUJÓDROMO", "CINTA DE CORRER"); }
    const rounds = [
      { draw: "El compañero dibuja algo redondo con rayos", opts: ["El sol", "Una pizza", "Un reloj", "Una rueda"], ok: 0 },
      { draw: "Dibuja un animal con trompa mientras corre", opts: ["Un perro", "Un elefante", "Un ratón", "Un caballo"], ok: 1 },
      { draw: "Dibuja algo que vuela y tiene alas", opts: ["Un avión", "Un pez", "Una silla", "Un zapato"], ok: 0 }
    ];
    let i = 0, score = 0;
    function render() {
      if (i >= rounds.length) { ctx.finishTrial(score, "¡Fin del Dibujódromo!"); return; }
      const r = rounds[i];
      liveButtons(stage, "🏃 Dibujódromo " + (i+1) + "/3", r.draw, r.opts, (k) => {
        if (k === r.ok) { score += 35; ctx.addScore(35); MR_AUDIO.playGood(); if (window.MR_3D) MR_3D.cheer(1); ctx.toast("✅ ¡Adivinado en la cinta! +35", true); }
        else { MR_AUDIO.playLaugh(); ctx.toast("😅 ¡La cinta acelera y el dibujo sale torcido!", false); }
        i++; setTimeout(render, 700);
      });
    }
    ctx.hostSay("¡Al Dibujódromo! Uno dibuja y el otro adivina, los dos en la cinta de correr.");
    render();
    return { run() {} };
  };

  MR_GAMES.canta = function startCanta(stage, ctx) {
    if (window.MR_3D) { MR_3D.setCamera("stage"); MR_3D.setScreenText("¡CÓMO TE CANTA EL TEMA!", "8 PALABRAS"); }
    const words = ["LUNA", "CORAZÓN", "BAILAR", "NOCHE", "VERANO", "AMOR", "FIESTA", "CANCIÓN"];
    let used = [];
    let score = 0;
    function render() {
      if (used.length >= words.length) { ctx.finishTrial(score, "¡Cantaste el tema con las 8 palabras!"); return; }
      const left = words.filter(w => !used.includes(w));
      liveButtons(stage, "🎤 Palabras usadas: " + used.length + "/8", "Elige la palabra que canta ahora el cómico en el plató", left, (k) => {
        used.push(left[k]);
        score += 15; ctx.addScore(15);
        MR_AUDIO.playGood();
        if (window.MR_3D) MR_3D.cheer(0.8);
        ctx.hostSay("¡" + left[k] + "! Sigue la canción.");
        setTimeout(render, 450);
      });
    }
    ctx.hostSay("¡Cómo te canta el tema! Cada cómico usa una palabra de la pantalla.");
    render();
    return { run() {} };
  };

})();
