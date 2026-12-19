// 1. Core Scene Setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xecc69f, 0.0042);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.25, 520);
camera.position.set(42, 26, 52);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// 2. Procedural 512x512 Canvas Textures & Bump Maps
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function texFromCanvas(canvas, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return t;
}

function createGlowTexture(inner = 'rgba(255,214,135,0.72)', mid = 'rgba(255,185,82,0.28)') {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  g.addColorStop(0, inner); g.addColorStop(0.38, mid); g.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const texWarmGlow = createGlowTexture('rgba(255,222,148,0.82)', 'rgba(255,184,78,0.28)');
const texCoolGlow = createGlowTexture('rgba(86,216,255,0.58)', 'rgba(20,160,210,0.18)');
const texHeadlightGlow = createGlowTexture('rgba(255,246,204,0.78)', 'rgba(255,230,150,0.22)');

function createGrassTexture() {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#56863d'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#7c7c7c'; bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(110,155,68,0.12)' : 'rgba(58,96,38,0.12)';
    ctx.beginPath(); ctx.arc(Math.random() * 512, Math.random() * 512, 24 + Math.random() * 55, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, v = Math.random();
    ctx.fillStyle = v > 0.65 ? 'rgba(122,168,76,0.28)' : v > 0.3 ? 'rgba(66,112,44,0.28)' : 'rgba(144,186,88,0.18)';
    ctx.fillRect(x, y, 2, 3 + Math.random() * 4);
    const bv = v > 0.5 ? 165 : 95; bctx.fillStyle = `rgb(${bv},${bv},${bv})`; bctx.fillRect(x, y, 2, 3);
  }
  return { map: texFromCanvas(c, 22, 22), bump: texFromCanvas(b, 22, 22, false) };
}

function createAsphaltTexture() {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#333840'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(0, 90, 512, 70); ctx.fillRect(0, 350, 512, 70);
  for (let i = 0; i < 22000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, g = 34 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgba(${g},${g + 2},${g + 6},0.42)`; ctx.fillRect(x, y, 2, 2);
    const bg = 80 + Math.floor(Math.random() * 95); bctx.fillStyle = `rgb(${bg},${bg},${bg})`; bctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(18,20,24,0.45)'; bctx.strokeStyle = '#383838';
  for (let k = 0; k < 5; k++) {
    let cx = Math.random() * 512, cy = Math.random() * 512;
    ctx.lineWidth = 1.4; bctx.lineWidth = 2; ctx.beginPath(); bctx.beginPath(); ctx.moveTo(cx, cy); bctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) { cx += (Math.random() - 0.5) * 44; cy += (Math.random() - 0.5) * 34; ctx.lineTo(cx, cy); bctx.lineTo(cx, cy); }
    ctx.stroke(); bctx.stroke();
  }
  return { map: texFromCanvas(c, 4, 4), bump: texFromCanvas(b, 4, 4, false) };
}

function createPaverTexture(base = '#cfc8bc', line = '#9f9789', rx = 4, ry = 4) {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512); bctx.fillStyle = '#c8c8c8'; bctx.fillRect(0, 0, 512, 512);
  const step = 128;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = (Math.random() - 0.5) * 20;
      ctx.fillStyle = `rgba(${shade > 0 ? 255 : 15},${shade > 0 ? 250 : 12},${shade > 0 ? 238 : 8},${Math.abs(shade) / 255})`;
      ctx.fillRect(x + 4, y + 4, step - 8, step - 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(x + 5, y + 5, step - 10, step - 10);
    }
  }
  for (let i = 0; i < 8500; i++) {
    const px = Math.random() * 512, py = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(50,45,38,0.08)'; ctx.fillRect(px, py, 2, 2);
    const bv = 165 + Math.floor(Math.random() * 48); bctx.fillStyle = `rgb(${bv},${bv},${bv})`; bctx.fillRect(px, py, 2, 2);
  }
  ctx.strokeStyle = line; ctx.lineWidth = 6; bctx.strokeStyle = '#383838'; bctx.lineWidth = 7;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(i, 0); bctx.lineTo(i, 512); bctx.stroke(); bctx.beginPath(); bctx.moveTo(0, i); bctx.lineTo(512, i); bctx.stroke();
  }
  return { map: texFromCanvas(c, rx, ry), bump: texFromCanvas(b, rx, ry, false) };
}

function createWoodTexture(base = '#8f5e39', dark = '#5a361b', rx = 2, ry = 2) {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512); bctx.fillStyle = '#c0c0c0'; bctx.fillRect(0, 0, 512, 512);
  const planks = 8, h = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * h, tone = (Math.random() - 0.5) * 32;
    ctx.fillStyle = `rgba(${tone > 0 ? 255 : 22},${tone > 0 ? 215 : 10},0,${Math.abs(tone) / 255})`;
    ctx.fillRect(0, y, 512, h - 3);
    ctx.fillStyle = dark; ctx.fillRect(0, y, 512, 3);
    ctx.fillStyle = 'rgba(255,230,200,0.12)'; ctx.fillRect(0, y + 3, 512, 2);
    bctx.fillStyle = '#2d2d2d'; bctx.fillRect(0, y, 512, 4);
    for (let g = 0; g < 22; g++) {
      const gy = y + 6 + Math.random() * (h - 10), amp = 1.5 + Math.random() * 2.5;
      ctx.strokeStyle = Math.random() > 0.35 ? 'rgba(42,20,6,0.14)' : 'rgba(255,220,175,0.08)';
      bctx.strokeStyle = 'rgba(130,130,130,0.35)'; ctx.lineWidth = 1.2; bctx.lineWidth = 1.2;
      ctx.beginPath(); bctx.beginPath(); ctx.moveTo(0, gy); bctx.moveTo(0, gy);
      for (let wx = 0; wx <= 512; wx += 32) { const wy = gy + Math.sin(wx * 0.02 + g) * amp; ctx.lineTo(wx, wy); bctx.lineTo(wx, wy); }
      ctx.stroke(); bctx.stroke();
    }
    if (Math.random() > 0.45) {
      const kx = 60 + Math.random() * 390, ky = y + h * (0.3 + Math.random() * 0.4);
      ctx.fillStyle = 'rgba(48,24,8,0.28)'; ctx.beginPath(); ctx.ellipse(kx, ky, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      bctx.fillStyle = '#606060'; bctx.beginPath(); bctx.ellipse(kx, ky, 9, 4.5, 0, 0, Math.PI * 2); bctx.fill();
    }
  }
  return { map: texFromCanvas(c, rx, ry), bump: texFromCanvas(b, rx, ry, false) };
}

function createStuccoTexture(color = '#f0ece3') {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512); bctx.fillStyle = '#888888'; bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const tx = Math.random() * 512, ty = Math.random() * 512, tr = 12 + Math.random() * 32;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.065)' : 'rgba(65,55,42,0.045)';
    ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill();
    const bv = Math.random() > 0.5 ? 160 : 108;
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`; bctx.beginPath(); bctx.arc(tx, ty, tr * 0.7, 0, Math.PI * 2); bctx.fill();
  }
  for (let i = 0; i < 14000; i++) {
    const px = Math.random() * 512, py = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.075)' : 'rgba(55,48,38,0.055)'; ctx.fillRect(px, py, 2, 2);
    const bv = 100 + Math.floor(Math.random() * 95); bctx.fillStyle = `rgb(${bv},${bv},${bv})`; bctx.fillRect(px, py, 2, 2);
  }
  const wg = ctx.createLinearGradient(0, 0, 0, 512);
  wg.addColorStop(0, 'rgba(40,35,28,0.08)'); wg.addColorStop(0.18, 'rgba(40,35,28,0)');
  wg.addColorStop(0.84, 'rgba(40,35,28,0)'); wg.addColorStop(1, 'rgba(40,35,28,0.11)');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, 512, 512);
  return { map: texFromCanvas(c, 2, 2), bump: texFromCanvas(b, 2, 2, false) };
}

