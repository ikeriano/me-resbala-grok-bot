/* Me Resbala v1.0 · Motor de voz española Piper es_ES (davefx-medium) en WebAssembly offline.
   Pronuncia nombres de concursantes escritos por el jugador y comentarios del presentador a velocidad 1x natural. */
(function () {
  const BASE = "tts/";
  const SIMD = (() => {
    try {
      return WebAssembly.validate(
        new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])
      );
    } catch {
      return false;
    }
  })();

  let ortP = null;
  let sesP = null;
  let phP = null;
  const memo = new Map();

  function loadScript(src) {
    return new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = () => ko(new Error("No carga " + src));
      document.head.appendChild(s);
    });
  }

  function ort() {
    return ortP || (ortP = loadScript(BASE + "ort.wasm.min.js").then(() => {
      const o = window.ort;
      o.env.wasm.wasmPaths = new URL(BASE, location.href).href;
      o.env.wasm.numThreads = 1;
      o.env.wasm.proxy = false;
      return o;
    }));
  }

  function sesion() {
    return sesP || (sesP = ort().then((o) =>
      o.InferenceSession.create(BASE + "carlos.onnx", {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all"
      })
    ));
  }

  function phon() {
    return phP || (phP = loadScript(BASE + "piper_phonemize.js"));
  }

  async function ids(text) {
    await phon();
    return new Promise(async (ok, ko) => {
      try {
        const clean = String(text || "").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "").trim();
        if (!clean) return ko(new Error("Texto vacío"));
        const m = await window.createPiperPhonemize({
          print: (d) => {
            try {
              const parsed = JSON.parse(d);
              if (parsed && parsed.phoneme_ids) ok(parsed.phoneme_ids);
            } catch (e) {
              ko(e);
            }
          },
          printErr: () => {},
          locateFile: (u) => BASE + (u.endsWith(".wasm") ? "piper_phonemize.wasm" : u.endsWith(".data") ? "piper_phonemize.data" : u)
        });
        m.callMain(["-l", "es", "--input", JSON.stringify([{ text: clean }]), "--espeak_data", "/espeak-ng-data"]);
      } catch (e) {
        ko(e);
      }
    });
  }

  function makeWav(pcm, sr) {
    const n = pcm.length;
    const b = new ArrayBuffer(44 + n * 2);
    const v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    let mx = 0;
    for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(pcm[i]));
    const g = mx > 0 ? Math.min(3.5, 0.9 / mx) : 1;
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE");
    w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const s = Math.max(-1, Math.min(1, pcm[i] * g));
      v.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true);
    }
    return new Blob([b], { type: "audio/wav" });
  }

  const openDB = () => new Promise((ok, ko) => {
    const r = indexedDB.open("mr_voz_es", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("w");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });

  async function dbGet(k) {
    try {
      const d = await openDB();
      return await new Promise((ok) => {
        const q = d.transaction("w").objectStore("w").get(k);
        q.onsuccess = () => ok(q.result || null);
        q.onerror = () => ok(null);
      });
    } catch { return null; }
  }

  async function dbPut(k, v) {
    try {
      const d = await openDB();
      d.transaction("w", "readwrite").objectStore("w").put(v, k);
    } catch {}
  }

  async function synthBlob(text) {
    const key = "es1|" + text;
    let b = await dbGet(key);
    if (b) return b;
    const t0 = performance.now();
    const [o, s, ph] = await Promise.all([ort(), sesion(), ids(text)]);
    // Velocidad 1x natural (length_scale = 1.0)
    const feeds = {
      input: new o.Tensor("int64", BigInt64Array.from(ph.map(BigInt)), [1, ph.length]),
      input_lengths: new o.Tensor("int64", BigInt64Array.from([BigInt(ph.length)]), [1]),
      scales: new o.Tensor("float32", Float32Array.from([0.6, 1.0, 0.8]), [3])
    };
    const out = await s.run(feeds);
    const pcm = out.output.data;
    b = makeWav(pcm, 22050);
    window.__MRPiperLast = { ms: Math.round(performance.now() - t0), seg: +(pcm.length / 22050).toFixed(2) };
    dbPut(key, b);
    return b;
  }

  window.MRPiper = {
    simd: SIMD,
    async decir(text) {
      if (!SIMD) throw new Error("WASM SIMD no disponible");
      if (!memo.has(text)) {
        memo.set(text, synthBlob(text).then((b) => URL.createObjectURL(b)).catch((e) => { memo.delete(text); throw e; }));
      }
      return memo.get(text);
    },
    async disponible() {
      try {
        await sesion();
        return true;
      } catch {
        return false;
      }
    }
  };
})();
