/* Motor de Audio Oficial Me Resbala v1.0 (Sintonía Oficial + SFX WebAudio + Voz Piper es_ES 1x + Reacciones 3D) */
window.MR_AUDIO = (() => {
  let ctx = null;
  let muted = false;
  let voiceOn = true;
  let piperEnabled = true;

  const bgm = new Audio("assets/sintonia_me_resbala.mp3");
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = 0.56;

  let currentVoiceAudio = null;
  let speakToken = 0;

  let baseVolume = 0.56;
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
    const target = muted ? 0 : (ducked ? Math.min(baseVolume, 0.16) : baseVolume);
    if (rampTimer) clearInterval(rampTimer);
    rampTimer = setInterval(() => {
      const cur = bgm.volume;
      const diff = target - cur;
      if (Math.abs(diff) < 0.03) {
        bgm.volume = Math.max(0, Math.min(1, target));
        clearInterval(rampTimer);
        rampTimer = null;
      } else {
        bgm.volume = Math.max(0, Math.min(1, cur + diff * 0.35));
      }
    }, 35);
  }

  function startBgm(vol = 0.56) {
    baseVolume = vol;
    bgmWanted = true;
    ensureCtx();
    if (muted) {
      bgm.volume = 0;
      return;
    }
    applyTargetVolume();
    if (bgm.paused) bgm.play().catch(() => {});
  }

  function setBgmLevel(vol) {
    baseVolume = vol;
    if (bgmWanted && !muted) applyTargetVolume();
  }

  function stopBgm() {
    bgmWanted = false;
    bgm.pause();
  }

  function duckBgm(ms = 2400) {
    ducked = true;
    applyTargetVolume();
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      ducked = false;
      applyTargetVolume();
    }, ms);
  }

  function tone(freq, dur = 0.14, type = "sine", vol = 0.18, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(dur = 0.25, vol = 0.12, filterFreq = 1200, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const sr = c.sampleRate;
    const buf = c.createBuffer(1, Math.floor(sr * dur), sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = filterFreq;
    filt.Q.value = 1.2;
    const g = c.createGain();
    const t = c.currentTime + delay;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function sfxClick() { tone(660, 0.06, "triangle", 0.12); }
  function playTick() { tone(840, 0.045, "sine", 0.09); }

  function sfxGood() {
    tone(523.25, 0.12, "triangle", 0.18, 0);
    tone(659.25, 0.12, "triangle", 0.18, 0.08);
    tone(783.99, 0.20, "triangle", 0.20, 0.16);
    tone(1046.5, 0.26, "sine", 0.16, 0.24);
    if (window.MR_3D) window.MR_3D.react("applause");
  }

  function sfxBad() {
    tone(290, 0.16, "sawtooth", 0.16, 0);
    tone(210, 0.26, "sawtooth", 0.18, 0.14);
    if (window.MR_3D) window.MR_3D.react("boo");
  }

  function sfxSlip() {
    if (window.MR_3D) {
      window.MR_3D.react("laugh");
      window.MR_3D.setSlopeState(0.85, 22.5, true, 0);
      setTimeout(() => { if (window.MR_3D) window.MR_3D.setSlopeState(0, 22.5, false, 0); }, 750);
    }
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.36);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  function sfxZap() {
    noiseBurst(0.24, 0.18, 2200, 0);
    tone(120, 0.22, "sawtooth", 0.18, 0);
    tone(95, 0.18, "square", 0.14, 0.08);
    if (window.MR_3D) window.MR_3D.react("boo");
  }

  function playSpin() {
    tone(320, 0.12, "sine", 0.12, 0);
    tone(440, 0.12, "sine", 0.12, 0.08);
    tone(560, 0.14, "sine", 0.12, 0.16);
  }

  function playFoam() {
    noiseBurst(0.32, 0.14, 900, 0);
    if (window.MR_3D) window.MR_3D.react("laugh");
  }

  function sfxCurtain() {
    duckBgm(1600);
    tone(392, 0.14, "triangle", 0.18, 0);
    tone(523.25, 0.14, "triangle", 0.18, 0.1);
    tone(659.25, 0.16, "triangle", 0.20, 0.2);
    tone(783.99, 0.32, "sine", 0.22, 0.32);
    noiseBurst(0.32, 0.09, 1800, 0.08);
  }

  function sfxApplause() {
    for (let i = 0; i < 6; i++) {
      noiseBurst(0.22, 0.09 + (i % 2) * 0.03, 1400 + i * 160, i * 0.12);
    }
    if (window.MR_3D) window.MR_3D.react("applause");
  }

  function sfxLaugh() {
    const notes = [440, 520, 480, 560, 490];
    notes.forEach((f, i) => {
      tone(f, 0.09, "triangle", 0.10, i * 0.1);
      noiseBurst(0.12, 0.06, 1700, i * 0.1);
    });
    if (window.MR_3D) window.MR_3D.react("laugh");
  }

  function sfxCoin() {
    tone(987.77, 0.08, "sine", 0.16, 0);
    tone(1318.5, 0.20, "sine", 0.18, 0.08);
  }

  function sfxFanfare() {
    duckBgm(2600);
    const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.54, 0.66];
    seq.forEach((f, i) => tone(f, i === seq.length - 1 ? 0.55 : 0.14, "triangle", 0.22, times[i]));
    sfxApplause();
    if (window.MR_3D) window.MR_3D.react("win");
  }

  function stopVoice() {
    speakToken++;
    if (currentVoiceAudio) {
      try { currentVoiceAudio.pause(); currentVoiceAudio.currentTime = 0; } catch {}
      currentVoiceAudio = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
  }

  function fallbackSpanishTTS(text) {
    if (muted || !voiceOn || !window.speechSynthesis) return;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      const esEs = voices.find((v) => /^es[-_]ES$/i.test(v.lang)) || voices.find((v) => /spain|españa/i.test(v.name));
      if (!esEs) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = esEs;
      u.lang = "es-ES";
      u.rate = 1.0;
      u.pitch = 1.0;
      u.volume = 0.95;
      duckBgm(Math.min(5000, Math.max(1800, text.length * 65)));
      window.speechSynthesis.speak(u);
    } catch {}
  }

  async function speak(text) {
    if (muted || !voiceOn || !text) return;
    const clean = String(text).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "").trim();
    if (!clean) return;
    const token = ++speakToken;
    if (currentVoiceAudio) {
      try { currentVoiceAudio.pause(); } catch {}
      currentVoiceAudio = null;
    }
    if (piperEnabled && window.MRPiper && window.MRPiper.simd) {
      try {
        const url = await window.MRPiper.decir(clean);
        if (token !== speakToken || muted || !voiceOn) return;
        const a = new Audio(url);
        a.playbackRate = 1.0;
        a.volume = 1.0;
        currentVoiceAudio = a;
        duckBgm(Math.min(7000, Math.max(2200, clean.length * 75)));
        await a.play().catch(() => {});
        return;
      } catch {}
    }
    if (token === speakToken) fallbackSpanishTTS(clean);
  }

  function setMuted(m) {
    muted = !!m;
    if (muted) {
      stopVoice();
      bgm.volume = 0;
    } else if (bgmWanted) {
      applyTargetVolume();
      if (bgm.paused) bgm.play().catch(() => {});
    }
  }

  function setVoiceOn(v) {
    voiceOn = !!v;
    if (!voiceOn) stopVoice();
  }

  return {
    startBgm, stopBgm, setBgmLevel, duckBgm, speak, stopVoice,
    sfxClick, sfxGood, sfxBad, sfxBoo: sfxBad, sfxSlip, sfxZap, sfxCurtain, sfxApplause, sfxLaugh, sfxCoin, sfxFanfare,
    // Alias 100% compatibles con games.js original
    playTick, playSlip: sfxSlip, playLaugh: sfxLaugh, playGood: sfxGood,
    playApplause: sfxApplause, playShock: sfxZap, playSpin, playBuzzer: sfxBad, playFoam,
    setMuted, setVoiceOn,
    isMuted: () => muted,
    isVoiceOn: () => voiceOn
  };
})();
