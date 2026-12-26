/* Plató 3D Oficial de Me Resbala v1.1 — Estilo ¡Ahora Caigo! 3D + Fiel al plató real de TV.
   - Pantalla central gigante con el LOGO OFICIAL (assets/logo_tapa.jpg) nítido y sin recortar.
   - Pantalla lateral izquierda con marco blanco (logo oficial sobre ladrillo azul / panel Palabras Corrientes).
   - Arturo Valls 3D estilo Ahora Caigo (y Lara Álvarez / Yolanda Ramos seleccionables) en el atril oficial.
   - 7 cómicos 3D con dorsales flotantes numerados en los 2 sofás azules.
   - Silla eléctrica 3D con calavera (Palabras Corrientes) + Teatro de Pendiente 3D a 22,5° (con actor 3D).
   - Gradas negras con tiras LED morado/azul y público animado con carteles.
   - Modo Explorar el Plató 3D libre con joystick + cámara táctil.
   - Optimizado y ligero para Redmi A2. */
import * as THREE from "./lib/three.module.min.js";

(function () {
  const container = document.getElementById("plato-3d");
  if (!container) return;

  let quality = "light";
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040814);
  scene.fog = new THREE.FogExp2(0x040814, 0.019);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 100);
  camera.position.set(0, 6.4, 16.4);
  camera.lookAt(0, 2.3, -1.5);

  const camState = {
    mode: "splash", // splash | lobby | stage | pendiente | corrientes | host | finale | explore
    targetPos: new THREE.Vector3(0, 6.4, 16.4),
    targetLook: new THREE.Vector3(0, 2.3, -1.5),
    curLook: new THREE.Vector3(0, 2.3, -1.5),
    explorePos: new THREE.Vector3(0, 2.2, 10.5),
    exploreYaw: 0,
    explorePitch: -0.06,
    joyX: 0,
    joyY: 0
  };

  // --- LUCES PRINCIPALES (sin shadow maps pesados para Redmi A2) ---
  const hemi = new THREE.HemisphereLight(0x9bd0ff, 0x0b1224, 1.25);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(4, 15, 11);
  scene.add(keyLight);
  const blueRim = new THREE.PointLight(0x38bdf8, 2.6, 32);
  blueRim.position.set(-9, 6.5, 2);
  scene.add(blueRim);
  const goldRim = new THREE.PointLight(0xfacc15, 2.2, 30);
  goldRim.position.set(9, 6.5, 3);
  scene.add(goldRim);
  const stageSpot = new THREE.PointLight(0xdbeafe, 1.8, 22);
  stageSpot.position.set(0, 8, 3);
  scene.add(stageSpot);

  // Cargar imagen oficial del logo para usarla directamente en pantallas sin redibujarla
  const logoImg = new Image();
  logoImg.crossOrigin = "anonymous";
  let logoLoaded = false;
  logoImg.onload = () => {
    logoLoaded = true;
    drawCentralScreen(lastScreenTitle, lastScreenSub, lastScreenMode);
    if (!corrientesActive) drawLeftScreenLogo();
  };
  logoImg.src = "assets/logo_tapa.jpg";

  const texLoader = new THREE.TextureLoader();
  const logoTapaTex = texLoader.load("assets/logo_tapa.jpg");
  logoTapaTex.colorSpace = THREE.SRGBColorSpace;

  // --- 1. SUELO NEGRO REFLECTANTE + PLATAFORMA CENTRAL BLANCA ---
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 48),
    new THREE.MeshStandardMaterial({ color: 0x050a18, roughness: 0.2, metalness: 0.58 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Líneas luminosas sutiles en el suelo estilo Ahora Caigo
  const gridGroup = new THREE.Group();
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.28 });
  for (let i = -3; i <= 3; i++) {
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 18), lineMat);
    ln.rotation.x = -Math.PI / 2;
    ln.position.set(i * 3.2, 0.015, 4);
    gridGroup.add(ln);
  }
  scene.add(gridGroup);

  const stagePad = new THREE.Mesh(
    new THREE.CylinderGeometry(5.7, 6.0, 0.26, 48),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.14 })
  );
  stagePad.scale.set(1.24, 1, 0.72);
  stagePad.position.set(0, 0.13, 2.2);
  scene.add(stagePad);

  const stageRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.88, 0.09, 10, 56),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  stageRing.rotation.x = Math.PI / 2;
  stageRing.scale.set(1.24, 0.72, 1);
  stageRing.position.set(0, 0.26, 2.2);
  scene.add(stageRing);

  const stageRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(6.3, 0.06, 8, 56),
    new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.75 })
  );
  stageRingOuter.rotation.x = Math.PI / 2;
  stageRingOuter.scale.set(1.24, 0.72, 1);
  stageRingOuter.position.set(0, 0.06, 2.2);
  scene.add(stageRingOuter);

  // --- 2. PANTALLA LED CENTRAL GIGANTE CON EL LOGO OFICIAL REAL ---
  const ledCanvas = document.createElement("canvas");
  ledCanvas.width = 1024;
  ledCanvas.height = 512;
  const ledCtx = ledCanvas.getContext("2d");
  const ledTex = new THREE.CanvasTexture(ledCanvas);
  ledTex.colorSpace = THREE.SRGBColorSpace;

  let lastScreenTitle = "";
  let lastScreenSub = "";
  let lastScreenMode = "logo"; // logo | trial | photo

  function drawBlueNightBackdrop(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#04112b");
    g.addColorStop(0.5, "#0b356e");
    g.addColorStop(1, "#05142e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Rayos suaves desde el centro
    ctx.save();
    ctx.translate(w / 2, h / 2);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillStyle = "rgba(56, 189, 248, 0.07)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, -w);
      ctx.lineTo(42, -w);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Estrellas sutiles
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 55; i++) {
      ctx.fillRect((i * 173) % w, (i * 89) % (h * 0.6), (i % 2) + 1.5, (i % 2) + 1.5);
    }

    // Skyline sutil en los laterales para que el logo oficial brille en el centro
    ctx.fillStyle = "rgba(6, 20, 50, 0.72)";
    const bld = [45, 75, 55, 95, 65, 110, 80, 60, 40, 35, 35, 40, 60, 85, 115, 70, 95, 60, 80, 50];
    const bw = w / bld.length;
    bld.forEach((bh, idx) => {
      ctx.fillRect(idx * bw, h - bh * 1.45, bw - 3, bh * 1.45);
    });
  }

  function drawOfficialLogoContained(ctx, x, y, boxW, boxH) {
    if (!logoLoaded) return;
    // Recorte circular suave del logo oficial tal cual (sin deformar ni redibujar)
    const iw = logoImg.naturalWidth || 590;
    const ih = logoImg.naturalHeight || 332;
    const scale = Math.min(boxW / iw, boxH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (boxW - dw) / 2;
    const dy = y + (boxH - dh) / 2;

    // Halo detrás de la tapa oficial
    const cx = x + boxW / 2;
    const cy = y + boxH / 2;
    const rad = Math.min(dw, dh) * 0.56;
    const glow = ctx.createRadialGradient(cx, cy, rad * 0.3, cx, cy, rad * 1.2);
    glow.addColorStop(0, "rgba(56, 189, 248, 0.55)");
    glow.addColorStop(0.65, "rgba(250, 204, 21, 0.22)");
    glow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(dw, dh) * 0.48, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawCentralScreen(title = "", subtitle = "", mode = "logo") {
    lastScreenTitle = title;
    lastScreenSub = subtitle;
    lastScreenMode = mode;
    drawBlueNightBackdrop(ledCtx, 1024, 512);

    // Marco LED brillante interior
    ledCtx.strokeStyle = "rgba(125, 211, 252, 0.7)";
    ledCtx.lineWidth = 8;
    ledCtx.strokeRect(14, 14, 996, 484);

    if (mode === "trial" && title) {
      // En prueba: logo oficial grande a la izquierda + título dorado de la prueba a la derecha
      drawOfficialLogoContained(ledCtx, 36, 32, 430, 448);
      ledCtx.textAlign = "left";
      ledCtx.font = "900 54px 'Arial Black', Arial, sans-serif";
      ledCtx.fillStyle = "#facc15";
      ledCtx.shadowColor = "rgba(0,0,0,0.85)";
      ledCtx.shadowBlur = 12;
      const lines = title.toUpperCase().split(" ");
      let l1 = "", l2 = "";
      lines.forEach((w) => {
        if ((l1 + " " + w).trim().length <= 14) l1 = (l1 + " " + w).trim();
        else l2 = (l2 + " " + w).trim();
      });
      ledCtx.fillText(l1, 470, l2 ? 220 : 255);
      if (l2) ledCtx.fillText(l2, 470, 285);
      ledCtx.shadowBlur = 0;
      ledCtx.font = "800 28px Arial, sans-serif";
      ledCtx.fillStyle = "#bae6fd";
      ledCtx.fillText((subtitle || "EN DIRECTO").toUpperCase().slice(0, 32), 470, l2 ? 340 : 315);
    } else {
      // En plató / menú / exploración: LOGO OFICIAL GIGANTE Y PROTAGONISTA EN EL CENTRO
      drawOfficialLogoContained(ledCtx, 120, 12, 784, 488);
    }
    ledTex.needsUpdate = true;
  }

  drawCentralScreen("", "", "logo");

  const mainLedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 6.2, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 })
  );
  mainLedFrame.position.set(0, 3.85, -8.8);
  scene.add(mainLedFrame);

  const mainLed = new THREE.Mesh(
    new THREE.PlaneGeometry(12.1, 5.7),
    new THREE.MeshBasicMaterial({ map: ledTex })
  );
  mainLed.position.set(0, 3.85, -8.61);
  scene.add(mainLed);

  // Cartel LED superior #MeResbala (como el #AhoraCaigo en el techo del plató)
  const topSignCanvas = document.createElement("canvas");
  topSignCanvas.width = 512;
  topSignCanvas.height = 96;
  const tsCtx = topSignCanvas.getContext("2d");
  tsCtx.fillStyle = "#081229";
  tsCtx.fillRect(0, 0, 512, 96);
  tsCtx.strokeStyle = "#facc15";
  tsCtx.lineWidth = 6;
  tsCtx.strokeRect(4, 4, 504, 88);
  tsCtx.fillStyle = "#ffffff";
  tsCtx.font = "900 44px 'Arial Black', Arial, sans-serif";
  tsCtx.textAlign = "center";
  tsCtx.textBaseline = "middle";
  tsCtx.fillText("#MeResbala", 256, 50);
  const topSignTex = new THREE.CanvasTexture(topSignCanvas);
  topSignTex.colorSpace = THREE.SRGBColorSpace;
  const topSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 0.9),
    new THREE.MeshBasicMaterial({ map: topSignTex })
  );
  topSign.position.set(0, 7.65, -7.8);
  scene.add(topSign);

  // --- 3. PANTALLA LATERAL IZQUIERDA (MARCO BLANCO REAL + PANEL PALABRAS CORRIENTES) ---
  const leftCanvas = document.createElement("canvas");
  leftCanvas.width = 640;
  leftCanvas.height = 440;
  const leftCtx = leftCanvas.getContext("2d");
  const leftTex = new THREE.CanvasTexture(leftCanvas);
  leftTex.colorSpace = THREE.SRGBColorSpace;
  let corrientesActive = false;

  function drawBrickWall(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0a2548");
    bg.addColorStop(1, "#06142c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.16)";
    ctx.lineWidth = 2;
    const bh = 28, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col < w / bw + 1; col++) {
        ctx.strokeRect(col * bw + off, row * bh, bw, bh);
      }
    }
  }

  function drawLeftScreenLogo() {
    corrientesActive = false;
    drawBrickWall(leftCtx, 640, 440);
    drawOfficialLogoContained(leftCtx, 60, 18, 520, 404);
    leftTex.needsUpdate = true;
  }

  function drawCorrientesBoard(targetWord, forbiddenList, shockedWord) {
    corrientesActive = true;
    drawBrickWall(leftCtx, 640, 440);
    // Calavera arriba
    leftCtx.textAlign = "center";
    leftCtx.font = "44px Arial";
    leftCtx.fillText("☠️", 320, 52);
    leftCtx.fillStyle = "#ffffff";
    leftCtx.fillRect(28, 70, 584, 4);

    // Palabra objetivo en amarillo brillante (como SILUETA en el vídeo real)
    leftCtx.font = "900 46px 'Arial Black', Arial, sans-serif";
    leftCtx.fillStyle = "#facc15";
    leftCtx.shadowColor = "#000";
    leftCtx.shadowBlur = 10;
    leftCtx.fillText((targetWord || "SILUETA").toUpperCase(), 320, 126);
    leftCtx.shadowBlur = 0;

    // 2 columnas de palabras prohibidas
    const words = (forbiddenList || []).slice(0, 12);
    leftCtx.font = "800 25px Arial, sans-serif";
    words.forEach((w, i) => {
      const col = i < 6 ? 0 : 1;
      const row = i % 6;
      const x = col === 0 ? 175 : 465;
      const y = 178 + row * 40;
      const isShock = shockedWord && w.toUpperCase() === shockedWord.toUpperCase();
      leftCtx.fillStyle = isShock ? "#ff4d4d" : "#ffffff";
      leftCtx.fillText(w.toUpperCase(), x, y);
    });
    leftTex.needsUpdate = true;
  }

  drawLeftScreenLogo();

  const leftScreenGroup = new THREE.Group();
  const leftFrame = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 4.45, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  leftScreenGroup.add(leftFrame);
  const leftPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.85, 3.92),
    new THREE.MeshBasicMaterial({ map: leftTex })
  );
  leftPlane.position.z = 0.16;
  leftScreenGroup.add(leftPlane);
  leftScreenGroup.position.set(-10.2, 4.65, -2.5);
  leftScreenGroup.rotation.y = 0.44;
  scene.add(leftScreenGroup);

  // --- 4. GRADAS CON TIRA LED MORADA Y PÚBLICO 3D ANIMADO CON CARTELES (ESTILO AHORA CAIGO) ---
  const audienceMembers = [];
  const crowdColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7, 0xec4899, 0x06b6d4, 0xf97316, 0x84cc16];
  const skinTones = [0xf5c6a5, 0xe8b08a, 0xd4956a, 0xfad7bd];
  const headGeo = new THREE.SphereGeometry(0.17, 10, 8);
  const bodyGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.52, 8);
  const armGeo = new THREE.BoxGeometry(0.09, 0.34, 0.09);

  function buildBleacher(xPos, zPos, rotY, rows, cols) {
    const grp = new THREE.Group();
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x0d111d, roughness: 0.65 });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    for (let r = 0; r < rows; r++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(cols * 0.66 + 0.8, 0.48, 0.92), stepMat);
      step.position.set(0, 0.24 + r * 0.5, -r * 0.86);
      grp.add(step);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(cols * 0.66 + 0.78, 0.055, 0.05), ledStripMat);
      strip.position.set(0, 0.47 + r * 0.5, -r * 0.86 + 0.47);
      grp.add(strip);

      for (let c = 0; c < cols; c++) {
        const person = new THREE.Group();
        const colHex = crowdColors[(r * 7 + c * 3) % crowdColors.length];
        const skinHex = skinTones[(r + c) % skinTones.length];
        const torso = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.7 }));
        torso.position.y = 0.28;
        person.add(torso);
        const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.6 }));
        head.position.y = 0.68;
        person.add(head);

        // Cartel de ánimo en algunos espectadores (como en Ahora Caigo)
        if ((r === rows - 1) && (c === 2 || c === cols - 3)) {
          const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 0.34, 0.03),
            new THREE.MeshBasicMaterial({ color: c === 2 ? 0xfacc15 : 0x38bdf8 })
          );
          sign.position.set(0, 1.05, 0.14);
          person.add(sign);
        }

        person.position.set((c - (cols - 1) / 2) * 0.64, 0.48 + r * 0.5, -r * 0.86 + 0.08);
        grp.add(person);
        audienceMembers.push({
          mesh: person,
          baseY: person.position.y,
          phase: Math.random() * Math.PI * 2,
          speed: 2.2 + Math.random() * 1.6
        });
      }
    }
    grp.position.set(xPos, 0, zPos);
    grp.rotation.y = rotY;
    scene.add(grp);
  }

  buildBleacher(-6.4, -4.9, 0.22, 4, 11);
  buildBleacher(6.4, -4.9, -0.22, 4, 11);

  // --- 5. HELPER: ETIQUETA FLOTANTE ESTILO AHORA CAIGO (DORSAL + NOMBRE) ---
  function makeNameSprite(num, name, bgColor = "#1d4ed8") {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 112;
    const c = cv.getContext("2d");

    if (num) {
      // Círculo dorado con dorsal arriba (idéntico a Ahora Caigo)
      c.beginPath();
      c.arc(128, 30, 24, 0, Math.PI * 2);
      c.fillStyle = "#111827";
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = "#facc15";
      c.stroke();
      c.fillStyle = "#facc15";
      c.font = "900 28px Arial, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(num), 128, 31);
    }

    // Pastilla de nombre azul/dorada
    const y0 = num ? 62 : 34;
    c.fillStyle = bgColor;
    c.beginPath();
    c.roundRect(22, y0, 212, 42, 21);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#93c5fd";
    c.stroke();
    c.fillStyle = "#ffffff";
    c.font = "900 24px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText((name || "").slice(0, 14), 128, y0 + 22);

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.55, 0.68, 1);
    return { sprite: sp, canvas: cv, ctx: c, tex };
  }

  // --- 6. SOFÁS AZULES DE LOS 7 CÓMICOS CON DORSALES FLOTANTES ---
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 });
  const armWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const platMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const comedianFigures = [];
  const sofaGroups = [];

  function buildSofa(x, y, z, rotY) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.38, 1.05), sofaMat);
    base.position.y = 0.34;
    g.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.68, 0.25), sofaMat);
    back.position.set(0, 0.72, -0.4);
    g.add(back);
    [-1.62, 1.62].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.64, 1.08), armWhite);
      arm.position.set(ax, 0.45, 0);
      g.add(arm);
    });
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
    sofaGroups.push(g);
    return g;
  }

  const sofaPlat = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.35, 3.6), platMat);
  sofaPlat.position.set(-7.6, 0.17, 0.7);
  sofaPlat.rotation.y = 0.36;
  scene.add(sofaPlat);
  const sofaLed = new THREE.Mesh(new THREE.BoxGeometry(4.58, 0.07, 3.68), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  sofaLed.position.set(-7.6, 0.34, 0.7);
  sofaLed.rotation.y = 0.36;
  scene.add(sofaLed);

  buildSofa(-8.1, 0.52, -0.05, 0.36);
  buildSofa(-7.2, 0.35, 1.4, 0.36);

  const defaultCast = ["Ikeriano", "Silvia Abril", "Monaguillo", "Edu Soto", "Flo", "Anabel", "C. Latre"];
  const comCoords = [
    [-9.1, 0.9, -0.4], [-8.1, 0.9, -0.05], [-7.1, 0.9, 0.3], [-6.2, 0.9, 0.6],
    [-8.2, 0.74, 1.1], [-7.2, 0.74, 1.42], [-6.2, 0.74, 1.75]
  ];
  const comOutfits = [0xfacc15, 0xec4899, 0x10b981, 0x38bdf8, 0xf97316, 0xa855f7, 0xef4444];

  comCoords.forEach((p, idx) => {
    const cGrp = new THREE.Group();
    const shirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.24, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: comOutfits[idx], roughness: 0.55 })
    );
    shirt.position.y = 0.34;
    cGrp.add(shirt);
    const hd = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshStandardMaterial({ color: skinTones[idx % skinTones.length], roughness: 0.55 })
    );
    hd.position.y = 0.78;
    cGrp.add(hd);
    const badge = makeNameSprite(idx + 1, defaultCast[idx], idx === 0 ? "#ca8a04" : "#1d4ed8");
    badge.sprite.position.set(0, 1.42, 0);
    cGrp.add(badge.sprite);
    cGrp.position.set(p[0], p[1], p[2]);
    cGrp.rotation.y = 0.36;
    scene.add(cGrp);
    comedianFigures.push({ grp: cGrp, badge, baseY: p[1], phase: idx * 0.85 });
  });

  // --- 7. ATRIL + PRESENTADOR 3D ESTILO AHORA CAIGO (ARTURO VALLS POR DEFECTO) ---
  const hostGroup = new THREE.Group();
  const lectern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.34, 1.24, 18),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.25 })
  );
  lectern.position.y = 0.62;
  hostGroup.add(lectern);
  const lecternBadge = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 22),
    new THREE.MeshBasicMaterial({ map: logoTapaTex })
  );
  lecternBadge.position.set(0, 0.74, 0.45);
  hostGroup.add(lecternBadge);

  // Personaje 3D del presentador (Arturo Valls estilo Ahora Caigo: traje azul marino, camisa blanca, corbata celeste, gafas, micro)
  const hostChar = new THREE.Group();
  const hostLegMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.75, 10), hostLegMat);
    leg.position.set(lx, 0.38, 0);
    hostChar.add(leg);
  });
  const hostJacketMat = new THREE.MeshStandardMaterial({ color: 0x162b5c, roughness: 0.48 });
  const hostTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.78, 12), hostJacketMat);
  hostTorso.position.y = 1.12;
  hostChar.add(hostTorso);

  // Camisa blanca + corbata (visible en el pecho de Arturo Valls)
  const hostShirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.46, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  );
  hostShirt.position.set(0, 1.24, 0.22);
  hostChar.add(hostShirt);

  const hostTieMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
  const hostTie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.07), hostTieMat);
  hostTie.position.set(0, 1.2, 0.235);
  hostChar.add(hostTie);

  // Brazos + micrófono de mano
  const hostLeftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.62, 10), hostJacketMat);
  hostLeftArm.position.set(-0.32, 1.1, 0.04);
  hostLeftArm.rotation.z = 0.18;
  hostChar.add(hostLeftArm);

  const hostRightArm = new THREE.Group();
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.58, 10), hostJacketMat);
  rArmMesh.position.y = -0.22;
  hostRightArm.add(rArmMesh);
  const micHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0x111827 }));
  micHandle.position.set(0, -0.45, 0.14);
  micHandle.rotation.x = 0.9;
  hostRightArm.add(micHandle);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }));
  micHead.position.set(0, -0.37, 0.24);
  hostRightArm.add(micHead);
  hostRightArm.position.set(0.32, 1.38, 0.06);
  hostRightArm.rotation.x = -0.65;
  hostChar.add(hostRightArm);

  // Cabeza + pelo + gafas de Arturo Valls
  const hostHeadGrp = new THREE.Group();
  const hostHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.52 })
  );
  hostHeadGrp.add(hostHead);
  const hostHairMat = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.7 });
  const hostHair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hostHairMat);
  hostHair.position.y = 0.03;
  hostHeadGrp.add(hostHair);

  // Melena larga opcional (para Lara Álvarez) y media melena (para Yolanda Ramos)
  const longHairMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.45, 12), hostHairMat);
  longHairMesh.position.set(0, -0.14, -0.08);
  longHairMesh.visible = false;
  hostHeadGrp.add(longHairMesh);

  // Gafas estilo Arturo Valls
  const glassesGrp = new THREE.Group();
  const frameMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  [-0.075, 0.075].forEach((gx) => {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.052, 0.015), frameMat);
    lens.position.set(gx, 0.015, 0.23);
    glassesGrp.add(lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 0.015), frameMat);
  bridge.position.set(0, 0.02, 0.23);
  glassesGrp.add(bridge);
  hostHeadGrp.add(glassesGrp);

  hostHeadGrp.position.y = 1.72;
  hostChar.add(hostHeadGrp);

  // Cartel flotante del presentador
  const hostBadge = makeNameSprite(null, "Arturo Valls", "#0f172a");
  hostBadge.sprite.position.set(0, 2.38, 0);
  hostChar.add(hostBadge.sprite);

  hostChar.position.set(0, 0, -0.72);
  hostGroup.add(hostChar);
  hostGroup.position.set(-2.6, 0.25, 0.2);
  hostGroup.rotation.y = 0.28;
  scene.add(hostGroup);

  // --- 8. SILLA ELÉCTRICA 3D DE PALABRAS CORRIENTES (CON CALAVERA Y CHISPAS) ---
  const chairGroup = new THREE.Group();
  const hazBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.3, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  hazBase.position.y = 0.15;
  chairGroup.add(hazBase);
  const hazTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.08, 1.36),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  hazTop.position.y = 0.32;
  chairGroup.add(hazTop);

  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.16, 0.82),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
  );
  chairSeat.position.y = 0.72;
  chairGroup.add(chairSeat);
  const armMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 });
  const armrestL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.7), armMat);
  armrestL.name = "armrestL";
  armrestL.position.set(-0.48, 0.98, 0.02);
  chairGroup.add(armrestL);
  const armrestR = armrestL.clone();
  armrestR.position.x = 0.48;
  chairGroup.add(armrestR);
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0 });
  const bolts = [];
  for (let i = 0; i < 7; i++) {
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35 + (i % 3) * 0.35, 0.06), boltMat.clone());
    bolt.position.set(-0.55 + i * 0.18, 1.35, 0.15);
    bolt.rotation.z = (i - 3) * 0.35;
    chairGroup.add(bolt);
    bolts.push(bolt);
  }

  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 1.18, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
  );
  chairBack.position.set(0, 1.32, -0.34);
  chairGroup.add(chairBack);

  // Pegatina amarilla con calavera en el respaldo (idéntica al vídeo de El Monaguillo!)
  const skullCv = document.createElement("canvas");
  skullCv.width = 128; skullCv.height = 128;
  const sk = skullCv.getContext("2d");
  sk.fillStyle = "#facc15"; sk.fillRect(0, 0, 128, 128);
  sk.strokeStyle = "#111"; sk.lineWidth = 8; sk.strokeRect(4, 4, 120, 120);
  sk.font = "84px Arial"; sk.textAlign = "center"; sk.textBaseline = "middle";
  sk.fillText("☠️", 64, 68);
  const skullTex = new THREE.CanvasTexture(skullCv);
  skullTex.colorSpace = THREE.SRGBColorSpace;
  const skullPatch = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: skullTex }));
  skullPatch.position.set(0.42, 1.86, -0.22);
  skullPatch.scale.setScalar(1.45);
  chairGroup.add(skullPatch);

  // Concursante sentado en la silla eléctrica
  const chairPlayer = new THREE.Group();
  const cpShirt = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const cpPants = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });
  const cpSkin = new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.5 });
  const cpTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.62, 10), cpShirt);
  cpTorso.position.y = 1.12;
  chairPlayer.add(cpTorso);
  const cpHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), cpSkin);
  cpHead.position.y = 1.58;
  chairPlayer.add(cpHead);
  const cpHair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x3b2416 }));
  cpHair.position.y = 1.62;
  chairPlayer.add(cpHair);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.42, 3, 6), cpShirt);
    arm.rotation.x = Math.PI / 2.3;
    arm.position.set(side * 0.34, 1.08, 0.16);
    chairPlayer.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), cpSkin);
    hand.position.set(side * 0.46, 1.02, 0.28);
    chairPlayer.add(hand);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 3, 6), cpPants);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(side * 0.16, 0.82, 0.28);
    chairPlayer.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.42, 3, 6), cpPants);
    shin.position.set(side * 0.16, 0.48, 0.5);
    chairPlayer.add(shin);
  }
  chairGroup.add(chairPlayer);

  // Aro de chispas eléctricas
  const shockRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 })
  );
  shockRing.rotation.x = Math.PI / 2;
  shockRing.position.y = 1.15;
  chairGroup.add(shockRing);

  chairGroup.position.set(2.15, 0.18, 1.7);
  chairGroup.scale.setScalar(1.45);
  chairGroup.rotation.y = 0.05;
  scene.add(chairGroup);

  // --- 9. TEATRO DE PENDIENTE 3D A 22,5° (CON ACTOR 3D DESLIZÁNDOSE EN DIRECTO) ---
  const pendientePivot = new THREE.Group();
  pendientePivot.position.set(9.8, 0.0, 0.8);
  pendientePivot.rotation.y = -0.34;
  scene.add(pendientePivot);

  const stairsGroup = new THREE.Group();
  pendientePivot.add(stairsGroup);
  const stairsMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  for (let s = 0; s < 8; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34 + s * 0.3, 1.9), stairsMat);
    st.position.set(-2.9 + s * 0.54, (0.34 + s * 0.3) / 2, 1.45);
    stairsGroup.add(st);
  }

  // Cartel "ME RESBALA" en el lateral blanco de la escalera (idéntico a plato_oficial.jpg y vídeo 1!)
  const sideLogoCv = document.createElement("canvas");
  sideLogoCv.width = 512; sideLogoCv.height = 192;
  const sl = sideLogoCv.getContext("2d");
  sl.fillStyle = "#f8fafc"; sl.fillRect(0, 0, 512, 192);
  sl.fillStyle = "#1d4ed8"; sl.font = "900 54px 'Arial Black', Arial, sans-serif";
  sl.textAlign = "center"; sl.fillText("ME", 256, 74);
  sl.fillText("RESBALA", 256, 146);
  const sideLogoTex = new THREE.CanvasTexture(sideLogoCv);
  sideLogoTex.colorSpace = THREE.SRGBColorSpace;
  const sideLogo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.96), new THREE.MeshBasicMaterial({ map: sideLogoTex }));
  sideLogo.position.set(-1.35, 1.18, 2.42);
  stairsGroup.add(sideLogo);

  const tiltRoom = new THREE.Group();
  tiltRoom.position.set(1.2, 2.45, -0.2);
  const BASE_TILT = (22.5 * Math.PI) / 180;
  tiltRoom.rotation.z = -BASE_TILT;

  const tiltFloorMat = new THREE.MeshStandardMaterial({ color: 0xefd7b8, roughness: 0.55 });
  const tiltWallMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });
  const tiltFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 3.6), tiltFloorMat);
  tiltRoom.add(tiltFloor);
  const tiltBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 0.22), tiltWallMat);
  tiltBack.position.set(0, 1.7, -1.7);
  tiltRoom.add(tiltBack);
  const tiltSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 3.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  tiltSide.position.set(2.7, 1.7, 0);
  tiltRoom.add(tiltSide);

  // Atrezo divertido (mesa de amasar / flotador rosa icónico)
  const propTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 0.8), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }));
  propTable.position.set(-1.2, 0.46, -0.6);
  tiltRoom.add(propTable);
  const flamingo = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 10, 20), new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.25 }));
  flamingo.rotation.x = Math.PI / 2;
  flamingo.position.set(1.4, 0.3, 0.5);
  tiltRoom.add(flamingo);
  const oven = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.18), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 }));
  oven.position.set(1.85, 0.85, -1.52);
  tiltRoom.add(oven);
  const ovenHole = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), new THREE.MeshBasicMaterial({ color: 0x1c1917 }));
  ovenHole.position.set(1.85, 0.78, -1.41);
  tiltRoom.add(ovenHole);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
  shelf.position.set(-1.7, 1.85, -1.45);
  tiltRoom.add(shelf);
  for (let i = 0; i < 3; i++) {
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd6a15c }));
    loaf.scale.set(1.4, 0.7, 0.8);
    loaf.position.set(-2.15 + i * 0.42, 1.98, -1.4);
    tiltRoom.add(loaf);
  }
  const signCv = document.createElement("canvas");
  signCv.width = 256; signCv.height = 64;
  const sg = signCv.getContext("2d");
  sg.fillStyle = "#fde68a"; sg.fillRect(0, 0, 256, 64);
  sg.fillStyle = "#7c2d12"; sg.font = "900 28px Arial"; sg.textAlign = "center"; sg.textBaseline = "middle";
  sg.fillText("HORNO", 128, 34);
  const signTex = new THREE.CanvasTexture(signCv);
  const hornoSign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.34), new THREE.MeshBasicMaterial({ map: signTex }));
  hornoSign.position.set(0.2, 2.55, -1.55);
  tiltRoom.add(hornoSign);

  // Actor 3D jugable dentro del Teatro de Pendiente
  const pendActor = new THREE.Group();
  const paTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.72, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 }));
  paTorso.position.y = 0.72;
  pendActor.add(paTorso);
  const paHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4c49c }));
  paHead.position.y = 1.24;
  pendActor.add(paHead);
  const paApron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.05), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  paApron.position.set(0, 0.64, 0.23);
  pendActor.add(paApron);
  const pendLimb = new THREE.MeshStandardMaterial({ color: 0x166534 });
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 3, 6), pendLimb);
    arm.position.set(side * 0.3, 0.78, 0);
    arm.rotation.z = side * 0.5;
    pendActor.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 3, 6), pendLimb);
    leg.position.set(side * 0.12, 0.28, 0);
    pendActor.add(leg);
  }
  pendActor.position.set(0, 0.15, 0.2);
  pendActor.scale.setScalar(1.15);
  tiltRoom.add(pendActor);
  const pendActor2 = pendActor.clone();
  pendActor2.position.set(1.3, 0.15, -0.3);
  tiltRoom.add(pendActor2);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.15, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.55 })
  );
  door.position.set(0.15, 1.2, -1.55);
  tiltRoom.add(door);
  const stone = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.5, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xd6c3a3, roughness: 0.8 })
  );
  stone.position.set(-1.7, 0.9, -1.55);
  tiltRoom.add(stone);

  pendientePivot.add(tiltRoom);

  // --- 10. FOCOS VOLUMÉTRICOS EN EL TECHO ---
  const beams = [];
  const beamGeo = new THREE.ConeGeometry(1.7, 11.5, 16, 1, true);
  const beamMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.095, side: THREE.DoubleSide, depthWrite: false });
  const beamMatB = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.075, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(beamGeo, i % 2 === 0 ? beamMatA : beamMatB);
    b.position.set(-7.5 + i * 3.0, 9.6, -4.6);
    b.rotation.z = (i - 2.5) * 0.14;
    scene.add(b);
    beams.push({ mesh: b, baseZ: b.rotation.z, idx: i });
  }

  // --- 11. TAPA DE ALCANTARILLA 3D (PREMIO FINAL) ---
  const tapaPrize = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.16, 32),
    [
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.25 }),
      new THREE.MeshBasicMaterial({ map: logoTapaTex }),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    ]
  );
  tapaPrize.rotation.x = Math.PI / 2;
  tapaPrize.position.set(0, 2.35, 2.2);
  tapaPrize.visible = false;
  scene.add(tapaPrize);

  // --- ESPECIALES TEMÁTICOS ---
  const alfaGroup = new THREE.Group();
  alfaGroup.visible = false;
  scene.add(alfaGroup);
  const alfaBodies = [];
  for (let i = 0; i < 2; i++) {
    const b = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 4, 8), new THREE.MeshStandardMaterial({ color: i ? 0x38bdf8 : 0xf97316 }));
    torso.rotation.z = Math.PI / 2;
    b.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4c49c }));
    head.position.x = i ? -0.7 : 0.7;
    b.add(head);
    const limbMat = new THREE.MeshStandardMaterial({ color: i ? 0x1d4ed8 : 0x7c2d12 });
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.55, 3, 6), limbMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(0, 0, s * 0.42);
      b.add(arm);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.6, 3, 6), limbMat);
      leg.rotation.z = Math.PI / 2;
      leg.position.set(i ? 0.85 : -0.85, 0, s * 0.16);
      b.add(leg);
    }
    b.position.set(i ? 1.3 : -1.3, 0.55, 2.4);
    b.scale.setScalar(1.7);
    alfaGroup.add(b);
    alfaBodies.push(b);
  }

  const specialGroup = new THREE.Group();
  scene.add(specialGroup);

  function setSpecialTheme(themeId) {
    while (specialGroup.children.length) specialGroup.remove(specialGroup.children[0]);
    if (themeId === "navidad") {
      scene.background.setHex(0x09162b);
      blueRim.color.setHex(0xef4444);
      goldRim.color.setHex(0xfacc15);
      const snowGeo = new THREE.SphereGeometry(0.08, 6, 6);
      const snowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let i = 0; i < 36; i++) {
        const s = new THREE.Mesh(snowGeo, snowMat);
        s.position.set((Math.random() - 0.5) * 24, 1 + Math.random() * 9, (Math.random() - 0.5) * 16);
        s.userData = { fall: 0.6 + Math.random() * 0.8 };
        specialGroup.add(s);
      }
    } else if (themeId === "halloween") {
      scene.background.setHex(0x16071f);
      blueRim.color.setHex(0xf97316);
      goldRim.color.setHex(0xa855f7);
    } else if (themeId === "verano") {
      scene.background.setHex(0x062038);
      blueRim.color.setHex(0x06b6d4);
      goldRim.color.setHex(0xfde047);
    } else {
      scene.background.setHex(0x040814);
      blueRim.color.setHex(0x38bdf8);
      goldRim.color.setHex(0xfacc15);
    }
  }

  // --- CAMBIO DE PRESENTADOR 3D ---
  function updateHostVisual(id) {
    if (id === "lara") {
      hostJacketMat.color.setHex(0xec4899);
      hostTieMat.color.setHex(0xfdf2f8);
      hostHairMat.color.setHex(0x3b2314);
      longHairMesh.visible = true;
      glassesGrp.visible = false;
      redrawBadge(hostBadge, null, "Lara Álvarez", "#9d174d");
    } else if (id === "yolanda") {
      hostJacketMat.color.setHex(0x9333ea);
      hostTieMat.color.setHex(0xfacc15);
      hostHairMat.color.setHex(0xeab308);
      longHairMesh.visible = true;
      glassesGrp.visible = false;
      redrawBadge(hostBadge, null, "Yolanda Ramos", "#6b21a8");
    } else {
      // Arturo Valls — estilo ¡Ahora Caigo!
      hostJacketMat.color.setHex(0x162b5c);
      hostTieMat.color.setHex(0x38bdf8);
      hostHairMat.color.setHex(0x3a2618);
      longHairMesh.visible = false;
      glassesGrp.visible = true;
      redrawBadge(hostBadge, null, "Arturo Valls", "#0f172a");
    }
  }

  function redrawBadge(b, num, name, bg) {
    const c = b.ctx;
    c.clearRect(0, 0, 256, 112);
    if (num) {
      c.beginPath();
      c.arc(128, 30, 24, 0, Math.PI * 2);
      c.fillStyle = "#111827"; c.fill();
      c.lineWidth = 5; c.strokeStyle = "#facc15"; c.stroke();
      c.fillStyle = "#facc15"; c.font = "900 28px Arial, sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(num), 128, 31);
    }
    const y0 = num ? 62 : 34;
    c.fillStyle = bg;
    c.beginPath(); c.roundRect(22, y0, 212, 42, 21); c.fill();
    c.lineWidth = 3; c.strokeStyle = "#93c5fd"; c.stroke();
    c.fillStyle = "#ffffff"; c.font = "900 24px Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText((name || "").slice(0, 14), 128, y0 + 22);
    b.tex.needsUpdate = true;
  }

  // --- ESTADO DE ANIMACIÓN ---
  let cheerBoost = 0;
  let shockBoost = 0;
  let basculanteActive = false;
  let hostTalkBoost = 0;
  let pendTargetX = 0;
  let pendFallen = false;

  function setCamera(mode) {
    camState.mode = mode;
    tapaPrize.visible = (mode === "finale");
    if (mode !== "pendiente") {
      sofaGroups.forEach((g) => { g.visible = true; });
      sofaPlat.visible = true; sofaLed.visible = true;
      comedianFigures.forEach((c) => { c.grp.visible = true; });
      pendientePivot.position.set(9.8, 0.0, 0.8);
      pendientePivot.rotation.y = -0.34;
      pendientePivot.scale.setScalar(1);
      if (typeof stairsGroup !== "undefined") stairsGroup.visible = true;
    }
    if (mode === "corrientes") {
      leftScreenGroup.position.set(-6.4, 4.15, -1.4);
      hostGroup.position.set(-0.55, 0.25, 1.9);
      hostGroup.rotation.y = 0.55;
      lectern.visible = false;
    } else {
      leftScreenGroup.position.set(-10.2, 4.65, -2.5);
      hostGroup.position.set(-2.6, 0.25, 0.2);
      hostGroup.rotation.y = 0.28;
      lectern.visible = true;
    }
    if (mode === "splash") {
      camState.targetPos.set(0, 6.2, 16.4);
      camState.targetLook.set(0, 2.7, -3.0);
    } else if (mode === "lobby") {
      camState.targetPos.set(-1.6, 5.6, 15.6);
      camState.targetLook.set(0.2, 2.9, -4.5);
    } else if (mode === "stage") {
      camState.targetPos.set(0, 4.6, 12.6);
      camState.targetLook.set(0, 2.3, -2.5);
    } else if (mode === "pendiente") {
      pendientePivot.position.set(-2.4, -2.7, 2.2);
      pendientePivot.rotation.y = 0.0;
      pendientePivot.scale.setScalar(2.25);
      if (typeof stairsGroup !== "undefined") stairsGroup.visible = false;
      sofaGroups.forEach((g) => { g.visible = false; });
      sofaPlat.visible = false; sofaLed.visible = false;
      comedianFigures.forEach((c) => { c.grp.visible = false; });
      camState.targetPos.set(0.0, 4.6, 10.2);
      camState.targetLook.set(0.1, 3.4, 1.6);
    } else if (mode === "corrientes") {
      camState.targetPos.set(0.3, 3.8, 9.6);
      camState.targetLook.set(0.5, 2.15, 1.2);
    } else if (mode === "alfabody") {
      camState.targetPos.set(0, 8.6, 6.4);
      camState.targetLook.set(0, 0.3, 2.2);
    } else if (mode === "host") {
      camState.targetPos.set(-1.2, 2.6, 4.2);
      camState.targetLook.set(-2.6, 1.85, -0.3);
    } else if (mode === "finale") {
      camState.targetPos.set(0, 3.2, 8.4);
      camState.targetLook.set(0, 2.35, 1.6);
    } else if (mode === "explore") {
      camState.explorePos.set(0, 2.2, 10.6);
      camState.exploreYaw = 0;
      camState.explorePitch = -0.04;
    }
  }

  // --- CONTROLES DE CÁMARA LIBRE (MODO EXPLORAR EL PLATÓ) ---
  let dragActive = false, lastDragX = 0, lastDragY = 0;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (camState.mode !== "explore") return;
    dragActive = true;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragActive || camState.mode !== "explore") return;
    const dx = e.clientX - lastDragX;
    const dy = e.clientY - lastDragY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    camState.exploreYaw -= dx * 0.005;
    camState.explorePitch = Math.max(-0.55, Math.min(0.45, camState.explorePitch - dy * 0.004));
  });
  window.addEventListener("pointerup", () => { dragActive = false; });

  // --- LOOP DE RENDER ---
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (camState.mode === "explore") {
      const spd = 6.2 * dt;
      const fwdX = -Math.sin(camState.exploreYaw);
      const fwdZ = -Math.cos(camState.exploreYaw);
      const rgtX = Math.cos(camState.exploreYaw);
      const rgtZ = -Math.sin(camState.exploreYaw);
      camState.explorePos.x = Math.max(-13, Math.min(13, camState.explorePos.x + (fwdX * -camState.joyY + rgtX * camState.joyX) * spd));
      camState.explorePos.z = Math.max(-5, Math.min(16, camState.explorePos.z + (fwdZ * -camState.joyY + rgtZ * camState.joyX) * spd));
      camera.position.lerp(camState.explorePos, 0.25);
      const lookAt = new THREE.Vector3(
        camera.position.x + fwdX * 8,
        camera.position.y + Math.sin(camState.explorePitch) * 8,
        camera.position.z + fwdZ * 8
      );
      camera.lookAt(lookAt);
    } else {
      const orbitX = (camState.mode === "splash")
        ? Math.sin(t * 0.28) * 3.4
        : (camState.mode === "lobby" ? Math.sin(t * 0.22) * 1.4 : 0);
      const desired = camState.targetPos.clone();
      desired.x += orbitX;
      camera.position.lerp(desired, Math.min(1, dt * 3.0));
      camState.curLook.lerp(camState.targetLook, Math.min(1, dt * 3.4));
      camera.lookAt(camState.curLook);
    }

    // Focos volumétricos suaves
    beams.forEach((b) => {
      b.mesh.rotation.z = b.baseZ + Math.sin(t * 0.8 + b.idx) * 0.16;
    });

    // Público animado
    cheerBoost = Math.max(0, cheerBoost - dt * 1.5);
    const amp = 0.05 + cheerBoost * 0.22;
    for (let i = 0; i < audienceMembers.length; i++) {
      const a = audienceMembers[i];
      a.mesh.position.y = a.baseY + Math.abs(Math.sin(t * (a.speed + cheerBoost * 3.5) + a.phase)) * amp;
    }

    // Cómicos en sofás
    comedianFigures.forEach((c) => {
      c.grp.position.y = c.baseY + Math.sin(t * 2.1 + c.phase) * 0.025;
    });

    // Presentador gesticulando
    hostTalkBoost = Math.max(0, hostTalkBoost - dt * 0.8);
    hostHeadGrp.rotation.y = Math.sin(t * 1.5) * 0.16;
    hostRightArm.rotation.x = -0.65 - Math.abs(Math.sin(t * (3.2 + hostTalkBoost * 4))) * (0.14 + hostTalkBoost * 0.2);

    // Teatro de Pendiente 22,5° + basculante + actor 3D
    if (basculanteActive) {
      tiltRoom.rotation.z = Math.sin(t * 1.35) * BASE_TILT;
    } else {
      tiltRoom.rotation.z += (-BASE_TILT - tiltRoom.rotation.z) * Math.min(1, dt * 4);
    }
    pendActor.position.x += (pendTargetX - pendActor.position.x) * Math.min(1, dt * 8);
    pendActor.rotation.z += ((pendFallen ? -1.75 : 0.22) - pendActor.rotation.z) * Math.min(1, dt * 8);
    pendActor.position.y = 0.15 + (pendFallen ? -0.05 : Math.abs(Math.sin(t * 6)) * 0.03);
    if (typeof pendActor2 !== "undefined") {
      pendActor2.position.x += ((pendTargetX * 0.55 + 0.8) - pendActor2.position.x) * Math.min(1, dt * 5);
      pendActor2.rotation.z += ((pendFallen ? -1.35 : -0.22) - pendActor2.rotation.z) * Math.min(1, dt * 6);
      pendActor2.position.y = 0.15 + (pendFallen ? 0 : Math.abs(Math.sin(t * 3.2)) * 0.04);
    }
    alfaGroup.visible = camState.mode === "alfabody";
    chairGroup.visible = camState.mode === "corrientes" || camState.mode === "lobby" || camState.mode === "splash";
    if (alfaGroup.visible) {
      alfaBodies.forEach((b, i) => { b.rotation.y = Math.sin(t * 0.8 + i) * 0.15; });
    }

    // Chispas en silla eléctrica
    if (shockBoost > 0) {
      shockBoost = Math.max(0, shockBoost - dt * 0.7);
      shockRing.material.opacity = shockBoost * 0.95;
      shockRing.scale.setScalar(1 + (1 - shockBoost) * 0.5);
      chairPlayer.position.x = (Math.random() - 0.5) * 0.18 * shockBoost;
      chairPlayer.position.y = Math.abs(Math.sin(t * 42)) * 0.38 * shockBoost;
      chairPlayer.rotation.z = Math.sin(t * 36) * 0.25 * shockBoost;
      bolts.forEach((bolt, i) => {
        bolt.material.opacity = shockBoost * (0.45 + 0.55 * Math.abs(Math.sin(t * 28 + i)));
        bolt.material.color.setHex(i % 2 ? 0xffffff : 0x7dd3fc);
        bolt.rotation.z = (i - 3) * 0.35 + Math.sin(t * 30 + i) * 0.4;
      });
      blueRim.color.setHex(0xef4444);
      goldRim.color.setHex(0xf97316);
      if (camState.mode === "corrientes") {
        camera.position.x += (Math.random() - 0.5) * 0.08 * shockBoost;
        camera.position.y += (Math.random() - 0.5) * 0.06 * shockBoost;
      }
    } else {
      shockRing.material.opacity = 0;
      chairPlayer.position.set(0, 0, 0);
      chairPlayer.rotation.z = 0;
      bolts.forEach((bolt) => { bolt.material.opacity = 0; });
    }

    if (tapaPrize.visible) tapaPrize.rotation.z = t * 1.3;

    specialGroup.children.forEach((ch) => {
      if (ch.userData && ch.userData.fall) {
        ch.position.y -= ch.userData.fall * dt;
        if (ch.position.y < 0.2) ch.position.y = 9.5;
      }
    });

    renderer.render(scene, camera);
  }
  animate();

  function fitRenderer() {
    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener("resize", fitRenderer);
  window.addEventListener("mr-fit", fitRenderer);
  window.addEventListener("orientationchange", () => setTimeout(fitRenderer, 60));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fitRenderer);
  fitRenderer();

  window.MR_3D = {
    setCamera,
    showAlfabody: (letter) => {
      alfaGroup.visible = true;
      const code = (letter || "A").toUpperCase().charCodeAt(0);
      alfaBodies[0].rotation.z = ((code % 5) - 2) * 0.25;
      alfaBodies[1].rotation.z = ((code % 7) - 3) * 0.18;
    },
    setScreenText: (title, sub) => drawCentralScreen(title, sub, title ? "trial" : "logo"),
    showOfficialLogo: () => { drawCentralScreen("", "", "logo"); drawLeftScreenLogo(); },
    setCorrientesBoard: (target, forbidden, shocked) => drawCorrientesBoard(target, forbidden, shocked),
    resetLeftScreen: () => drawLeftScreenLogo(),
    triggerShock: () => { shockBoost = 1.0; cheerBoost = 1.0; },
    setPendienteActor: (xNorm, fallen, wallHex, floorHex) => {
      pendTargetX = Math.max(-2.1, Math.min(2.1, (xNorm - 0.5) * 4.2));
      pendFallen = !!fallen;
      if (wallHex) tiltWallMat.color.set(wallHex);
      if (floorHex) tiltFloorMat.color.set(floorHex);
    },
    setBasculante: (on) => { basculanteActive = !!on; },
    setSlopeState: (on) => { basculanteActive = !!on; },
    cheer: (power = 1) => { cheerBoost = Math.min(1.8, Math.max(cheerBoost, power)); },
    hostTalk: () => { hostTalkBoost = 1.2; },
    setHost: (id) => updateHostVisual(id),
    setPresenter: (id) => updateHostVisual(id),
    setBanner: (title, sub) => drawCentralScreen(title, sub, title ? "trial" : "logo"),
    react: (kind) => {
      if (kind === "shock") { shockBoost = 1.0; cheerBoost = 1.0; }
      else if (kind === "win" || kind === "applause") { cheerBoost = 1.4; }
      else if (kind === "laugh") { cheerBoost = 1.0; }
      hostTalkBoost = 1.0;
    },
    setPlayerAccessory: () => {},
    setCastNames: (names) => {
      (names || []).slice(0, 7).forEach((n, idx) => {
        if (comedianFigures[idx]) {
          redrawBadge(comedianFigures[idx].badge, idx + 1, n, idx === 0 ? "#ca8a04" : "#1d4ed8");
        }
      });
    },
    setSpecial: setSpecialTheme,
    setExploreJoy: (x, y) => { camState.joyX = x; camState.joyY = y; },
    setQuality: (q) => {
      quality = q === "high" ? "high" : "light";
      renderer.setPixelRatio(quality === "high" ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    },
    showChatPhotoOnScreen: (dataUrl, caption) => {
      const img = new Image();
      img.onload = () => {
        drawBlueNightBackdrop(ledCtx, 1024, 512);
        const sc = Math.min(820 / img.width, 390 / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ledCtx.drawImage(img, (1024 - dw) / 2, 24, dw, dh);
        ledCtx.fillStyle = "rgba(4,12,28,0.82)";
        ledCtx.fillRect(0, 434, 1024, 78);
        ledCtx.fillStyle = "#facc15";
        ledCtx.font = "900 30px Arial, sans-serif";
        ledCtx.textAlign = "center";
        ledCtx.fillText((caption || "FOTO EN EL PLATÓ").slice(0, 44), 512, 482);
        ledTex.needsUpdate = true;
      };
      img.src = dataUrl;
    }
  };
})();
