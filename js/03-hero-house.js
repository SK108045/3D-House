// 7. CENTERPIECE HERO HOUSE — Modern Architectural Villa & Luxury Interior
const heroGroup = new THREE.Group();
let poolWaterMesh, fireGlowMesh, firePointLight;

function buildHeroHouse() {
  const h = heroGroup;
  h.add(box(52, 0.12, 34, MAT.grass, 0, 0.04, -5.5, false, true));
  h.add(box(8.2, 0.09, 13.5, MAT.driveway, -11.5, 0.08, 6.2, false, true));
  h.add(box(3.2, 0.09, 11.2, MAT.sidewalk, 2.4, 0.085, 7.2, false, true));
  for (let i = 0; i < 3; i++) h.add(box(4.6, 0.16, 0.65, MAT.stone, 2.4, 0.12 + i * 0.16, 1.6 - i * 0.52));
  h.add(box(21.5, 0.55, 11.5, MAT.stone, 2.0, 0.275, -4.0));

  const clearArchGlass = new THREE.MeshStandardMaterial({ color: 0xb7d9ee, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.22, depthWrite: false });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.16, metalness: 0.08 });
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.22, metalness: 0.12 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdcb463, metalness: 0.88, roughness: 0.22 });
  const linenCreamMat = new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: 0.92, metalness: 0.0 });
  const walnutMat = new THREE.MeshStandardMaterial({ map: texCedar.map, color: 0x5c3a21, roughness: 0.55, metalness: 0.06 });
  const oakFloorMat = new THREE.MeshStandardMaterial({ map: texDeck.map, color: 0xc2966d, roughness: 0.42, metalness: 0.04 });
  const interiorPlaster = new THREE.MeshStandardMaterial({ color: 0xf5f1e8, roughness: 0.85, metalness: 0.0 });

  // Ground floor slab & split ceiling leaving stairwell void
  h.add(box(14.3, 0.08, 10.0, oakFloorMat, 4.75, 0.56, -4.0, false, true));
  h.add(box(5.6, 0.09, 4.6, marbleMat, 0.4, 0.565, -6.5, false, true));
  h.add(box(12.2, 0.16, 10.2, interiorPlaster, 5.9, 4.52, -4.0, true, true));
  h.add(box(2.2, 0.16, 4.8, interiorPlaster, -1.25, 4.52, -6.7, true, true));

  // Hollow Ground Floor Walls
  h.add(box(0.45, 4.6, 10.7, MAT.stone, -2.35, 2.75, -3.9));
  h.add(box(2.1, 4.6, 0.55, MAT.stone, -1.25, 2.75, 1.32));
  h.add(box(1.9, 4.1, 0.28, MAT.whiteStucco, 0.45, 2.55, 1.0));
  h.add(box(2.1, 1.0, 0.28, MAT.whiteStucco, 2.4, 4.1, 1.0));
  h.add(box(1.9, 4.1, 0.28, MAT.whiteStucco, 4.35, 2.55, 1.0));
  h.add(box(6.0, 0.65, 0.28, MAT.whiteStucco, 8.2, 0.88, 1.0));
  h.add(box(6.0, 0.72, 0.28, MAT.whiteStucco, 8.2, 4.24, 1.0));
  h.add(box(0.95, 4.1, 0.28, MAT.whiteStucco, 11.6, 2.55, 1.0));
  h.add(box(6.0, 2.75, 0.06, clearArchGlass, 8.2, 2.54, 1.0, false, false));
  h.add(box(6.1, 0.12, 0.3, MAT.bronze, 8.2, 3.88, 1.0));
  h.add(box(6.1, 0.12, 0.3, MAT.bronze, 8.2, 1.2, 1.0));
  h.add(box(0.08, 2.75, 0.16, MAT.bronze, 8.2, 2.54, 1.0));
  h.add(box(0.28, 4.1, 10.4, MAT.whiteStucco, 12.0, 2.55, -4.0));
  h.add(box(5.8, 4.1, 0.28, MAT.whiteStucco, 0.5, 2.55, -9.1));
  h.add(box(2.5, 4.1, 0.28, MAT.whiteStucco, 10.85, 2.55, -9.1));
  h.add(box(6.2, 0.78, 0.28, MAT.whiteStucco, 6.5, 4.21, -9.1));
  h.add(box(6.2, 0.12, 0.32, MAT.bronze, 6.5, 3.82, -9.1));
  h.add(box(2.3, 3.25, 0.06, clearArchGlass, 4.55, 2.18, -9.08, false, false));
  h.add(box(2.3, 3.25, 0.06, clearArchGlass, 8.45, 2.18, -9.02, false, false));
  h.add(box(0.08, 3.25, 0.14, MAT.bronze, 5.7, 2.18, -9.08));
  h.add(box(0.08, 3.25, 0.14, MAT.bronze, 7.3, 2.18, -9.02));

  // Hollow Double Garage with Roll-Up Cedar Door & Emerald Coupe Inside
  h.add(box(8.8, 0.14, 8.6, MAT.driveway, -10.5, 0.14, -2.5, false, true));
  h.add(box(0.32, 3.6, 8.6, MAT.whiteStucco, -14.74, 2.05, -2.5));
  h.add(box(0.32, 3.6, 8.6, MAT.whiteStucco, -6.26, 2.05, -2.5));
  h.add(box(8.8, 3.6, 0.32, MAT.whiteStucco, -10.5, 2.05, -6.64));
  h.add(box(1.2, 3.6, 0.32, MAT.whiteStucco, -14.3, 2.05, 1.68));
  h.add(box(1.2, 3.6, 0.32, MAT.whiteStucco, -6.7, 2.05, 1.68));
  h.add(box(6.6, 0.9, 0.32, MAT.whiteStucco, -10.5, 3.4, 1.68));
  h.add(box(9.8, 0.42, 9.8, MAT.charcoal, -10.5, 4.0, -2.4));
  const garageCar = createCar(0x059669, false); garageCar.position.set(-10.5, 0.16, -2.4); h.add(garageCar);
  addWarmLight(-10.5, 3.3, -2.4, 0xfff1d6, 0.9, 10);
  const garageDoorGroup = new THREE.Group(); garageDoorGroup.position.set(-10.5, 1.55, 1.72);
  garageDoorGroup.add(box(6.4, 2.75, 0.16, MAT.cedar, 0, 0, 0));
  for (let py = -0.95; py <= 1.05; py += 0.48) garageDoorGroup.add(box(6.42, 0.04, 0.2, MAT.bronze, 0, py, 0.02));
  h.add(garageDoorGroup); window.__garageDoorGroup = garageDoorGroup;
  registerInteractive(garageDoorGroup, 'Garage Door (Click to Open/Close)', () => toggleGarage());

  // Front Porch Canopy & Animated Pivot Front Door
  h.add(box(6.8, 0.28, 3.6, MAT.charcoal, 2.4, 4.42, 2.2));
  h.add(box(6.4, 0.08, 3.3, MAT.cedar, 2.4, 4.26, 2.2));
  h.add(box(0.28, 3.85, 0.28, MAT.bronze, 5.4, 2.4, 3.65));
  const frontDoorPivot = new THREE.Group(); frontDoorPivot.position.set(1.5, 0.56, 1.04);
  frontDoorPivot.add(box(1.9, 3.05, 0.16, MAT.cedar, 0.95, 1.525, 0));
  frontDoorPivot.add(box(0.08, 1.25, 0.08, brassMat, 1.55, 1.52, 0.12, false));
  frontDoorPivot.add(box(0.08, 1.25, 0.08, brassMat, 1.55, 1.52, -0.12, false));
  frontDoorPivot.add(box(0.18, 2.8, 0.19, clearArchGlass, 0.35, 1.52, 0, false, false));
  frontDoorPivot.rotation.y = -1.22; h.add(frontDoorPivot);
  window.__heroDoorPivot = frontDoorPivot; window.__heroDoorOpen = true;
  registerInteractive(frontDoorPivot, 'Front Door (Click to Open/Close)', () => toggleFrontDoor());
  h.add(box(0.14, 3.12, 0.32, MAT.bronze, 1.44, 2.1, 1.0));
  h.add(box(0.14, 3.12, 0.32, MAT.bronze, 3.36, 2.1, 1.0));
  h.add(box(2.06, 0.14, 0.32, MAT.bronze, 2.4, 3.62, 1.0));

  // Living Lounge Furniture
  h.add(box(5.4, 0.04, 4.0, new THREE.MeshStandardMaterial({ color: 0xcfc4b2, roughness: 0.98 }), 8.2, 0.62, -1.65, false, true));
  h.add(box(4.2, 0.42, 1.12, linenCreamMat, 7.6, 0.85, -3.15));
  h.add(box(4.2, 0.56, 0.24, linenCreamMat, 7.6, 1.18, -3.62));
  h.add(box(1.12, 0.42, 2.55, linenCreamMat, 6.06, 0.85, -1.85));
  h.add(box(0.24, 0.56, 2.55, linenCreamMat, 5.62, 1.18, -1.85));
  [0xc26e4f, 0x6f8472, 0x2f353f, 0xd8b78c].forEach((c, idx) => {
    const pos = [[6.3,-3.4],[7.2,-3.4],[8.5,-3.4],[5.85,-1.4]][idx];
    const p = box(0.46, 0.42, 0.18, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }), pos[0], 1.24, pos[1]);
    p.rotation.y = (idx - 1.5) * 0.2; h.add(p);
  });
  h.add(box(2.1, 0.08, 1.15, marbleMat, 8.25, 1.02, -1.55));
  h.add(box(1.8, 0.36, 0.86, brassMat, 8.25, 0.81, -1.55));
  h.add(box(0.46, 0.07, 0.32, new THREE.MeshStandardMaterial({ color: 0x1e293b }), 7.9, 1.1, -1.5));
  h.add(box(0.36, 0.05, 0.26, new THREE.MeshStandardMaterial({ color: 0xd8c3a5 }), 7.9, 1.16, -1.5));
  h.add(cyl(0.11, 0.08, 0.28, 10, new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.3 }), 8.75, 1.2, -1.55));

  // Media Wall + Interactive Fireplace & 85" OLED TV
  h.add(box(0.22, 3.88, 5.2, darkMarbleMat, 11.72, 2.52, -1.8));
  for (let sz = -4.2; sz <= 0.6; sz += 0.32) {
    if (Math.abs(sz - (-1.8)) < 1.55) continue;
    h.add(box(0.12, 3.85, 0.12, walnutMat, 11.6, 2.52, sz));
  }
  h.add(box(0.58, 0.44, 4.4, walnutMat, 11.42, 0.84, -1.8));
  const indoorFireMesh = box(0.28, 0.24, 1.9, new THREE.MeshBasicMaterial({ color: 0xff8c2b }), 11.58, 1.24, -1.8, false);
  h.add(indoorFireMesh); window.__indoorFireMesh = indoorFireMesh;
  registerInteractive(indoorFireMesh, 'Fireplace (Click to Ignite/Extinguish)', () => toggleFire());
  h.add(box(0.08, 1.48, 2.65, MAT.charcoal, 11.58, 2.58, -1.8));
  const tvScreenMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: TV_TEXTURES[1], emissive: 0xffffff, emissiveMap: TV_TEXTURES[1], emissiveIntensity: 0.72, roughness: 0.12 });
  const tvScreenMesh = box(0.09, 1.36, 2.52, tvScreenMat, 11.56, 2.58, -1.8, false);
  h.add(tvScreenMesh); window.__tvScreenMat = tvScreenMat;
  registerInteractive(tvScreenMesh, '85" OLED TV (Click to Change Channel)', () => cycleTv());

  // Brass Chandelier
  const chand = new THREE.Group();
  chand.add(cyl(0.03, 0.03, 0.85, 6, brassMat, 0, 0.4, 0, false));
  chand.add(box(1.9, 0.05, 0.05, brassMat, 0, 0, 0, false));
  chand.add(box(0.05, 0.05, 1.6, brassMat, 0, 0, 0, false));
  [[-0.95,0],[0.95,0],[0,-0.8],[0,0.8],[0,0]].forEach(([bx,bz]) => {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.lampBulb); g.position.set(bx, -0.06, bz); chand.add(g);
  });
  chand.position.set(8.2, 3.68, -1.6); h.add(chand);

  // Chef's Kitchen + Waterfall Island + Bar Stools + Pendants
  h.add(box(4.8, 0.92, 0.78, MAT.charcoal, 0.6, 1.02, -8.56));
  h.add(box(4.84, 0.08, 0.84, marbleMat, 0.6, 1.52, -8.56));
  h.add(box(4.8, 0.9, 0.48, walnutMat, 0.6, 3.05, -8.72));
  h.add(box(1.15, 2.85, 0.84, MAT.charcoal, -1.45, 2.0, -8.54));
  h.add(box(0.05, 1.0, 0.08, brassMat, -1.0, 2.1, -8.09, false));
  h.add(box(3.8, 0.94, 1.28, marbleMat, 0.9, 1.04, -5.85));
  h.add(box(3.56, 0.86, 1.18, walnutMat, 0.9, 0.98, -5.85));
  h.add(box(0.9, 0.04, 0.56, MAT.charcoal, 0.3, 1.52, -5.85));
  h.add(cyl(0.03, 0.03, 0.42, 6, brassMat, 0.3, 1.72, -6.08));
  [-0.2, 0.9, 2.0].forEach((sx) => {
    h.add(cyl(0.035, 0.035, 0.72, 8, brassMat, sx, 0.92, -4.92));
    h.add(cyl(0.24, 0.22, 0.1, 12, new THREE.MeshStandardMaterial({ color: 0x3b302a, roughness: 0.7 }), sx, 1.29, -4.92));
    h.add(cyl(0.015, 0.015, 1.45, 5, brassMat, sx, 3.72, -5.85, false));
    const pg = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), MAT.lampBulb); pg.position.set(sx, 2.98, -5.85); h.add(pg);
  });

  // Dining Zone
  h.add(box(3.6, 0.1, 1.35, walnutMat, 6.4, 1.32, -6.4));
  h.add(box(0.28, 0.74, 0.95, MAT.charcoal, 5.2, 0.94, -6.4));
  h.add(box(0.28, 0.74, 0.95, MAT.charcoal, 7.6, 0.94, -6.4));
  h.add(cyl(0.24, 0.14, 0.16, 12, marbleMat, 6.4, 1.44, -6.4));
  [5.3, 6.4, 7.5].forEach((cx) => [-7.28, -5.52].forEach((cz) => {
    h.add(box(0.5, 0.44, 0.48, linenCreamMat, cx, 0.82, cz));
    h.add(box(0.5, 0.42, 0.1, walnutMat, cx, 1.22, cz + (cz < -6.4 ? -0.2 : 0.2)));
  }));
  h.add(box(2.4, 0.08, 0.16, brassMat, 6.4, 3.22, -6.4, false));
  h.add(box(2.3, 0.05, 0.12, MAT.lampBulb, 6.4, 3.16, -6.4, false));

  // Foyer Art, Console & 14-Step LED Floating Staircase
  h.add(box(0.08, 1.75, 2.25, brassMat, -2.06, 2.55, -2.2));
  h.add(box(0.1, 1.62, 2.1, new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.7 }), -2.05, 2.55, -2.2));
  h.add(box(0.55, 0.08, 1.8, marbleMat, -1.78, 1.38, -2.2));
  h.add(box(0.45, 0.8, 0.08, brassMat, -1.78, 0.96, -2.9));
  h.add(box(0.45, 0.8, 0.08, brassMat, -1.78, 0.96, -1.5));
  const stairSpine = box(0.18, 0.22, 6.2, MAT.charcoal, -1.35, 2.42, -1.85); stairSpine.rotation.x = -0.715; h.add(stairSpine);
  const stairLedMat = new THREE.MeshBasicMaterial({ color: 0xffd185 });
  for (let s = 0; s < 14; s++) {
    const sy = 0.78 + s * 0.295, sz = -4.1 + s * 0.345;
    h.add(box(1.62, 0.11, 0.42, walnutMat, -1.32, sy, sz));
    h.add(box(1.52, 0.025, 0.05, stairLedMat, -1.32, sy - 0.065, sz + 0.16, false));
  }
  h.add(box(2.05, 0.16, 1.9, oakFloorMat, -1.2, 4.62, 1.4, true, true));
  const stairRail = box(0.06, 1.05, 6.2, clearArchGlass, -0.48, 3.05, -1.85, false, false); stairRail.rotation.x = -0.715; h.add(stairRail);
  const handRail = box(0.08, 0.07, 6.3, MAT.bronze, -0.48, 3.58, -1.85); handRail.rotation.x = -0.715; h.add(handRail);

  // Interior Warm Lights
  const interiorLights = [];
  const addIntLight = (lx, ly, lz, intensity, dist) => {
    const l = new THREE.PointLight(0xffcb82, intensity, dist, 1.6); l.position.set(lx, ly, lz);
    l.userData.isInterior = true; l.userData.baseInt = intensity; h.add(l); interiorLights.push(l); return l;
  };
  addIntLight(8.2, 3.3, -1.6, 1.45, 16); addIntLight(0.9, 3.0, -5.85, 1.35, 14);
  addIntLight(6.4, 3.1, -6.4, 1.25, 14); addIntLight(1.8, 3.4, -1.2, 1.0, 12);
  addIntLight(7.5, 7.6, -4.2, 1.35, 16);
  window.__interiorLights = interiorLights;

  // Hollow First / Upper Floor Master Suite
  h.add(box(13.2, 0.18, 9.6, oakFloorMat, 6.2, 4.66, -3.8, true, true));
  h.add(box(7.8, 0.18, 9.6, oakFloorMat, -4.1, 4.66, -3.8, true, true));
  h.add(box(20.6, 0.22, 9.6, interiorPlaster, 2.5, 8.32, -3.8, true, true));
  h.add(box(20.6, 3.85, 0.28, MAT.whiteStucco, 2.5, 6.45, -8.55));
  h.add(box(0.28, 3.85, 9.6, MAT.whiteStucco, -7.7, 6.45, -3.8));
  h.add(box(0.28, 3.85, 9.6, MAT.whiteStucco, 12.75, 6.45, -3.8));
  h.add(box(8.8, 3.85, 0.28, MAT.whiteStucco, -3.3, 6.45, 0.92));
  h.add(box(1.5, 3.85, 0.28, MAT.whiteStucco, 12.0, 6.45, 0.92));
  h.add(box(10.2, 0.52, 0.28, MAT.whiteStucco, 6.1, 8.12, 0.92));
  h.add(box(10.1, 3.18, 0.06, clearArchGlass, 6.1, 6.26, 0.92, false, false));
  h.add(box(0.06, 1.0, 4.8, clearArchGlass, -0.35, 5.25, -2.0, false, false));
  h.add(box(0.08, 0.06, 4.8, MAT.bronze, -0.35, 5.75, -2.0));
  h.add(box(5.6, 0.04, 4.2, new THREE.MeshStandardMaterial({ color: 0xcfc5b5, roughness: 0.98 }), 8.2, 4.77, -4.6, false, true));
  h.add(box(0.2, 1.55, 3.4, walnutMat, 11.4, 5.52, -4.6));
  h.add(box(2.7, 0.36, 2.35, walnutMat, 10.0, 4.94, -4.6));
  h.add(box(2.55, 0.34, 2.2, linenCreamMat, 10.0, 5.26, -4.6));
  h.add(box(0.65, 0.24, 0.9, new THREE.MeshStandardMaterial({ color: 0x6f8472, roughness: 0.9 }), 10.8, 5.52, -5.1));
  h.add(box(0.65, 0.24, 0.9, new THREE.MeshStandardMaterial({ color: 0x6f8472, roughness: 0.9 }), 10.8, 5.52, -4.1));
  h.add(box(0.95, 0.37, 2.24, new THREE.MeshStandardMaterial({ color: 0xb87654, roughness: 0.92 }), 9.1, 5.28, -4.6));
  [-6.15, -3.05].forEach((nz) => {
    h.add(box(0.62, 0.56, 0.62, walnutMat, 11.0, 5.04, nz));
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.lampBulb); nl.position.set(11.0, 5.48, nz); h.add(nl);
  });
  h.add(box(2.6, 0.1, 0.9, walnutMat, 3.2, 5.55, -7.85));
  h.add(box(0.95, 0.52, 0.95, new THREE.MeshStandardMaterial({ color: 0x3b4858, roughness: 0.85 }), 4.6, 5.02, -1.6));

  // Upper Cedar Louver Accent, Roof, Solar Array, Skylight & Balcony
  h.add(box(5.6, 3.9, 10.0, MAT.cedar, -4.6, 6.48, -3.4));
  for (let lx = -7.0; lx <= -2.2; lx += 0.45) h.add(box(0.12, 3.6, 0.26, MAT.bronze, lx, 6.48, 1.65));
  h.add(box(23.2, 0.44, 12.2, MAT.charcoal, 2.5, 8.58, -3.6));
  h.add(box(22.4, 0.1, 11.4, MAT.cedar, 2.5, 8.35, -3.6));
  const solarGroup = new THREE.Group();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const p = box(2.15, 0.08, 1.35, MAT.solar, c * 2.35 - 3.5, 0, r * 1.6 - 0.8); p.rotation.x = 0.22; solarGroup.add(p); }
  solarGroup.position.set(6.4, 9.0, -4.5); h.add(solarGroup);
  h.add(box(3.8, 0.22, 2.2, MAT.bronze, -1.6, 8.9, -4.0));
  h.add(box(3.4, 0.08, 1.8, MAT.glass, -1.6, 9.02, -4.0, false));
  h.add(box(12.8, 0.24, 2.6, MAT.charcoal, 5.9, 4.65, 2.1));
  h.add(box(12.6, 1.05, 0.1, MAT.glass, 5.9, 5.25, 3.32, false));
  h.add(box(12.8, 0.08, 0.14, MAT.bronze, 5.9, 5.8, 3.32));
  h.add(box(0.1, 1.05, 2.6, MAT.glass, 12.25, 5.25, 2.1, false));
  h.add(box(0.14, 0.08, 2.6, MAT.bronze, 12.25, 5.8, 2.1));
  h.add(box(0.95, 0.45, 0.95, MAT.warmStucco, 8.6, 4.98, 2.2));
  h.add(box(0.95, 0.45, 0.95, MAT.warmStucco, 10.1, 4.98, 2.2));
  h.add(box(0.7, 0.34, 0.5, MAT.cedar, 9.35, 4.92, 2.2));

  // Upper Windows & Sconces
  const ufWin1 = makeWindow(5.0, 2.55); ufWin1.position.set(2.2, 6.45, 1.02); h.add(ufWin1);
  const ufWin2 = makeWindow(4.6, 2.55); ufWin2.position.set(8.6, 6.45, 1.02); h.add(ufWin2);
  const ufWinBack = makeWindow(6.4, 2.5); ufWinBack.position.set(4.5, 6.45, -8.62); ufWinBack.rotation.y = Math.PI; h.add(ufWinBack);
  const ufWinEast = makeWindow(3.8, 2.4); ufWinEast.position.set(12.82, 6.45, -3.5); ufWinEast.rotation.y = Math.PI / 2; h.add(ufWinEast);
  [[0.9,2.8,1.55],[4.0,2.8,1.55],[-6.8,2.5,1.88],[-14.2,2.5,1.88]].forEach(([sx,sy,sz]) => {
    h.add(box(0.22, 0.42, 0.16, MAT.bronze, sx, sy, sz));
    h.add(box(0.16, 0.28, 0.14, MAT.lampBulb, sx, sy, sz + 0.04, false));
    addWarmLight(sx, sy, sz + 0.5, 0xffbe6b, 0, 9);
  });
  addWarmLight(5.5, 2.6, 0.0, 0xffb85c, 0, 16);
  addWarmLight(5.5, 6.5, -1.5, 0xffbe6b, 0, 18);

  // Backyard Pool, Fountain Jets, Loungers, Pergola, Fire Pit & Bistro String Lights
  h.add(box(20.5, 0.2, 11.4, MAT.deck, 3.8, 0.1, -15.0, false, true));
  h.add(box(11.4, 0.28, 5.6, MAT.whiteStucco, 5.4, 0.14, -15.2, false, true));
  h.add(box(10.6, 0.29, 4.8, new THREE.MeshStandardMaterial({ color: 0x0b6e91, roughness: 0.4 }), 5.4, 0.145, -15.2, false, true));
  poolWaterMesh = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 4.7), MAT.poolWater);
  poolWaterMesh.rotation.x = -Math.PI / 2; poolWaterMesh.position.set(5.4, 0.31, -15.2); h.add(poolWaterMesh);
  registerInteractive(poolWaterMesh, 'Swimming Pool (Click to Toggle Water Jets)', () => togglePoolJets());
  const poolJetGroup = new THREE.Group(), jetDrops = [], dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
  for (let j = 0; j < 3; j++) for (let d = 0; d < 14; d++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 5), dropMat);
    drop.userData = { t: d / 14, zOff: -16.8 + j * 1.6, speed: 0.95 + j * 0.08 }; poolJetGroup.add(drop); jetDrops.push(drop);
  }
  poolJetGroup.visible = false; h.add(poolJetGroup); window.__poolJetGroup = poolJetGroup; window.__jetDrops = jetDrops;
  h.add(box(1.1, 0.2, 1.8, new THREE.MeshStandardMaterial({ color: 0x67d4ec, roughness: 0.3 }), 0.7, 0.22, -16.6, false));
  addWarmLight(5.4, 1.2, -15.2, 0x38bdf8, 0, 14);

  [-1.4, 0.6, 2.6].forEach((lx) => {
    const l = new THREE.Group();
    l.add(box(0.82, 0.26, 2.0, MAT.cedar, 0, 0.26, 0)); l.add(box(0.76, 0.12, 1.92, MAT.whiteStucco, 0, 0.42, 0));
    const back = box(0.76, 0.12, 0.7, MAT.whiteStucco, 0, 0.62, -0.78); back.rotation.x = 0.55; l.add(back);
    l.position.set(lx + 4.4, 0.18, -11.4); h.add(l);
  });
  const umb = new THREE.Group(); umb.add(cyl(0.05, 0.05, 2.6, 6, MAT.bronze, 0, 1.3, 0));
  const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xf4ece1, roughness: 0.8 }));
  umbTop.position.y = 2.6; umbTop.castShadow = true; umb.add(umbTop); umb.position.set(5.0, 0.2, -11.2); h.add(umb);

  const perg = new THREE.Group(), px = -10.5, pz = -14.8;
  perg.add(box(8.8, 0.22, 7.6, MAT.sidewalk, 0, 0.11, 0, false, true));
  [[-3.9,-3.3],[3.9,-3.3],[-3.9,3.3],[3.9,3.3]].forEach(([bx,bz]) => perg.add(box(0.24, 3.3, 0.24, MAT.charcoal, bx, 1.82, bz)));
  perg.add(box(8.4, 0.28, 0.28, MAT.charcoal, 0, 3.48, -3.3)); perg.add(box(8.4, 0.28, 0.28, MAT.charcoal, 0, 3.48, 3.3));
  perg.add(box(0.28, 0.28, 7.0, MAT.charcoal, -3.9, 3.48, 0)); perg.add(box(0.28, 0.28, 7.0, MAT.charcoal, 3.9, 3.48, 0));
  for (let sx = -3.4; sx <= 3.4; sx += 0.68) perg.add(box(0.14, 0.18, 7.4, MAT.cedar, sx, 3.68, 0));
  perg.add(box(4.6, 0.45, 1.15, MAT.warmStucco, 0, 0.44, -1.6)); perg.add(box(4.6, 0.55, 0.24, MAT.charcoal, 0, 0.85, -2.08));
  perg.add(box(1.15, 0.45, 2.8, MAT.warmStucco, -1.72, 0.44, 0.2)); perg.add(box(0.24, 0.55, 2.8, MAT.charcoal, -2.18, 0.85, 0.2));
  perg.add(box(1.8, 0.42, 1.2, MAT.stone, 0.5, 0.42, 0.4));
  fireGlowMesh = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 7), new THREE.MeshBasicMaterial({ color: 0xff8c2b }));
  fireGlowMesh.position.set(0.5, 0.82, 0.4); perg.add(fireGlowMesh);
  registerInteractive(fireGlowMesh, 'Backyard Fire Pit (Click to Toggle)', () => toggleFire());
  const bistroMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc864, emissiveIntensity: 1.6 });
  [-2.4, 0, 2.4].forEach((sz) => { for (let i = -3.4; i <= 3.4; i += 1.36) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), bistroMat);
    bulb.position.set(i, 3.36 - Math.cos((i / 3.8) * Math.PI * 0.5) * 0.25, sz); perg.add(bulb);
  }});
  perg.position.set(px, 0, pz); h.add(perg);
  firePointLight = addWarmLight(px + 0.5, 1.35, pz + 0.4, 0xff7b29, 0.75, 11);

  h.add(box(46, 1.85, 0.22, MAT.cedar, 0, 0.925, -22.2));
  h.add(box(0.22, 1.85, 22, MAT.cedar, -23, 0.925, -11.2));
  h.add(box(0.22, 1.85, 22, MAT.cedar, 23, 0.925, -11.2));
  const heroCar = createCar(0xf1f5f9); heroCar.position.set(-11.5, 0.08, 6.4); h.add(heroCar);
  addHedge(-18.2, 10.6, 5.4, 0.8, 0.95); addHedge(12.2, 10.6, 14.0, 0.8, 0.95);
  addFlowerBed(7.2, 4.6, 6.4, 1.9); addFlowerBed(-4.5, 4.6, 4.2, 1.7); addMailbox(-6.6, 12.6, 0);

  scene.add(h);
  registerHouse(h, 'hero', {
    tag: 'Centerpiece Residence',
    title: 'The Ridgeview Modern Villa',
    desc: 'Walk straight through the pivot front door into the open-concept living lounge, walnut & marble media wall, linear fireplace, floating oak stairs up to the master suite, waterfall chef kitchen, and dining zone opening to the pool.',
    chips: ['4 Bed · 4.5 Bath', 'Solar Array', 'Pool & Pergola', 'Double Garage']
  });
}
buildHeroHouse();
