// Las 8 pruebas oficiales jugables de Me Resbala
window.MR_GAMES = (() => {
  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

  function cleanupRegistry() {
    const cleanups = [];
    return {
      add(fn) { cleanups.push(fn); },
      run() {
        while (cleanups.length) {
          try { cleanups.pop()(); } catch {}
        }
      }
    };
  }

  // 1. TEATRO DE PENDIENTE (22,5° + Modo Basculante)
  function startPendiente(stage, ctx) {
    const reg = cleanupRegistry();
    let setIdx = Math.floor(Math.random() * MR_DATA.pendienteSets.length);
    let basculante = false;
    let timeLeft = 35;
    let score = 0;
    let slips = 0;
    let orderIdx = 0;
    let holdProgress = 0;
    let finished = false;

    const getSet = () => MR_DATA.pendienteSets[setIdx];

    stage.innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <select id="pd-set" class="text-input" style="padding:6px 10px;font-size:0.85rem;flex:none;">
            ${MR_DATA.pendienteSets.map((s, i) => `<option value="${i}" ${i===setIdx?"selected":""}>${s.name}</option>`).join("")}
          </select>
          <button id="pd-basc" class="icon-btn" type="button">⚖️ Basculante: OFF</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="pill gold" id="pd-angle">📐 22,5°</span>
          <span class="pill" id="pd-time">⏱️ 35s</span>
        </div>
      </div>
      <div class="pill" id="pd-order" style="width:100%;justify-content:center;border-color:var(--gold);background:rgba(217,119,6,0.22);margin-bottom:8px;font-size:0.95rem;">
        🎬 Orden: ${getSet().orders[0].text}
      </div>
      <div class="canvas-wrap"><canvas id="pd-canvas" width="900" height="380"></canvas></div>
      <div class="touch-controls">
        <button class="ctrl-btn" id="pd-left" type="button">⬅️ IZQUIERDA</button>
        <button class="ctrl-btn" id="pd-grab" type="button">✋ AGARRARSE</button>
        <button class="ctrl-btn" id="pd-right" type="button">DERECHA ➡️</button>
      </div>
    `;

    const canvas = stage.querySelector("#pd-canvas");
    const c2d = canvas.getContext("2d");
    const setSel = stage.querySelector("#pd-set");
    const bascBtn = stage.querySelector("#pd-basc");
    const angleEl = stage.querySelector("#pd-angle");
    const timeEl = stage.querySelector("#pd-time");
    const orderEl = stage.querySelector("#pd-order");

    setSel.onchange = () => {
      setIdx = Number(setSel.value);
      orderIdx = 0;
      orderEl.textContent = "🎬 Orden: " + getSet().orders[0].text;
      ctx.hostSay("¡Cambiamos de decorado! Bienvenidos a " + getSet().name + ".");
    };

    bascBtn.onclick = () => {
      basculante = !basculante;
      bascBtn.textContent = basculante ? "⚖️ Basculante: ON" : "⚖️ Basculante: OFF";
      bascBtn.classList.toggle("active", basculante);
      ctx.hostSay(basculante ? "¡Activamos el Teatro Basculante de la tercera temporada!" : "Volvemos a los 22,5 grados fijos.");
    };

    const keys = { left: false, right: false, grab: false };
    const bindHold = (btn, prop) => {
      const on = (e) => { e.preventDefault(); keys[prop] = true; btn.classList.add("pressed"); };
      const off = (e) => { e.preventDefault(); keys[prop] = false; btn.classList.remove("pressed"); };
      btn.addEventListener("pointerdown", on);
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointerleave", off);
      btn.addEventListener("pointercancel", off);
    };
    bindHold(stage.querySelector("#pd-left"), "left");
    bindHold(stage.querySelector("#pd-right"), "right");
    bindHold(stage.querySelector("#pd-grab"), "grab");

    const onKey = (down) => (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = down;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = down;
      if (e.key === " " || e.key === "ArrowUp") keys.grab = down;
    };
    const kd = onKey(true), ku = onKey(false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    reg.add(() => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); });

    // Player physics on slope x in [0.08, 0.92] (0 = left/low end when +22.5°)
    let px = 0.55;
    let vx = 0;
    let elapsed = 0;
    let slipCooldown = 0;

    ctx.hostSay("¡Empieza el Teatro de Pendiente a 22,5 grados! " + getSet().orders[0].text);

    const timer = setInterval(() => {
      if (finished) return;
      timeLeft--;
      timeEl.textContent = "⏱️ " + timeLeft + "s";
      if (timeLeft <= 5 && timeLeft > 0) MR_AUDIO.playTick();
      if (timeLeft <= 0) {
        finished = true;
        ctx.finishTrial(score, `¡Teatro de Pendiente completado! Órdenes cumplidas y ${slips} resbalones.`);
      }
    }, 1000);
    reg.add(() => clearInterval(timer));

    let raf = 0;
    let lastT = performance.now();
    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      elapsed += dt;
      if (slipCooldown > 0) slipCooldown -= dt;

      // Angle: +22.5° means right side is higher, gravity pulls left (-x)
      const deg = basculante ? Math.sin(elapsed * 0.85) * 22.5 : 22.5;
      angleEl.textContent = `📐 ${deg.toFixed(1).replace(".", ",")}°`;
      const rad = (deg * Math.PI) / 180;

      // Gravity along slope
      const gravity = -Math.sin(rad) * 1.15;
      const moveForce = (keys.right ? 0.95 : 0) - (keys.left ? 0.95 : 0);
      const friction = keys.grab ? 0.80 : 0.93;
      vx += (gravity + moveForce) * dt;
      vx *= Math.pow(friction, dt * 60);
      px += vx * dt;

      // Slip hit at bottom wall
      const lowEdge = deg >= 0 ? 0.08 : 0.92;
      if ((deg >= 0 && px <= 0.08) || (deg < 0 && px >= 0.92)) {
        px = lowEdge;
        if (Math.abs(vx) > 0.14 && slipCooldown <= 0) {
          slips++;
          slipCooldown = 1.4;
          MR_AUDIO.playSlip();
          MR_AUDIO.playLaugh();
          ctx.toast("💥 ¡RESBALÓN! Finge normalidad...", false);
        }
        vx = 0;
      }
      if (px < 0.08) { px = 0.08; vx = 0; }
      if (px > 0.92) { px = 0.92; vx = 0; }

      // Check objective prop
      const curSet = getSet();
      const curOrder = curSet.orders[orderIdx % curSet.orders.length];
      const targetProp = curSet.props[curOrder.target];
      if (Math.abs(px - targetProp.x) < 0.08) {
        holdProgress += dt * 1.25;
        if (holdProgress >= 1) {
          holdProgress = 0;
          score += 35;
          ctx.addScore(35);
          MR_AUDIO.playGood();
          MR_AUDIO.playApplause();
          orderIdx++;
          const nextOrder = curSet.orders[orderIdx % curSet.orders.length];
          orderEl.textContent = "🎬 Orden: " + nextOrder.text;
          ctx.toast("👏 +35 pts ¡Qué naturalidad!", true);
          ctx.hostSay(nextOrder.text);
        }
      } else {
        holdProgress = Math.max(0, holdProgress - dt * 0.6);
      }

      // Draw Tilted Room
      const W = canvas.width, H = canvas.height;
      if (window.MR_3D && MR_3D.setPendienteActor) MR_3D.setPendienteActor(px, (slips > 0 && slipCooldown > 0.05) || (!keys.grab && vx < -0.04), getSet().wall, getSet().floor);
      if (window.MR_3D && MR_3D.setBasculante) MR_3D.setBasculante(basculante);
      c2d.clearRect(0, 0, W, H);
      c2d.fillStyle = "#061028";
      c2d.fillRect(0, 0, W, H);

      // Studio spotlights
      c2d.save();
      const grd = c2d.createRadialGradient(W * 0.5, 20, 10, W * 0.5, 160, 420);
      grd.addColorStop(0, "rgba(56,189,248,0.28)");
      grd.addColorStop(1, "rgba(6,16,40,0)");
      c2d.fillStyle = grd;
      c2d.fillRect(0, 0, W, H);
      c2d.restore();

      c2d.save();
      c2d.translate(W / 2, H * 0.68);
      c2d.rotate(-rad); // negative canvas angle raises right side!

      const rw = 590, rh = 180;
      // Back wall
      c2d.fillStyle = curSet.wall;
      c2d.fillRect(-rw / 2, -rh, rw, rh);
      c2d.strokeStyle = curSet.accent;
      c2d.lineWidth = 6;
      c2d.strokeRect(-rw / 2, -rh, rw, rh);

      // Title plaque on wall
      c2d.fillStyle = curSet.accent;
      c2d.fillRect(-130, -rh + 12, 260, 28);
      c2d.fillStyle = "#fff";
      c2d.font = "bold 15px system-ui";
      c2d.textAlign = "center";
      c2d.fillText(curSet.name.toUpperCase(), 0, -rh + 31);

      // Floor strip
      c2d.fillStyle = curSet.floor;
      c2d.fillRect(-rw / 2, -16, rw, 28);

      // Draw Props
      curSet.props.forEach((p, idx) => {
        const xPos = -rw / 2 + p.x * rw;
        const isTarget = idx === curOrder.target;
        if (isTarget) {
          c2d.fillStyle = "rgba(250, 204, 21, 0.35)";
          c2d.beginPath();
          c2d.arc(xPos, -48, 38, 0, Math.PI * 2);
          c2d.fill();
          // Progress ring
          if (holdProgress > 0) {
            c2d.strokeStyle = "#22c55e";
            c2d.lineWidth = 6;
            c2d.beginPath();
            c2d.arc(xPos, -48, 42, -Math.PI / 2, -Math.PI / 2 + holdProgress * Math.PI * 2);
            c2d.stroke();
          }
        }
        c2d.font = "38px system-ui";
        c2d.textAlign = "center";
        c2d.fillText(p.icon, xPos, -36);
        c2d.fillStyle = "#0f172a";
        c2d.font = "bold 13px system-ui";
        c2d.fillText(p.label, xPos, -18);
      });

      // Draw Player Comedian
      const cx = -rw / 2 + px * rw;
      const lean = Math.max(-0.4, Math.min(0.4, vx * 1.4));
      c2d.save();
      c2d.translate(cx, -18);
      c2d.rotate(lean);
      // Legs
      c2d.strokeStyle = "#1e293b";
      c2d.lineWidth = 7;
      c2d.lineCap = "round";
      c2d.beginPath(); c2d.moveTo(-6, -24); c2d.lineTo(-12, 0); c2d.moveTo(6, -24); c2d.lineTo(12, 0); c2d.stroke();
      // Torso
      c2d.fillStyle = keys.grab ? "#f59e0b" : "#0284c7";
      c2d.fillRect(-13, -58, 26, 36);
      // Arms waving for balance
      const wave = Math.sin(elapsed * 12) * 8;
      c2d.strokeStyle = "#f4c49c";
      c2d.lineWidth = 6;
      c2d.beginPath();
      c2d.moveTo(-13, -50); c2d.lineTo(-28, -42 + wave);
      c2d.moveTo(13, -50); c2d.lineTo(28, -42 - wave);
      c2d.stroke();
      // Head
      c2d.fillStyle = "#f4c49c";
      c2d.beginPath(); c2d.arc(0, -72, 15, 0, Math.PI * 2); c2d.fill();
      c2d.fillStyle = "#0f172a";
      c2d.beginPath(); c2d.arc(-5, -74, 2.2, 0, Math.PI * 2); c2d.arc(5, -74, 2.2, 0, Math.PI * 2); c2d.fill();
      // Name badge
      c2d.fillStyle = "rgba(5,11,30,0.85)";
      c2d.fillRect(-44, -108, 88, 19);
      c2d.fillStyle = "#facc15";
      c2d.font = "bold 12px system-ui";
      c2d.textAlign = "center";
      c2d.fillText(ctx.playerName.slice(0, 12), 0, -94);
      c2d.restore();

      c2d.restore();

      // Floor indicator
      c2d.fillStyle = "rgba(255,255,255,0.65)";
      c2d.font = "bold 13px system-ui";
      c2d.textAlign = "left";
      c2d.fillText("Mantente sobre el objeto brillante para cumplir la orden sin resbalar", 14, H - 12);

      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    reg.add(() => cancelAnimationFrame(raf));
    return reg;
  }

  // 2. PALABRAS CORRIENTES (Silla eléctrica + 12 prohibidas)
  function startCorrientes(stage, ctx) {
    if (window.MR_3D) MR_3D.setCamera('corrientes');
    const reg = cleanupRegistry();
    const rounds = shuffle(MR_DATA.corrientesRounds);
    let idx = 0;
    let score = 0;
    let shocks = 0;
    let handsOn = true;
    const partner = ctx.getPartner();

    function render() {
      if (idx >= rounds.length) {
        ctx.finishTrial(score, `¡Terminó Palabras Corrientes! Recibiste ${shocks} calambrazos de la silla.`);
        return;
      }
      const r = rounds[idx];
      if (window.MR_3D && MR_3D.setCorrientesBoard) MR_3D.setCorrientesBoard(r.word, r.forbidden, null);
      let band = document.getElementById("pc-band");
      if (!band) {
        band = document.createElement("div");
        band.id = "pc-band";
        (document.getElementById("screen-game") || document.body).appendChild(band);
      }
      band.innerHTML = "<b>⚡ " + r.word + "</b><span>" + r.forbidden.join(" · ") + "</span>";
      
      const opts = shuffle(r.options);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <span class="pill gold">⚡ Palabra ${idx + 1}/${rounds.length}: <strong style="font-size:1.1rem;color:#fff;">${r.word}</strong></span>
          <span class="pill">🤝 Compañero: ${partner}</span>
          <span class="pill" style="border-color:var(--red);color:#fca5a5;">⚡ Descargas: ${shocks}</span>
        </div>
        <div class="forbidden-box">
          <div class="forbidden-title">🚫 12 PALABRAS PROHIBIDAS (¡Si dices una, calambrazo!)</div>
          <div class="forbidden-tags">${r.forbidden.map(w => `<span class="ftag">${w}</span>`).join("")}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0;flex-wrap:wrap;">
          <div class="pill" style="border-color:${handsOn ? "var(--green)" : "var(--red)"};">
            🪑 Silla Eléctrica · ${handsOn ? "✋ Manos en el reposabrazos" : "⚠️ ¡MANOS LEVANTADAS!"}
          </div>
          <button id="pc-cheat" class="icon-btn danger" type="button">🙌 Soltar reposabrazos (Trampa)</button>
        </div>
        <div style="font-weight:800;font-size:0.92rem;color:var(--cyan);margin-top:4px;">Elige la pista limpia para que ${partner} adivine "${r.word}":</div>
        <div class="choices-grid" id="pc-opts">
          ${opts.map((o, i) => `<button class="choice-btn" data-i="${i}" type="button">💬 ${o.text}</button>`).join("")}
        </div>
      `;

      stage.querySelector("#pc-cheat").onclick = () => {
        handsOn = false;
        shocks++;
        stage.classList.remove("shocking");
        void stage.offsetWidth;
        stage.classList.add("shocking");
        MR_AUDIO.playShock();
        if (window.MR_3D && MR_3D.triggerShock) MR_3D.triggerShock();
        ctx.cheatPenalty("¡Soltaste las manos del reposabrazos! ¡BZZZT! ¡Calambrazo y amonestación!");
        setTimeout(() => { handsOn = true; }, 900);
      };

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          const o = opts[Number(btn.dataset.i)];
          if (o.ok) {
            btn.classList.add("correct");
            score += 40;
            ctx.addScore(40);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.toast(`✅ ¡${partner} gritó "${r.word}"! +40 pts`, true);
            ctx.hostSay(`¡Limpiísimo! ${partner} acertó ${r.word} sin ni una chispa.`);
            idx++;
            setTimeout(render, 850);
          } else {
            btn.classList.add("wrong");
            shocks++;
            stage.classList.remove("shocking");
            void stage.offsetWidth;
            stage.classList.add("shocking");
            MR_AUDIO.playShock();
        if (window.MR_3D && MR_3D.triggerShock) MR_3D.triggerShock();
            ctx.toast(`⚡ ¡BZZZT! ${o.reason} — ¡Que se siente el presentador!`, false);
            ctx.hostSay("¡Botón rojo! ¡Calambrazo al canto! " + o.reason);
          }
        };
      });
    }

    ctx.hostSay("¡Siéntate en la silla de Palabras Corrientes y no sueltes los reposabrazos!");
    render();
    return reg;
  }

  // 3. GIROS LINGÜÍSTICOS (Silla giratoria)
  function startGiros(stage, ctx) {
    const reg = cleanupRegistry();
    const rounds = shuffle(MR_DATA.girosRounds);
    let idx = 0, score = 0, spins = 0;

    function render() {
      if (idx >= rounds.length) {
        ctx.finishTrial(score, `¡Fin de Giros Lingüísticos! Diste ${spins} vueltas en la silla.`);
        return;
      }
      const r = rounds[idx];
      const opts = shuffle(r.options);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="pill gold">🌀 Concepto ${idx+1}/${rounds.length}: <strong style="color:#fff;">${r.word}</strong></span>
          <span class="pill">💫 Vueltas dadas: ${spins}</span>
        </div>
        <div style="display:flex;align-items:center;gap:14px;margin:6px 0;">
          <div id="gl-chair" style="font-size:3rem;width:76px;height:76px;border-radius:50%;background:rgba(56,189,248,0.18);border:2px solid var(--cyan);display:grid;place-items:center;flex-shrink:0;">🪑</div>
          <div class="forbidden-box" style="flex:1;margin:0;">
            <div class="forbidden-title">🚫 PALABRAS PROHIBIDAS</div>
            <div class="forbidden-tags">${r.forbidden.map(w => `<span class="ftag">${w}</span>`).join("")}</div>
          </div>
        </div>
        <div class="choices-grid">
          ${opts.map((o, i) => `<button class="choice-btn" data-i="${i}" type="button">🗣️ ${o.text}</button>`).join("")}
        </div>
      `;

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          const o = opts[Number(btn.dataset.i)];
          if (o.ok) {
            btn.classList.add("correct");
            score += 40;
            ctx.addScore(40);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.toast("👏 ¡Acertado sin marearte! +40 pts", true);
            idx++;
            setTimeout(render, 800);
          } else {
            btn.classList.add("wrong");
            spins++;
            const chair = stage.querySelector("#gl-chair");
            chair.classList.remove("spinning");
            void chair.offsetWidth;
            chair.classList.add("spinning");
            MR_AUDIO.playSpin();
            MR_AUDIO.playLaugh();
            ctx.toast("🌀 ¡A girar la rueda! ¡Qué mareo!", false);
            ctx.hostSay("¡Uy, se te escapó una prohibida! ¡A girar la silla!");
          }
        };
      });
    }

    ctx.hostSay("¡Bienvenidos a Giros Lingüísticos! Si dices una prohibida, ¡giro la rueda!");
    render();
    return reg;
  }

  // 4. ENTREVISTA DE ALTURA (Letra prohibida + Arnés al techo)
  function startAltura(stage, ctx) {
    const reg = cleanupRegistry();
    const qs = shuffle(MR_DATA.alturaQuestions);
    let idx = 0, score = 0, heightM = 1;

    function render() {
      if (idx >= qs.length) {
        ctx.finishTrial(score, `¡Entrevista de Altura superada! Acabaste colgado a ${heightM} metros del suelo.`);
        return;
      }
      const q = qs[idx];
      const opts = shuffle(q.options);
      const pct = Math.min(100, (heightM / 12) * 100);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <span class="pill" style="border-color:var(--red);background:rgba(185,28,28,0.45);font-size:1.05rem;">🚫 LETRA PROHIBIDA: <strong style="color:var(--gold);font-size:1.25rem;">${q.letter}</strong></span>
          <span class="pill gold">🪢 Altura del arnés: ${heightM} m / 12 m</span>
        </div>
        <div class="meter-track" style="margin-bottom:10px;"><div class="meter-fill" style="width:${pct}%"></div></div>
        <div class="panel" style="margin-bottom:8px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--cyan);font-weight:800;">PREGUNTA ${idx+1} DE ${qs.length}</div>
          <div style="font-size:1.18rem;font-weight:900;margin-top:4px;">"${q.q}"</div>
        </div>
        <div class="choices-grid">
          ${opts.map((o, i) => `<button class="choice-btn" data-i="${i}" type="button">🎙️ ${o.text}</button>`).join("")}
        </div>
      `;

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          const o = opts[Number(btn.dataset.i)];
          if (o.ok) {
            btn.classList.add("correct");
            score += 35;
            ctx.addScore(35);
            MR_AUDIO.playGood();
            ctx.toast(`✅ ¡Sin la letra "${q.letter}"! +35 pts`, true);
            idx++;
            setTimeout(render, 750);
          } else {
            btn.classList.add("wrong");
            heightM = Math.min(12, heightM + 3);
            MR_AUDIO.playBuzzer();
            MR_AUDIO.playLaugh();
            ctx.toast(`🪢 ¡Tenía la letra "${q.letter}"! ¡Sube a ${heightM} metros!`, false);
            ctx.hostSay(`¡Tenía la letra ${q.letter}! ¡Grúa, súbelo hasta los ${heightM} metros!`);
            idx++;
            setTimeout(render, 950);
          }
        };
      });
    }

    ctx.hostSay("¡Enganchados al arnés! Responde sin usar la letra prohibida o subes al techo del plató.");
    render();
    return reg;
  }

  // 5. TRANSMISIÓN IMPOSIBLE (Teléfono escacharrado de mímica con el plató real)
  function startTransmision(stage, ctx) {
    const reg = cleanupRegistry();
    const sb = document.getElementById("studio-bg"); if (sb) sb.classList.add("transmision-mode");
    reg.add(() => { const sb2 = document.getElementById("studio-bg"); if (sb2) sb2.classList.remove("transmision-mode"); });

    const rounds = shuffle(MR_DATA.transmisionRounds).slice(0, 3);
    let idx = 0, score = 0;

    function render() {
      if (idx >= rounds.length) {
        ctx.finishTrial(score, "¡Transmisión Imposible completada con los 7 cómicos en fila!");
        return;
      }
      const r = rounds[idx];
      const opts = shuffle([r.answer, ...r.decoys]);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="pill gold">🎭 Refrán ${idx+1}/${rounds.length} · Teléfono de Mímica</span>
          <span class="pill">👥 7 cómicos en fila en el plató</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:10px;">
          ${r.chain.map(step => `
            <div class="panel" style="padding:10px;text-align:center;">
              <div style="font-size:0.76rem;color:var(--cyan);font-weight:800;">${step.who}</div>
              <div style="font-size:1.7rem;margin-top:4px;letter-spacing:3px;">${step.mime}</div>
            </div>
          `).join("")}
        </div>
        <div style="font-weight:800;color:var(--gold);margin-bottom:4px;">Eres el primero de la fila: ¿qué refrán popular español te han transmitido?</div>
        <div class="choices-grid">
          ${opts.map((txt, i) => `<button class="choice-btn" data-txt="${encodeURIComponent(txt)}" type="button">🗣️ "${txt}"</button>`).join("")}
        </div>
      `;

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          const picked = decodeURIComponent(btn.dataset.txt);
          if (picked === r.answer) {
            btn.classList.add("correct");
            score += 45;
            ctx.addScore(45);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.toast("👏 ¡Clavado! +45 pts", true);
            ctx.hostSay("¡Exacto! " + r.answer + ". ¡Vaya transmisión!");
          } else {
            btn.classList.add("wrong");
            MR_AUDIO.playBuzzer();
            MR_AUDIO.playLaugh();
            ctx.toast(`😂 Era: "${r.answer}"`, false);
            ctx.hostSay("¡Casi! El refrán era: " + r.answer);
          }
          idx++;
          setTimeout(render, 1000);
        };
      });
    }

    ctx.hostSay("¡Todos en fila sobre el plató! Llega Transmisión Imposible, adivina el refrán por los gestos.");
    render();
    return reg;
  }

  // 6. ALFABODY (Plano cenital en Canvas 2D)
  function startAlfabody(stage, ctx) {
    const reg = cleanupRegistry();
    const rounds = shuffle(MR_DATA.alfabodyWords).slice(0, 3);
    let idx = 0, score = 0;

    function drawBodyLetter(c2d, ch, cx, cy, size) {
      c2d.save();
      c2d.translate(cx, cy);
      c2d.strokeStyle = "#f8fafc";
      c2d.lineWidth = 10;
      c2d.lineCap = "round";
      c2d.lineJoin = "round";
      const s = size * 0.42;
      const drawStroke = (pts) => {
        c2d.beginPath();
        pts.forEach(([x, y], i) => i === 0 ? c2d.moveTo(x * s, y * s) : c2d.lineTo(x * s, y * s));
        c2d.stroke();
        // Comedian head at first point
        c2d.fillStyle = "#facc15";
        c2d.beginPath();
        c2d.arc(pts[0][0] * s, pts[0][1] * s, 9, 0, Math.PI * 2);
        c2d.fill();
      };
      const map = {
        S: [[[0.7,-0.9],[-0.6,-0.9],[-0.6,0],[0.6,0],[0.6,0.9],[-0.7,0.9]]],
        O: [[[-0.6,-0.9],[0.6,-0.9],[0.6,0.9],[-0.6,0.9],[-0.6,-0.9]]],
        L: [[[-0.6,-0.9],[-0.6,0.9],[0.7,0.9]]],
        T: [[[-0.8,-0.9],[0.8,-0.9]], [[0,-0.9],[0,0.9]]],
        A: [[[-0.7,0.9],[0,-0.9],[0.7,0.9]], [[-0.4,0.15],[0.4,0.15]]],
        P: [[[-0.6,0.9],[-0.6,-0.9],[0.5,-0.9],[0.5,0],[-0.6,0]]],
        R: [[[-0.6,0.9],[-0.6,-0.9],[0.5,-0.9],[0.5,0],[-0.6,0]], [[0,0],[0.65,0.9]]],
        I: [[[0,-0.9],[0,0.9]]],
        H: [[[-0.6,-0.9],[-0.6,0.9]], [[0.6,-0.9],[0.6,0.9]], [[-0.6,0],[0.6,0]]],
        U: [[[-0.6,-0.9],[-0.6,0.9],[0.6,0.9],[0.6,-0.9]]],
        M: [[[-0.7,0.9],[-0.7,-0.9],[0,0.1],[0.7,-0.9],[0.7,0.9]]]
      };
      (map[ch] || map.O).forEach(drawStroke);
      c2d.restore();
    }

    function render() {
      if (idx >= rounds.length) {
        ctx.finishTrial(score, "¡Alfabody terminado! Vaya contorsionistas tenemos hoy en plató.");
        return;
      }
      const r = rounds[idx];
      const opts = shuffle([r.word, ...r.decoys]);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="pill gold">🤸 Alfabody ${idx+1}/${rounds.length} · PLANO CENITAL</span>
          <span class="pill">💡 Pista: ${r.hint}</span>
        </div>
        <div class="canvas-wrap"><canvas id="ab-canvas" width="840" height="230"></canvas></div>
        <div class="choices-grid">
          ${opts.map(w => `<button class="choice-btn" data-w="${w}" type="button" style="text-align:center;font-size:1.15rem;">${w}</button>`).join("")}
        </div>
      `;

      const canvas = stage.querySelector("#ab-canvas");
      const c2d = canvas.getContext("2d");
      c2d.fillStyle = "#0b2254";
      c2d.fillRect(0, 0, canvas.width, canvas.height);
      c2d.strokeStyle = "rgba(56,189,248,0.45)";
      c2d.lineWidth = 4;
      c2d.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
      c2d.fillStyle = "rgba(250,204,21,0.85)";
      c2d.font = "bold 13px system-ui";
      c2d.fillText("● CÁMARA CENITAL EN DIRECTO", 26, 36);

      const letters = r.word.split("");
      const spacing = (canvas.width - 100) / letters.length;
      letters.forEach((ch, i) => {
        drawBodyLetter(c2d, ch, 50 + spacing * (i + 0.5), 132, Math.min(130, spacing * 0.85));
      });

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.w === r.word) {
            btn.classList.add("correct");
            score += 45;
            ctx.addScore(45);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.toast(`🤸 ¡Exacto, era ${r.word}! +45 pts`, true);
          } else {
            btn.classList.add("wrong");
            MR_AUDIO.playBuzzer();
            ctx.toast(`❌ Era ${r.word}`, false);
          }
          idx++;
          setTimeout(render, 850);
        };
      });
    }

    ctx.hostSay("¡Cámara cenital lista para Alfabody! Adivina qué palabra forman los cómicos en el suelo.");
    render();
    return reg;
  }

  // 7. APENAS 3 NOTICIAS (Informativo disparatado + Medidor de risa + Espuma)
  function startNoticias(stage, ctx) {
    const reg = cleanupRegistry();
    const rounds = shuffle(MR_DATA.noticiasRounds);
    let idx = 0, score = 0, laugh = 20, foams = 0;

    let laughTimer = null;
    reg.add(() => { if (laughTimer) clearInterval(laughTimer); });

    function render() {
      if (laughTimer) clearInterval(laughTimer);
      if (idx >= rounds.length) {
        ctx.finishTrial(score, `¡Fin de Apenas 3 Noticias! Te llevaste ${foams} chorros de espuma.`);
        return;
      }
      const r = rounds[idx];
      laugh = 25;
      stage.innerHTML = `
        <div class="foam-overlay" id="nt-foam"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="pill" style="background:rgba(185,28,28,0.85);border-color:#fff;">🔴 APENAS 3 NOTICIAS · ${idx+1}/${rounds.length}</span>
          <button id="nt-hold" class="btn btn-cyan" style="padding:8px 14px;font-size:0.9rem;" type="button">😤 ¡AGUANTAR LA RISA!</button>
        </div>
        <div style="margin-bottom:8px;">
          <div style="font-size:0.78rem;font-weight:800;color:var(--gold);margin-bottom:3px;">MEDIDOR DE RISA (Si llega al 100%, ¡CHORRO DE ESPUMA!):</div>
          <div class="meter-track"><div class="meter-fill" id="nt-meter" style="width:25%"></div></div>
        </div>
        <div class="panel" style="text-align:center;margin-bottom:8px;">
          <div style="font-weight:900;font-size:1.05rem;color:var(--gold);">${r.headline}</div>
          <div style="font-size:2.2rem;margin:6px 0;">${r.absurdImg}</div>
          <div style="font-size:0.86rem;color:var(--cyan);font-weight:700;">"${r.absurdCaption}"</div>
        </div>
        <div class="choices-grid">
          ${r.options.map((o, i) => `<button class="choice-btn" data-i="${i}" type="button">📰 ${o.text}</button>`).join("")}
        </div>
      `;

      const meter = stage.querySelector("#nt-meter");
      const foam = stage.querySelector("#nt-foam");
      const spray = (msg) => {
        if (laughTimer) clearInterval(laughTimer);
        foams++;
        foam.classList.add("show");
        MR_AUDIO.playFoam();
        ctx.toast("🫧 ¡CHORRO DE ESPUMA! " + msg, false);
        ctx.hostSay("¡Te has reído! ¡Espuma para el presentador de noticias!");
        idx++;
        setTimeout(render, 1200);
      };

      laughTimer = setInterval(() => {
        laugh = Math.min(100, laugh + 7);
        meter.style.width = laugh + "%";
        if (laugh >= 100) spray("¡No aguantaste la carcajada!");
      }, 450);

      stage.querySelector("#nt-hold").onclick = () => {
        laugh = Math.max(5, laugh - 22);
        meter.style.width = laugh + "%";
      };

      stage.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.onclick = () => {
          const o = r.options[Number(btn.dataset.i)];
          if (o.serious) {
            if (laughTimer) clearInterval(laughTimer);
            btn.classList.add("correct");
            score += 45;
            ctx.addScore(45);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.toast("📺 ¡Qué cara de póker! +45 pts", true);
            idx++;
            setTimeout(render, 850);
          } else {
            btn.classList.add("wrong");
            spray("¡Soltaste la carcajada en directo!");
          }
        };
      });
    }

    ctx.hostSay("¡Arranca Apenas 3 Noticias! Lee las noticias absurdas sin reírte o te cae espuma.");
    render();
    return reg;
  }

  // 8. SE TE VE EL CARTÓN (Preguntas Sí/No)
  function startCarton(stage, ctx) {
    const reg = cleanupRegistry();
    const secret = MR_DATA.cartonCharacters[Math.floor(Math.random() * MR_DATA.cartonCharacters.length)];
    const rival = ctx.getPartner();
    let score = 0;
    const asked = [];
    let rivalProgress = 0;

    function render() {
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="pill gold">🃏 Tu personaje secreto en el cartón: ❓❓❓</span>
          <span class="pill">⚔️ Rival (${rival}): ${rivalProgress}/3 pistas</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="panel">
            <div style="font-weight:900;color:var(--cyan);margin-bottom:6px;">1. Pregunta de SÍ o NO</div>
            <div style="display:grid;gap:6px;">
              ${MR_DATA.cartonQuestions.map(q => {
                const done = asked.find(a => a.key === q.key);
                return `<button class="choice-btn ${done ? (done.ans ? "correct" : "wrong") : ""}" data-q="${q.key}" ${done ? "disabled" : ""} style="padding:9px 11px;font-size:0.86rem;">${q.label} ${done ? (done.ans ? "→ SÍ" : "→ NO") : ""}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="panel">
            <div style="font-weight:900;color:var(--gold);margin-bottom:6px;">2. ¡Resuelve quién eres!</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              ${MR_DATA.cartonCharacters.map(c => `<button class="choice-btn" data-guess="${c.name}" style="padding:10px;font-size:0.86rem;text-align:center;">${c.icon} ${c.name}</button>`).join("")}
            </div>
          </div>
        </div>
      `;

      stage.querySelectorAll("[data-q]").forEach((btn) => {
        btn.onclick = () => {
          const key = btn.dataset.q;
          const ans = !!secret.traits[key];
          asked.push({ key, ans });
          if (ans) {
            MR_AUDIO.playGood();
            ctx.toast("✅ ¡SÍ! Sigues preguntando tú.", true);
          } else {
            rivalProgress++;
            MR_AUDIO.playBuzzer();
            ctx.toast(`❌ ¡NO! Turno de ${rival}...`, false);
            if (rivalProgress >= 3) {
              ctx.finishTrial(25, `¡${rival} adivinó antes! Tu personaje era ${secret.icon} ${secret.name}.`);
              return;
            }
          }
          render();
        };
      });

      stage.querySelectorAll("[data-guess]").forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.guess === secret.name) {
            score = Math.max(40, 120 - asked.length * 15);
            ctx.addScore(score);
            MR_AUDIO.playGood();
            MR_AUDIO.playApplause();
            ctx.finishTrial(score, `🎉 ¡ACERTASTE! Eras ${secret.icon} ${secret.name}.`);
          } else {
            rivalProgress++;
            MR_AUDIO.playBuzzer();
            MR_AUDIO.playLaugh();
            ctx.toast("❌ ¡No eres ese personaje! Sigue probando.", false);
            if (rivalProgress >= 3) {
              ctx.finishTrial(20, `¡${rival} se llevó el punto! Tu cartón era ${secret.icon} ${secret.name}.`);
            } else {
              render();
            }
          }
        };
      });
    }

    ctx.hostSay("¡Cabeza en el cartón! Haz preguntas de Sí o No para descubrir qué personaje famoso eres.");
    render();
    return reg;
  }

  return {
    pendiente: startPendiente,
    corrientes: startCorrientes,
    giros: startGiros,
    altura: startAltura,
    transmision: startTransmision,
    alfabody: startAlfabody,
    noticias: startNoticias,
    carton: startCarton
  };
})();