function createStoneTexture() {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#4e4841'; ctx.fillRect(0, 0, 512, 512); bctx.fillStyle = '#242424'; bctx.fillRect(0, 0, 512, 512);
  const rows = 10, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -32;
    while (x < 512) {
      const w = 52 + Math.random() * 72, lum = 108 + Math.floor(Math.random() * 58), warm = Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${lum + warm},${lum + Math.floor(warm * 0.65)},${lum - 6})`;
      ctx.fillRect(x + 4, r * rh + 4, w - 7, rh - 7);
      ctx.fillStyle = 'rgba(255,245,230,0.16)'; ctx.fillRect(x + 4, r * rh + 4, w - 7, 3);
      ctx.fillStyle = 'rgba(20,16,12,0.2)'; ctx.fillRect(x + 4, r * rh + rh - 6, w - 7, 3);
      const bv = 165 + Math.floor(Math.random() * 70);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`; bctx.fillRect(x + 4, r * rh + 4, w - 7, rh - 7);
      for (let f = 0; f < 16; f++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(25,20,15,0.12)';
        ctx.fillRect(x + 6 + Math.random() * (w - 14), r * rh + 6 + Math.random() * (rh - 14), 3, 3);
      }
      x += w;
    }
  }
  return { map: texFromCanvas(c, 2, 2), bump: texFromCanvas(b, 2, 2, false) };
}

