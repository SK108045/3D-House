// =============================================================================
// 05-controls.js — Camera Controller, Viewpoints, Orbit/Walk Mode,
//                  Interactions, Weather & Time-of-Day, Animation Loop
// =============================================================================

  // ---------------------------------------------------------------------------
  // 13. Smooth Camera Controller (Orbit + Pan + Zoom + Walk Mode + Viewpoints)
  // ---------------------------------------------------------------------------
  const VIEWPOINTS = [
    { id: 'overview', label: 'Overview', pos: [44, 28, 52], target: [2, 2.5, -2], info: null },
    { id: 'hero', label: 'Hero Villa', pos: [20, 9.5, 22], target: [0.5, 3.8, -3.5], info: 'hero' },
    { id: 'inside', label: 'Inside Living', pos: [2.6, 2.35, -0.2], target: [9.4, 2.1, -2.1], info: 'hero' },
    { id: 'kitchen', label: 'Chef Kitchen', pos: [5.2, 2.35, -3.2], target: [0.8, 1.65, -6.8], info: 'hero' },
    { id: 'upstairs', label: 'Upstairs Suite', pos: [1.4, 6.45, -1.4], target: [9.5, 5.6, -4.6], info: 'hero' },
    { id: 'pool', label: 'Pool & Deck', pos: [-11, 10.5, -31], target: [2.5, 2.2, -13], info: 'hero' },
    { id: 'street', label: 'Main Ave', pos: [-22, 5.2, 20], target: [6, 3.8, 0], info: null },
    { id: 'park', label: 'Park & Pond', pos: [35, 11.5, 58], target: [52, 1.5, 37], info: 'park' },
    { id: 'west', label: 'West Lane', pos: [-22, 9.0, 9], target: [-52, 2.8, -3], info: 'craftsman' },
    { id: 'north', label: 'North Ridge', pos: [0, 13.0, -18], target: [0, 3.5, -45], info: 'aframe' },
    { id: 'aerial', label: 'Top-Down', pos: [0, 88, 20], target: [0, 0, -2], info: null }
  ];

  // Spherical orbit state
  const orbit = {
    target: new THREE.Vector3(2, 2.5, -2),
    desiredTarget: new THREE.Vector3(2, 2.5, -2),
    radius: 68,
    desiredRadius: 68,
    theta: 0.72,
    desiredTheta: 0.72,
    phi: 1.12,
    desiredPhi: 1.12
  };

  let navMode = 'orbit'; // 'orbit' | 'walk'
  let autoOrbit = false;
  let cameraTransition = null;

  // Walk mode state
  const walk = {
    pos: new THREE.Vector3(-4, 2.1, 14.5),
    yaw: -0.15,
    pitch: 0.04,
    keys: {}
  };

  function syncOrbitFromCamera() {
    const off = camera.position.clone().sub(orbit.target);
    orbit.radius = orbit.desiredRadius = off.length();
    orbit.theta = orbit.desiredTheta = Math.atan2(off.x, off.z);
    orbit.phi = orbit.desiredPhi = Math.acos(Math.max(-0.99, Math.min(0.99, off.y / orbit.radius)));
  }
  syncOrbitFromCamera();

  function glideToViewpoint(vp) {
    if (navMode === 'walk') setNavMode('orbit');
    autoOrbit = false;
    document.getElementById('btn-auto').classList.remove('active-amber');
    const startPos = camera.position.clone();
    const startTarget = orbit.target.clone();
    const endPos = new THREE.Vector3(...vp.pos);
    const endTarget = new THREE.Vector3(...vp.target);
    cameraTransition = { t: 0, dur: 1.15, startPos, startTarget, endPos, endTarget };

    document.querySelectorAll('#viewpoint-bar .pill-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.vp === vp.id);
    });
    if (vp.info) showInfoCard(vp.info);
    else hideInfoCard();
  }

  // Build Viewpoint Pill Bar
  const vpBar = document.getElementById('viewpoint-bar');
  VIEWPOINTS.forEach((vp, idx) => {
    const btn = document.createElement('button');
    btn.className = 'pill-btn' + (idx === 0 ? ' active' : '');
    btn.dataset.vp = vp.id;
    btn.textContent = vp.label;
    btn.addEventListener('click', () => glideToViewpoint(vp));
    vpBar.appendChild(btn);
  });

  // Info Card Helpers
  const infoCard = document.getElementById('info-card');
  function showInfoCard(id) {
    const data = HOUSE_INFO[id];
    if (!data) return;
    document.getElementById('info-tag').textContent = data.tag;
    document.getElementById('info-title').textContent = data.title;
    document.getElementById('info-desc').textContent = data.desc;
    const chips = document.getElementById('info-chips');
    chips.innerHTML = '';
    data.chips.forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'info-chip';
      s.textContent = ch;
      chips.appendChild(s);
    });
    infoCard.classList.remove('hidden');
  }
  function hideInfoCard() {
    infoCard.classList.add('hidden');
  }
  document.getElementById('info-close').addEventListener('click', hideInfoCard);

  // Pointer & Touch Input
  let isDragging = false, dragButton = 0, lastX = 0, lastY = 0, downX = 0, downY = 0;
  let lastPinchDist = null;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function cancelTransition() {
    if (cameraTransition) {
      cameraTransition = null;
      syncOrbitFromCamera();
    }
  }

  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  renderer.domElement.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragButton = e.button;
    lastX = downX = e.clientX;
    lastY = downY = e.clientY;
    cancelTransition();
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (navMode === 'walk') {
      walk.yaw -= dx * 0.0042;
      walk.pitch = Math.max(-0.55, Math.min(0.65, walk.pitch - dy * 0.0038));
      return;
    }

    if (dragButton === 2 || e.shiftKey) {
      // Smooth pan parallel to ground
      const panSpeed = orbit.desiredRadius * 0.0014;
      const right = new THREE.Vector3();
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0; forward.normalize();
      right.crossVectors(forward, THREE.Object3D.DefaultUp).normalize();
      orbit.desiredTarget.addScaledVector(right, -dx * panSpeed);
      orbit.desiredTarget.addScaledVector(forward, dy * panSpeed);
      orbit.desiredTarget.x = Math.max(-72, Math.min(72, orbit.desiredTarget.x));
      orbit.desiredTarget.z = Math.max(-62, Math.min(62, orbit.desiredTarget.z));
    } else {
      orbit.desiredTheta -= dx * 0.0055;
      orbit.desiredPhi = Math.max(0.18, Math.min(1.48, orbit.desiredPhi - dy * 0.0052));
    }
  });

  const promptEl = document.getElementById('interact-prompt');
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (isDragging) { promptEl.classList.remove('visible'); return; }
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const iHits = raycaster.intersectObjects(interactiveObjects, false);
    if (iHits.length > 0 && iHits[0].object.userData.interactLabel) {
      promptEl.textContent = iHits[0].object.userData.interactLabel;
      promptEl.style.left = e.clientX + 'px';
      promptEl.style.top = e.clientY + 'px';
      promptEl.classList.add('visible');
      renderer.domElement.style.cursor = 'pointer';
    } else {
      promptEl.classList.remove('visible');
      renderer.domElement.style.cursor = navMode === 'walk' ? 'crosshair' : 'grab';
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 6) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      // Priority 1: interactive environment objects (works in BOTH Orbit & Walk!)
      const iHits = raycaster.intersectObjects(interactiveObjects, false);
      if (iHits.length > 0 && typeof iHits[0].object.userData.interactAction === 'function') {
        iHits[0].object.userData.interactAction();
        return;
      }
      // Priority 2: inspect house or park info card
      if (navMode === 'orbit') {
        const hits = raycaster.intersectObjects(clickableTargets, false);
        if (hits.length > 0) {
          const hid = hits[0].object.userData.houseId;
          if (hid && HOUSE_INFO[hid]) showInfoCard(hid);
        }
      }
    }
  });

  // Mouse wheel zoom (Orbit) or step forward/back (Walk)
  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    cancelTransition();
    if (navMode === 'walk') {
      const fwd = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
      walk.pos.addScaledVector(fwd, -e.deltaY * 0.015);
      clampWalkPos();
    } else {
      const factor = 1 + Math.sign(e.deltaY) * 0.095;
      orbit.desiredRadius = Math.max(10, Math.min(125, orbit.desiredRadius * factor));
    }
  }, { passive: false });

  // Pinch-to-zoom for touchscreens
  renderer.domElement.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (lastPinchDist !== null) {
        const delta = lastPinchDist - d;
        orbit.desiredRadius = Math.max(10, Math.min(125, orbit.desiredRadius + delta * 0.14));
      }
      lastPinchDist = d;
    }
  }, { passive: true });
  renderer.domElement.addEventListener('touchend', () => { lastPinchDist = null; });

  function clampWalkPos() {
    walk.pos.x = Math.max(-74, Math.min(74, walk.pos.x));
    walk.pos.z = Math.max(-62, Math.min(62, walk.pos.z));
    // Smart height awareness: smoothly climb the Hero Villa floating staircase!
    if (walk.pos.x >= -2.35 && walk.pos.x <= -0.15 && walk.pos.z >= -4.35 && walk.pos.z <= 0.85) {
      const t = Math.max(0, Math.min(1, (walk.pos.z - (-4.2)) / 4.75));
      walk.pos.y = 2.25 + t * 4.1;
    } else if (walk.pos.y > 4.6 && walk.pos.x >= -7.8 && walk.pos.x <= 12.6 && walk.pos.z >= -8.6 && walk.pos.z <= 3.3) {
      // Upstairs master suite & glass balcony eye height
      walk.pos.y = 6.35;
    } else {
      // Ground floor & neighborhood eye height
      walk.pos.y = 2.18;
    }
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    walk.keys[k] = true;
    if (k === 'f') setNavMode(navMode === 'orbit' ? 'walk' : 'orbit');
    if (k === 'o') toggleFrontDoor();
    if (k === 'g') toggleGarage();
    if (k === 'l') cycleLights();
  });
  window.addEventListener('keyup', (e) => { walk.keys[e.key.toLowerCase()] = false; });

  // Virtual walk pad buttons
  function bindWalkBtn(id, key) {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); walk.keys[key] = true; });
    b.addEventListener('pointerup', () => { walk.keys[key] = false; });
    b.addEventListener('pointerleave', () => { walk.keys[key] = false; });
  }
  bindWalkBtn('wp-fwd', 'w');
  bindWalkBtn('wp-back', 's');
  bindWalkBtn('wp-left', 'a');
  bindWalkBtn('wp-right', 'd');

  // Navigation Mode Toggle
  function setNavMode(mode) {
    navMode = mode;
    document.getElementById('btn-orbit').classList.toggle('active', mode === 'orbit');
    document.getElementById('btn-walk').classList.toggle('active', mode === 'walk');
    document.getElementById('walk-pad').classList.toggle('visible', mode === 'walk');
    container.classList.toggle('walk-mode', mode === 'walk');
    document.getElementById('hint-bar').textContent = mode === 'walk'
      ? 'Walk Mode · WASD / Arrows to walk · Drag to look · Press F for Orbit'
      : 'Drag to orbit · Scroll to zoom · WASD / right-drag to pan';
    if (mode === 'walk') {
      autoOrbit = false;
      document.getElementById('btn-auto').classList.remove('active-amber');
      cameraTransition = null;
      walk.pos.set(-4, 2.1, 14.5);
      walk.yaw = -0.15;
      walk.pitch = 0.04;
    } else {
      syncOrbitFromCamera();
    }
  }
  document.getElementById('btn-orbit').addEventListener('click', () => setNavMode('orbit'));
  document.getElementById('btn-walk').addEventListener('click', () => setNavMode('walk'));
  // Interactive Action Functions
  function syncActionButtons() {
    document.getElementById('act-door').classList.toggle('active-amber', INTERACT.doorOpen);
    document.getElementById('act-garage').classList.toggle('active-amber', INTERACT.garageOpen);
    document.getElementById('act-lights').classList.toggle('active-amber', INTERACT.lightsMode !== 'off');
    document.getElementById('act-tv').classList.toggle('active-amber', INTERACT.tvChannel !== 0);
    document.getElementById('act-fire').classList.toggle('active-amber', INTERACT.fireOn);
    document.getElementById('act-jets').classList.toggle('active-amber', INTERACT.poolJetsOn);
    document.getElementById('act-sfx').classList.toggle('active', INTERACT.sfxOn);
  }
  function toggleFrontDoor() {
    INTERACT.doorOpen = !INTERACT.doorOpen;
    window.__heroDoorOpen = INTERACT.doorOpen;
    playSfx('door');
    showToast(INTERACT.doorOpen ? 'Front door opened' : 'Front door closed');
    syncActionButtons();
  }
  function toggleGarage() {
    INTERACT.garageOpen = !INTERACT.garageOpen;
    playSfx('garage');
    showToast(INTERACT.garageOpen ? 'Garage door rolling up' : 'Garage door closing');
    syncActionButtons();
  }
  function cycleLights() {
    INTERACT.lightsMode = INTERACT.lightsMode === 'auto' ? 'bright' : INTERACT.lightsMode === 'bright' ? 'off' : 'auto';
    playSfx('switch');
    applyEnvironment();
    showToast('House lights: ' + INTERACT.lightsMode.toUpperCase());
    syncActionButtons();
  }
  function cycleTv() {
    INTERACT.tvChannel = (INTERACT.tvChannel + 1) % TV_TEXTURES.length;
    if (window.__tvScreenMat) {
      window.__tvScreenMat.map = TV_TEXTURES[INTERACT.tvChannel];
      window.__tvScreenMat.emissiveMap = TV_TEXTURES[INTERACT.tvChannel];
      window.__tvScreenMat.emissiveIntensity = INTERACT.tvChannel === 0 ? 0.0 : 0.85;
      window.__tvScreenMat.needsUpdate = true;
    }
    playSfx('switch');
    showToast('Living Room TV: ' + TV_LABELS[INTERACT.tvChannel]);
    syncActionButtons();
  }
  function toggleFire() {
    INTERACT.fireOn = !INTERACT.fireOn;
    if (fireGlowMesh) fireGlowMesh.visible = INTERACT.fireOn;
    if (window.__indoorFireMesh) window.__indoorFireMesh.visible = INTERACT.fireOn;
    if (firePointLight) firePointLight.intensity = INTERACT.fireOn ? (currentMood === 'night' ? 2.2 : 0.85) : 0;
    playSfx('fire');
    showToast(INTERACT.fireOn ? 'Fireplaces lit' : 'Fireplaces extinguished');
    syncActionButtons();
  }
  function togglePoolJets() {
    INTERACT.poolJetsOn = !INTERACT.poolJetsOn;
    if (window.__poolJetGroup) window.__poolJetGroup.visible = INTERACT.poolJetsOn;
    playSfx('water');
    showToast(INTERACT.poolJetsOn ? 'Pool fountain jets ON' : 'Pool fountain jets OFF');
    syncActionButtons();
  }

  document.getElementById('act-door').addEventListener('click', toggleFrontDoor);
  document.getElementById('act-garage').addEventListener('click', toggleGarage);
  document.getElementById('act-lights').addEventListener('click', cycleLights);
  document.getElementById('act-tv').addEventListener('click', cycleTv);
  document.getElementById('act-fire').addEventListener('click', toggleFire);
  document.getElementById('act-jets').addEventListener('click', togglePoolJets);
  document.getElementById('act-sfx').addEventListener('click', () => {
    INTERACT.sfxOn = !INTERACT.sfxOn;
    showToast(INTERACT.sfxOn ? 'Sound FX ON' : 'Sound FX muted');
    syncActionButtons();
  });

  document.getElementById('btn-enter').addEventListener('click', () => {
    window.__heroDoorOpen = true;
    setNavMode('walk');
    walk.pos.set(2.4, 2.25, 2.6);
    walk.yaw = -0.35;
    walk.pitch = -0.02;
    showInfoCard('hero');
    document.getElementById('hint-bar').textContent = 'Inside Hero Villa · WASD to walk rooms · Drag to look · O opens/closes door · F for Orbit';
  });
  document.getElementById('btn-auto').addEventListener('click', (e) => {
    if (navMode === 'walk') setNavMode('orbit');
    autoOrbit = !autoOrbit;
    e.currentTarget.classList.toggle('active-amber', autoOrbit);
  });

  // Zoom / Reset buttons
  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    cancelTransition();
    orbit.desiredRadius = Math.max(10, orbit.desiredRadius * 0.8);
  });
  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    cancelTransition();
    orbit.desiredRadius = Math.min(125, orbit.desiredRadius * 1.24);
  });
  document.getElementById('btn-reset').addEventListener('click', () => glideToViewpoint(VIEWPOINTS[0]));

  // ---------------------------------------------------------------------------
  // 14. Time-of-Day Mood Presets
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // 13b. 3D Rain Streaks & Ground/Water Splash Ripples
  // ---------------------------------------------------------------------------
  const RAIN_COUNT = 1600;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(RAIN_COUNT * 6);
  const rainSpeeds = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 150;
    const ry = Math.random() * 58;
    const rz = (Math.random() - 0.5) * 150;
    const len = 1.65 + Math.random() * 0.9;
    rainPos[i * 6] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx + 0.18;
    rainPos[i * 6 + 4] = ry - len;
    rainPos[i * 6 + 5] = rz + 0.08;
    rainSpeeds[i] = 36 + Math.random() * 14;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xcbe4ff, transparent: true, opacity: 0.0, depthWrite: false
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  scene.add(rainLines);

  // Expanding splash ripples on wet pavement, pool & pond
  const rippleMeshes = [];
  const rippleGeo = new THREE.RingGeometry(0.18, 0.28, 16);
  rippleGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 34; i++) {
    const rm = new THREE.MeshBasicMaterial({
      color: 0xdbeafe, transparent: true, opacity: 0.0, depthWrite: false
    });
    const m = new THREE.Mesh(rippleGeo, rm);
    m.visible = false;
    m.userData = {
      age: Math.random(),
      life: 0.65 + Math.random() * 0.45,
      x: (Math.random() - 0.5) * 100,
      z: (Math.random() - 0.5) * 80,
      y: 0.18
    };
    scene.add(m);
    rippleMeshes.push(m);
  }

  let currentWeather = 'clear';
  let currentMood = 'golden';

  const MOODS = {
    morning: {
      top: 0x5c9be0, mid: 0xefcbb2, bot: 0xfbe2c7,
      fog: 0xf0d8c4, fogD: 0.004,
      sunPos: [-65, 36, 32], sunCol: 0xffe4bc, sunInt: 1.55,
      hemiSky: 0xdfeafc, hemiGnd: 0x557345, hemiInt: 0.72,
      fillInt: 0.35, exp: 1.04, winGlow: 0.22, lampInt: 0.0, starOp: 0.0, carBeam: 0.0, glowOp: 0.0
    },
    day: {
      top: 0x3b82d6, mid: 0x99c8f2, bot: 0xdff0fc,
      fog: 0xcbe3f7, fogD: 0.0028,
      sunPos: [42, 72, 48], sunCol: 0xfff8eb, sunInt: 1.95,
      hemiSky: 0xcce4ff, hemiGnd: 0x4f783b, hemiInt: 0.78,
      fillInt: 0.42, exp: 1.02, winGlow: 0.06, lampInt: 0.0, starOp: 0.0, carBeam: 0.0, glowOp: 0.0
    },
    golden: {
      top: 0x3a6ea5, mid: 0xdc9f6e, bot: 0xf7cfa0,
      fog: 0xecc69f, fogD: 0.0042,
      sunPos: [62, 30, 46], sunCol: 0xffcf91, sunInt: 1.85,
      hemiSky: 0xffedd2, hemiGnd: 0x4c6840, hemiInt: 0.65,
      fillInt: 0.35, exp: 1.08, winGlow: 0.48, lampInt: 0.55, starOp: 0.0, carBeam: 0.55, glowOp: 0.22
    },
    night: {
      top: 0x060b18, mid: 0x111b33, bot: 0x1c294a,
      fog: 0x0e1629, fogD: 0.0052,
      sunPos: [-45, 58, -32], sunCol: 0x8fb4ff, sunInt: 0.46,
      hemiSky: 0x2a3e68, hemiGnd: 0x131e1a, hemiInt: 0.52,
      fillInt: 0.26, exp: 1.18, winGlow: 1.48, lampInt: 2.35, starOp: 0.94, carBeam: 2.8, glowOp: 0.65
    }
  };

  function applyEnvironment() {
    const m = MOODS[currentMood];
    const rainy = currentWeather === 'rainy';

    // Blend sky & fog moodier when raining
    const topC = new THREE.Color(m.top);
    const midC = new THREE.Color(m.mid);
    const botC = new THREE.Color(m.bot);
    const fogC = new THREE.Color(m.fog);
    if (rainy) {
      const storm = currentMood === 'night' ? new THREE.Color(0x0b1220) : new THREE.Color(0x526173);
      topC.lerp(storm, 0.72);
      midC.lerp(storm, 0.68);
      botC.lerp(storm, 0.62);
      fogC.lerp(storm, 0.72);
      cloudMat.color.setHex(currentMood === 'night' ? 0x1f2a3d : 0x6c798a);
    } else {
      cloudMat.color.setHex(currentMood === 'night' ? 0x2b364d : 0xfff8f0);
    }

    skyUniforms.topColor.value.copy(topC);
    skyUniforms.midColor.value.copy(midC);
    skyUniforms.bottomColor.value.copy(botC);
    skyUniforms.sunDir.value.set(...m.sunPos).normalize();
    skyUniforms.sunColor.value.setHex(rainy ? 0x8ca2bd : m.sunCol);

    scene.fog.color.copy(fogC);
    scene.fog.density = rainy ? m.fogD * 1.65 : m.fogD;

    sunLight.position.set(...m.sunPos);
    sunLight.color.setHex(rainy ? 0x9eb4cc : m.sunCol);
    sunLight.intensity = rainy ? m.sunInt * 0.42 : m.sunInt;

    hemiLight.color.setHex(rainy ? (currentMood === 'night' ? 0x25344f : 0x889cb3) : m.hemiSky);
    hemiLight.groundColor.setHex(m.hemiGnd);
    hemiLight.intensity = rainy ? m.hemiInt * 0.92 : m.hemiInt;
    fillLight.intensity = rainy ? m.fillInt * 1.15 : m.fillInt;
    renderer.toneMappingExposure = rainy ? m.exp * 0.98 : m.exp;

    // Wet reflective surfaces when raining (lights gleam off wet asphalt & pavers!)
    MAT.asphalt.roughness = rainy ? 0.16 : 0.88;
    MAT.asphalt.color.setHex(rainy ? 0xaeb6c2 : 0xffffff);
    MAT.driveway.roughness = rainy ? 0.22 : 0.84;
    MAT.sidewalk.roughness = rainy ? 0.25 : 0.86;
    MAT.deck.roughness = rainy ? 0.24 : 0.78;
    MAT.stone.roughness = rainy ? 0.44 : 0.88;

    // Brighten interior windows, streetlamps, bollards & headlights in dark/rainy weather
    const boost = (rainy && currentMood !== 'night') ? 1.35 : 1.0;
    MAT.windowDay.emissiveIntensity = Math.min(1.6, m.winGlow * boost);
    MAT.lampBulb.emissiveIntensity = (currentMood === 'night' ? 2.2 : (currentMood === 'golden' || rainy) ? 0.95 : 0.08);
    MAT.poolWater.emissiveIntensity = currentMood === 'night' ? 0.85 : rainy ? 0.22 : 0.14;
    starMat.opacity = rainy ? 0.0 : m.starOp;

    const lampIntensity = currentMood === 'night' ? m.lampInt : (rainy ? Math.max(0.85, m.lampInt) : m.lampInt);
    nightPointLights.forEach((l) => {
      if (l === firePointLight) l.intensity = currentMood === 'night' ? 2.2 : 0.85;
      else l.intensity = lampIntensity;
    });
    if (window.__interiorLights) {
      const autoMult = currentMood === 'night' ? 1.55 : currentMood === 'golden' ? 1.15 : (rainy ? 1.2 : 0.72);
      const intMult = INTERACT.lightsMode === 'off' ? 0.0 : INTERACT.lightsMode === 'bright' ? 2.1 : autoMult;
      window.__interiorLights.forEach((l) => { l.intensity = l.userData.baseInt * intMult; });
    }
    const activeGlowOp = currentMood === 'night' ? m.glowOp : (rainy ? Math.max(0.28, m.glowOp) : m.glowOp);
    nightGlowMeshes.forEach((gm) => {
      // Slightly softer on volumetric cones than ground pools
      gm.opacity = gm.map ? activeGlowOp : activeGlowOp * 0.14;
    });
    movingCars.forEach((c) => {
      if (c.mesh.userData.headlight) {
        c.mesh.userData.headlight.intensity = currentMood === 'night' ? m.carBeam : (rainy ? Math.max(1.2, m.carBeam) : m.carBeam);
      }
    });

    // Rain & ripple visibility
    rainLines.visible = rainy;
    rainMat.opacity = rainy ? (currentMood === 'night' ? 0.48 : 0.36) : 0.0;
    rippleMeshes.forEach((rm) => { rm.visible = rainy; });

    document.querySelectorAll('#time-group .pill-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.time === currentMood);
    });
    document.querySelectorAll('#weather-group .pill-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.weather === currentWeather);
    });
  }

  function applyMood(name) {
    currentMood = name;
    applyEnvironment();
  }
  function applyWeather(w) {
    currentWeather = w;
    applyEnvironment();
  }

  document.querySelectorAll('#time-group .pill-btn').forEach((b) => {
    b.addEventListener('click', () => applyMood(b.dataset.time));
  });
  document.querySelectorAll('#weather-group .pill-btn').forEach((b) => {
    b.addEventListener('click', () => applyWeather(b.dataset.weather));
  });
  applyEnvironment();

  // ---------------------------------------------------------------------------
  // 15. Animation Loop & Resize Handler
  // ---------------------------------------------------------------------------
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  let elapsed = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // Gentle tree sway (stronger breeze when raining)
    const swayMult = currentWeather === 'rainy' ? 2.1 : 1.0;
    for (let i = 0; i < animatedTrees.length; i++) {
      const t = animatedTrees[i];
      t.userData.crown.rotation.z = Math.sin(elapsed * 0.9 * swayMult + t.userData.swayOffset) * 0.022 * swayMult;
      t.userData.crown.rotation.x = Math.cos(elapsed * 0.7 * swayMult + t.userData.swayOffset) * 0.015 * swayMult;
    }

    // Animated water ripples
    texWater.offset.x = (elapsed * (currentWeather === 'rainy' ? 0.065 : 0.032)) % 1;
    texWater.offset.y = (elapsed * (currentWeather === 'rainy' ? 0.038 : 0.018)) % 1;

    // Rain falling animation
    if (currentWeather === 'rainy') {
      const posAttr = rainGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < RAIN_COUNT; i++) {
        const drop = rainSpeeds[i] * dt;
        const idx = i * 6;
        arr[idx + 1] -= drop;
        arr[idx + 4] -= drop;
        arr[idx] += 3.2 * dt;
        arr[idx + 3] += 3.2 * dt;
        if (arr[idx + 1] < 0) {
          const rx = camera.position.x + (Math.random() - 0.5) * 125;
          const rz = camera.position.z + (Math.random() - 0.5) * 125;
          const ry = 46 + Math.random() * 14;
          const len = 1.65 + Math.random() * 0.9;
          arr[idx] = rx; arr[idx + 1] = ry; arr[idx + 2] = rz;
          arr[idx + 3] = rx + 0.18; arr[idx + 4] = ry - len; arr[idx + 5] = rz + 0.08;
        }
      }
      posAttr.needsUpdate = true;

      // Splash ripples on wet ground
      for (let i = 0; i < rippleMeshes.length; i++) {
        const r = rippleMeshes[i];
        r.userData.age += dt;
        if (r.userData.age >= r.userData.life) {
          r.userData.age = 0;
          r.position.set(
            camera.position.x * 0.35 + (Math.random() - 0.5) * 78,
            0.19,
            camera.position.z * 0.35 + (Math.random() - 0.5) * 64
          );
        }
        const p = r.userData.age / r.userData.life;
        const s = 0.5 + p * 3.1;
        r.scale.set(s, s, s);
        r.material.opacity = (1 - p) * (currentMood === 'night' ? 0.34 : 0.42);
      }

      // Subtle occasional distant lightning flash during Rainy + Night
      if (currentMood === 'night') {
        const flashCycle = elapsed % 9.5;
        if (flashCycle > 9.15 && flashCycle < 9.28) {
          sunLight.intensity = 1.4;
          hemiLight.intensity = 1.1;
        } else {
          sunLight.intensity = MOODS.night.sunInt * 0.42;
          hemiLight.intensity = MOODS.night.hemiInt * 0.92;
        }
      }
    }

    // Smooth pivot front door animation
    if (window.__heroDoorPivot) {
      const targetRot = window.__heroDoorOpen ? -1.42 : 0.0;
      window.__heroDoorPivot.rotation.y += (targetRot - window.__heroDoorPivot.rotation.y) * Math.min(1, dt * 6);
    }
    // Smooth roll-up garage door animation
    if (window.__garageDoorGroup) {
      const targetY = INTERACT.garageOpen ? 3.55 : 1.55;
      const targetScaleY = INTERACT.garageOpen ? 0.14 : 1.0;
      window.__garageDoorGroup.position.y += (targetY - window.__garageDoorGroup.position.y) * Math.min(1, dt * 4.2);
      window.__garageDoorGroup.scale.y += (targetScaleY - window.__garageDoorGroup.scale.y) * Math.min(1, dt * 4.2);
    }
    // Animated pool water fountain arcs
    if (INTERACT.poolJetsOn && window.__jetDrops) {
      for (let i = 0; i < window.__jetDrops.length; i++) {
        const d = window.__jetDrops[i];
        d.userData.t = (d.userData.t + dt * d.userData.speed) % 1;
        const t = d.userData.t;
        const x = 0.65 + t * 4.6;
        const y = 0.34 + Math.sin(t * Math.PI) * 2.15;
        d.position.set(x, y, d.userData.zOff);
      }
    }

    // Flickering backyard fire pit
    if (fireGlowMesh && INTERACT.fireOn) {
      const flick = 0.88 + Math.sin(elapsed * 11) * 0.14 + Math.cos(elapsed * 17) * 0.08;
      fireGlowMesh.scale.set(flick, 0.85 + Math.sin(elapsed * 14) * 0.25, flick);
      if (firePointLight) {
        const base = currentMood === 'night' ? 2.2 : 0.85;
        firePointLight.intensity = base * (0.9 + Math.sin(elapsed * 12) * 0.14);
      }
    }

    // Drifting clouds
    const cloudSpeedMult = currentWeather === 'rainy' ? 2.2 : 1.0;
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.position.x += c.userData.speed * cloudSpeedMult * dt;
      if (c.position.x > 135) c.position.x = -135;
    }

    // Animate neighborhood civilians (walking stride + natural turn-around)
    for (let i = 0; i < civilians.length; i++) {
      const c = civilians[i];
      c.pos += c.speed * c.dir * dt;
      if (c.pos > c.max) { c.pos = c.max; c.dir = -1; }
      if (c.pos < c.min) { c.pos = c.min; c.dir = 1; }
      if (c.axis === 'x') {
        c.mesh.position.set(c.pos, 0.15, c.fixedCoord);
        c.mesh.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        c.mesh.position.set(c.fixedCoord, 0.15, c.pos);
        c.mesh.rotation.y = c.dir > 0 ? 0 : Math.PI;
      }
      const u = c.mesh.userData;
      const swing = Math.sin(elapsed * (3.6 + c.speed * 1.4) + u.phase) * 0.48;
      u.legL.rotation.x = swing;
      u.legR.rotation.x = -swing;
      u.armL.rotation.x = -swing * 0.72;
      u.armR.rotation.x = swing * 0.72;
      c.mesh.position.y = 0.15 + Math.abs(Math.sin(elapsed * (3.6 + c.speed * 1.4) + u.phase)) * 0.045;
    }

    // Moving cars on avenues
    movingCars.forEach((c) => {
      c.pos += c.speed * c.dir * dt;
      if (c.dir > 0 && c.pos > c.max) c.pos = c.min;
      if (c.dir < 0 && c.pos < c.min) c.pos = c.max;
      if (c.axis === 'x') c.mesh.position.set(c.pos, 0.16, c.laneZ);
      else c.mesh.position.set(c.laneX, 0.16, c.pos);
    });

    // Camera Update
    if (navMode === 'walk') {
      const speed = (walk.keys.shift ? 16 : 9.5) * dt;
      const fwd = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
      const right = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
      if (walk.keys.w || walk.keys.arrowup) walk.pos.addScaledVector(fwd, speed);
      if (walk.keys.s || walk.keys.arrowdown) walk.pos.addScaledVector(fwd, -speed);
      if (walk.keys.a || walk.keys.arrowleft) walk.pos.addScaledVector(right, -speed);
      if (walk.keys.d || walk.keys.arrowright) walk.pos.addScaledVector(right, speed);
      clampWalkPos();
      camera.position.copy(walk.pos);
      const look = walk.pos.clone().add(new THREE.Vector3(
        -Math.sin(walk.yaw) * Math.cos(walk.pitch),
        Math.sin(walk.pitch),
        -Math.cos(walk.yaw) * Math.cos(walk.pitch)
      ));
      camera.lookAt(look);
    } else if (cameraTransition) {
      cameraTransition.t += dt;
      const p = Math.min(1, cameraTransition.t / cameraTransition.dur);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      camera.position.lerpVectors(cameraTransition.startPos, cameraTransition.endPos, ease);
      orbit.target.lerpVectors(cameraTransition.startTarget, cameraTransition.endTarget, ease);
      orbit.desiredTarget.copy(orbit.target);
      camera.lookAt(orbit.target);
      if (p >= 1) {
        cameraTransition = null;
        syncOrbitFromCamera();
      }
    } else {
      // WASD / Arrow panning in Orbit mode
      const pan = 24 * dt;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0; forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, THREE.Object3D.DefaultUp).normalize();
      if (walk.keys.w || walk.keys.arrowup) orbit.desiredTarget.addScaledVector(forward, pan);
      if (walk.keys.s || walk.keys.arrowdown) orbit.desiredTarget.addScaledVector(forward, -pan);
      if (walk.keys.a || walk.keys.arrowleft) orbit.desiredTarget.addScaledVector(right, -pan);
      if (walk.keys.d || walk.keys.arrowright) orbit.desiredTarget.addScaledVector(right, pan);
      orbit.desiredTarget.x = Math.max(-72, Math.min(72, orbit.desiredTarget.x));
      orbit.desiredTarget.z = Math.max(-62, Math.min(62, orbit.desiredTarget.z));

      if (autoOrbit && !isDragging) orbit.desiredTheta += dt * 0.14;

      const damp = 1 - Math.exp(-8.5 * dt);
      orbit.target.lerp(orbit.desiredTarget, damp);
      orbit.radius += (orbit.desiredRadius - orbit.radius) * damp;
      orbit.theta += (orbit.desiredTheta - orbit.theta) * damp;
      orbit.phi += (orbit.desiredPhi - orbit.phi) * damp;

      camera.position.set(
        orbit.target.x + orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        Math.max(1.2, orbit.target.y + orbit.radius * Math.cos(orbit.phi)),
        orbit.target.z + orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta)
      );
      camera.lookAt(orbit.target);
    }

    renderer.render(scene, camera);
  }

  animate();

  // Hide loading screen smoothly
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('fade');
    setTimeout(() => loader.remove(), 650);
  }, 400);
