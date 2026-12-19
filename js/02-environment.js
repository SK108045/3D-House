// 3. Sky Dome & Lighting System
const skyUniforms = {
  topColor: { value: new THREE.Color(0x3a6ea5) },
  midColor: { value: new THREE.Color(0xdc9f6e) },
  bottomColor: { value: new THREE.Color(0xf7cfa0) },
  sunDir: { value: new THREE.Vector3(0.7, 0.32, 0.55).normalize() },
  sunColor: { value: new THREE.Color(0xffe1a8) }
};
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyUniforms,
  vertexShader: `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: `
    uniform vec3 topColor; uniform vec3 midColor; uniform vec3 bottomColor; uniform vec3 sunDir; uniform vec3 sunColor;
    varying vec3 vWorldPos;
    void main() {
      vec3 dir = normalize(vWorldPos); float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.22, h));
      col = mix(col, topColor, smoothstep(0.18, 0.78, h));
      float sunAmt = max(dot(dir, normalize(sunDir)), 0.0);
      col += sunColor * pow(sunAmt, 16.0) * 0.28 + sunColor * pow(sunAmt, 220.0) * 0.75;
      gl_FragColor = vec4(col, 1.0);
    }`
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(290, 32, 20), skyMat));

const starGeo = new THREE.BufferGeometry(), starCount = 550, starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const theta = Math.random() * Math.PI * 2, phi = Math.acos(Math.random() * 0.85 + 0.12), r = 240 + Math.random() * 30;
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.15, transparent: true, opacity: 0.0 });
scene.add(new THREE.Points(starGeo, starMat));

const hemiLight = new THREE.HemisphereLight(0xffedd2, 0x4c6840, 0.65);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffcf91, 1.85);
sunLight.position.set(62, 34, 48); sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048; sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 220;
const sc = 88;
sunLight.shadow.camera.left = -sc; sunLight.shadow.camera.right = sc;
sunLight.shadow.camera.top = sc; sunLight.shadow.camera.bottom = -sc;
sunLight.shadow.bias = -0.0005; scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x88b0e4, 0.35);
fillLight.position.set(-55, 28, -42); scene.add(fillLight);

const nightPointLights = [];
function addWarmLight(x, y, z, color = 0xffb85c, intensity = 0, distance = 20) {
  const l = new THREE.PointLight(color, intensity, distance, 1.8);
  l.position.set(x, y, z); l.userData.baseIntensity = intensity;
  scene.add(l); nightPointLights.push(l); return l;
}

// 4. Terrain, Hills & Clouds
const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), MAT.grass);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const hillMat = new THREE.MeshStandardMaterial({ color: 0x4d7839, roughness: 0.96, flatShading: true });
[[-125,-105,58,18],[-45,-135,68,22],[45,-130,62,19],[125,-100,66,21],[135,-10,52,14],[125,95,64,17],[-135,15,54,15],[-115,105,60,16],[0,138,72,13]].forEach(([x,z,r,h]) => {
  const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), hillMat);
  hill.position.set(x, h / 2 - 2.5, z); hill.scale.set(1.4, 1, 0.95); hill.receiveShadow = true; scene.add(hill);
});

const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.95, transparent: true, opacity: 0.92 });
const clouds = [];
for (let i = 0; i < 14; i++) {
  const cg = new THREE.Group(), puffs = 3 + Math.floor(Math.random() * 3);
  for (let p = 0; p < puffs; p++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(4 + Math.random() * 3.5, 10, 8), cloudMat);
    m.position.set((p - puffs / 2) * 5.2, Math.random() * 1.4, (Math.random() - 0.5) * 3.2);
    m.scale.set(1.3, 0.65, 1.0); cg.add(m);
  }
  cg.position.set((Math.random() - 0.5) * 240, 48 + Math.random() * 20, (Math.random() - 0.5) * 200);
  cg.userData.speed = 0.6 + Math.random() * 1.1; scene.add(cg); clouds.push(cg);
}

// 5. Road Network & Crosswalks
function addRoadStrip(w, d, x, z, isNS = false) {
  scene.add(box(w + (isNS ? 5.2 : 0), 0.14, d + (isNS ? 0 : 5.2), MAT.sidewalk, x, 0.07, z, false, true));
  scene.add(box(w, 0.06, d, MAT.asphalt, x, 0.125, z, false, true));
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xefe9d5, roughness: 0.7 });
  if (!isNS) {
    for (let dx = -w / 2 + 3; dx < w / 2 - 2; dx += 5.2) {
      if (Math.abs((x + dx) - (-34)) < 5.2 || Math.abs((x + dx) - 34) < 5.2) continue;
      scene.add(box(2.4, 0.015, 0.2, dashMat, x + dx, 0.162, z, false, true));
    }
  } else {
    for (let dz = -d / 2 + 3; dz < d / 2 - 2; dz += 5.2) {
      if (Math.abs((z + dz) - 18) < 5.2 || Math.abs((z + dz) - (-30)) < 5.2) continue;
      scene.add(box(0.2, 0.015, 2.4, dashMat, x, 0.162, z + dz, false, true));
    }
  }
}
addRoadStrip(152, 9.6, 0, 18, false);
addRoadStrip(77.6, 8.2, 0, -30, false);
addRoadStrip(8.6, 114, -34, 4, true);
addRoadStrip(8.6, 114, 34, 4, true);
[[-34, 18], [34, 18], [-34, -30], [34, -30]].forEach(([ix, iz]) => scene.add(box(9.8, 0.068, 9.8, MAT.asphalt, ix, 0.128, iz, false, true)));
const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.72 });
function addCrosswalk(x, z, horizontal) {
  for (let i = -3.2; i <= 3.2; i += 1.28) {
    scene.add(horizontal ? box(2.0, 0.018, 0.58, stripeMat, x, 0.164, z + i, false, true) : box(0.58, 0.018, 2.0, stripeMat, x + i, 0.164, z, false, true));
  }
}
addCrosswalk(-27.2, 18, true); addCrosswalk(27.2, 18, true); addCrosswalk(-34, 11.4, false); addCrosswalk(34, 11.4, false);

// 6. Trees, Hedges, Lamps, Bollards & Cars
const animatedTrees = [];
const leafPalette = [0x4c7c32, 0x5c8f38, 0x3e6b29, 0x6f9a3d];
const jacarandaMat = new THREE.MeshStandardMaterial({ color: 0x9b6bd6, roughness: 0.85 });
const blossomPinkMat = new THREE.MeshStandardMaterial({ color: 0xeca0b8, roughness: 0.86 });
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5e422b, roughness: 0.92 });
const pineMatA = new THREE.MeshStandardMaterial({ color: 0x2f5a33, roughness: 0.88 });
const pineMatB = new THREE.MeshStandardMaterial({ color: 0x3a6a3d, roughness: 0.88 });

function createDeciduousTree(x, z, scale = 1, specialMat = null) {
  const g = new THREE.Group(); g.add(cyl(0.24 * scale, 0.36 * scale, 2.8 * scale, 7, trunkMat, 0, 1.4 * scale, 0));
  const cm = specialMat || new THREE.MeshStandardMaterial({ color: leafPalette[Math.floor(Math.random() * leafPalette.length)], roughness: 0.86 });
  const crown = new THREE.Group();
  [[0,3.6,0,1.9],[-1.05,3.1,0.55,1.35],[1.05,3.25,-0.45,1.4],[0.2,4.4,0.45,1.25],[-0.4,3.5,-0.95,1.2]].forEach(([px,py,pz,r]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), cm);
    s.position.set(px * scale, py * scale, pz * scale); s.castShadow = true; s.receiveShadow = true; crown.add(s);
  });
  g.add(crown); g.position.set(x, 0, z); g.userData.swayOffset = Math.random() * Math.PI * 2; g.userData.crown = crown;
  animatedTrees.push(g); scene.add(g); return g;
}

function createPineTree(x, z, scale = 1) {
  const g = new THREE.Group(); g.add(cyl(0.2 * scale, 0.3 * scale, 2.2 * scale, 7, trunkMat, 0, 1.1 * scale, 0));
  const crown = new THREE.Group();
  [[2.1,2.0,2.4,pineMatA],[3.6,1.55,2.1,pineMatB],[4.9,1.08,1.85,pineMatA],[6.0,0.58,1.4,pineMatB]].forEach(([y,r,h,m]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * scale, h * scale, 7), m); c.position.y = y * scale; c.castShadow = true; c.receiveShadow = true; crown.add(c);
  });
  g.add(crown); g.position.set(x, 0, z); g.userData.swayOffset = Math.random() * Math.PI * 2; g.userData.crown = crown;
  animatedTrees.push(g); scene.add(g); return g;
}

function createCypress(x, z, scale = 1) {
  const g = new THREE.Group(); g.add(cyl(0.12 * scale, 0.16 * scale, 1.1 * scale, 6, trunkMat, 0, 0.55 * scale, 0));
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.68 * scale, 4.8 * scale, 8), pineMatA);
  body.position.y = 3.0 * scale; body.scale.set(0.85, 1, 0.85); body.castShadow = true; g.add(body);
  g.position.set(x, 0, z); scene.add(g); return g;
}

function addHedge(x, z, len, depth = 0.85, height = 1.1, rotY = 0) {
  const m = box(len, height, depth, new THREE.MeshStandardMaterial({ color: 0x3b6e2c, roughness: 0.9 }), x, height / 2, z);
  m.rotation.y = rotY; scene.add(m); return m;
}

function addFlowerBed(x, z, w, d) {
  const g = new THREE.Group();
  g.add(box(w, 0.18, d, new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.95 }), 0, 0.09, 0, false, true));
  const cols = [0xe85d75, 0xf6c945, 0x9b6bd6, 0xf97316, 0xffffff];
  for (let i = 0; i < Math.floor(w * d * 2.2); i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.18 + Math.random() * 0.08, 6, 5), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.8 }));
    f.position.set((Math.random() - 0.5) * (w - 0.5), 0.25 + Math.random() * 0.12, (Math.random() - 0.5) * (d - 0.5)); g.add(f);
  }
  g.position.set(x, 0, z); scene.add(g);
}

const nightGlowMeshes = [];
function addGlowPool(x, y, z, size, tex = texWarmGlow) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); nightGlowMeshes.push(mat); return m;
}

function addStreetLamp(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.add(cyl(0.11, 0.14, 0.45, 8, MAT.charcoal, 0, 0.225, 0));
  g.add(cyl(0.065, 0.085, 5.4, 8, MAT.charcoal, 0, 3.0, 0));
  g.add(box(0.09, 0.09, 1.35, MAT.charcoal, 0, 5.65, 0.58));
  g.add(box(0.34, 0.12, 0.6, MAT.charcoal, 0, 5.64, 1.16));
  g.add(box(0.26, 0.07, 0.46, MAT.lampBulb, 0, 5.55, 1.16, false, false));
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xffd282, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.8, 5.5, 14, 1, true), coneMat);
  cone.position.set(0, 2.75, 1.16); g.add(cone); nightGlowMeshes.push(coneMat);
  g.position.set(x, 0.14, z); g.rotation.y = rotY; scene.add(g);
  const offset = new THREE.Vector3(0, 5.1, 1.16).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  addWarmLight(x + offset.x, offset.y, z + offset.z, 0xffd082, 0, 24);
  addGlowPool(x + offset.x, 0.175, z + offset.z, 12.5, texWarmGlow);
}

function addBollardLight(x, z) {
  const g = new THREE.Group();
  g.add(box(0.16, 0.72, 0.16, MAT.charcoal, 0, 0.36, 0));
  g.add(box(0.13, 0.14, 0.13, MAT.lampBulb, 0, 0.62, 0, false, false));
  g.position.set(x, 0.09, z); scene.add(g);
  addGlowPool(x, 0.14, z, 3.8, texWarmGlow); addWarmLight(x, 0.85, z, 0xffc66e, 0, 7);
}
[[-15.8,3.8],[-15.8,8.2],[-7.2,3.8],[-7.2,8.2],[0.6,5.2],[0.6,9.6],[4.2,5.2],[4.2,9.6]].forEach(([bx,bz]) => addBollardLight(bx,bz));
addGlowPool(5.4, 0.33, -15.2, 14.5, texCoolGlow);

function addMailbox(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.add(box(0.11, 1.15, 0.11, MAT.cedar, 0, 0.575, 0));
  g.add(box(0.34, 0.26, 0.52, MAT.charcoal, 0, 1.18, 0.08));
  g.add(box(0.03, 0.18, 0.06, new THREE.MeshStandardMaterial({ color: 0xdc2626 }), 0.18, 1.24, 0.05, false));
  g.position.set(x, 0.14, z); g.rotation.y = rotY; scene.add(g);
}

function createCar(color = 0x2c5282, hasLights = false) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.26, metalness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x1f2e3f, roughness: 0.15, metalness: 0.65 });
  g.add(box(1.9, 0.62, 4.15, paint, 0, 0.62, 0));
  g.add(box(1.62, 0.56, 2.25, paint, 0, 1.18, -0.18));
  g.add(box(1.66, 0.42, 2.05, winMat, 0, 1.16, -0.18, false));
  g.add(box(1.48, 0.44, 2.34, winMat, 0, 1.15, -0.18, false));
  [[-0.9,0.34,1.28],[0.9,0.34,1.28],[-0.9,0.34,-1.28],[0.9,0.34,-1.28]].forEach(([wx,wy,wz]) => {
    const tire = cyl(0.34, 0.34, 0.26, 12, tireMat, wx, wy, wz); tire.rotation.z = Math.PI / 2; g.add(tire);
    const rim = cyl(0.2, 0.2, 0.28, 8, rimMat, wx, wy, wz); rim.rotation.z = Math.PI / 2; g.add(rim);
  });
  g.add(box(0.36, 0.15, 0.08, MAT.carHeadlight, -0.62, 0.68, 2.07, false));
  g.add(box(0.36, 0.15, 0.08, MAT.carHeadlight, 0.62, 0.68, 2.07, false));
  g.add(box(0.4, 0.14, 0.08, MAT.carTaillight, -0.6, 0.68, -2.07, false));
  g.add(box(0.4, 0.14, 0.08, MAT.carTaillight, 0.6, 0.68, -2.07, false));
  g.add(box(1.94, 0.14, 4.24, MAT.charcoal, 0, 0.35, 0));
  if (hasLights) {
    const beam = new THREE.SpotLight(0xfff1c4, 0, 28, Math.PI / 5.5, 0.65, 1.4);
    beam.position.set(0, 0.72, 2.1); beam.target.position.set(0, 0.1, 15);
    g.add(beam); g.add(beam.target); g.userData.headlight = beam;
    const hlPoolMat = new THREE.MeshBasicMaterial({ map: texHeadlightGlow, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const hlPool = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 9.5), hlPoolMat);
    hlPool.rotation.x = -Math.PI / 2; hlPool.position.set(0, 0.04, 6.2); g.add(hlPool); nightGlowMeshes.push(hlPoolMat);
  }
  return g;
}
