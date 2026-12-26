/* Plató 3D Oficial de Me Resbala (v1.0) — Three.js ligero optimizado para Redmi A2.
   Fiel al plató real: plataforma ovalada, 2 sofás de cómicos, atril del presentador,
   pantalla LED skyline + pantalla lateral Tapa de Alcantarilla, 2 gradas con público animado,
   focos volumétricos y el icónico Teatro de Pendiente a 22,5° a la derecha. */
import * as THREE from "./lib/three.module.min.js";

(function () {
  const container = document.getElementById("plato-3d");
  if (!container) return;

  let quality = "light"; // light (Redmi A2 por defecto) | high
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a18);
  scene.fog = new THREE.FogExp2(0x050a18, 0.022);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 90);
  camera.position.set(0, 6.2, 15.8);
  camera.lookAt(0, 2.1, -1.0);

  const camState = {
    mode: "lobby", // lobby | stage | pendiente | host | finale
    targetPos: new THREE.Vector3(0, 6.2, 15.8),
    targetLook: new THREE.Vector3(0, 2.1, -1.0),
    curLook: new THREE.Vector3(0, 2.1, -1.0)
  };

  // Luces principales (ligeras, sin shadow maps pesados para Redmi A2)
  const hemi = new THREE.HemisphereLight(0x8ec5ff, 0x0b1224, 1.15);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(4, 14, 10);
  scene.add(keyLight);
  const blueRim = new THREE.PointLight(0x38bdf8, 2.4, 28);
  blueRim.position.set(-8, 6, 2);
  scene.add(blueRim);
  const goldRim = new THREE.PointLight(0xfacc15, 2.0, 26);
  goldRim.position.set(8, 6.5, 3);
  scene.add(goldRim);

  const texLoader = new THREE.TextureLoader();
  const logoTapaTex = texLoader.load("assets/logo_tapa.jpg");
  logoTapaTex.colorSpace = THREE.SRGBColorSpace;

  // --- 1. SUELO NEGRO REFLECTANTE + PLATAFORMA OVALADA CENTRAL ---
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x070d1c, roughness: 0.22, metalness: 0.55 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 42), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const stageOval = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.9, 0.26, 48),
    new THREE.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.32, metalness: 0.15 })
  );
  stageOval.scale.set(1.22, 1, 0.72);
  stageOval.position.set(0, 0.13, 2.4);
  scene.add(stageOval);

  const stageRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.78, 0.09, 10, 56),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  stageRing.rotation.x = Math.PI / 2;
  stageRing.scale.set(1.22, 0.72, 1);
  stageRing.position.set(0, 0.25, 2.4);
  scene.add(stageRing);

  // --- 2. PANTALLA LED CENTRAL (SKYLINE + LUNA + TEXTO DINÁMICO) ---
  const ledCanvas = document.createElement("canvas");
  ledCanvas.width = 1024;
  ledCanvas.height = 512;
  const ledCtx = ledCanvas.getContext("2d");
  const ledTex = new THREE.CanvasTexture(ledCanvas);
  ledTex.colorSpace = THREE.SRGBColorSpace;

  function drawLedScreen(title = "ME RESBALA", subtitle = "PLATÓ OFICIAL 3D", accent = "#38bdf8") {
    const g = ledCtx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#04122e");
    g.addColorStop(0.55, "#0b3b75");
    g.addColorStop(1, "#071836");
    ledCtx.fillStyle = g;
    ledCtx.fillRect(0, 0, 1024, 512);

    // Estrellas
    ledCtx.fillStyle = "rgba(255,255,255,0.65)";
    for (let i = 0; i < 65; i++) {
      const sx = (i * 157) % 1024;
      const sy = (i * 73) % 240;
      ledCtx.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
    }

    // Luna llena brillante como en plato_oficial.jpg
    const moon = ledCtx.createRadialGradient(512, 128, 10, 512, 128, 95);
    moon.addColorStop(0, "#ffffff");
    moon.addColorStop(0.45, "#bae6fd");
    moon.addColorStop(1, "rgba(56,189,248,0)");
    ledCtx.fillStyle = moon;
    ledCtx.beginPath();
    ledCtx.arc(512, 128, 95, 0, Math.PI * 2);
    ledCtx.fill();

    // Skyline nocturno
    ledCtx.fillStyle = "#061b3a";
    const heights = [150, 210, 120, 260, 190, 140, 230, 175, 290, 160, 240, 200, 130, 250, 180, 220];
    heights.forEach((h, i) => {
      const bx = i * 64;
      ledCtx.fillRect(bx + 2, 512 - h, 58, h);
      ledCtx.fillStyle = "rgba(125,211,252,0.45)";
      for (let wy = 512 - h + 14; wy < 495; wy += 20) {
        for (let wx = bx + 10; wx < bx + 52; wx += 14) {
          if ((wx + wy + i) % 3 !== 0) ledCtx.fillRect(wx, wy, 7, 10);
        }
      }
      ledCtx.fillStyle = "#061b3a";
    });

    // Título central de la prueba / gala
    ledCtx.fillStyle = "rgba(4, 14, 34, 0.52)";
    ledCtx.fillRect(110, 210, 804, 165);
    ledCtx.strokeStyle = accent;
    ledCtx.lineWidth = 6;
    ledCtx.strokeRect(110, 210, 804, 165);

    ledCtx.textAlign = "center";
    ledCtx.font = "900 72px 'Arial Black', sans-serif";
    ledCtx.fillStyle = "#facc15";
    ledCtx.shadowColor = "rgba(0,0,0,0.85)";
    ledCtx.shadowBlur = 14;
    ledCtx.fillText(title.toUpperCase().slice(0, 22), 512, 292);

    ledCtx.font = "800 32px Arial, sans-serif";
    ledCtx.fillStyle = "#e0f2fe";
    ledCtx.shadowBlur = 6;
    ledCtx.fillText(subtitle.toUpperCase().slice(0, 38), 512, 346);
    ledCtx.shadowBlur = 0;

    ledTex.needsUpdate = true;
  }
  drawLedScreen();

  const mainLed = new THREE.Mesh(
    new THREE.PlaneGeometry(11.4, 5.7),
    new THREE.MeshBasicMaterial({ map: ledTex })
  );
  mainLed.position.set(0, 3.6, -7.2);
  scene.add(mainLed);

  const ledFrame = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 6.1, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
  );
  ledFrame.position.set(0, 3.6, -7.35);
  scene.add(ledFrame);

  // Pantalla lateral izquierda con Logo Oficial Tapa de Alcantarilla
  const sideScreenGroup = new THREE.Group();
  sideScreenGroup.position.set(-10.2, 4.0, -2.5);
  sideScreenGroup.rotation.y = 0.56;
  const sideFrame = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 3.6, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x334155, emissiveIntensity: 0.35 })
  );
  sideScreenGroup.add(sideFrame);
  const sideFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.1, 3.1),
    new THREE.MeshBasicMaterial({ map: logoTapaTex })
  );
  sideFace.position.z = 0.14;
  sideScreenGroup.add(sideFace);
  scene.add(sideScreenGroup);

  // --- 3. DOS GRADAS ESCALONADAS + PÚBLICO 3D ANIMADO (64 ESPECTADORES INSTANCED) ---
  function buildStands(sideX, rotY) {
    const g = new THREE.Group();
    g.position.set(sideX, 0, -4.6);
    g.rotation.y = rotY;
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xa5b4fc });
    for (let r = 0; r < 4; r++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.42, 0.95), stepMat);
      step.position.set(0, 0.21 + r * 0.44, -r * 0.85);
      g.add(step);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.06, 0.05), stripMat);
      strip.position.set(0, 0.40 + r * 0.44, -r * 0.85 + 0.48);
      g.add(strip);
    }
    scene.add(g);
    return g;
  }
  const leftStand = buildStands(-5.6, 0.26);
  const rightStand = buildStands(5.6, -0.26);

  // Público animado con InstancedMesh (muy ligero para Redmi A2)
  const audienceCount = 64;
  const bodyGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.56, 8);
  const headGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const audBodyMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const audHeadMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const audBodies = new THREE.InstancedMesh(bodyGeo, audBodyMat, audienceCount);
  const audHeads = new THREE.InstancedMesh(headGeo, audHeadMat, audienceCount);

  const audienceMeta = [];
  const shirtPalette = [0x38bdf8, 0xf43f5e, 0xfacc15, 0x22c55e, 0xa855f7, 0xf97316, 0xe2e8f0, 0x06b6d4];
  const skinPalette = [0xf4c49c, 0xe8b088, 0xd4966a, 0xf9d5b5];
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  let idx = 0;
  for (let side = 0; side < 2; side++) {
    const stand = side === 0 ? leftStand : rightStand;
    stand.updateMatrixWorld(true);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        const localPos = new THREE.Vector3(-2.45 + c * 0.70, 0.70 + r * 0.44, -r * 0.85);
        const worldPos = localPos.applyMatrix4(stand.matrixWorld);
        audienceMeta.push({
          base: worldPos,
          phase: (idx * 1.37) % (Math.PI * 2),
          speed: 2.2 + (idx % 5) * 0.35
        });
        colorTmp.setHex(shirtPalette[idx % shirtPalette.length]);
        audBodies.setColorAt(idx, colorTmp);
        colorTmp.setHex(skinPalette[idx % skinPalette.length]);
        audHeads.setColorAt(idx, colorTmp);
        idx++;
      }
    }
  }
  audBodies.instanceColor.needsUpdate = true;
  audHeads.instanceColor.needsUpdate = true;
  scene.add(audBodies);
  scene.add(audHeads);

  // --- 4. SOFÁS DE CÓMICOS (IZQUIERDA) + CÓMICOS 3D ---
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-7.2, 0, 1.0);
  sofaGroup.rotation.y = 0.65;
  const riser = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.34, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
  );
  riser.position.y = 0.17;
  sofaGroup.add(riser);
  const riserLed = new THREE.Mesh(
    new THREE.BoxGeometry(5.68, 0.06, 3.68),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  riserLed.position.y = 0.34;
  sofaGroup.add(riserLed);

  function addSofa(zOffset, yOffset) {
    const sg = new THREE.Group();
    sg.position.set(0, yOffset, zOffset);
    const blueVelvet = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 });
    const whiteArm = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 1.0), blueVelvet);
    seat.position.y = 0.25;
    sg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.75, 0.24), blueVelvet);
    back.position.set(0, 0.62, -0.38);
    sg.add(back);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 1.05), whiteArm);
    armL.position.set(-1.95, 0.34, 0);
    sg.add(armL);
    const armR = armL.clone();
    armR.position.x = 1.95;
    sg.add(armR);
    sofaGroup.add(sg);
  }
  addSofa(0.65, 0.35);
  addSofa(-0.85, 0.65);

  // 6 cómicos 3D sentados en los sofás
  const comicColors = [0xf43f5e, 0x22c55e, 0xfacc15, 0x38bdf8, 0xa855f7, 0xf97316];
  const seatedComics = [];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const row = i < 3 ? 0 : 1;
    const col = i % 3;
    cg.position.set(-1.15 + col * 1.15, row === 0 ? 0.85 : 1.15, row === 0 ? 0.65 : -0.85);
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: comicColors[i], roughness: 0.5 })
    );
    torso.position.y = 0.3;
    cg.add(torso);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.5 })
    );
    head.position.y = 0.78;
    cg.add(head);
    sofaGroup.add(cg);
    seatedComics.push(cg);
  }
  scene.add(sofaGroup);

  // --- 5. ATRIL Y PRESENTADOR 3D ---
  const hostGroup = new THREE.Group();
  hostGroup.position.set(-3.2, 0.26, -1.6);
  hostGroup.rotation.y = 0.25;

  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.42, 1.18, 18),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.25 })
  );
  podium.position.y = 0.59;
  hostGroup.add(podium);

  const podiumLogo = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 20),
    new THREE.MeshBasicMaterial({ map: logoTapaTex })
  );
  podiumLogo.position.set(0, 0.68, 0.51);
  hostGroup.add(podiumLogo);

  const hostAvatar = new THREE.Group();
  hostAvatar.position.set(0, 0.1, -0.55);
  const hostSuitMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const hostTieMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
  const hostHairMat = new THREE.MeshStandardMaterial({ color: 0x3a281d, roughness: 0.6 });

  const hTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.95, 12), hostSuitMat);
  hTorso.position.y = 1.12;
  hostAvatar.add(hTorso);
  const hTie = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.08), hostTieMat);
  hTie.position.set(0, 1.24, 0.26);
  hostAvatar.add(hTie);
  const hHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.45 })
  );
  hHead.position.y = 1.82;
  hostAvatar.add(hHead);
  const hHair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hostHairMat);
  hHair.position.y = 1.86;
  hostAvatar.add(hHair);
  hostGroup.add(hostAvatar);
  scene.add(hostGroup);

  // --- 6. TEATRO DE PENDIENTE A 22,5° (DERECHA, ICÓNICO) ---
  const pendienteRoot = new THREE.Group();
  pendienteRoot.position.set(7.6, 0, 0.6);
  pendienteRoot.rotation.y = -0.45;
  scene.add(pendienteRoot);

  // Escalera blanca lateral con rótulo "ME RESBALA"
  const stairCanvas = document.createElement("canvas");
  stairCanvas.width = 512;
  stairCanvas.height = 256;
  const sctx = stairCanvas.getContext("2d");
  sctx.fillStyle = "#f8fafc";
  sctx.fillRect(0, 0, 512, 256);
  sctx.fillStyle = "#1d4ed8";
  sctx.font = "900 70px 'Arial Black', sans-serif";
  sctx.textAlign = "center";
  sctx.fillText("ME", 256, 110);
  sctx.fillText("RESBALA", 256, 190);
  const stairTex = new THREE.CanvasTexture(stairCanvas);
  stairTex.colorSpace = THREE.SRGBColorSpace;

  const stairBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.2, 1.3),
    new THREE.MeshStandardMaterial({ map: stairTex, roughness: 0.35 })
  );
  stairBase.position.set(-1.7, 1.1, 2.1);
  pendienteRoot.add(stairBase);

  for (let st = 0; st < 7; st++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.30, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    step.position.set(-3.1 + st * 0.44, 0.16 + st * 0.30, 2.1);
    pendienteRoot.add(step);
  }

  // Plataforma inclinada exactamente a 22,5° (y capaz de bascular!)
  const slopePivot = new THREE.Group();
  slopePivot.position.set(1.2, 2.1, -0.4);
  slopePivot.rotation.z = THREE.MathUtils.degToRad(-22.5);
  pendienteRoot.add(slopePivot);

  const slopeFloorMat = new THREE.MeshStandardMaterial({ color: 0xf3d7a8, roughness: 0.55 });
  const slopeWallMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65 });

  const slopeFloor = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 4.6), slopeFloorMat);
  slopePivot.add(slopeFloor);

  const slopeBackWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.8, 0.2), slopeWallMat);
  slopeBackWall.position.set(0, 1.9, -2.2);
  slopePivot.add(slopeBackWall);

  const slopeSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 4.6), slopeWallMat);
  slopeSideWall.position.set(3.0, 1.9, 0);
  slopePivot.add(slopeSideWall);

  // Atrezzo de la pendiente (flotador flamenco rosa + mesa/cama)
  const flamingo = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.18, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
  );
  flamingo.rotation.x = Math.PI / 2;
  flamingo.position.set(-1.5, 0.32, 0.9);
  slopePivot.add(flamingo);

  const propTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.72, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 })
  );
  propTable.position.set(1.5, 0.48, -0.8);
  slopePivot.add(propTable);

  // Cómico 3D interactivo en la pendiente (avatar del jugador!)
  const slopePlayer = new THREE.Group();
  slopePlayer.position.set(0, 0.15, 0.2);
  const spTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.78, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  spTorso.position.y = 0.62;
  slopePlayer.add(spTorso);
  const spHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.45 })
  );
  spHead.position.y = 1.24;
  slopePlayer.add(spHead);

  // Accesorio desbloqueable en la Tienda (corona / sombrero / gafas)
  const playerCrown = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.34, 6),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x92400e, metalness: 0.6, roughness: 0.2 })
  );
  playerCrown.position.y = 1.56;
  playerCrown.visible = false;
  slopePlayer.add(playerCrown);

  const playerTopHat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.20, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.3 })
  );
  playerTopHat.position.y = 1.54;
  playerTopHat.visible = false;
  slopePlayer.add(playerTopHat);

  slopePivot.add(slopePlayer);

  // --- 7. FOCOS DE TECHO VOLUMÉTRICOS EN ABANICO ---
  const beams = [];
  const beamGeo = new THREE.ConeGeometry(1.15, 11, 14, 1, true);
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0x818cf8,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const cone = new THREE.Mesh(beamGeo, mat);
    cone.position.set(-7.5 + i * 3.0, 9.2, -5.8);
    cone.rotation.z = (i - 2.5) * 0.16;
    cone.rotation.x = 0.22;
    scene.add(cone);
    beams.push(cone);
  }

  // --- 8. DECORADOS DE ESPECIALES 3D (APAGADO / NORMAL POR DEFECTO) ---
  const specialGroup = new THREE.Group();
  scene.add(specialGroup);
  let activeSpecial = "normal";

  // Partículas (nieve / confeti)
  const particleCount = 120;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 24;
    pPos[i * 3 + 1] = Math.random() * 11;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    pCol[i * 3] = 1; pCol[i * 3 + 1] = 1; pCol[i * 3 + 2] = 1;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.9 });
  const particles = new THREE.Points(pGeo, pMat);
  particles.visible = false;
  scene.add(particles);

  let confettiTimer = 0;

  function buildSpecialDecor(mode) {
    activeSpecial = mode || "normal";
    while (specialGroup.children.length) specialGroup.remove(specialGroup.children[0]);

    if (activeSpecial === "navidad") {
      scene.background.setHex(0x0b162e);
      // Árbol de Navidad 3D junto a la pantalla central
      const tree = new THREE.Group();
      tree.position.set(-4.6, 0.2, -3.5);
      const green = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2 - i * 0.28, 1.5, 10), green);
        cone.position.y = 0.9 + i * 1.0;
        tree.add(cone);
      }
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      star.position.y = 3.85;
      tree.add(star);
      specialGroup.add(tree);

      // Nieve blanca
      particles.visible = true;
      for (let i = 0; i < particleCount; i++) {
        pCol[i * 3] = 0.92; pCol[i * 3 + 1] = 0.97; pCol[i * 3 + 2] = 1.0;
      }
      pGeo.attributes.color.needsUpdate = true;
      beams.forEach((b, i) => b.material.color.setHex(i % 2 === 0 ? 0xef4444 : 0xfacc15));
    } else if (activeSpecial === "halloween") {
      scene.background.setHex(0x160722);
      const orange = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, roughness: 0.5 });
      [-4.8, 4.8, -1.8].forEach((px, i) => {
        const pump = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), orange);
        pump.scale.set(1.15, 0.85, 1.15);
        pump.position.set(px, 0.55, 1.5 - i * 1.6);
        specialGroup.add(pump);
      });
      particles.visible = true;
      for (let i = 0; i < particleCount; i++) {
        pCol[i * 3] = 0.98; pCol[i * 3 + 1] = 0.45; pCol[i * 3 + 2] = 0.08;
      }
      pGeo.attributes.color.needsUpdate = true;
      beams.forEach((b, i) => b.material.color.setHex(i % 2 === 0 ? 0xa855f7 : 0xf97316));
    } else if (activeSpecial === "verano") {
      scene.background.setHex(0x06253b);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a });
      [-5.2, 4.9].forEach((px) => {
        const palm = new THREE.Group();
        palm.position.set(px, 0.2, -2.5);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 3.6, 8), trunkMat);
        trunk.position.y = 1.8;
        palm.add(trunk);
        for (let l = 0; l < 5; l++) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.4), leafMat);
          leaf.position.y = 3.5;
          leaf.rotation.y = (l / 5) * Math.PI * 2;
          leaf.rotation.z = -0.35;
          palm.add(leaf);
        }
        specialGroup.add(palm);
      });
      particles.visible = false;
      beams.forEach((b, i) => b.material.color.setHex(i % 2 === 0 ? 0x06b6d4 : 0xfacc15));
    } else {
      scene.background.setHex(0x050a18);
      particles.visible = confettiTimer > 0;
      beams.forEach((b, i) => b.material.color.setHex(i % 2 === 0 ? 0x38bdf8 : 0x818cf8));
    }
  }

  // --- ESTADO DE ANIMACIÓN Y REACCIONES ---
  let reactionType = "idle";
  let reactionTimer = 0;
  const slopeAnim = { pos: 0, tiltDeg: 22.5, slipping: false };

  function setCamera(mode) {
    camState.mode = mode;
    if (mode === "pendiente") {
      camState.targetPos.set(6.4, 4.6, 9.8);
      camState.targetLook.set(7.6, 2.7, 0.2);
    } else if (mode === "host") {
      camState.targetPos.set(-1.2, 3.2, 5.2);
      camState.targetLook.set(-3.0, 1.8, -1.6);
    } else if (mode === "stage") {
      camState.targetPos.set(0, 5.0, 13.2);
      camState.targetLook.set(0, 2.2, -1.5);
    } else if (mode === "finale") {
      camState.targetPos.set(0, 4.4, 11.4);
      camState.targetLook.set(0, 2.6, -2.5);
    } else {
      camState.targetPos.set(0, 6.2, 15.8);
      camState.targetLook.set(0, 2.1, -1.0);
    }
  }

  function setPresenter(id) {
    if (id === "lara") {
      hostSuitMat.color.setHex(0xbe185d);
      hostTieMat.color.setHex(0xf9a8d4);
      hostHairMat.color.setHex(0x3b2314);
    } else if (id === "yolanda") {
      hostSuitMat.color.setHex(0x7e22ce);
      hostTieMat.color.setHex(0xfacc15);
      hostHairMat.color.setHex(0x1f2937);
    } else {
      hostSuitMat.color.setHex(0x1e293b);
      hostTieMat.color.setHex(0x38bdf8);
      hostHairMat.color.setHex(0x3a281d);
    }
  }

  function react(type) {
    reactionType = type;
    reactionTimer = type === "win" ? 4.2 : 2.2;
    if (type === "win" || type === "applause") {
      beams.forEach((b) => b.material.color.setHex(0xfacc15));
      if (type === "win") {
        confettiTimer = 4.5;
        particles.visible = true;
        const cols = [[1, 0.8, 0.1], [0.22, 0.74, 0.97], [0.96, 0.25, 0.37], [0.13, 0.77, 0.37]];
        for (let i = 0; i < particleCount; i++) {
          const c = cols[i % cols.length];
          pCol[i * 3] = c[0]; pCol[i * 3 + 1] = c[1]; pCol[i * 3 + 2] = c[2];
        }
        pGeo.attributes.color.needsUpdate = true;
      }
    } else if (type === "boo") {
      beams.forEach((b) => b.material.color.setHex(0xef4444));
    } else if (type === "laugh") {
      beams.forEach((b, i) => b.material.color.setHex(i % 2 === 0 ? 0x22c55e : 0x38bdf8));
    }
  }

  const slopeThemes = [
    { floor: 0xf3d7a8, wall: 0x38bdf8 }, // Playa
    { floor: 0xe2e8f0, wall: 0xf59e0b }, // Cocina
    { floor: 0xd6d3d1, wall: 0x10b981 }, // Salón
    { floor: 0xfef3c7, wall: 0xec4899 }, // Bar
    { floor: 0xe0f2fe, wall: 0x6366f1 }  // Clínica
  ];

  function setSlopeState(posNorm, tiltDeg = 22.5, slipping = false, setIdx = 0) {
    slopeAnim.pos = Math.max(-1, Math.min(1, posNorm));
    slopeAnim.tiltDeg = tiltDeg;
    slopeAnim.slipping = slipping;
    const th = slopeThemes[setIdx % slopeThemes.length];
    slopeFloorMat.color.setHex(th.floor);
    slopeWallMat.color.setHex(th.wall);
  }

  function setPlayerAccessory(accId) {
    playerCrown.visible = accId === "corona";
    playerTopHat.visible = accId === "chistera";
    if (accId === "traje_oro") spTorso.material.color.setHex(0xf59e0b);
    else if (accId === "traje_neon") spTorso.material.color.setHex(0x22d3ee);
    else spTorso.material.color.setHex(0xfacc15);
  }

  function setQuality(q) {
    quality = q === "high" ? "high" : "light";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === "high" ? 2.0 : 1.25));
  }

  // --- LOOP PRINCIPAL ---
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Cámara suave con leve órbita viva en lobby
    const desired = camState.targetPos.clone();
    if (camState.mode === "lobby") {
      desired.x += Math.sin(t * 0.28) * 1.35;
      desired.y += Math.sin(t * 0.42) * 0.18;
    } else if (camState.mode === "finale") {
      desired.x += Math.sin(t * 0.6) * 2.2;
    }
    camera.position.lerp(desired, 0.06);
    camState.curLook.lerp(camState.targetLook, 0.08);
    camera.lookAt(camState.curLook);

    // Focos barriendo suavemente
    beams.forEach((b, i) => {
      b.rotation.z = (i - 2.5) * 0.16 + Math.sin(t * 0.9 + i) * 0.14;
    });

    // Reacción del público 3D
    if (reactionTimer > 0) {
      reactionTimer -= dt;
      if (reactionTimer <= 0) {
        reactionType = "idle";
        buildSpecialDecor(activeSpecial);
      }
    }

    const excite = reactionType === "win" || reactionType === "applause" || reactionType === "laugh" ? 1.0 : 0.22;
    for (let i = 0; i < audienceCount; i++) {
      const m = audienceMeta[i];
      const hop = Math.abs(Math.sin(t * (m.speed + excite * 5.2) + m.phase)) * (0.04 + excite * 0.22);
      dummy.position.set(m.base.x, m.base.y + hop, m.base.z);
      dummy.rotation.set(0, 0, Math.sin(t * 3 + m.phase) * 0.08 * excite);
      dummy.updateMatrix();
      audBodies.setMatrixAt(i, dummy.matrix);
      dummy.position.set(m.base.x, m.base.y + 0.42 + hop, m.base.z);
      dummy.updateMatrix();
      audHeads.setMatrixAt(i, dummy.matrix);
    }
    audBodies.instanceMatrix.needsUpdate = true;
    audHeads.instanceMatrix.needsUpdate = true;

    // Cómicos sentados y presentador gesticulando
    seatedComics.forEach((c, i) => {
      c.position.y = (i < 3 ? 0.85 : 1.15) + Math.abs(Math.sin(t * 2.8 + i)) * (0.03 + excite * 0.12);
    });
    hostAvatar.rotation.y = Math.sin(t * 1.6) * 0.18;
    hostAvatar.position.y = 0.1 + Math.abs(Math.sin(t * 3.1)) * 0.04;

    // Teatro de Pendiente 22,5° + muñeco interactivo
    const targetRad = THREE.MathUtils.degToRad(-slopeAnim.tiltDeg);
    slopePivot.rotation.z += (targetRad - slopePivot.rotation.z) * 0.12;
    const targetX = slopeAnim.pos * 2.1;
    slopePlayer.position.x += (targetX - slopePlayer.position.x) * 0.14;
    if (slopeAnim.slipping) {
      slopePlayer.rotation.z = Math.sin(t * 18) * 0.55 + 0.45;
    } else {
      slopePlayer.rotation.z = Math.sin(t * 3.2) * 0.1 + THREE.MathUtils.degToRad(slopeAnim.tiltDeg * 0.45);
    }

    // Partículas (nieve / confeti)
    if (confettiTimer > 0) {
      confettiTimer -= dt;
      if (confettiTimer <= 0 && activeSpecial === "normal") particles.visible = false;
    }
    if (particles.visible) {
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] -= dt * (confettiTimer > 0 ? 2.4 : 1.1);
        arr[i * 3] += Math.sin(t * 2 + i) * dt * 0.4;
        if (arr[i * 3 + 1] < 0.2) arr[i * 3 + 1] = 10.8;
      }
      pGeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.MR_3D = {
    setCamera,
    setPresenter,
    setSpecial: buildSpecialDecor,
    setBanner: drawLedScreen,
    react,
    setSlopeState,
    setPlayerAccessory,
    setQuality
  };
})();