function createRoofTexture(base = '#4a4e54', accent = '#2e3136', rx = 4, ry = 3) {
  const [c, ctx] = makeCanvas(512, 512); const [b, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512); bctx.fillStyle = '#a8a8a8'; bctx.fillRect(0, 0, 512, 512);
  const rows = 10, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let x = -32; x < 544; x += 64) {
      const s = (Math.random() - 0.5) * 28;
      ctx.fillStyle = `rgba(${s > 0 ? 255 : 0},${s > 0 ? 255 : 0},${s > 0 ? 255 : 0},${Math.abs(s) / 255})`;
      ctx.fillRect(x + offset + 2, r * rh, 60, rh - 4);
      ctx.fillStyle = accent; ctx.fillRect(x + offset, (r + 1) * rh - 6, 64, 6);
      bctx.fillStyle = '#d4d4d4'; bctx.fillRect(x + offset + 2, r * rh + 4, 60, rh - 10);
      bctx.fillStyle = '#303030'; bctx.fillRect(x + offset, (r + 1) * rh - 6, 64, 6);
    }
  }
  return { map: texFromCanvas(c, rx, ry), bump: texFromCanvas(b, rx, ry, false) };
}

function createWindowTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#fff0c4'); g.addColorStop(0.45, '#f6c36c'); g.addColorStop(1, '#b87633');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  const lg = ctx.createRadialGradient(128, 62, 8, 128, 62, 92);
  lg.addColorStop(0, 'rgba(255,250,225,0.85)'); lg.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(255,248,232,0.28)'; ctx.fillRect(0, 0, 44, 256); ctx.fillRect(212, 0, 44, 256);
  ctx.fillStyle = 'rgba(90,56,28,0.16)';
  for (let cx = 10; cx < 42; cx += 11) ctx.fillRect(cx, 0, 3, 256);
  for (let cx = 216; cx < 248; cx += 11) ctx.fillRect(cx, 0, 3, 256);
  ctx.fillStyle = 'rgba(72,42,20,0.34)'; ctx.fillRect(36, 184, 184, 72); ctx.fillRect(102, 152, 52, 34);
  return texFromCanvas(c, 1, 1);
}

function createWaterTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#25a5c4'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 190; i++) {
    ctx.fillStyle = Math.random() > 0.4 ? 'rgba(255,255,255,0.18)' : 'rgba(10,100,130,0.2)';
    ctx.beginPath(); ctx.ellipse(Math.random() * 256, Math.random() * 256, 14 + Math.random() * 34, 3 + Math.random() * 4, Math.random() * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  return texFromCanvas(c, 2, 2);
}

const texGrass = createGrassTexture();
const texAsphalt = createAsphaltTexture();
const texSidewalk = createPaverTexture('#d4cec3', '#a39b8d', 6, 6);
const texDriveway = createPaverTexture('#b6b0a6', '#7d776e', 4, 6);
const texDeck = createWoodTexture('#9c6841', '#5f391e', 2, 3);
const texCedar = createWoodTexture('#8a522e', '#522c15', 1.5, 2);
const texStone = createStoneTexture();
const texWhiteStucco = createStuccoTexture('#f2ede4');
const texWarmStucco = createStuccoTexture('#e6d5bc');
const texOchreStucco = createStuccoTexture('#d8a675');
const texBlueSiding = createStuccoTexture('#8aa5b8');
const texDarkRoof = createRoofTexture('#3c4047', '#212429', 3, 2);
const texClayRoof = createRoofTexture('#a95c3c', '#6e351e', 4, 3);
const texSlateRoof = createRoofTexture('#4b5563', '#2c333d', 4, 3);
const texWindowGlow = createWindowTexture();
const texWater = createWaterTexture();

const MAT = {
  grass: new THREE.MeshStandardMaterial({ map: texGrass.map, bumpMap: texGrass.bump, bumpScale: 0.08, roughness: 0.94, metalness: 0.0 }),
  asphalt: new THREE.MeshStandardMaterial({ map: texAsphalt.map, bumpMap: texAsphalt.bump, bumpScale: 0.14, roughness: 0.88, metalness: 0.05 }),
  sidewalk: new THREE.MeshStandardMaterial({ map: texSidewalk.map, bumpMap: texSidewalk.bump, bumpScale: 0.13, roughness: 0.86, metalness: 0.02 }),
  driveway: new THREE.MeshStandardMaterial({ map: texDriveway.map, bumpMap: texDriveway.bump, bumpScale: 0.14, roughness: 0.84, metalness: 0.04 }),
  deck: new THREE.MeshStandardMaterial({ map: texDeck.map, bumpMap: texDeck.bump, bumpScale: 0.15, roughness: 0.78, metalness: 0.05 }),
  cedar: new THREE.MeshStandardMaterial({ map: texCedar.map, bumpMap: texCedar.bump, bumpScale: 0.16, roughness: 0.74, metalness: 0.05 }),
  stone: new THREE.MeshStandardMaterial({ map: texStone.map, bumpMap: texStone.bump, bumpScale: 0.28, roughness: 0.88, metalness: 0.04 }),
  whiteStucco: new THREE.MeshStandardMaterial({ map: texWhiteStucco.map, bumpMap: texWhiteStucco.bump, bumpScale: 0.1, roughness: 0.84, metalness: 0.02 }),
  warmStucco: new THREE.MeshStandardMaterial({ map: texWarmStucco.map, bumpMap: texWarmStucco.bump, bumpScale: 0.11, roughness: 0.84, metalness: 0.02 }),
  ochreStucco: new THREE.MeshStandardMaterial({ map: texOchreStucco.map, bumpMap: texOchreStucco.bump, bumpScale: 0.12, roughness: 0.85, metalness: 0.02 }),
  blueSiding: new THREE.MeshStandardMaterial({ map: texBlueSiding.map, bumpMap: texBlueSiding.bump, bumpScale: 0.1, roughness: 0.78, metalness: 0.03 }),
  charcoal: new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.62, metalness: 0.22 }),
  bronze: new THREE.MeshStandardMaterial({ color: 0x24201c, roughness: 0.38, metalness: 0.58 }),
  trimWhite: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.72, metalness: 0.02 }),
  sageTrim: new THREE.MeshStandardMaterial({ color: 0x6f8472, roughness: 0.75, metalness: 0.02 }),
  darkRoof: new THREE.MeshStandardMaterial({ map: texDarkRoof.map, bumpMap: texDarkRoof.bump, bumpScale: 0.24, roughness: 0.76, metalness: 0.1 }),
  clayRoof: new THREE.MeshStandardMaterial({ map: texClayRoof.map, bumpMap: texClayRoof.bump, bumpScale: 0.26, roughness: 0.8, metalness: 0.04 }),
  slateRoof: new THREE.MeshStandardMaterial({ map: texSlateRoof.map, bumpMap: texSlateRoof.bump, bumpScale: 0.24, roughness: 0.74, metalness: 0.12 }),
  solar: new THREE.MeshStandardMaterial({ color: 0x16243d, roughness: 0.18, metalness: 0.78 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x9fc4dc, roughness: 0.12, metalness: 0.38, transparent: true, opacity: 0.52 }),
  windowDay: new THREE.MeshStandardMaterial({ color: 0x7aa4c0, map: texWindowGlow, emissive: new THREE.Color(0xffbe66), emissiveMap: texWindowGlow, emissiveIntensity: 0.38, roughness: 0.14, metalness: 0.44 }),
  poolWater: new THREE.MeshStandardMaterial({ color: 0x28b8d6, map: texWater, roughness: 0.12, metalness: 0.26, transparent: true, opacity: 0.86, emissive: new THREE.Color(0x0b7da0), emissiveIntensity: 0.16 }),
  pondWater: new THREE.MeshStandardMaterial({ color: 0x2e8296, map: texWater, roughness: 0.16, metalness: 0.28, transparent: true, opacity: 0.88 }),
  lampBulb: new THREE.MeshStandardMaterial({ color: 0xfff5d6, emissive: new THREE.Color(0xffcb6e), emissiveIntensity: 0.55, roughness: 0.2 }),
  carHeadlight: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0xfff1c4), emissiveIntensity: 0.75 }),
  carTaillight: new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: new THREE.Color(0xef4444), emissiveIntensity: 0.7 })
};

