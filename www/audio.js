// Motor de Audio Oficial Me Resbala v0.2 (Sintonía Oficial + WebAudio SFX + Voz Presentador)
window.MR_AUDIO = (() => {
  let ctx = null;
  let muted = false;
  let voiceOn = true;

  // Sintonía oficial real de Me Resbala
  const bgm = new Audio("assets/sintonia_me_resbala.mp3");
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = 0.62;

  let baseVolume = 0.62;
  let ducked = false;
  let duckTimer = null;
  let rampTimer = null;
  let bgmWanted = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyTargetVolume() {
    const target = muted ? 0 : (ducked ? Math.min(baseVolume, 0.18) : baseVolume);
    if (rampTimer) clearInterval(rampTimer);
    rampTimer = setInterval(() => {
      const cur = bgm.volume;
      const diff = target - cur;
      if (Math.abs(diff) < 0.03) {
        bgm.volume = Math.max(0, Math.min(1, target));
        clearInterval(rampTimer);
        rampTimer = null;
      } else {
        bgm.volume = Math.max(0, Math.min(1, cur + diff * 0.25));
      }
    }, 35);
  }

  function startShowMusic(mode = "lobby") {
    bgmWanted = true;
    baseVolume = mode === "finale" ? 0.72 : (mode === "trial" ? 0.20 : 0.62);
    if (muted) return;
    bgm.muted = false;
    applyTargetVolume();
    if (bgm.paused) {
      bgm.play().catch(() => {});
    }
  }

  function stopShowMusic() {
    bgmWanted = false;
    if (rampTimer) { clearInterval(rampTimer); rampTimer = null; }
    try { bgm.pause(); } catch {}
  }

  function duckBriefly(ms = 3200) {
    ducked = true;
    applyTargetVolume();
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      ducked = false;
      applyTargetVolume();
    }, ms);
  }

  function tone(freq, dur, type = "triangle", gainVal = 0.22, delay = 0, endFreq = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, gainVal = 0.18, delay = 0, filterFreq = 1200, q = 1.2) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(filterFreq, now);
    flt.Q.setValueAtTime(q, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  function playFanfare() {
    if (muted) return;
    const notes = [
      [523.25, 0.12, 0.00], [659.25, 0.12, 0.11], [783.99, 0.12, 0.22],
      [1046.5, 0.26, 0.33]
    ];
    for (const [f, d, t] of notes) {
      tone(f, d, "triangle", 0.16, t);
    }
  }

  function playApplause() {
    for (let i = 0; i < 12; i++) {
      noise(0.12, 0.16 + Math.random() * 0.08, i * 0.08 + Math.random() * 0.03, 1400 + Math.random() * 900, 1.1);
    }
  }

  function playLaugh() {
    const freqs = [420, 390, 450, 360, 410, 340];
    freqs.forEach((f, idx) => {
      tone(f, 0.11, "triangle", 0.16, idx * 0.11, f * 0.82);
      noise(0.09, 0.12, idx * 0.11, 950 + idx * 90, 2.2);
    });
  }

  function playBuzzer() {
    tone(155, 0.45, "sawtooth", 0.24, 0, 125);
    tone(116, 0.45, "square", 0.18, 0, 95);
  }

  function playShock() {
    for (let i = 0; i < 7; i++) {
      tone(220 + Math.random() * 680, 0.07, "sawtooth", 0.26, i * 0.06, 110);
      noise(0.06, 0.28, i * 0.06, 2800, 0.8);
    }
    setTimeout(playLaugh, 320);
  }

  function playSlip() {
    tone(920, 0.36, "sine", 0.22, 0, 180);
    tone(140, 0.18, "triangle", 0.28, 0.35, 65);
    noise(0.14, 0.22, 0.35, 520, 0.9);
  }

  function playSpin() {
    for (let i = 0; i < 6; i++) {
      tone(260 + i * 75, 0.14, "triangle", 0.18, i * 0.12, 340 + i * 85);
    }
  }

  function playFoam() {
    noise(0.45, 0.3, 0, 1900, 0.7);
    tone(220, 0.18, "sine", 0.2, 0.28, 90);
    setTimeout(playLaugh, 260);
  }

  function playGood() {
    tone(587.3, 0.12, "triangle", 0.22, 0);
    tone(880.0, 0.24, "triangle", 0.24, 0.11);
  }

  function playTick() {
    tone(880, 0.04, "square", 0.09, 0);
  }

  function playVictory() {
    for (let i = 0; i < 10; i++) {
      noise(0.06, 0.14, i * 0.06, 1200, 1.5);
    }
    setTimeout(() => {
      playApplause();
      startShowMusic("finale");
    }, 600);
  }

  function speakHost(text, presenter) {
    if (muted || !voiceOn || !text) return;
    const pitch = presenter?.pitch ?? 1.0;
    const rate = presenter?.rate ?? 1.05;
    const estMs = Math.max(2000, Math.min(6000, text.length * 65));
    duckBriefly(estMs);
    try {
      if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
        window.AndroidTTS.speak(text, pitch, rate);
        return;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "es-ES";
        u.pitch = pitch;
        u.rate = rate;
        u.onend = () => { ducked = false; applyTargetVolume(); };
        window.speechSynthesis.speak(u);
      }
    } catch {}
  }

  function stopVoice() {
    ducked = false;
    applyTargetVolume();
    try {
      if (window.AndroidTTS && typeof window.AndroidTTS.stop === "function") window.AndroidTTS.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {}
  }

  return {
    unlock: ensureCtx,
    setMuted(m) {
      muted = !!m;
      bgm.muted = muted;
      if (muted) {
        try { bgm.pause(); } catch {}
        stopVoice();
      } else if (bgmWanted) {
        applyTargetVolume();
        bgm.play().catch(() => {});
      }
    },
    isMuted: () => muted,
    setVoice(v) { voiceOn = !!v; if (!voiceOn) stopVoice(); },
    isVoiceOn: () => voiceOn,
    playFanfare,
    startShowMusic,
    stopShowMusic,
    playApplause,
    playLaugh,
    playBuzzer,
    playShock,
    playSlip,
    playSpin,
    playFoam,
    playGood,
    playTick,
    playVictory,
    speakHost,
    stopVoice
  };
})();
