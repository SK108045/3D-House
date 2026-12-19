// =============================================================================
// 04-neighborhood.js — Neighboring Homes, Park, Foliage, Streetlamps,
//                      Moving Vehicles & Animated Civilians
// =============================================================================

  // ---------------------------------------------------------------------------
  // 8. Neighboring Homes (6 Distinct Architectural Styles)
  // ---------------------------------------------------------------------------

  // House 2: Craftsman Bungalow (West side, facing East onto West Lane)
  function buildCraftsman(x, z, rotY) {
    const g = new THREE.Group();
    g.add(box(12.5, 0.45, 9.8, MAT.stone, 0, 0.225, 0));
    g.add(box(11.8, 3.6, 9.0, MAT.warmStucco, 0, 2.25, 0));
    const roof = makeGableRoof(9.4, 12.2, 3.1, MAT.slateRoof, 0.65);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, 4.02, 0);
    g.add(roof);
    // Dormer window
    g.add(box(2.8, 1.6, 2.4, MAT.warmStucco, 0, 5.2, 2.4));
    const dormRoof = makeGableRoof(3.0, 2.8, 1.0, MAT.slateRoof, 0.3);
    dormRoof.position.set(0, 5.98, 2.4);
    g.add(dormRoof);
    const dw = makeWindow(1.5, 1.1, 0.14, MAT.sageTrim); dw.position.set(0, 5.2, 3.62); g.add(dw);
    // Stone chimney
    g.add(box(1.15, 3.4, 1.15, MAT.stone, -4.4, 5.7, -1.8));
    // Front porch with tapered columns
    g.add(box(11.6, 0.3, 2.8, MAT.stone, 0, 0.3, 5.8));
    g.add(box(12.0, 0.24, 3.2, MAT.sageTrim, 0, 3.25, 5.8));
    [-5.0, -1.8, 1.8, 5.0].forEach((px) => {
      g.add(box(0.56, 1.0, 0.56, MAT.stone, px, 0.92, 6.8));
      g.add(box(0.32, 1.85, 0.32, MAT.trimWhite, px, 2.3, 6.8));
    });
    // Front door & windows
    g.add(box(1.3, 2.4, 0.16, MAT.sageTrim, 0, 1.65, 4.55));
    const w1 = makeWindow(2.4, 1.7, 0.14, MAT.sageTrim); w1.position.set(-3.4, 2.2, 4.52); g.add(w1);
    const w2 = makeWindow(2.4, 1.7, 0.14, MAT.sageTrim); w2.position.set(3.4, 2.2, 4.52); g.add(w2);
    const w3 = makeWindow(2.2, 1.6, 0.14, MAT.sageTrim); w3.position.set(5.92, 2.2, 0); w3.rotation.y = Math.PI / 2; g.add(w3);
    // Driveway & car
    g.add(box(4.6, 0.08, 11.5, MAT.driveway, 8.2, 0.07, 4.8, false, true));
    const c = createCar(0x2d6a4f); c.position.set(8.2, 0.08, 5.2); g.add(c);
    // Warm porch light
    addWarmLight(x + 4.5, 2.8, z, 0xffbe6b, 0, 12);

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
    registerHouse(g, 'craftsman', {
      tag: 'West Lane · Plot 12',
      title: 'The Cedar Craftsman',
      desc: 'Classic gabled bungalow featuring a stone chimney, tapered porch columns, sage trim, attic dormer, and welcoming front veranda.',
      chips: ['3 Bed · 2 Bath', 'Wrap Porch', 'Stone Chimney']
    });
  }
  buildCraftsman(-53, -3, Math.PI / 2);

  // House 3: Minimalist Cube Duplex (East side, facing West onto East Lane)
  function buildMinimalistDuplex(x, z, rotY) {
    const g = new THREE.Group();
    g.add(box(13.0, 0.4, 9.6, MAT.stone, 0, 0.2, 0));
    g.add(box(12.2, 3.6, 8.8, MAT.charcoal, 0, 2.2, 0));
    g.add(box(7.2, 3.5, 8.2, MAT.warmStucco, -2.5, 5.7, 0.4));
    g.add(box(5.4, 3.1, 7.6, MAT.whiteStucco, 3.8, 5.5, -0.6));
    g.add(box(13.2, 0.28, 9.4, MAT.bronze, 0, 7.5, -0.1));
    // Wood louver wall
    for (let i = -5.6; i <= -3.2; i += 0.45) {
      g.add(box(0.12, 3.3, 0.3, MAT.cedar, i, 2.15, 4.55));
    }
    const w1 = makeWindow(4.8, 2.5); w1.position.set(2.4, 2.2, 4.42); g.add(w1);
    const w2 = makeWindow(4.2, 2.3); w2.position.set(-2.3, 5.7, 4.52); g.add(w2);
    const w3 = makeWindow(3.2, 2.1); w3.position.set(3.8, 5.5, 3.22); g.add(w3);
    g.add(box(1.5, 2.6, 0.16, MAT.cedar, -1.5, 1.7, 4.45));
    g.add(box(4.8, 0.08, 10.6, MAT.driveway, -3.8, 0.07, 9.2, false, true));
    const c = createCar(0x1e293b); c.position.set(-3.8, 0.08, 8.4); g.add(c);
    addWarmLight(x - 4.5, 3.0, z, 0xffc878, 0, 12);

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
    registerHouse(g, 'duplex', {
      tag: 'East Lane · Plot 04',
      title: 'Monolith Courtyard Duplex',
      desc: 'Sculpted charcoal and warm sand volumes with timber privacy louvers, cantilevered upper suites, and clean horizontal rooflines.',
      chips: ['4 Bed · 3 Bath', 'Minimalist Cube', 'Corner Glass']
    });
  }
  buildMinimalistDuplex(53, -4, -Math.PI / 2);

  // House 4: Mediterranean Terracotta Villa (North Ridge West)
  function buildMediterranean(x, z) {
    const g = new THREE.Group();
    g.add(box(13.8, 0.4, 10.0, MAT.stone, 0, 0.2, 0));
    g.add(box(13.0, 3.7, 9.2, MAT.ochreStucco, 0, 2.25, 0));
    g.add(box(8.8, 3.2, 8.4, MAT.ochreStucco, -1.8, 5.65, -0.2));
    // Clay tile hipped roofs
    const mainRoof = makeHipRoof(14.0, 10.2, 2.5, MAT.clayRoof);
    mainRoof.position.set(0, 5.3, 0);
    g.add(mainRoof);
    const topRoof = makeHipRoof(9.8, 9.4, 2.3, MAT.clayRoof);
    topRoof.position.set(-1.8, 8.4, -0.2);
    g.add(topRoof);
    // Loggia columns
    [-4.2, -1.4, 1.4, 4.2].forEach((cx) => {
      g.add(cyl(0.22, 0.26, 3.4, 10, MAT.trimWhite, cx, 2.1, 5.1));
    });
    g.add(box(9.6, 0.35, 1.4, MAT.ochreStucco, 0, 3.85, 5.0));
    const w1 = makeWindow(2.6, 1.9, 0.14, MAT.bronze); w1.position.set(-2.6, 2.2, 4.62); g.add(w1);
    const w2 = makeWindow(2.6, 1.9, 0.14, MAT.bronze); w2.position.set(2.6, 2.2, 4.62); g.add(w2);
    const w3 = makeWindow(3.2, 1.9, 0.14, MAT.bronze); w3.position.set(-1.8, 5.7, 4.02); g.add(w3);
    g.add(box(4.6, 0.08, 8.2, MAT.driveway, 4.6, 0.07, 8.2, false, true));
    addWarmLight(x, 2.8, z + 4.8, 0xffb85c, 0, 12);

    g.position.set(x, 0, z);
    scene.add(g);
    registerHouse(g, 'mediterranean', {
      tag: 'North Ridge · Plot 07',
      title: 'Solstice Terracotta Villa',
      desc: 'Warm ochre plaster walls crowned with clay-tiled hipped roofs, shaded columned loggia, and Mediterranean cypress flanking the driveway.',
      chips: ['4 Bed · 3.5 Bath', 'Clay Tile Roof', 'Courtyard']
    });
  }
  buildMediterranean(-14, -46);

  // House 5: Contemporary A-Frame Timber House (North Ridge East)
  function buildAFrame(x, z) {
    const g = new THREE.Group();
    g.add(box(11.4, 0.5, 12.2, MAT.stone, 0, 0.25, 0));
    // Giant pitched A-frame roof shell
    const roof = makeGableRoof(11.2, 11.4, 7.8, MAT.darkRoof, 0.6);
    roof.position.set(0, 0.5, 0);
    g.add(roof);
    // Recessed timber & glowing glass facade
    const shape = new THREE.Shape();
    shape.moveTo(-4.8, 0); shape.lineTo(0, 6.8); shape.lineTo(4.8, 0); shape.closePath();
    const frontWall = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false }), MAT.windowDay);
    frontWall.position.set(0, 0.5, 5.4);
    g.add(frontWall);
    // Dark structural A-frame mullions
    g.add(box(0.22, 6.8, 0.42, MAT.bronze, 0, 3.9, 5.65));
    g.add(box(6.0, 0.22, 0.42, MAT.bronze, 0, 3.1, 5.65));
    g.add(box(3.4, 0.22, 0.42, MAT.bronze, 0, 5.0, 5.65));
    // Deck terrace
    g.add(box(11.8, 0.22, 3.6, MAT.deck, 0, 0.22, 7.4, false, true));
    addWarmLight(x, 3.4, z + 5.8, 0xffbe6b, 0, 14);

    g.position.set(x, 0, z);
    scene.add(g);
    registerHouse(g, 'aframe', {
      tag: 'North Ridge · Plot 09',
      title: 'Pineview A-Frame Chalet',
      desc: 'Dramatic steep-pitched standing-seam roof opening to a two-story triangular glass gable and elevated cedar deck.',
      chips: ['3 Bed · 2 Bath', 'Timber Deck', 'Full Glass Gable']
    });
  }
  buildAFrame(15, -46);

  // House 6: Coastal Blue Cottage (South-West plot, facing North onto Main Ave)
  function buildCoastalCottage(x, z) {
    const g = new THREE.Group();
    g.add(box(10.8, 0.4, 8.6, MAT.stone, 0, 0.2, 0));
    g.add(box(10.2, 3.5, 8.0, MAT.blueSiding, 0, 2.15, 0));
    const roof = makeGableRoof(8.4, 10.6, 2.9, MAT.slateRoof, 0.55);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, 3.9, 0);
    g.add(roof);
    g.add(box(1.3, 2.35, 0.16, MAT.trimWhite, 0, 1.58, 4.04));
    const w1 = makeWindow(2.2, 1.65, 0.14, MAT.trimWhite); w1.position.set(-3.0, 2.15, 4.02); g.add(w1);
    const w2 = makeWindow(2.2, 1.65, 0.14, MAT.trimWhite); w2.position.set(3.0, 2.15, 4.02); g.add(w2);
    // White picket front fence
    g.add(box(14.5, 0.85, 0.14, MAT.trimWhite, 0, 0.45, 7.6));
    g.add(box(3.8, 0.08, 6.2, MAT.driveway, -6.2, 0.07, 6.2, false, true));
    addFlowerBed(-2.8, 5.8, 4.0, 1.2);
    addFlowerBed(2.8, 5.8, 4.0, 1.2);
    addWarmLight(x, 2.6, z - 4.5, 0xffca7a, 0, 10);

    g.position.set(x, 0, z);
    g.rotation.y = Math.PI;
    scene.add(g);
    registerHouse(g, 'cottage', {
      tag: 'South Terrace · Plot 02',
      title: 'Harbor Blue Cottage',
      desc: 'Charming slate-blue cottage with crisp white trim, classic picket fencing, symmetric flower beds, and cozy covered stoop.',
      chips: ['2 Bed · 2 Bath', 'Flower Garden', 'Picket Fence']
    });
  }
  buildCoastalCottage(-12, 36);

  // House 7: Courtyard Family Home (South Center-East, facing North onto Main Ave)
  function buildFamilyHome(x, z) {
    const g = new THREE.Group();
    g.add(box(13.2, 0.42, 9.2, MAT.stone, 0, 0.21, 0));
    g.add(box(12.6, 3.6, 8.4, MAT.whiteStucco, 0, 2.2, 0));
    // L-wing extension
    g.add(box(5.4, 3.4, 5.2, MAT.warmStucco, -3.6, 2.1, 6.2));
    const r1 = makeHipRoof(13.4, 9.4, 2.6, MAT.darkRoof); r1.position.set(0, 5.28, 0); g.add(r1);
    const r2 = makeHipRoof(6.2, 6.0, 1.9, MAT.darkRoof); r2.position.set(-3.6, 4.7, 6.2); g.add(r2);
    const w1 = makeWindow(3.8, 1.9); w1.position.set(2.4, 2.15, 4.22); g.add(w1);
    const w2 = makeWindow(2.6, 1.8); w2.position.set(-3.6, 2.1, 8.82); g.add(w2);
    g.add(box(4.8, 0.08, 7.6, MAT.driveway, 4.2, 0.07, 6.4, false, true));
    const c = createCar(0xb91c1c); c.position.set(4.2, 0.08, 5.8); g.add(c);
    addWarmLight(x + 2, 2.8, z - 4.4, 0xffbe6b, 0, 12);

    g.position.set(x, 0, z);
    g.rotation.y = Math.PI;
    scene.add(g);
    registerHouse(g, 'family', {
      tag: 'South Terrace · Plot 05',
      title: 'Acacia Courtyard Residence',
      desc: 'L-shaped family home with dual hipped charcoal roofs, sunny front courtyard, warm stucco wing, and spacious driveway.',
      chips: ['4 Bed · 3 Bath', 'L-Shaped Plan', 'Corner Lawn']
    });
  }
  buildFamilyHome(13, 36);

  // ---------------------------------------------------------------------------
  // 9. Community Park, Pond, Arched Footbridge & Gazebo (South-East)
  // ---------------------------------------------------------------------------
  let pondWaterMesh;
  function buildPark() {
    const p = new THREE.Group();
    const px = 52, pz = 38;

    // Gravel walking loop path
    p.add(box(24, 0.07, 18, MAT.sidewalk, 0, 0.05, 0, false, true));
    p.add(box(20.6, 0.09, 14.6, MAT.grass, 0, 0.06, 0, false, true));

    // Organic pond (layered rounded ellipses)
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.2, 0.24, 24), MAT.stone);
    rim.scale.set(1.25, 1, 0.88);
    rim.position.set(-1.5, 0.1, -0.5);
    rim.receiveShadow = true;
    p.add(rim);

    pondWaterMesh = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.26, 24), MAT.pondWater);
    pondWaterMesh.scale.set(1.25, 1, 0.88);
    pondWaterMesh.position.set(-1.5, 0.11, -0.5);
    p.add(pondWaterMesh);

    // Lily pads
    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x3b8c48, roughness: 0.7 });
    [[-3.8, -1.6], [-2.5, 1.4], [0.8, 0.9], [1.9, -1.8]].forEach(([lx, lz]) => {
      const l = cyl(0.55, 0.55, 0.04, 10, lilyMat, lx, 0.26, lz, false);
      p.add(l);
    });

    // Arched wooden footbridge spanning pond
    const bridge = new THREE.Group();
    for (let i = -3; i <= 3; i++) {
      const h = Math.cos((i / 3.5) * Math.PI * 0.5) * 0.85;
      bridge.add(box(0.85, 0.14, 2.2, MAT.cedar, i * 0.82, 0.32 + h, 0));
    }
    // Bridge posts & rails
    [-2.4, 0, 2.4].forEach((bx) => {
      const h = Math.cos((bx / 3.5) * Math.PI * 0.5) * 0.85;
      bridge.add(box(0.12, 1.0, 0.12, MAT.charcoal, bx, 0.85 + h, 1.0));
      bridge.add(box(0.12, 1.0, 0.12, MAT.charcoal, bx, 0.85 + h, -1.0));
    });
    bridge.position.set(-1.5, 0, -0.5);
    bridge.rotation.y = 0.25;
    p.add(bridge);

    // Park Gazebo Pavilion
    const gaz = new THREE.Group();
    gaz.add(cyl(2.8, 3.0, 0.24, 8, MAT.stone, 0, 0.12, 0, false, true));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      gaz.add(cyl(0.11, 0.11, 3.0, 6, MAT.trimWhite, Math.cos(a) * 2.2, 1.65, Math.sin(a) * 2.2));
    }
    const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.85, 6), MAT.darkRoof);
    gRoof.position.y = 4.05;
    gRoof.castShadow = true;
    gaz.add(gRoof);
    gaz.position.set(8.2, 0, -4.6);
    p.add(gaz);
    addWarmLight(px + 8.2, 2.9, pz - 4.6, 0xffca7a, 0, 14);

    // Park benches
    [[-6.8, 6.2, 0], [5.8, 5.2, -0.3]].forEach(([bx, bz, ry]) => {
      const b = new THREE.Group();
      b.add(box(2.2, 0.12, 0.65, MAT.cedar, 0, 0.52, 0));
      b.add(box(2.2, 0.45, 0.1, MAT.cedar, 0, 0.85, -0.28));
      b.add(box(0.12, 0.5, 0.58, MAT.charcoal, -0.9, 0.25, 0));
      b.add(box(0.12, 0.5, 0.58, MAT.charcoal, 0.9, 0.25, 0));
      b.position.set(bx, 0.08, bz);
      b.rotation.y = ry;
      p.add(b);
    });

    p.position.set(px, 0, pz);
    scene.add(p);
    registerHouse(p, 'park', {
      tag: 'Neighborhood Amenity',
      title: 'Jacaranda Park & Pond',
      desc: 'Community green space featuring a tranquil lily pond, arched timber footbridge, octagonal gazebo, park benches, and blooming jacaranda trees.',
      chips: ['Public Park', 'Lily Pond', 'Footbridge', 'Gazebo']
    });
  }
  buildPark();

  // ---------------------------------------------------------------------------
  // 10. Rich Neighborhood Foliage (Including Blooming Jacarandas!)
  // ---------------------------------------------------------------------------
  // Street-lining Jacarandas & shade trees
  createDeciduousTree(-24, 9.5, 1.12, jacarandaMat);
  createDeciduousTree(24, 9.5, 1.18, jacarandaMat);
  createDeciduousTree(-25, -20, 1.05);
  createDeciduousTree(25, -20, 1.15);
  createDeciduousTree(-26, 28, 1.1, jacarandaMat);
  createDeciduousTree(26, 28, 1.05, blossomPinkMat);
  createDeciduousTree(42, 26, 1.2, jacarandaMat);
  createDeciduousTree(63, 47, 1.22);
  createDeciduousTree(42, 46, 1.12, blossomPinkMat);
  createDeciduousTree(62, 26, 1.08);

  // Framing Hero Villa sides & backyard
  createCypress(-21.5, -1.5, 1.15);
  createCypress(-21.5, -6.5, 1.05);
  createCypress(-21.5, -12.0, 1.12);
  createCypress(21.5, -2.0, 1.15);
  createCypress(21.5, -7.0, 1.08);
  createCypress(21.5, -12.5, 1.1);
  createDeciduousTree(16.5, -17.5, 0.92, blossomPinkMat);
  createDeciduousTree(-18.5, -18.5, 1.02);

  // Pines framing North Ridge A-Frame & distant skyline
  createPineTree(4, -48, 1.15);
  createPineTree(26, -48, 1.28);
  createPineTree(24, -40, 0.95);
  createPineTree(-2, -55, 1.2);
  createCypress(-24, -42, 1.15);
  createCypress(-24, -48, 1.25);

  // Surrounding perimeter treeline for lush realism
  const borderPositions = [
    [-68, -28], [-66, -12], [-68, 8], [-64, 34], [-58, 52], [-44, 56],
    [-22, 54], [2, 56], [28, 58], [68, 12], [68, -14], [64, -36],
    [46, -54], [22, -62], [-12, -64], [-42, -56], [-62, -46]
  ];
  borderPositions.forEach(([tx, tz], idx) => {
    if (idx % 3 === 0) createPineTree(tx, tz, 1.1 + (idx % 4) * 0.14);
    else if (idx % 5 === 0) createDeciduousTree(tx, tz, 1.18, jacarandaMat);
    else createDeciduousTree(tx, tz, 1.0 + (idx % 3) * 0.18);
  });

  // ---------------------------------------------------------------------------
  // 11. Street Lamps Along All Avenues
  // ---------------------------------------------------------------------------
  [-52, -20, 8, 28, 52].forEach((lx) => addStreetLamp(lx, 12.2, 0));
  [-48, -16, 16, 48].forEach((lx) => addStreetLamp(lx, 23.8, Math.PI));
  [-18, -4].forEach((lz) => {
    addStreetLamp(-28.8, lz, Math.PI / 2);
    addStreetLamp(28.8, lz, -Math.PI / 2);
  });
  [-18, 18].forEach((lx) => addStreetLamp(lx, -25.2, Math.PI));

  // ---------------------------------------------------------------------------
  // 12. Moving Neighborhood Vehicles
  // ---------------------------------------------------------------------------
  const movingCars = [];
  const carBlue = createCar(0x2563eb, true);
  carBlue.rotation.y = Math.PI / 2;
  scene.add(carBlue);
  movingCars.push({ mesh: carBlue, axis: 'x', pos: -45, speed: 6.2, laneZ: 20.4, min: -74, max: 74, dir: 1 });

  const carGold = createCar(0xd97706, true);
  carGold.rotation.y = -Math.PI / 2;
  scene.add(carGold);
  movingCars.push({ mesh: carGold, axis: 'x', pos: 42, speed: 5.4, laneZ: 15.6, min: -74, max: 74, dir: -1 });

  const carSilver = createCar(0x94a3b8, true);
  carSilver.rotation.y = Math.PI;
  scene.add(carSilver);
  movingCars.push({ mesh: carSilver, axis: 'z', pos: 42, speed: 4.6, laneX: 36.1, min: -50, max: 58, dir: -1 });
  movingCars.forEach((mc) => {
    registerInteractive(mc.mesh, 'Car (Click to Honk)', () => {
      playSfx('horn');
      showToast('Beep beep!');
      if (mc.mesh.userData.headlight) {
        const orig = mc.mesh.userData.headlight.intensity;
        mc.mesh.userData.headlight.intensity = 5.5;
        setTimeout(() => { mc.mesh.userData.headlight.intensity = orig; }, 320);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 12b. Animated Neighborhood Civilians / Pedestrians
  // ---------------------------------------------------------------------------
  const civilians = [];
  const skinTones = [0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d, 0x5c3820];
  const shirtCols = [0x2563eb, 0xdc2626, 0x16a34a, 0xf59e0b, 0x7c3aed, 0x0ea5e9, 0xf43f5e, 0xf8fafc, 0x334155];
  const pantCols = [0x1e293b, 0x334155, 0x475569, 0x57534e, 0x1e3a5f];
  const hairCols = [0x18181b, 0x2c1b12, 0x4a2f1d, 0x6b4423];

  function createCivilian(shirtCol, pantCol, skinCol, hairCol, hasBag = false) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.72 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.78 });
    const pantMat = new THREE.MeshStandardMaterial({ color: pantCol, roughness: 0.85 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.85 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });

    // Legs with hip pivots for natural walking stride
    const legL = new THREE.Group(); legL.position.set(-0.11, 0.78, 0);
    legL.add(box(0.15, 0.68, 0.16, pantMat, 0, -0.34, 0));
    legL.add(box(0.16, 0.1, 0.24, shoeMat, 0, -0.71, 0.04));
    g.add(legL);

    const legR = new THREE.Group(); legR.position.set(0.11, 0.78, 0);
    legR.add(box(0.15, 0.68, 0.16, pantMat, 0, -0.34, 0));
    legR.add(box(0.16, 0.1, 0.24, shoeMat, 0, -0.71, 0.04));
    g.add(legR);

    // Torso & subtle neck
    g.add(box(0.42, 0.62, 0.24, shirtMat, 0, 1.09, 0));
    if (hasBag) {
      g.add(box(0.3, 0.36, 0.16, new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }), 0, 1.12, -0.18));
    }

    // Arms with shoulder pivots
    const armL = new THREE.Group(); armL.position.set(-0.28, 1.32, 0);
    armL.add(box(0.12, 0.52, 0.13, shirtMat, 0, -0.22, 0));
    armL.add(box(0.1, 0.1, 0.1, skinMat, 0, -0.5, 0));
    g.add(armL);

    const armR = new THREE.Group(); armR.position.set(0.28, 1.32, 0);
    armR.add(box(0.12, 0.52, 0.13, shirtMat, 0, -0.22, 0));
    armR.add(box(0.1, 0.1, 0.1, skinMat, 0, -0.5, 0));
    g.add(armR);

    // Head + Hair
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skinMat);
    head.position.set(0, 1.62, 0);
    g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(0, 1.66, -0.01);
    g.add(hair);

    g.traverse((ch) => { if (ch.isMesh) ch.castShadow = true; });
    g.userData = { legL, legR, armL, armR, phase: Math.random() * Math.PI * 2 };
    return g;
  }

  function addWalker(axis, fixedCoord, start, min, max, dir, speed, idx) {
    const p = createCivilian(
      shirtCols[idx % shirtCols.length],
      pantCols[idx % pantCols.length],
      skinTones[idx % skinTones.length],
      hairCols[idx % hairCols.length],
      idx % 3 === 0
    );
    p.position.y = 0.15;
    if (axis === 'x') {
      p.position.set(start, 0.15, fixedCoord);
      p.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      p.position.set(fixedCoord, 0.15, start);
      p.rotation.y = dir > 0 ? 0 : Math.PI;
    }
    scene.add(p);
    civilians.push({ mesh: p, axis, fixedCoord, pos: start, min, max, dir, speed });
  }

  // Main Avenue sidewalks (North & South)
  addWalker('x', 11.4, -24, -68, 68, 1, 1.9, 0);
  addWalker('x', 11.4, 18, -68, 68, -1, 1.6, 1);
  addWalker('x', 24.4, -44, -68, 68, 1, 1.7, 2);
  addWalker('x', 24.4, 12, -68, 68, -1, 2.0, 3);
  addWalker('x', 24.4, 42, -68, 68, 1, 1.5, 4);
  addWalker('x', 11.4, -56, -68, 68, 1, 1.75, 5);
  // West & East Lane sidewalks
  addWalker('z', -28.0, -14, -28, 38, 1, 1.65, 6);
  addWalker('z', -39.8, 14, -36, 44, -1, 1.55, 7);
  addWalker('z', 28.0, 6, -28, 42, -1, 1.85, 8);
  addWalker('z', 39.8, -10, -34, 46, 1, 1.6, 9);
  // North Crescent Lane near Villas
  addWalker('x', -24.4, -18, -28, 28, 1, 1.5, 10);
  addWalker('x', -35.6, 16, -28, 28, -1, 1.65, 11);
  // Jacaranda Park & Pond strolling loop
  addWalker('x', 47.4, 44, 41, 61, 1, 1.35, 12);
  addWalker('x', 28.6, 58, 41, 61, -1, 1.4, 13);
  addWalker('z', 41.2, 34, 29, 46, 1, 1.3, 14);
  addWalker('z', 62.6, 42, 29, 46, -1, 1.45, 15);