function box(w, h, d, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = receive; return m;
}
function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = receive; return m;
}

const clickableTargets = [];
const interactiveObjects = [];
const HOUSE_INFO = {};
const INTERACT = { doorOpen: true, garageOpen: false, lightsMode: 'auto', tvChannel: 1, fireOn: true, poolJetsOn: false, sfxOn: true };

function registerInteractive(obj, label, action) {
  obj.traverse((ch) => { if (ch.isMesh) { ch.userData.interactLabel = label; ch.userData.interactAction = action; interactiveObjects.push(ch); } });
}
function registerHouse(group, id, meta) {
  HOUSE_INFO[id] = meta; group.userData.houseId = id;
  group.traverse((ch) => { if (ch.isMesh) { ch.userData.houseId = id; clickableTargets.push(ch); } });
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

let audioCtx = null;
function playSfx(kind) {
  if (!INTERACT.sfxOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (kind === 'switch') { osc.type = 'triangle'; osc.frequency.setValueAtTime(620, now); osc.frequency.exponentialRampToValueAtTime(220, now + 0.06); gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07); osc.start(now); osc.stop(now + 0.075); }
    else if (kind === 'door') { osc.type = 'sine'; osc.frequency.setValueAtTime(160, now); osc.frequency.exponentialRampToValueAtTime(75, now + 0.16); gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18); osc.start(now); osc.stop(now + 0.19); }
    else if (kind === 'garage') { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(88, now); osc.frequency.linearRampToValueAtTime(112, now + 0.45); gain.gain.setValueAtTime(0.035, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48); osc.start(now); osc.stop(now + 0.5); }
    else if (kind === 'fire') { osc.type = 'triangle'; osc.frequency.setValueAtTime(110, now); osc.frequency.exponentialRampToValueAtTime(240, now + 0.22); gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25); osc.start(now); osc.stop(now + 0.26); }
    else if (kind === 'water') { osc.type = 'sine'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(760, now + 0.2); gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22); osc.start(now); osc.stop(now + 0.24); }
    else if (kind === 'horn') {
      osc.type = 'square'; osc.frequency.setValueAtTime(340, now); gain.gain.setValueAtTime(0.04, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18); osc.start(now); osc.stop(now + 0.19);
      const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
      o2.type = 'square'; o2.frequency.setValueAtTime(420, now); g2.gain.setValueAtTime(0.04, now); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      o2.connect(g2); g2.connect(audioCtx.destination); o2.start(now); o2.stop(now + 0.19);
    }
  } catch (_) {}
}

