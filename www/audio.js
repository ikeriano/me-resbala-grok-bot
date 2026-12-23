// Motor de Audio WebAudio + Voz del Presentador (AndroidTTS / Web Speech API)
window.MR_AUDIO = (() => {
  let ctx = null;
  let muted = false;
  let voiceOn = true;
  let musicTimer = null;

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

  // Sintonía alegre estilo programa de humor TV
  function playFanfare() {
    if (muted) return;
    const notes = [
      [523.25, 0.14, 0.00], [659.25, 0.14, 0.13], [783.99, 0.14, 0.26],
      [1046.5, 0.28, 0.39], [880.00, 0.14, 0.68], [1046.5, 0.42, 0.82]
    ];
    for (const [f, d, t] of notes) {
      tone(f, d, "sawtooth", 0.16, t);
      tone(f * 0.5, d, "triangle", 0.18, t);
    }
    noise(0.18, 0.14, 0.82, 2400, 0.7);
  }

  function startShowMusic() {
    stopShowMusic();
    if (muted) return;
    let step = 0;
    const bass = [130.8, 164.8, 196.0, 146.8, 174.6, 196.0, 164.8, 196.0];
    const lead = [523.2, 659.2, 784.0, 659.2, 698.5, 784.0, 880.0, 784.0];
    const tick = () => {
      if (muted) return;
      const i = step % bass.length;
      tone(bass[i], 0.22, "triangle", 0.11, 0);
      if (step % 2 === 0) tone(lead[i], 0.16, "square", 0.06, 0.02);
      noise(0.05, 0.05, 0.12, 3200, 1.5);
      step++;
    };
    tick();
    musicTimer = setInterval(tick, 280);
  }

  function stopShowMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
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
    // Redoble + Fanfarria Tapa de Alcantarilla
    for (let i = 0; i < 10; i++) {
      noise(0.06, 0.14, i * 0.06, 1200, 1.5);
    }
    setTimeout(() => {
      playFanfare();
      playApplause();
    }, 620);
  }

  function speakHost(text, presenter) {
    if (muted || !voiceOn || !text) return;
    const pitch = presenter?.pitch ?? 1.0;
    const rate = presenter?.rate ?? 1.05;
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
        window.speechSynthesis.speak(u);
      }
    } catch {}
  }

  function stopVoice() {
    try {
      if (window.AndroidTTS && typeof window.AndroidTTS.stop === "function") window.AndroidTTS.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {}
  }

  return {
    unlock: ensureCtx,
    setMuted(m) {
      muted = !!m;
      if (muted) { stopShowMusic(); stopVoice(); }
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