function makeTvTexture(mode) {
  const [c, ctx] = makeCanvas(256, 128);
  if (mode === 0) { ctx.fillStyle = '#090c12'; ctx.fillRect(0, 0, 256, 128); }
  else if (mode === 1) {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.5, '#f97316'); g.addColorStop(0.7, '#fbbf24'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(128, 74, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, 82, 256, 4);
  } else if (mode === 2) {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#0b1026'); g.addColorStop(1, '#312e81');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    [12, 40, 68, 100, 134, 168, 202, 228].forEach((bx, i) => {
      const bh = 32 + (i % 3) * 24; ctx.fillStyle = '#090d1a'; ctx.fillRect(bx, 128 - bh, 24, bh);
      ctx.fillStyle = '#fbbf24'; for (let wy = 128 - bh + 8; wy < 120; wy += 10) ctx.fillRect(bx + 5, wy, 4, 4);
    });
  } else {
    const g = ctx.createRadialGradient(128, 64, 10, 128, 64, 120);
    g.addColorStop(0, '#38bdf8'); g.addColorStop(0.5, '#6366f1'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
  }
  return new THREE.CanvasTexture(c);
}
const TV_LABELS = ['Off', 'Ocean Sunset', 'City Skyline', 'Aurora Calm'];
const TV_TEXTURES = [makeTvTexture(0), makeTvTexture(1), makeTvTexture(2), makeTvTexture(3)];

function makeWindow(w, h, depth = 0.16, frameMat = MAT.bronze, glassMat = MAT.windowDay) {
  const g = new THREE.Group();
  g.add(box(w, 0.12, depth, frameMat, 0, h / 2 - 0.06, 0, false, true));
  g.add(box(w, 0.12, depth, frameMat, 0, -h / 2 + 0.06, 0, false, true));
  g.add(box(0.12, h, depth, frameMat, -w / 2 + 0.06, 0, 0, false, true));
  g.add(box(0.12, h, depth, frameMat, w / 2 - 0.06, 0, 0, false, true));
  g.add(box(w + 0.14, 0.08, depth + 0.12, frameMat, 0, -h / 2 - 0.01, 0.04, true, true));
  if (w >= 2.2) g.add(box(0.08, h - 0.14, depth * 0.85, frameMat, 0, 0, 0.01, false, true));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), glassMat);
  pane.position.set(0, 0, -0.01); g.add(pane); return g;
}

function makeGableRoof(width, length, peakHeight, mat, overhang = 0.5) {
  const hw = width / 2 + overhang, shape = new THREE.Shape();
  shape.moveTo(-hw, 0); shape.lineTo(0, peakHeight); shape.lineTo(hw, 0); shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, { depth: length + overhang * 2, bevelEnabled: false });
  geom.translate(0, 0, -(length + overhang * 2) / 2);
  const mesh = new THREE.Mesh(geom, mat); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}

function makeHipRoof(w, d, h, mat) {
  const geom = new THREE.ConeGeometry(1, h, 4);
  geom.rotateY(Math.PI / 4); geom.scale(w * 0.72, 1, d * 0.72);
  const mesh = new THREE.Mesh(geom, mat); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
