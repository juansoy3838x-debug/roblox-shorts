// Historia: "Sofi, la más bajita" (fábula, 48.6 s). País donde los altos mandan: casas altísimas con puertas de cinco metros,
// adultos de cuello larguísimo, rey de tres metros. Un temblor abre una grieta y la llave del tanque de agua cae adentro.
// Cara clásica de Roblox; el pelo nunca tapa los ojos. Sin gráficos 2D superpuestos.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [3.77, 5.81, 'En este país entre más alto eres, más importante eres.'], [6.11, 7.5, 'Los adultos se cuelgan de los árboles para'], [7.81, 8.08, 'estirarse,'],
  [8.2, 9.86, 'y el rey mide tres metros. Por eso todos'], [10.31, 10.64, 'tienen'], [10.76, 11.32, 'cuellos larguísimos.'], [11.76, 13.46, 'Todos menos Sofi. Sofi es la más bajita'],
  [13.59, 14.87, 'del país y tiene las piernas cortitas.'], [15.28, 16.4, 'Su abuela siempre le decía,'], [16.77, 17.03, 'mija,'], [17.31, 19.95, 'el que mira hacia abajo encuentra lo que los grandes pisan.'],
  [20.53, 20.89, 'Un día,'], [21.18, 23.01, 'un temblor abrió una grieta en la plaza y'], [23.21, 25.1, 'la llave del tanque de agua cayó adentro.'], [25.53, 25.97, 'Sin ella,'], [26.2, 27.36, 'el país se quedaba sin agua.'],
  [27.85, 30.29, 'Los adultos hicieron una torre humana para ver desde arriba,'], [30.61, 31.89, 'pero entre más alto subían,'], [32.07, 33.25, 'menos veían la grieta.'], [33.63, 34.81, 'La torre se cayó al lodo.'],
  [35.29, 37.84, 'Entonces Sofi recordó a su abuela y miró hacia abajo.'], [38.27, 39.19, 'Se metió por la grieta,'], [39.43, 40.53, 'gateó entre las piedras y'], [40.66, 41.56, 'encontró la llave.'],
  [41.94, 43.07, 'Salió cubierta de tierra'], [43.2, 44.02, 'y abrió el tanque.'], [44.4, 45.66, 'El agua salió a chorros.'], [46.06, 46.73, 'Desde ese día'], [46.94, 48.36, 'el rey se agacha para saludarla.'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' '); const weights = words.map((w) => syllables(w) + 0.35); const total = weights.reduce((a, b) => a + b, 0);
  let t = t0; words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡¿?—]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.12;
});
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); if (!hits[n - 1]) throw new Error('palabra ' + w + ' #' + n); return +hits[n - 1].t0.toFixed(2); };
const captions = WORDS.map((w) => ({ ...w, color: '#ffffff' }));
const T_QUAKE = at('Un'), T_CRACK = at('una'), T_KEY = at('la', 3), T_OPEN = at('y', 6), T_WATER = at('el', 5);

// ---------------------------------------------------------------- texturas
function stoneTex(base = '#d6c8ae', seed = 3) {
  const rnd = mulberry32(seed);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9d927f'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const off = r % 2 ? 16 : 0; const k = 0.88 + rnd() * 0.2; const col = new THREE.Color(base).multiplyScalar(k); g.fillStyle = '#' + col.getHexString(); g.fillRect(c * 32 + off + 2, r * 32 + 2, 28, 28); }
  }, { repeat: true });
}
function grassTex() { const rnd = mulberry32(5); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6cb35a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? '#5fa34e' : '#7cc468'; g.fillRect(rnd() * w, rnd() * h, 2, 5); } }, { repeat: true }); }
function woodFloorTex() { const rnd = mulberry32(9); return canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const k = 0.85 + rnd() * 0.25; const col = new THREE.Color('#b9844f').multiplyScalar(k); g.fillStyle = '#' + col.getHexString(); g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(rnd() * w, i * 32, 2, 31); } }, { repeat: true }); }
function wallpaper() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fbe7c6'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3cf9a'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); g.fillStyle = '#e8846b'; for (let y = 16; y < h; y += 32) for (let x = 22; x < w; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, PI * 2); g.fill(); } }, { repeat: true }); }
function tileTex() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#4f9bd9'; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) g.fillRect(c * 32 + 1, r * 32 + 1, 30, 30); }, { repeat: true }); }
function dirtTex() { const rnd = mulberry32(21); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6a4a2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#5a3d24', '#7d5a3a', '#4a321e'][i % 3]; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 5, 3 + rnd() * 4); } }, { repeat: true }); }
const textTex = (txt, bg, fg, { w = 512, h = 128, font = 'bold 80px Arial' } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });

// ---------------------------------------------------------------- piezas
const LEAF = ['#3f8f3a', '#58b04a', '#7cc85c'];
function tree(scene, x, z, s = 1) {
  const rnd = mulberry32(Math.floor(Math.abs(x * 31 + z * 17) * 10) + 1);
  const leaf = LEAF.map((c) => M(c, { flatShading: true, roughness: 0.9 })), bark = M('#6b4528', { roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 2.7 * s, 9), bark); tr.position.set(x, 1.35 * s, z); tr.castShadow = true; scene.add(tr);
  [[0, 3.3, 0, 1.25], [0.75, 2.85, 0.35, 0.85], [-0.75, 2.95, -0.25, 0.9], [0.2, 4.05, -0.1, 0.85], [-0.35, 3.6, 0.6, 0.75], [0.5, 3.55, -0.65, 0.75]].forEach(([dx, dy, dz, r], i) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s * (0.9 + rnd() * 0.2), 1), leaf[(i + Math.floor(rnd() * 3)) % 3]); b.position.set(x + dx * s, dy * s, z + dz * s); b.rotation.set(rnd() * 3, rnd() * 3, 0); b.castShadow = true; scene.add(b);
  });
}
function bush(scene, x, z, s = 1, flowers = null) {
  const rnd = mulberry32(Math.floor(Math.abs(x * 13 + z * 7) * 10) + 2);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.32 + rnd() * 0.12) * s, 1), M(LEAF[i % 3], { flatShading: true })); b.position.set(x + (i - 1) * 0.3 * s, (0.3 + rnd() * 0.1) * s, z + (rnd() - 0.5) * 0.2 * s); b.castShadow = true; scene.add(b); }
  if (flowers) for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 6, 5), M(flowers)); f.position.set(x + (rnd() - 0.5) * 0.9 * s, (0.5 + rnd() * 0.15) * s, z + (rnd() - 0.2) * 0.35 * s); scene.add(f); }
}
function bench(scene, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const w = M('#a0673c', { roughness: 0.7 }), iron = M('#2b2d31', { metalness: 0.5 });
  for (let i = 0; i < 3; i++) box(g, w, 1.6, 0.05, 0.12, 0, 0.45, -0.15 + i * 0.15);
  for (let i = 0; i < 2; i++) box(g, w, 1.6, 0.12, 0.04, 0, 0.7 + i * 0.16, -0.28);
  for (const sx of [-0.7, 0.7]) { box(g, iron, 0.06, 0.45, 0.4, sx, 0.22, -0.05); box(g, iron, 0.06, 0.5, 0.05, sx, 0.68, -0.3); }
}
function lamp(scene, x, z, h = 5.5) {
  const iron = M('#2b2d31', { metalness: 0.5, roughness: 0.4 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, h, 10), iron); p.position.set(x, h / 2, z); p.castShadow = true; scene.add(p);
  box(scene, iron, 0.55, 0.06, 0.55, x, h + 0.02, z); box(scene, E('#fff1c4', 0.25), 0.4, 0.5, 0.4, x, h - 0.25, z, { cast: false });
}
/** Casa altísima de puerta gigante (fachada hacia +z). */
function tallHouse(scene, x, z, ry, w, h, wall, roof, L, door = '#7a4a2a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const d = 4;
  box(g, M(wall, { roughness: 0.9 }), w, h, d, 0, h / 2, 0, L);
  for (const y of [h * 0.5, h]) box(g, M('#efe7d8'), w + 0.12, 0.2, d + 0.12, 0, y, 0);
  const roofM = M(roof, { roughness: 0.7 });
  for (const s of [-1, 1]) { const r = box(g, roofM, w + 0.5, 0.2, d / 2 + 0.6, 0, h + 0.8, s * (d / 4)); r.rotation.x = s * 0.66; }
  box(g, M(wall), w, 1.4, 0.1, 0, h + 0.45, 0);
  // puerta de cinco metros con manija altísima
  const dx = -w * 0.22;
  box(g, M('#efe7d8'), 1.9, 5.3, 0.14, dx, 2.65, d / 2 + 0.02);
  box(g, M(door, { roughness: 0.55 }), 1.6, 5.0, 0.1, dx, 2.5, d / 2 + 0.07);
  for (let i = 0; i < 4; i++) box(g, M('#5d3820', { roughness: 0.6 }), 1.3, 0.08, 0.04, dx, 0.7 + i * 1.25, d / 2 + 0.13);
  box(g, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.1, 0.32, 0.12, dx + 0.55, 2.6, d / 2 + 0.16);
  box(g, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.26, 0.06, 0.08, dx + 0.48, 2.55, d / 2 + 0.24);
  const glass = M('#9fd3f2', { roughness: 0.1, metalness: 0.2 });
  const win = (wx, wy) => { box(g, M('#ffffff'), 1.05, 1.9, 0.08, wx, wy, d / 2 + 0.03); box(g, glass, 0.88, 1.72, 0.06, wx, wy, d / 2 + 0.05); box(g, M('#ffffff'), 0.06, 1.72, 0.08, wx, wy, d / 2 + 0.07); box(g, M('#ffffff'), 0.88, 0.06, 0.08, wx, wy + 0.2, d / 2 + 0.07);
    for (const sx of [-1, 1]) box(g, M(roof, { roughness: 0.6 }), 0.34, 1.9, 0.06, wx + sx * 0.72, wy, d / 2 + 0.04);
    box(g, M('#8a5a3a'), 1.0, 0.16, 0.25, wx, wy - 1.05, d / 2 + 0.14); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), M(['#ff6b8b', '#ffd23f', '#ffffff', '#b07cff'][(i + Math.round(wx * 3 + wy)) & 3])); f.position.set(wx - 0.33 + i * 0.22, wy - 0.9, d / 2 + 0.16); g.add(f); } };
  win(w * 0.24, 3.2); win(dx, h * 0.5 + 1.8); win(w * 0.24, h * 0.5 + 1.8);
  if (h > 11) { win(dx, h - 1.6); win(w * 0.24, h - 1.6); }
  return g;
}

// ---------------------------------------------------------------- escenario
// Plaza de piedra x -12..12, z -15..8. Parque al sur (z > 8). Trono del rey (-6, -9.5). Palacio al norte.
// Tanque de agua en (4, -8.2); caja de la llave al frente (4, -5.6), cerradura en su cara +z a 0.95 m.
// Grieta a lo largo de x (-4..7) cerca de z = -3. Torre humana en (1.5, -1). Lodo al sur del tanque.
const TANK = { x: 4, z: -8.2 };
const VALVE = { x: 4, z: -5.6, front: -5.29 };
const HOOK = [4.36, 1.66, -5.25];
const LOCK = [4.0, 0.95, -5.24];
const TAP = { x: 9, z: -6.6 };
const THRONE = { x: -6, z: -9.5, seat: 1.36 };
const TOWER = { x: 1.5, z: -1.0 };
const MUD = { x: 1.5, z: 6.2, rx: 3.2, rz: 5.2 };
const CRACK = []; { const r = mulberry32(8); for (let i = 0; i <= 12; i++) { const x = -4 + i * (11 / 12); CRACK.push([x, -3.0 + (i % 2 ? 0.22 : -0.18) + (r() - 0.5) * 0.12]); } }
const crackZ = (x) => { for (let i = 0; i < CRACK.length - 1; i++) { const [x0, z0] = CRACK[i], [x1, z1] = CRACK[i + 1]; if (x >= x0 && x <= x1) return lerp(z0, z1, (x - x0) / (x1 - x0)); } return -3; };
const HOLE = { x: 2.0, z: crackZ(2.0) };
const HANG = [[-5, 12.4], [0, 13.0], [5, 12.4]];
const BR_Y = 3.5, BR_AT = 1.15;
const KX = -70, KZ = 0; // cocina de la abuela
const CX = 70, CZ = 0; // túnel bajo la grieta

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(42);
  const L = { label: 'muro', colliders };

  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); gl_FragColor = vec4(mix(vec3(0.88,0.94,1.0), vec3(0.33,0.6,0.95), pow(h, 0.6)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  const cloudMat = M('#ffffff', { roughness: 1 });
  for (let i = 0; i < 16; i++) { const c = new THREE.Group(); const a = rnd() * PI * 2, r = 60 + rnd() * 60; c.position.set(Math.cos(a) * r, 30 + rnd() * 10, Math.sin(a) * r); for (let k = 0; k < 4; k++) box(c, cloudMat, 6 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false }); scene.add(c); }
  scene.fog = new THREE.Fog('#dfe9f5', 50, 170);
  W.hemi = new THREE.HemisphereLight('#fff6e8', '#6b8a5a', 1.15); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.0); W.sun.position.set(-12, 24, 16); W.sun.target.position.set(0, 0, 0);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);

  // suelo
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 400, 1, 400, 0, -0.5, 0, { cast: false });
  box(scene, texMat(stoneTex(), 12, 11, { roughness: 0.85 }), 24, 0.06, 23, 0, 0.03, -3.5, { cast: false });
  box(scene, M('#c9b48f', { roughness: 0.95 }), 3, 0.05, 14, 0, 0.025, 15, { cast: false }); // sendero del parque

  // grieta: segmentos oscuros que se abren de izquierda a derecha, con piedras sueltas en los bordes
  W.crackSegs = []; W.rubble = [];
  const crackM = new THREE.MeshBasicMaterial({ color: '#140d08' });
  for (let i = 0; i < CRACK.length - 1; i++) {
    const [x0, z0] = CRACK[i], [x1, z1] = CRACK[i + 1]; const len = Math.hypot(x1 - x0, z1 - z0);
    const s = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), crackM); s.position.set((x0 + x1) / 2, 0.064, (z0 + z1) / 2); s.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    s.userData = { len: len + 0.12, w: 0.2 + 0.42 * Math.exp(-(((x0 + x1) / 2 - 2.6) ** 2) / 6), i }; scene.add(s); W.crackSegs.push(s);
    for (let k = 0; k < 4; k++) { const rb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07 + rnd() * 0.06, 0), M(['#a59a86', '#8f8574', '#c2b59c'][k % 3], { flatShading: true })); const t = rnd(), side = k % 2 ? 1 : -1; rb.userData = { x: lerp(x0, x1, t), z: lerp(z0, z1, t), side, i }; rb.rotation.set(rnd() * 3, rnd() * 3, 0); rb.castShadow = true; scene.add(rb); W.rubble.push(rb); }
  }
  // lodo
  W.mud = new THREE.Group(); scene.add(W.mud);
  const mudM = M('#5b3a1e', { roughness: 0.3, metalness: 0.05 });
  { const d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mudM); d.rotation.x = -PI / 2; d.scale.set(MUD.rx, MUD.rz, 1); d.position.set(MUD.x, 0.07, MUD.z); W.mud.add(d);
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.3 + rnd() * 0.5, 16), mudM); b.rotation.x = -PI / 2; const a = rnd() * PI * 2; b.position.set(MUD.x + Math.cos(a) * MUD.rx * 0.95, 0.072, MUD.z + Math.sin(a) * MUD.rz * 0.95); W.mud.add(b); } }
  W.splat = []; for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M('#5b3a1e', { roughness: 0.4 })); scene.add(s); W.splat.push(s); }

  // tanque de agua
  { const g = new THREE.Group(); g.position.set(TANK.x, 0, TANK.z); scene.add(g);
    const steel = M('#7d8a96', { metalness: 0.6, roughness: 0.4 }), blue = M('#3d8fd1', { roughness: 0.45, metalness: 0.2 });
    for (const [lx, lz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 4.3, 10), steel); l.position.set(lx, 2.15, lz); l.castShadow = true; g.add(l); }
    for (const y of [1.4, 2.9]) { box(g, steel, 2.9, 0.08, 0.08, 0, y, 1.4); box(g, steel, 2.9, 0.08, 0.08, 0, y, -1.4); box(g, steel, 0.08, 0.08, 2.9, 1.4, y, 0); box(g, steel, 0.08, 0.08, 2.9, -1.4, y, 0); }
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 3.0, 32), blue); tk.position.y = 5.8; tk.castShadow = true; g.add(tk);
    for (const y of [4.5, 7.1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.18, 32), M('#ffffff')); b.position.y = y; g.add(b); }
    const rf = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 32), M('#c0392b', { roughness: 0.6 })); rf.position.y = 7.9; rf.castShadow = true; g.add(rf);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.8), new THREE.MeshBasicMaterial({ map: textTex('AGUA', '#ffffff', '#1d6fb8', { w: 512, h: 180, font: 'bold 130px Arial' }), toneMapped: false })); sign.position.set(0, 5.8, 2.17); g.add(sign);
    for (let i = 0; i < 9; i++) box(g, steel, 0.5, 0.05, 0.05, 1.75, 0.4 + i * 0.5, 1.75); box(g, steel, 0.05, 4.4, 0.05, 1.52, 2.2, 1.75); box(g, steel, 0.05, 4.4, 0.05, 1.98, 2.2, 1.75);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.4, 12), steel); pipe.position.set(0, 2.2, 1.0); g.add(pipe);
    const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 12), steel); hp.rotation.x = PI / 2; hp.position.set(0, 0.35, 1.9); g.add(hp);
  }
  // caja de la llave (cerradura dorada al frente, gancho arriba)
  { const g = new THREE.Group(); scene.add(g); const body = M('#4d6b84', { metalness: 0.4, roughness: 0.5 });
    box(g, body, 1.1, 1.5, 0.6, VALVE.x, 0.75, VALVE.z, L); box(g, M('#35506a'), 1.2, 0.12, 0.7, VALVE.x, 1.52, VALVE.z);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), M('#e0b43a', { metalness: 0.85, roughness: 0.25 })); plate.rotation.x = PI / 2; plate.position.set(...LOCK); plate.position.z -= 0.03; g.add(plate);
    box(g, M('#111'), 0.05, 0.13, 0.03, LOCK[0], LOCK[1], LOCK[2] - 0.005);
    box(g, M('#2b2d31', { metalness: 0.6 }), 0.06, 0.55, 0.06, HOOK[0], 1.85, VALVE.front + 0.02); box(g, M('#e0b43a', { metalness: 0.8 }), 0.04, 0.04, 0.12, HOOK[0], HOOK[1] + 0.08, HOOK[2] + 0.02);
    // tubo hacia la llave pública
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, TAP.x - VALVE.x, 10), M('#7d8a96', { metalness: 0.6 })); p.rotation.z = PI / 2; p.position.set((TAP.x + VALVE.x) / 2, 0.1, VALVE.z - 0.1); g.add(p);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, Math.abs(TAP.z - VALVE.z) + 0.1, 10), M('#7d8a96', { metalness: 0.6 })); p2.rotation.x = PI / 2; p2.position.set(TAP.x, 0.1, (TAP.z + VALVE.z) / 2 - 0.05); g.add(p2);
  }
  // llave pública de agua
  { const g = new THREE.Group(); g.position.set(TAP.x, 0, TAP.z); scene.add(g); const steel = M('#7d8a96', { metalness: 0.7, roughness: 0.3 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.45, 24), M('#d8cdb6')); basin.position.set(0, 0.22, 0.45); basin.castShadow = true; g.add(basin);
    W.basinWater = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 24), M('#6fb7e0', { roughness: 0.1 })); W.basinWater.position.set(0, 0.42, 0.45); g.add(W.basinWater);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.5, 12), steel); post.position.y = 0.75; g.add(post);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 10), steel); sp.rotation.x = PI / 2; sp.position.set(0, 1.25, 0.2); g.add(sp);
    const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), steel); sp2.position.set(0, 1.15, 0.38); g.add(sp2);
    box(g, M('#e63946'), 0.3, 0.05, 0.05, 0, 1.55, 0); }
  // trono del rey
  { const g = new THREE.Group(); g.position.set(THRONE.x, 0, THRONE.z); scene.add(g); const gold = M('#e0b43a', { metalness: 0.8, roughness: 0.3 }), red = M('#b3202f', { roughness: 0.7 });
    box(g, M('#efe7d8'), 4.2, 0.4, 3.4, 0, 0.2, 0, L); box(g, red, 1.4, 0.42, 4.4, 0, 0.21, 2.4, { cast: false });
    box(g, gold, 1.7, 0.18, 1.3, 0, THRONE.seat - 0.09, 0); box(g, red, 1.5, 0.12, 1.15, 0, THRONE.seat + 0.02, 0.02);
    box(g, gold, 1.8, 3.6, 0.22, 0, THRONE.seat + 1.6, -0.62); box(g, red, 1.4, 2.8, 0.06, 0, THRONE.seat + 1.6, -0.5);
    for (const sx of [-1, 1]) { box(g, gold, 0.18, 0.6, 1.2, sx * 0.86, THRONE.seat + 0.3, 0); box(g, gold, 0.18, 1.2, 0.18, sx * 0.8, THRONE.seat - 0.6, 0.5); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), gold); b.position.set(sx * 0.9, THRONE.seat + 3.5, -0.62); g.add(b); }
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 4), gold); top.position.set(0, THRONE.seat + 3.75, -0.62); g.add(top);
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.5, 10), gold); c.position.set(sx * 1.9, 3.15, -1.4); g.add(c); }
    box(g, M('#7a1f3d', { roughness: 0.8 }), 4.2, 0.2, 2.2, 0, 5.95, -0.5); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 3), gold); f.rotation.x = PI; f.position.set(-1.9 + i * 0.475, 5.7, 0.6); g.add(f); } }
  // palacio al norte
  { const g = new THREE.Group(); g.position.set(-3, 0, -21); scene.add(g); const wall = M('#f4efe4', { roughness: 0.85 });
    box(g, wall, 16, 9, 6, 0, 4.5, 0, L);
    for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 14, 20), wall); t.position.set(sx * 8.5, 7, 1); t.castShadow = true; g.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(2.5, 3.5, 20), M('#2c6e8f', { roughness: 0.6 })); c.position.set(sx * 8.5, 15.7, 1); g.add(c); }
    for (let i = 0; i < 8; i++) box(g, wall, 1.0, 1.0, 6, -7 + i * 2, 9.5, 0);
    box(g, M('#7a4a2a'), 3.4, 7.0, 0.2, 0, 3.5, 3.05); box(g, M('#e0b43a', { metalness: 0.7 }), 3.8, 0.3, 0.3, 0, 7.15, 3.1);
    for (const sx of [-1, 1]) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.6), new THREE.MeshStandardMaterial({ color: '#b3202f', side: THREE.DoubleSide })); fl.position.set(sx * 4.5, 5.5, 3.06); g.add(fl); const cr = new THREE.Mesh(new THREE.CircleGeometry(0.4, 5), M('#e0b43a', { metalness: 0.6 })); cr.position.set(sx * 4.5, 6.2, 3.08); g.add(cr); }
    for (const [wx, wy] of [[-5, 7.5], [5, 7.5], [-2.5, 7.5], [2.5, 7.5]]) box(g, M('#9fd3f2', { roughness: 0.1 }), 1.0, 1.6, 0.1, wx, wy, 3.05); }
  // casas altísimas alrededor de la plaza
  tallHouse(scene, 9, -17, 0, 5, 12.5, '#ffe08a', '#8e44ad', L);
  tallHouse(scene, -14.5, -16, 0.35, 5, 11, '#ffcf9e', '#c0392b', L);
  tallHouse(scene, -16, -10, PI / 2, 5, 12, '#cfe0ff', '#d35400', L);
  tallHouse(scene, -16, -3.5, PI / 2, 5, 13, '#fff1b8', '#c0392b', L);
  tallHouse(scene, -16, 3, PI / 2, 5, 11.5, '#ffd6e0', '#2c3e50', L);
  tallHouse(scene, 16, -11, -PI / 2, 5, 12, '#e6d3f5', '#27ae60', L);
  tallHouse(scene, 16, -4.5, -PI / 2, 5, 13.5, '#d9f2c4', '#c0392b', L);
  tallHouse(scene, 16, 2, -PI / 2, 5, 11, '#ffcf9e', '#2c6e8f', L);
  tallHouse(scene, 15, -17, -0.35, 5, 11.5, '#f7c6d9', '#16a085', L);
  // parque al sur: árboles con rama horizontal para colgarse
  W.branches = [];
  HANG.forEach(([x, z], i) => {
    const bark = M('#6b4528', { roughness: 0.95 });
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 5.2, 10), bark); tr.position.set(x, 2.6, z); tr.castShadow = true; scene.add(tr);
    const br = new THREE.Group(); br.position.set(x, BR_Y, z); scene.add(br);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.9, 8), bark); bm.rotation.z = PI / 2; bm.position.x = 0.95; bm.castShadow = true; br.add(bm);
    const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), M(LEAF[1], { flatShading: true })); lf.position.set(1.85, 0.1, 0); br.add(lf);
    W.branches.push(br);
    const rr = mulberry32(i + 70);
    for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + rr() * 0.5, 1), M(LEAF[k % 3], { flatShading: true })); b.position.set(x + (rr() - 0.6) * 2.0, 5.2 + rr() * 1.4, z + (rr() - 0.5) * 1.6); b.castShadow = true; scene.add(b); }
  });
  for (const [x, z, s] of [[-13, 9.5, 1.1], [13, 9.5, 1.1], [-9, 17, 1.3], [9, 17, 1.3], [-20, 12, 1.5], [20, 12, 1.4], [0, 21, 1.5], [-24, -6, 1.4], [24, -4, 1.4], [-24, -20, 1.5], [24, -20, 1.4]]) tree(scene, x, z, s);
  for (const [x, z, c] of [[-10, 8.6, '#ff6b8b'], [-7, 8.6, '#ffd23f'], [7, 8.6, '#b07cff'], [10, 8.6, '#ffffff'], [-3, 10.3, '#ff9f43'], [3, 10.3, '#ff6b8b']]) bush(scene, x, z, 1.0, c);
  bench(scene, -9.5, 2, PI / 2); bench(scene, 9.5, 4, -PI / 2); bench(scene, -2.6, 16, PI / 2);
  for (const [x, z] of [[-11, -12], [11, -12], [-11, 7.5], [11, 7.5], [-4, 8], [5.5, 8]]) lamp(scene, x, z);
  for (const [x, z, r, c] of [[-60, 80, 30, '#7fbf6a'], [10, 95, 38, '#6aae5a'], [70, 75, 28, '#86c873'], [-80, -70, 35, '#7fbf6a'], [60, -90, 40, '#6aae5a']]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, PI * 2, 0, PI / 2), M(c, { roughness: 1 })); h.position.set(x, -2, z); h.scale.y = 0.45; scene.add(h); }
  const bcols = ['#e63946', '#ffd23f', '#2e86de', '#7ed957', '#b07cff'];
  for (const [xa, za, xb, zb] of [[-11, -12, 11, -12], [-11, -12, -11, 7.5], [11, -12, 11, 7.5]]) for (let i = 0; i <= 26; i++) { const t = i / 26; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 3), M(bcols[i % 5], { roughness: 0.7 })); fl.rotation.x = PI; fl.position.set(lerp(xa, xb, t), 5.3 - Math.sin(t * PI) * 0.7, lerp(za, zb, t)); scene.add(fl); }

  // escombros del temblor
  W.debris = []; for (let i = 0; i < 16; i++) { const d = box(scene, M(['#c2b59c', '#d98c5f', '#efe7d8'][i % 3]), 0.35 + rnd() * 0.3, 0.25 + rnd() * 0.2, 0.3 + rnd() * 0.3, 0, -5, 0); d.userData = { x: -8 + rnd() * 16, z: -8 + rnd() * 12, h: 7 + rnd() * 5, d: rnd() * 0.6, r: rnd() * 3 }; W.debris.push(d); }

  // llave dorada (en el mundo)
  const keyGeo = (g) => { const gold = new THREE.MeshStandardMaterial({ color: '#ffc928', metalness: 0.85, roughness: 0.25, emissive: '#6a4a00', emissiveIntensity: 0.6 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 10, 20), gold); ring.position.y = 0.2; g.add(ring);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), gold); sh.position.y = 0.04; g.add(sh);
    box(g, gold, 0.06, 0.03, 0.02, 0.03, -0.04, 0); box(g, gold, 0.045, 0.025, 0.02, 0.025, 0.0, 0); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
  W.keyGeo = keyGeo;
  W.key = keyGeo(new THREE.Group()); scene.add(W.key);
  W.keyLight = new THREE.PointLight('#ffd36a', 0, 2.2, 1.6); scene.add(W.keyLight);

  // chorros de agua
  W.jets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: '#8fd0ff', transparent: true, opacity: 0.85, roughness: 0.1 }), 900);
  W.jets.frustumCulled = false; scene.add(W.jets);
  W.jetSeeds = []; { const r2 = mulberry32(77); for (let i = 0; i < 900; i++) W.jetSeeds.push([i % 3, r2(), r2() * 2 - 1, r2() * 2 - 1, 0.8 + r2() * 0.4]); }
  W.puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), M('#6fb7e0', { roughness: 0.08, transparent: true, opacity: 0.8 })); W.puddle.rotation.x = -PI / 2; W.puddle.position.set(6.5, 0.075, -5.2); scene.add(W.puddle);

  // ---------- cocina de la abuela (set aparte)
  { const g = new THREE.Group(); g.position.set(KX, 0, KZ); scene.add(g);
    const wp = () => texMat(wallpaper(), 3, 1.6, { roughness: 0.9 });
    box(g, texMat(woodFloorTex(), 3, 3), 5.2, 0.1, 4.2, 0, 0.0, 0, { cast: false });
    box(g, wp(), 5.2, 2.6, 0.15, 0, 1.3, -2.05, L); box(g, wp(), 0.15, 2.6, 4.2, -2.55, 1.3, 0, L); box(g, wp(), 0.15, 2.6, 4.2, 2.55, 1.3, 0, L);
    box(g, wp(), 2.0, 2.6, 0.15, -1.6, 1.3, 2.05, L); box(g, wp(), 2.0, 2.6, 0.15, 1.6, 1.3, 2.05, L); box(g, wp(), 1.2, 0.5, 0.15, 0, 2.35, 2.05);
    box(g, M('#fff8ec'), 5.2, 0.1, 4.2, 0, 2.62, 0, { cast: false });
    box(g, texMat(tileTex(), 4, 1), 2.0, 0.8, 0.02, -1.4, 1.4, -1.96, { cast: false });
    // ventana con luz de día
    box(g, M('#ffffff'), 1.2, 1.0, 0.06, 1.2, 1.55, -1.97); box(g, E('#cfeaff', 0.9), 1.04, 0.84, 0.04, 1.2, 1.55, -1.95, { cast: false }); box(g, M('#ffffff'), 0.05, 0.84, 0.06, 1.2, 1.55, -1.93); box(g, M('#ff8fab'), 1.4, 0.2, 0.06, 1.2, 2.12, -1.93);
    // estufa con olla humeante
    box(g, M('#e9edf0', { metalness: 0.3, roughness: 0.4 }), 0.8, 0.9, 0.7, -2.1, 0.45, -0.6); box(g, M('#2b2d31'), 0.72, 0.03, 0.62, -2.1, 0.91, -0.6);
    for (const dz of [-0.17, 0.17]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 16), M('#555')); b.rotation.x = PI / 2; b.position.set(-2.1, 0.93, -0.6 + dz); g.add(b); }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.26, 18), M('#d35400', { roughness: 0.4 })); pot.position.set(-2.05, 1.06, -0.43); pot.castShadow = true; g.add(pot);
    box(g, M('#2b2d31'), 0.3, 0.03, 0.04, -1.8, 1.16, -0.43);
    W.steam = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); s.userData.base = new THREE.Vector3(KX - 2.05, 1.2, KZ - 0.43); scene.add(s); W.steam.push(s); }
    // repisas con frascos y platos
    box(g, M('#a0673c'), 1.8, 0.06, 0.3, -1.3, 2.05, -1.88); for (let i = 0; i < 6; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10), M(['#ffd23f', '#e63946', '#7ed957', '#b07cff', '#ff9f43', '#4f9bd9'][i], { roughness: 0.3 })); j.position.set(-2.0 + i * 0.27, 2.18, -1.86); g.add(j); }
    box(g, M('#a0673c'), 0.3, 0.06, 1.6, 2.38, 1.7, 0.4); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18), M('#ffffff')); p.rotation.z = PI / 2; p.position.set(2.36, 1.88, -0.1 + i * 0.33); g.add(p); }
    // mesa con mantel y frutas, banquito
    box(g, M('#a0673c'), 1.1, 0.06, 0.8, 1.2, 0.72, -1.25); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, M('#8a5a3a'), 0.06, 0.7, 0.06, 1.2 + sx * 0.48, 0.35, -1.25 + sz * 0.33);
    box(g, M('#e63946'), 1.16, 0.02, 0.5, 1.2, 0.76, -1.25, { cast: false });
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(['#ff9f43', '#e63946', '#ffd23f', '#7ed957'][i])); f.position.set(1.05 + i * 0.1, 0.83, -1.2 + (i % 2) * 0.08); g.add(f); }
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), M('#b07cff')); stool.position.set(0.6, 0.4, -0.6); stool.castShadow = true; g.add(stool);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), M('#8a5a3a')); l.position.set(0.6 + Math.cos(a) * 0.13, 0.2, -0.6 + Math.sin(a) * 0.13); g.add(l); }
    const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), M('#6aa84f', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-0.2, 0.056, 0.3); g.add(rug);
    for (const [fx, fy, c] of [[-0.3, 1.8, '#ffd23f'], [0.25, 1.65, '#4f9bd9']]) { box(g, M('#8a5a3a'), 0.42, 0.5, 0.04, fx, fy, -1.96); box(g, M(c), 0.32, 0.4, 0.02, fx, fy, -1.93); }
    W.kLight = new THREE.PointLight('#ffd9a8', 5, 9, 1.4); W.kLight.position.set(KX, 2.3, KZ + 0.3); scene.add(W.kLight);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), E('#fff3c4', 2)); bulb.position.set(0, 2.4, 0.3); g.add(bulb); }

  // ---------- túnel bajo la grieta (set aparte)
  { const g = new THREE.Group(); g.position.set(CX, 0, CZ); scene.add(g); const rr = mulberry32(91);
    box(g, texMat(dirtTex(), 4, 1), 9, 0.1, 2.4, 0, 0.0, 0, { cast: false });
    const rockM = [M('#7a6a58', { flatShading: true, roughness: 1 }), M('#8c7b66', { flatShading: true, roughness: 1 }), M('#665646', { flatShading: true, roughness: 1 })];
    for (let i = 0; i < 36; i++) for (const side of [-1, 1]) { const r = 0.3 + rr() * 0.28; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockM[i % 3]); s.position.set(-4.4 + i * 0.25, rr() * 0.9, side * (0.82 + rr() * 0.1)); s.rotation.set(rr() * 3, rr() * 3, 0); s.castShadow = true; s.receiveShadow = true; g.add(s); }
    box(g, M('#4d3f31', { roughness: 1 }), 9, 1.4, 0.3, 0, 0.6, -1.15); box(g, M('#4d3f31', { roughness: 1 }), 9, 1.4, 0.3, 0, 0.6, 1.15);
    box(g, M('#4d3f31', { roughness: 1 }), 9, 0.3, 1.0, 0, 1.2, -0.65); box(g, M('#4d3f31', { roughness: 1 }), 9, 0.3, 1.0, 0, 1.2, 0.68);
    for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + rr() * 0.08, 0), rockM[i % 3]); s.position.set(-4 + rr() * 8, 0.06, (rr() - 0.5) * 1.2); s.rotation.set(rr() * 3, rr() * 3, 0); s.castShadow = true; g.add(s); }
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + rr() * 0.06, 0), rockM[i % 3]); s.position.set(0.15 + (rr() - 0.5) * 0.7, 0.1, (rr() - 0.5) * 0.7); s.rotation.set(rr() * 3, rr() * 3, 0); s.castShadow = true; g.add(s); }
    // rayos de luz que bajan por la grieta
    W.shafts = []; for (let i = 0; i < 4; i++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.5), new THREE.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: 0.16, depthWrite: false })); sh.position.set(-3 + i * 2.1, 0.6, 0.0); sh.rotation.x = 0.1; g.add(sh); W.shafts.push(sh); }
    W.caveLights = [];
    for (const [x, c, k] of [[-2.5, '#ffd9a8', 3.5], [0.5, '#ffe3b8', 3.0], [2.8, '#cfe3ff', 2.5]]) { const l = new THREE.PointLight(c, k, 4.5, 1.4); l.position.set(CX + x, 0.85, CZ); scene.add(l); W.caveLights.push(l); } }
  return W;
}

// ---------------------------------------------------------------- reparto
const NECK = { beto: 1.5, lupe: 1.4, nacho: 1.6, rosa: 1.45, paco: 1.55, rey: 1.7 };
const ADULTS = ['beto', 'lupe', 'nacho', 'rosa', 'paco'];
const cast = [
  { name: 'sofi', height: 1.12, skin: '#f1d3bd', shirt: '#ffd23f', pants: '#8e44ad', shoes: '#ffffff', hair: '#8e44ad', hairStyle: 'coletas' },
  { name: 'abuela', height: 1.4, skin: '#f1d3bd', shirt: '#b07cff', pants: '#5a4a7a', shoes: '#3a2a1a', hair: '#d6d6d6', hairStyle: 'bun', glasses: true },
  { name: 'abuelaR', height: 1.4, skin: '#f1d3bd', shirt: '#b07cff', pants: '#5a4a7a', shoes: '#3a2a1a', hair: '#d6d6d6', hairStyle: 'bun', glasses: true, ghost: true },
  { name: 'rey', height: 2.5, skin: '#e8b892', shirt: '#c0392b', pants: '#7d1f1f', shoes: '#111111', hair: '#2b1a12', hairStyle: 'curly', crown: true },
  { name: 'beto', height: 2.1, skin: '#c99a6e', shirt: '#e67e22', pants: '#2c3e50', shoes: '#3a2a1a', hair: '#1b1b1b', hairStyle: 'curly' },
  { name: 'lupe', height: 2.0, skin: '#f5d7c3', shirt: '#ff6b8b', pants: '#34495e', shoes: '#ffffff', hair: '#a0602c', hairStyle: 'bun' },
  { name: 'nacho', height: 2.15, skin: '#e8b892', shirt: '#27ae60', pants: '#1f2a36', shoes: '#111111', hair: '#7a5232', hairStyle: 'curly' },
  { name: 'rosa', height: 2.05, skin: '#8d5a3b', shirt: '#2e86de', pants: '#2c3e50', shoes: '#ffffff', hair: '#1b1b1b', hairStyle: 'long' },
  { name: 'paco', height: 2.2, skin: '#f1d3bd', shirt: '#f4f1e8', pants: '#7a5232', shoes: '#3a2a1a', hair: '#a0602c', hairStyle: 'curly' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
const tall = (c) => c.fullH ?? c.height;
/** Brazos en jarras (sacando pecho). */
function akimbo(c) { c.brazos(0.15, 0.15); c.hombroIzq.rotation.z = -0.55; c.hombroDer.rotation.z = 0.55; }
/** Colgado de una rama: manos en (hx, hy, hz). */
function hang(c, hx, hy, hz, t, ph = 0) { c.place(hx, hy - 6 * c.scale - 0.03, hz, hx, hz + 10); c.brazos(-PI, -PI); const w = Math.sin(t * 2.2 + ph) * 0.12; c.piernas(w, -w); c.expression = 'strain'; }
function branchHand(W, i, droop = 0) { const [x, z] = HANG[i]; W.branches[i].rotation.z = -droop; return [x + Math.cos(droop) * BR_AT, BR_Y - Math.sin(droop) * BR_AT - 0.04, z]; }
/** A gatas, mirando hacia (fx, fz). */
function crawl(c, x, z, fx, fz, t, y = 0) {
  c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = PI / 2; c.root.position.y = y + 2 * c.scale + 0.02;
  const w = Math.sin(t * 9) * 0.3; c.brazos(-PI / 2 + w, -PI / 2 - w); c.piernas(-PI / 2 - w, -PI / 2 + w); c.lookUp(0.6);
}
/** Boca abajo en el lodo. */
function prone(c, x, z, fx, fz) { c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = PI / 2; c.root.position.y = 0.55 * c.scale; c.brazos(-PI * 0.9, -PI * 0.75); c.piernas(0.1, -0.1); c.lookUp(0.5); }
/** Torre humana: cada uno parado sobre la cabeza del anterior; tilt inclina toda la torre hacia +z. */
const STACK = ['paco', 'nacho', 'beto', 'lupe', 'rey'];
function tower(C, tilt = 0, wob = 0) {
  let h = 0; const a = tilt + wob;
  for (const n of STACK) {
    const c = C[n]; c.place(TOWER.x + Math.sin(wob * 0.5) * 0, 0, TOWER.z, TOWER.x, TOWER.z + 10);
    c.root.rotation.order = 'YXZ'; c.root.rotation.x = a; c.root.position.set(TOWER.x, h * Math.cos(a), TOWER.z + h * Math.sin(a));
    if (n !== 'rey') { c.brazos(-PI * 0.97, -PI * 0.97); c.hombroIzq.rotation.z = -0.25; c.hombroDer.rotation.z = 0.25; c.expression = 'strain'; }
    h += tall(c) - 0.05;
  }
  return h;
}
const SOFI_CRACK = [HOLE.x, HOLE.z + 0.6];
const faceCam = (name, o = {}) => ({
  fov: o.fov ?? 46, ease: o.ease ?? easeInOut,
  dyn(u, d) {
    const c = d.C[name]; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y + (o.yaw ?? 0);
    const e = (o.ease ?? easeInOut)(u);
    const dist = lerp(o.dist ?? 1.8, o.dist1 ?? (o.dist ?? 1.8) * 0.9, e), side = lerp(o.side ?? 0.4, o.side1 ?? o.side ?? 0.4, e), up = lerp(o.up ?? 0.08, o.up1 ?? o.up ?? 0.08, e);
    const fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return { pos: new THREE.Vector3(h.x + fx * dist + rx * side, h.y + up, h.z + fz * dist + rz * side), look: new THREE.Vector3(h.x, h.y + (o.lookDy ?? -0.05), h.z) };
  },
});
const plaza = (C, P) => { P.set = 'plaza'; };

const SHOTS = [
  // ---------------- el país de los altos
  { t: 0.0, word: 'En este país', subject: [0, 2, -4], ignore: ['beto', 'lupe', 'nacho', 'rosa', 'paco', 'rey'], desc: 'Vista aérea: casas altísimas, puertas de cinco metros; zoom rápido a la plaza',
    setup({ C, P, t }) { only(C, ['beto', 'lupe', 'nacho', 'rosa', 'paco', 'rey']);
      [['beto', -3, 3, 1, 0], ['lupe', 2, 1, -1, 1], ['nacho', 6, 4, 0.4, 2], ['rosa', -6, -2, 0.7, 3], ['paco', 7, -1, -0.5, 4]].forEach(([n, x, z, dir, ph]) => { const c = C[n]; const xx = x + ((t * 0.9 * dir) % 4); c.place(xx, 0, z, xx + dir * 10, z); c.pose('walk', t * 0.55 + ph); });
      const r = C.rey; r.place(THRONE.x, THRONE.seat - r.dims.L, THRONE.z + 0.05, THRONE.x, THRONE.z + 10); r.pose('sit'); },
    cam: { fov: 58, from: { pos: [16, 30, 34], look: [0, 3, -5] }, to: { pos: [5, 7.5, 13], look: [0, 2.5, -5] }, ease: easeInOut } },
  { t: at('alto'), word: 'entre más alto eres', subject: 'beto', ignore: ['beto'], desc: 'Un adulto altísimo en contrapicado, sacando pecho con sonrisa arrogante',
    setup({ C, P, u }) { only(C, ['beto', 'lupe']); const b = C.beto; b.place(-2, 0, 2, -1.2, 10); akimbo(b); b.root.rotation.order = 'YXZ'; b.root.rotation.x = -0.08; b.expression = 'smile'; b.lookUp(0.12);
      C.lupe.place(2.5, 0, -3, 2.5, 10); C.lupe.pose('idle', u); },
    cam: { fov: 56, from: { pos: [-1.2, 0.35, 4.6], look: [-1.9, 0.5, 2] }, to: { pos: [-1.2, 0.35, 4.6], look: [-1.95, 2.55, 2] }, ease: easeInOut } },
  { t: at('Los'), word: 'Los adultos se cuelgan', subject: [0, 2.5, 12.8], ignore: ['lupe', 'nacho', 'rosa'], desc: 'Parque: adultos colgados de las ramas para estirarse',
    setup({ C, W, t }) { only(C, ['lupe', 'nacho', 'rosa']); ['lupe', 'nacho', 'rosa'].forEach((n, i) => { const h = branchHand(W, i, 0.04); hang(C[n], ...h, t, i); }); },
    cam: { fov: 58, from: { pos: [-3.5, 2.3, 19.5], look: [-5, 2.6, 12.4] }, to: { pos: [3.5, 2.3, 19.5], look: [5, 2.6, 12.4] }, ease: easeInOut } },
  { t: at('árboles'), word: 'de los árboles para estirarse', subject: 'nacho', ignore: ['nacho'], desc: 'La rama se dobla con el peso; aprieta los dientes',
    setup({ C, W, t, u }) { only(C, ['nacho']); const h = branchHand(W, 1, lerp(0.05, 0.28, easeInOut(u)) + Math.sin(t * 6) * 0.015); hang(C.nacho, ...h, t, 1); },
    cam: faceCam('nacho', { dist: 3.4, dist1: 1.5, side: 0.5, side1: 0.3, up: 0.25, up1: 0.05, fov: 50 }) },
  { t: at('rey') - 0.14, word: 'el rey mide tres metros', subject: 'rey', ignore: ['rey'], desc: 'El rey de tres metros en su trono, mirando desde arriba; tilt hasta la corona',
    setup({ C }) { only(C, ['rey']); const r = C.rey; r.place(THRONE.x, THRONE.seat - r.dims.L, THRONE.z + 0.05, THRONE.x, THRONE.z + 10); r.pose('sit'); r.brazos(-0.6, -0.6); r.expression = 'smile'; r.lookDown(0.12); },
    cam: { fov: 54, from: { pos: [THRONE.x + 0.5, 0.9, THRONE.z + 4.6], look: [THRONE.x, 1.0, THRONE.z] }, to: { pos: [THRONE.x + 0.5, 0.9, THRONE.z + 4.6], look: [THRONE.x, 3.5, THRONE.z] }, ease: easeInOut } },
  { t: at('Por'), word: 'todos tienen cuellos larguísimos', subject: [-3, 2.4, 4], ignore: ADULTS, desc: 'Fila de cuellos largos como jirafas, todos sonrientes',
    setup({ C, t }) { only(C, ADULTS); ADULTS.forEach((n, i) => { const c = C[n]; c.place(-6 + i * 1.4, 0, 4, -6 + i * 1.4, 14); c.expression = 'smile'; c.pose('idle', t + i); c.turnHead(Math.sin(t * 1.5 + i) * 0.15); }); },
    cam: { fov: 52, from: { pos: [-7.2, 2.5, 9.2], look: [-6, 2.3, 4] }, to: { pos: [-1.0, 2.5, 9.2], look: [-0.4, 2.3, 4] }, ease: linear } },
  { t: at('todos', 2), word: 'Todos menos Sofi', subject: 'sofi', ignore: ADULTS, desc: 'Al final de la fila: Sofi, bajita de coletas moradas, mirando hacia arriba',
    setup({ C, t, u }) { only(C, [...ADULTS, 'sofi']); ADULTS.forEach((n, i) => { const c = C[n]; c.place(-6 + i * 1.4, 0, 4, -6 + i * 1.4, 14); c.expression = 'smile'; c.pose('idle', t + i); });
      const s = C.sofi; s.place(1.15, 0, 4.1, 1.15, 14); s.lookUp(0.45); s.turnHead(0.35 + Math.sin(t * 2) * 0.1); s.brazos(-0.2, 0.1); },
    cam: { fov: 50, from: { pos: [0.6, 2.5, 8.6], look: [-0.4, 2.4, 4] }, to: { pos: [1.5, 1.25, 6.4], look: [1.15, 0.9, 4.1] }, ease: easeOut } },
  { t: at('bajita'), word: 'la más bajita del país', subject: 'sofi', ignore: ['sofi'], desc: 'Sofi junto a una puerta gigante, sin alcanzar la manija',
    setup({ C, t }) { only(C, ['sofi']); const s = C.sofi; s.place(8.05, Math.abs(Math.sin(t * 7)) * 0.12, -14.25, 8.1, -20); s.brazos(-PI * 0.96, -0.2); s.hombroDer.rotation.z = 0.2; s.lookUp(0.5); s.expression = 'angry'; },
    cam: { fov: 56, from: { pos: [9.6, 1.0, -12.4], look: [8.05, 1.0, -14.4] }, to: { pos: [11.8, 2.6, -7.6], look: [8.0, 2.4, -14.4] }, ease: easeInOut } },
  { t: at('piernas'), word: 'tiene las piernas cortitas', subject: 'sofi', ignore: ['sofi', 'beto', 'rosa'], desc: 'Las piernas cortitas de Sofi corriendo detrás de adultos que dan zancadas',
    setup({ C, t, u }) { only(C, ['sofi', 'beto', 'rosa']); const x = lerp(-3, -1.2, u);
      C.beto.place(x + 1.9, 0, 1.3, x + 12, 1.3); C.beto.pose('walk', t * 0.55); C.rosa.place(x + 2.7, 0, 0.4, x + 12, 0.4); C.rosa.pose('walk', t * 0.55 + 1);
      const s = C.sofi; s.place(x, 0, 0.9, x + 10, 0.9); s.pose('run', t * 1.5); s.expression = 'determined'; },
    cam: { fov: 54, follow: 'sofi', from: { pos: [0.95, 0.45, 4.2], look: [0.95, 0.5, 0.8] }, to: { pos: [0.95, 0.45, 4.2], look: [0.95, 0.5, 0.8] }, ease: linear } },
  // ---------------- la abuela
  { t: at('Su'), word: 'Su abuela siempre le decía', subject: [KX - 0.6, 1.0, KZ - 0.6], ignore: ['abuela', 'sofi'], desc: 'Cocina pequeña: la abuela cocina, Sofi en un banquito con cara triste',
    setup({ C, P, t }) { only(C, ['abuela', 'sofi']); P.set = 'kitchen';
      const a = C.abuela; a.place(KX - 1.45, 0.05, KZ - 0.5, KX - 5, KZ - 0.5); a.brazos(-1.0 + Math.sin(t * 5) * 0.25, -0.9); a.lookDown(0.25);
      const s = C.sofi; s.place(KX + 0.6, 0.43 - s.dims.L, KZ - 0.6, KX - 5, KZ - 0.6); s.pose('sit'); s.brazos(-0.5, -0.5); s.lookDown(0.25); s.expression = 'sad'; },
    cam: { fov: 56, from: { pos: [KX + 0.1, 1.35, KZ + 3.6], look: [KX - 0.5, 0.9, KZ - 0.8] }, to: { pos: [KX + 0.2, 1.2, KZ + 1.5], look: [KX - 0.4, 0.85, KZ - 0.7] }, ease: easeInOut } },
  { t: at('el', 2), word: 'el que mira hacia abajo', subject: [KX + 0.2, 0.7, KZ - 0.6], ignore: ['abuela', 'sofi'], desc: 'La abuela se agacha a la altura de Sofi y señala el suelo',
    setup({ C, P, u }) { only(C, ['abuela', 'sofi']); P.set = 'kitchen';
      const a = C.abuela; a.place(KX - 0.35, 0.05, KZ - 0.55, KX + 5, KZ - 0.55); a.pose('kneel', 0, easeOut(clamp(u / 0.35))); a.brazos(-0.3, lerp(-0.3, -0.75, easeOut(clamp((u - 0.25) / 0.3)))); a.lookDown(0.1); a.expression = 'smile';
      const s = C.sofi; s.place(KX + 0.6, 0.43 - s.dims.L, KZ - 0.6, KX - 5, KZ - 0.6); s.pose('sit'); s.brazos(-0.5, -0.5); s.lookDown(lerp(0.05, 0.35, clamp((u - 0.5) / 0.3))); },
    cam: { fov: 50, from: { pos: [KX + 0.2, 1.15, KZ + 2.9], look: [KX + 0.15, 0.75, KZ - 0.6] }, to: { pos: [KX + 0.2, 1.05, KZ + 2.1], look: [KX + 0.15, 0.72, KZ - 0.6] }, ease: easeInOut } },
  { t: at('los', 3), word: 'lo que los grandes pisan', subject: 'sofi', ignore: ['sofi'], desc: 'Sofi mira al suelo y sonríe un poquito; tilt a sus zapatos',
    setup({ C, P }) { only(C, ['sofi']); P.set = 'kitchen'; const s = C.sofi; s.place(KX + 0.6, 0.05, KZ - 0.25, KX - 5, KZ - 0.25); s.lookDown(0.4); s.expression = 'smile'; s.brazos(-0.15, -0.15); },
    cam: { fov: 50, from: { pos: [KX - 0.55, 0.85, KZ + 0.25], look: [KX + 0.6, 0.85, KZ - 0.25] }, to: { pos: [KX - 0.55, 0.8, KZ + 0.25], look: [KX + 0.55, 0.15, KZ - 0.25] }, ease: easeInOut } },
  // ---------------- el temblor
  { t: at('Un'), word: 'Un día, un temblor', subject: [0, 1.5, -1], ignore: ADULTS, desc: 'La plaza se sacude: caen bloques, los adultos se tambalean',
    shake: (u) => 0.09 * (1 - u * 0.4), sepia: () => 0,
    setup({ C, P, t, local }) { only(C, ADULTS); P.quake = local;
      [['beto', -4, 1.5], ['lupe', -1.5, 0.5], ['nacho', 1.5, 1.8], ['rosa', 4, 0.6], ['paco', 6.5, 2]].forEach(([n, x, z], i) => { const c = C[n]; c.place(x, 0, z, x + Math.sin(i) * 3, z + 10); c.root.rotation.z = Math.sin(t * 13 + i) * 0.14; c.pose('flail', t + i); c.expression = 'scared'; }); },
    cam: { fov: 60, roll: (u) => Math.sin(u * 40) * 0.03, from: { pos: [0, 3.0, 10], look: [-3, 1.6, -2] }, to: { pos: [0.5, 3.0, 9.5], look: [3, 1.6, -2] }, ease: easeInOut } },
  { t: at('una'), word: 'abrió una grieta en la plaza', subject: [1, 0.1, -3], desc: 'Se abre una grieta angosta en medio de la plaza; la cámara la sigue',
    shake: (u) => 0.03 * (1 - u),
    setup({ C, P, u }) { only(C, []); P.crackLen = clamp(u * 1.25); },
    cam: { fov: 56, from: { pos: [-5.0, 1.8, -0.4], look: [-3.5, 0, -3] }, to: { pos: [4.5, 1.8, -0.4], look: [6, 0, -3] }, ease: linear } },
  { t: at('la', 3), word: 'la llave del tanque cayó adentro', subject: (u) => keyPath(u), desc: 'La llave dorada se resbala del gancho y cae girando a la grieta',
    shake: (u) => (u < 0.2 ? 0.02 : 0),
    setup({ C, P, u }) { only(C, []); P.keyAt = keyPath(u); P.keyRot = [u * 18, u * 7, 0.3]; P.keyGlow = 0.6; },
    cam: { fov: 50, dyn(u) { const k = keyPath(u); const look = new THREE.Vector3(k[0], Math.max(k[1], -0.1), k[2]); return { pos: new THREE.Vector3(6.3, lerp(1.9, 1.1, easeInOut(u)), lerp(-3.1, -1.6, easeInOut(u))), look }; } } },
  { t: at('Sin'), word: 'Sin ella, el país se quedaba sin agua', subject: [9, 2.3, -5.2], ignore: ['lupe', 'nacho', 'rosa'], desc: 'Vecinos con cubetas vacías frente a la llave de agua seca',
    setup({ C, P, t }) { only(C, ['lupe', 'nacho', 'rosa']); P.buckets = true;
      [['lupe', 7.7, -4.9], ['nacho', 9.0, -4.6], ['rosa', 10.3, -4.9]].forEach(([n, x, z], i) => { const c = C[n]; c.place(x, 0, z, TAP.x, TAP.z); c.brazos(-0.35, -0.35); c.expression = 'sad'; c.lookDown(0.2 + Math.sin(t * 1.2 + i) * 0.05); }); },
    cam: { fov: 54, from: { pos: [7.3, 2.2, -7.4], look: [7.8, 2.25, -4.9] }, to: { pos: [10.7, 2.2, -7.4], look: [10.2, 2.25, -4.9] }, ease: easeInOut } },
  // ---------------- la torre humana
  { t: at('los', 4), word: 'Los adultos hicieron una torre', subject: 'rey', ignore: ['rey', 'beto', 'lupe', 'nacho', 'paco'], desc: 'El rey da órdenes señalando hacia arriba; los adultos asienten',
    setup({ C, t }) { only(C, ['rey', 'beto', 'lupe', 'nacho', 'paco']); const r = C.rey; r.place(1.5, 0, 0.6, 1.5, 10); r.pose('pointUp'); r.expression = 'determined';
      [['beto', -0.4, 3.0], ['lupe', 0.4, 3.6], ['nacho', 2.7, 3.6], ['paco', 3.5, 3.0]].forEach(([n, x, z], i) => { const c = C[n]; c.place(x, 0, z, 1.5, 0.6); c.lookDown(0.12 + 0.12 * Math.max(0, Math.sin(t * 7 + i))); c.expression = 'determined'; }); },
    cam: { fov: 56, from: { pos: [1.5, 2.3, 8.8], look: [1.5, 2.6, 0.6] }, to: { pos: [1.5, 2.9, 5.6], look: [1.5, 3.0, 0.6] }, ease: easeInOut } },
  { t: at('torre'), word: 'una torre humana', subject: [TOWER.x, 6, TOWER.z], ignore: STACK, desc: 'Se suben unos sobre otros: una torre altísima; tilt de abajo hacia arriba',
    setup({ C, t }) { only(C, STACK); tower(C, 0, Math.sin(t * 2) * 0.01); const r = C.rey; r.brazos(-0.3, -0.3); r.expression = 'determined'; },
    cam: { fov: 62, from: { pos: [6.5, 1.4, 8.0], look: [TOWER.x, 1.6, TOWER.z] }, to: { pos: [6.5, 2.0, 8.0], look: [TOWER.x, 11.5, TOWER.z] }, ease: easeInOut } },
  { t: at('ver'), word: 'para ver desde arriba', subject: 'rey', ignore: STACK, desc: 'El rey en la cima con la mano en la frente buscando, confundido',
    setup({ C, t }) { only(C, STACK); tower(C, 0, Math.sin(t * 2) * 0.012); const r = C.rey; r.brazos(-0.2, -PI * 0.78); r.hombroDer.rotation.z = 0.5; r.turnHead(Math.sin(t * 2.5) * 0.45); r.expression = 'sad'; },
    cam: faceCam('rey', { dist: 3.2, dist1: 1.7, side: 0.6, side1: 0.4, up: 0.3, up1: 0.1, fov: 52 }) },
  { t: at('pero'), word: 'entre más alto subían', subject: [TOWER.x, 8, TOWER.z], ignore: STACK, desc: 'La torre se tambalea; abajo la grieta es una línea diminuta',
    setup({ C, t, u }) { only(C, STACK); tower(C, 0, Math.sin(t * 3.2) * lerp(0.02, 0.07, u)); const r = C.rey; r.brazos(-PI * 0.6, -PI * 0.6); r.expression = 'scared'; },
    cam: { fov: 60, from: { pos: [-7.5, 5.5, 7.0], look: [TOWER.x, 6.5, TOWER.z - 1] }, to: { pos: [-8.5, 7.5, 6.0], look: [TOWER.x, 7.5, TOWER.z - 1] }, ease: easeInOut } },
  { t: at('menos', 2), word: 'menos veían la grieta', subject: [HOLE.x, 0, HOLE.z], ignore: STACK, desc: 'Desde la cima: la grieta se ve como una línea diminuta; zoom out',
    setup({ C, t }) { only(C, STACK); tower(C, 0, Math.sin(t * 3.2) * 0.06); },
    cam: { fov: 46, dyn(u, d) { const h = d.C.rey.headWorld(new THREE.Vector3()); const sw = Math.sin(u * 9) * 0.25; return { pos: new THREE.Vector3(h.x + 0.6 + sw, h.y + 0.9 + u * 2.5, h.z + 0.3), look: new THREE.Vector3(HOLE.x + sw * 2, 0, HOLE.z - 1.2) }; } } },
  { t: at('la', 5), word: 'La torre se cayó al lodo', subject: [TOWER.x, 1.5, 4], ignore: STACK, desc: 'La torre se derrumba: todos caen de cara al lodo y el rey pierde la corona',
    setup({ C, P, u, local }) { only(C, STACK); const fall = clamp(u / 0.45);
      if (fall < 1) { tower(C, easeIn(fall) * (PI / 2 - 0.02), 0); STACK.forEach((n) => (C[n].expression = 'scared')); P.crownFly = null; }
      else { let h = 0; STACK.forEach((n, i) => { const c = C[n]; prone(c, TOWER.x + (i % 2 ? 0.5 : -0.5), TOWER.z + h + 0.5, TOWER.x + (i % 2 ? 0.5 : -0.5), 30); c.expression = 'scared'; h += tall(c) * 0.75; }); P.muddy = clamp((u - 0.45) / 0.1); P.splatT = (u - 0.45) * 1.66; }
      P.noCrown = true; P.crownFly = clamp((u - 0.3) / 0.6); },
    cam: { fov: 62, from: { pos: [9.5, 6.5, 2.5], look: [TOWER.x, 9, TOWER.z + 1] }, to: { pos: [8.5, 3.2, 6.5], look: [TOWER.x, 0.4, 5.6] }, ease: easeOut } },
  // ---------------- Sofi
  { t: at('Entonces'), word: 'Entonces Sofi', subject: 'sofi', ignore: ['sofi', 'beto', 'lupe', 'nacho', 'paco', 'rey'], desc: 'Sofi sola junto a la grieta; los adultos enlodados la miran',
    setup({ C, P }) { only(C, ['sofi', 'beto', 'lupe', 'nacho', 'paco', 'rey']); P.muddy = 1; P.noCrown = true;
      const s = C.sofi; s.place(SOFI_CRACK[0], 0, SOFI_CRACK[1], SOFI_CRACK[0], 10); s.expression = 'classic';
      [['beto', -1.4, 2.4], ['lupe', 0.0, 3.6], ['nacho', 3.6, 3.4], ['paco', 5.2, 2.2], ['rey', 1.0, 4.6]].forEach(([n, x, z]) => { const c = C[n]; c.place(x, 0, z, SOFI_CRACK[0], SOFI_CRACK[1]); c.lookDown(0.25); c.expression = 'sad'; }); },
    cam: { fov: 54, from: { pos: [2.1, 2.3, 9.5], look: [2.0, 0.8, -2.4] }, to: { pos: [2.05, 1.15, 0.6], look: [2.0, 0.85, -2.4] }, ease: easeInOut } },
  { t: at('recordó'), word: 'recordó a su abuela', subject: 'sofi', ignore: ['sofi', 'abuelaR'], desc: 'Sofi cierra los ojos y sonríe; la abuela aparece suave detrás de ella',
    sepia: () => 0.25,
    setup({ C, P, u }) { only(C, ['sofi', 'abuelaR']); P.ghostA = easeInOut(clamp((u - 0.15) / 0.45));
      const s = C.sofi; s.place(SOFI_CRACK[0], 0, SOFI_CRACK[1], SOFI_CRACK[0], 10); s.forceBlink = true; s.expression = 'smile'; s.lookUp(0.08);
      const g = C.abuelaR; g.place(SOFI_CRACK[0] + 0.55, 0.15, SOFI_CRACK[1] - 0.9, SOFI_CRACK[0] - 2, 10); g.expression = 'smile'; g.brazos(-0.3, -0.3); },
    cam: faceCam('sofi', { dist: 1.6, dist1: 1.05, side: -0.15, up: 0.05, up1: 0.03, lookDy: 0.15, fov: 48 }) },
  { t: at('miró'), word: 'y miró hacia abajo', subject: [HOLE.x, 0.3, HOLE.z], ignore: ['sofi'], desc: 'Sofi abre los ojos y mira la grieta, decidida; tilt hacia la grieta',
    setup({ C }) { only(C, ['sofi']); const s = C.sofi; s.place(SOFI_CRACK[0], 0, SOFI_CRACK[1] - 0.05, HOLE.x, HOLE.z - 5); s.lookDown(0.45); s.expression = 'determined'; },
    cam: { fov: 52, from: { pos: [HOLE.x + 0.55, 0.85, HOLE.z - 1.25], look: [SOFI_CRACK[0], 0.9, SOFI_CRACK[1]] }, to: { pos: [HOLE.x + 0.75, 1.05, HOLE.z - 1.4], look: [HOLE.x, 0.0, HOLE.z] }, ease: easeInOut } },
  { t: at('se', 4), word: 'Se metió por la grieta', subject: [HOLE.x, 0.3, HOLE.z], ignore: ['sofi'], desc: 'Sofi se mete por la grieta angosta',
    setup({ C, u }) { only(C, ['sofi']); const s = C.sofi; const k = easeIn(clamp((u - 0.15) / 0.75)); s.place(HOLE.x, -k * 1.25, HOLE.z, HOLE.x, HOLE.z + 10); s.brazos(-PI * 0.9 * k, -PI * 0.9 * k); s.expression = 'determined'; },
    cam: { fov: 54, from: { pos: [HOLE.x + 0.9, 1.25, HOLE.z + 1.8], look: [HOLE.x, 0.45, HOLE.z] }, to: { pos: [HOLE.x + 0.8, 0.9, HOLE.z + 1.5], look: [HOLE.x, 0.1, HOLE.z] }, ease: easeInOut } },
  { t: at('gateó'), word: 'gateó entre las piedras', subject: 'sofi', ignore: ['sofi'], desc: 'Dentro de la grieta oscura Sofi gatea entre piedras',
    setup({ C, P, t, u }) { only(C, ['sofi']); P.set = 'cave'; const s = C.sofi; const x = CX + lerp(-2.6, -1.3, u); crawl(s, x, CZ, x + 10, CZ, t); s.expression = 'determined'; P.keyAt = [CX + 0.2, 0.06, CZ]; P.keyRot = [PI / 2, 0, 0.4]; P.keyGlow = 1; },
    cam: { fov: 56, follow: 'sofi', from: { pos: [-1.15, 0.32, 0.2], look: [1.3, 0.12, -0.05] }, to: { pos: [-1.0, 0.3, 0.18], look: [1.3, 0.12, -0.05] }, ease: linear } },
  { t: at('encontró'), word: 'encontró la llave', subject: [CX + 0.1, 0.3, CZ], ignore: ['sofi'], desc: 'La llave dorada brilla entre las piedras; Sofi la agarra feliz',
    setup({ C, P, t, u }) { only(C, ['sofi']); P.set = 'cave'; const s = C.sofi;
      if (u < 0.4) { crawl(s, CX + lerp(-0.85, -0.55, u / 0.4), CZ, CX + 10, CZ, t); P.keyAt = [CX + 0.2, 0.06, CZ]; P.keyRot = [PI / 2, 0, 0.4]; s.expression = 'determined'; }
      else { s.place(CX - 0.3, 0.05, CZ, CX + 10, CZ); s.pose('kneel'); s.lookUp(0.05); s.brazos(-0.3, lerp(-0.9, -PI * 0.5, easeOut(clamp((u - 0.4) / 0.25)))); s.expression = 'smile'; P.keyHand = true; }
      P.keyGlow = 1; },
    cam: { fov: 50, from: { pos: [CX + 1.0, 0.4, CZ + 0.12], look: [CX + 0.1, 0.12, CZ] }, to: { pos: [CX + 1.1, 0.55, CZ + 0.12], look: [CX - 0.1, 0.42, CZ] }, ease: easeInOut } },
  { t: at('Salió'), word: 'Salió cubierta de tierra', subject: 'sofi', ignore: ['sofi', 'beto', 'lupe', 'nacho', 'rosa', 'rey'], desc: 'Sofi sale de la grieta llena de tierra levantando la llave; los adultos boquiabiertos',
    setup({ C, P, u }) { only(C, ['sofi', 'beto', 'lupe', 'nacho', 'rosa', 'rey']); P.muddy = 1; P.noCrown = true; P.sofiDirty = true; P.keyHand = true; P.keyGlow = 0.6;
      const s = C.sofi; const k = easeOut(clamp(u / 0.55)); s.place(HOLE.x, lerp(-1.1, 0, k), lerp(HOLE.z, HOLE.z + 0.45, k), HOLE.x, HOLE.z + 10); s.brazos(-0.4, -PI * 0.92); s.expression = 'smile';
      [['beto', 0.2, -5.4], ['lupe', 1.4, -6.0], ['rey', 2.9, -6.3], ['nacho', 4.2, -5.6], ['rosa', -1.0, -4.9]].forEach(([n, x, z], i) => { const c = C[n]; c.place(x, 0, z, HOLE.x, HOLE.z + 1); c.expression = 'scared'; c.lookDown(0.2); c.brazos(-0.25 - 0.4 * clamp((u - 0.3) * 3), -0.25 - 0.4 * clamp((u - 0.3) * 3)); }); },
    cam: { fov: 58, from: { pos: [HOLE.x + 0.6, 0.3, HOLE.z + 2.6], look: [HOLE.x, 0.2, HOLE.z] }, to: { pos: [HOLE.x + 0.6, 0.55, HOLE.z + 3.1], look: [HOLE.x, 1.6, HOLE.z - 1.2] }, ease: easeInOut } },
  { t: at('y', 6), word: 'y abrió el tanque', subject: LOCK, ignore: ['sofi'], desc: 'Sofi mete la llave en la cerradura y la gira con las dos manos',
    setup({ C, P, u }) { only(C, ['sofi']); P.sofiDirty = true; const s = C.sofi; s.place(LOCK[0] + 0.02, 0, VALVE.front + 0.42, LOCK[0], -20); s.brazos(-PI * 0.52, -PI * 0.52); s.hombroIzq.rotation.z = -0.2; s.hombroDer.rotation.z = 0.2; s.expression = 'strain'; s.lookUp(0.1);
      P.keyAt = [LOCK[0], LOCK[1], LOCK[2] + 0.12]; P.keyRot = [PI / 2, 0, -easeInOut(clamp((u - 0.35) / 0.4)) * PI / 2]; P.keyGlow = 0.4; },
    cam: { fov: 46, from: { pos: [LOCK[0] + 1.2, 1.6, LOCK[2] + 1.5], look: [LOCK[0], 0.9, LOCK[2]] }, to: { pos: [LOCK[0] + 0.75, 1.4, LOCK[2] + 0.95], look: [LOCK[0], 0.95, LOCK[2]] }, ease: easeInOut } },
  { t: at('el', 5), word: 'El agua salió a chorros', subject: [6, 2, -5.5], ignore: ['sofi', 'beto', 'lupe', 'nacho', 'rosa', 'paco'], desc: 'El agua sale a chorros; los vecinos celebran mojándose con las cubetas',
    setup({ C, P, t }) { only(C, ['sofi', 'beto', 'lupe', 'nacho', 'rosa', 'paco']); P.buckets = true; P.sofiDirty = true;
      [['lupe', 7.6, -4.6], ['nacho', 9.4, -4.4], ['rosa', 10.6, -5.6], ['beto', 5.6, -3.9], ['paco', 2.6, -4.4]].forEach(([n, x, z], i) => { const c = C[n]; const j = Math.abs(Math.sin(t * 6 + i * 1.3)); c.place(x, j * 0.35, z, x + Math.sin(i) * 2, z + 6); c.pose('armsUp'); c.brazos(-PI * (0.6 + 0.3 * j), -PI * (0.6 + 0.3 * j)); c.expression = 'smile'; });
      const s = C.sofi; const j = Math.abs(Math.sin(t * 7)); s.place(4.4, j * 0.25, -4.3, 4.4, 4); s.pose('armsUp'); s.expression = 'smile'; },
    cam: { fov: 62, from: { pos: [-0.5, 3.2, 5.5], look: [1.5, 2.4, -6] }, to: { pos: [1.5, 3.2, 5.5], look: [8.5, 2.4, -6] }, ease: easeInOut } },
  { t: at('desde', 2), word: 'el rey se agacha para saludarla', subject: [-3.8, 0.9, -0.8], ignore: ['sofi', 'rey', 'abuela', 'lupe', 'nacho'], desc: 'El rey se agacha hasta el suelo para saludar a Sofi; la abuela aplaude',
    setup({ C, P, t, u }) { only(C, ['sofi', 'rey', 'abuela', 'lupe', 'nacho']); P.sofiDirty = true; P.buckets = true;
      const r = C.rey; const k = easeInOut(clamp(u / 0.4)); r.place(-3.05, 0, -0.8, -10, -0.8); r.pose('kneel', 0, k); r.brazos(-0.2, lerp(-0.2, -1.2, k)); r.lookDown(0.35 * k); r.expression = 'smile';
      const s = C.sofi; s.place(-4.5, 0, -0.8, 5, -0.8); s.brazos(-0.2, lerp(-0.2, -1.1, clamp((u - 0.3) / 0.2))); s.lookUp(0.3); s.expression = 'smile';
      const a = C.abuela; a.place(-6.0, 0, -2.4, -3.8, 3.5); a.brazos(-1.25, -1.25); const cl = Math.sin(t * 14) * 0.3; a.hombroIzq.rotation.z = -0.15 + cl; a.hombroDer.rotation.z = 0.15 - cl; a.expression = 'smile';
      [['lupe', -1.2, -2.4], ['nacho', -7.6, -1.6]].forEach(([n, x, z], i) => { const c = C[n]; const j = Math.abs(Math.sin(t * 6 + i)); c.place(x, j * 0.3, z, -3.8, 3); c.pose('armsUp'); c.expression = 'smile'; }); },
    cam: { fov: 50, from: { pos: [-4.0, 1.3, 3.4], look: [-3.8, 0.9, -0.8] }, to: { pos: [-3.3, 3.2, 8.5], look: [-3.3, 1.5, -1.5] }, ease: easeInOut } },
];
/** Trayectoria de la llave: cae del gancho, rebota en el piso, se desliza girando hasta la grieta y cae adentro. */
function keyPath(u) {
  const [hx, hy, hz] = HOOK; const fx = 4.15, fz = crackZ(4.15);
  if (u < 0.12) return [hx, hy - 0.2, hz + 0.03];
  if (u < 0.32) { const k = (u - 0.12) / 0.2; return [lerp(hx, hx - 0.05, k), lerp(hy - 0.2, 0.09, k * k), lerp(hz + 0.03, -4.85, k)]; }
  if (u < 0.42) { const k = (u - 0.32) / 0.1; return [hx - 0.05, 0.09 + Math.sin(k * PI) * 0.35, lerp(-4.85, -4.35, k)]; }
  if (u < 0.68) { const k = (u - 0.42) / 0.26; return [lerp(hx - 0.05, fx, k), 0.09, lerp(-4.35, fz, easeOut(k))]; }
  const k = clamp((u - 0.68) / 0.22); return [fx, 0.09 - k * k * 1.4, fz];
}

// ---------------------------------------------------------------- historia
export default {
  id: 'sofi',
  title: 'Sofi, la más bajita',
  audio: 'audio/sofi.mp3',
  duration: 48.59,
  exposure: 1.1,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    if (!C.sofi.dressed) {
      C.sofi.dressed = true;
      const skinOf = (c) => (Array.isArray(c.cabeza.material) ? c.cabeza.material[0] : c.cabeza.material);
      // cuellos larguísimos (el cuello se alarga; la cabeza sube con él)
      for (const [n, N] of Object.entries(NECK)) { const c = C[n]; c.cuello.position.y = 4 + N; box(c.root, skinOf(c), 0.62, N + 0.3, 0.62, 0, 4 + N / 2 - 0.05, 0); c.fullH = (5.2 + N) * c.scale; }
      // rey: capa, cuello dorado, cetro
      const r = C.rey, gold = M('#e0b43a', { metalness: 0.8, roughness: 0.3 });
      box(r.torso, M('#7a1f3d', { roughness: 0.8 }), 2.2, 3.2, 0.14, 0, -0.5, -0.62); box(r.torso, M('#ffffff'), 2.3, 0.4, 1.2, 0, 0.85, 0); box(r.torso, gold, 2.06, 0.25, 1.06, 0, -0.5, 0);
      W.crownFly = r._makeCrown(); r.cuello.remove(W.crownFly); W.crownFly.scale.setScalar(r.scale); W.crownFly.position.set(0, -50, 0); r.root.parent.add(W.crownFly);
      // cubetas
      for (const n of ['lupe', 'nacho', 'rosa', 'paco']) { const c = C[n]; const b = new THREE.Group(); b.position.set(0, -2.35, 0.1); c.hombroDer.add(b);
        const col = { lupe: '#4f9bd9', nacho: '#e63946', rosa: '#ffd23f', paco: '#7ed957' }[n];
        const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.75, 16, 1, true), M(col, { side: THREE.DoubleSide, roughness: 0.5 })); cy.position.y = -0.35; cy.castShadow = true; b.add(cy);
        const bt = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), M(col)); bt.rotation.x = -PI / 2; bt.position.y = -0.72; b.add(bt);
        const hd = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.03, 6, 20, PI), M('#888')); hd.position.y = 0.0; b.add(hd); c.bucket = b; }
      // lodo en los adultos y tierra en Sofi
      const mudM = M('#5b3a1e', { roughness: 0.5 });
      const smear = (c, seed, big = 1) => { const g = new THREE.Group(); const rr = mulberry32(seed);
        for (let i = 0; i < 5; i++) box(g, mudM, (0.4 + rr() * 0.5) * big, (0.3 + rr() * 0.4) * big, 0.06, (rr() - 0.5) * 1.4, (rr() - 0.5) * 1.5, 0.52);
        for (let i = 0; i < 2; i++) box(g, mudM, 0.5 * big, 0.4 * big, 0.06, (rr() - 0.5) * 1.2, (rr() - 0.5) * 1.2, -0.52);
        c.torso.add(g); const h = new THREE.Group(); box(h, mudM, 0.24, 0.16, 0.05, 0.36, -0.28, 0.6); box(h, mudM, 0.3, 0.12, 0.3, -0.2, 0.62, 0.1); c.cabeza.add(h);
        const arm = new THREE.Group(); box(arm, mudM, 1.04, 0.5, 1.04, 0, -1.3, 0); c.hombroIzq.add(arm);
        return [g, h, arm]; };
      for (const n of [...ADULTS, 'rey']) C[n].mud = smear(C[n], n.length * 7 + 3);
      C.sofi.mud = smear(C.sofi, 99, 0.8);
      // llave en la mano de Sofi
      const s = C.sofi; s.handKey = W.keyGeo(new THREE.Group()); s.handKey.scale.setScalar(1 / s.scale); s.handKey.position.set(0, -2.2, 0.15); s.handKey.rotation.set(PI, 0, 0.3); s.hombroDer.add(s.handKey);
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); }
    return { set: 'plaza', quake: null, crackLen: null, keyAt: null, keyRot: [0, 0, 0], keyGlow: 0, keyHand: false, buckets: false, muddy: 0, sofiDirty: false, noCrown: false, crownFly: null, splatT: null, ghostA: 1 };
  },

  apply(W, { T, P, C, grade }) {
    // sol y sombras siguen al set activo
    const cx = P.set === 'kitchen' ? KX : P.set === 'cave' ? CX : 0;
    W.sun.position.set(cx - 12, 24, 16); W.sun.target.position.set(cx, 0, 0);
    W.hemi.intensity = P.set === 'cave' ? 0.55 : P.set === 'kitchen' ? 1.0 : 1.15;
    W.sun.intensity = P.set === 'cave' ? 1.6 : 3.0;
    // grieta
    const len = P.crackLen ?? (T >= T_KEY - 0.05 ? 1 : 0); const nSeg = W.crackSegs.length;
    W.crackSegs.forEach((s) => { const k = clamp(len * nSeg - s.userData.i); s.visible = k > 0.01; s.scale.set(s.userData.len * k, 0.03, s.userData.w * clamp(k * 1.5)); });
    W.rubble.forEach((r) => { const k = clamp(len * nSeg - r.userData.i); r.visible = k > 0.5; const w = (W.crackSegs[r.userData.i].userData.w / 2 + 0.08) * r.userData.side; const z = r.userData.z; r.position.set(r.userData.x, 0.08, z + w); });
    // lodo
    W.mud.visible = T >= T_CRACK;
    const sp = P.splatT; W.splat.forEach((s, i) => { s.visible = sp !== null && sp > 0 && sp < 1; if (!s.visible) return; const a = i * 2.4, r = 0.4 + sp * 1.6; s.position.set(TOWER.x + Math.cos(a) * r, 0.1 + Math.sin(sp * PI) * (0.5 + (i % 3) * 0.3), TOWER.z + 6 + Math.sin(a) * r * 2); s.scale.setScalar(1.2 - sp * 0.8); });
    // escombros del temblor
    W.debris.forEach((d) => { const q = P.quake; if (q === null) { d.visible = false; return; } d.visible = true; const tt = Math.max(0, q - d.userData.d); d.position.set(d.userData.x, Math.max(0.15, d.userData.h - 4.9 * tt * tt), d.userData.z); d.rotation.set(d.userData.r + tt * 3, d.userData.r, 0); });
    // llave
    let keyAt = P.keyAt; let rot = P.keyRot;
    if (!keyAt && !P.keyHand) { if (T < T_KEY) { keyAt = [HOOK[0], HOOK[1] - 0.2, HOOK[2] + 0.03]; rot = [0, 0, 0]; } else if (T >= T_OPEN) { keyAt = [LOCK[0], LOCK[1], LOCK[2] + 0.12]; rot = [PI / 2, 0, -PI / 2]; } }
    W.key.visible = !!keyAt && keyAt[1] > -0.5; if (keyAt) { W.key.position.set(...keyAt); W.key.rotation.set(...rot); }
    C.sofi.handKey.visible = !!P.keyHand;
    const kp = P.keyHand ? C.sofi.handKey.getWorldPosition(new THREE.Vector3()) : keyAt ? new THREE.Vector3(...keyAt) : null;
    W.keyLight.intensity = kp ? (P.keyGlow || 0) * (1.6 + Math.sin(T * 6) * 0.3) : 0; if (kp) W.keyLight.position.set(kp.x, kp.y + 0.15, kp.z + 0.1);
    // cubetas, lodo, corona
    for (const n of ['lupe', 'nacho', 'rosa', 'paco']) C[n].bucket.visible = !!P.buckets;
    for (const n of [...ADULTS, 'rey']) C[n].mud.forEach((g) => (g.visible = P.muddy > 0.5));
    C.sofi.mud.forEach((g) => (g.visible = !!P.sofiDirty));
    C.rey.crown.visible = !P.noCrown;
    if (P.crownFly !== null && P.crownFly > 0) { const k = P.crownFly; W.crownFly.visible = true; W.crownFly.position.set(TOWER.x + k * 2.5, 13.5 * (1 - k) + Math.sin(k * PI) * 2.5 + 0.12, TOWER.z + 1 + k * 11); W.crownFly.rotation.set(k * 9, k * 4, 0); }
    else if (T > at('la', 5) && P.set === 'plaza' && T < T_OPEN) { W.crownFly.visible = true; W.crownFly.position.set(TOWER.x + 2.5, 0.12, TOWER.z + 12); W.crownFly.rotation.set(0.3, 0.6, 1.2); }
    else W.crownFly.visible = false;
    // fantasma de la abuela
    if (C.abuelaR.root.visible) C.abuelaR.root.traverse((m) => { if (m.isMesh && m.material) [].concat(m.material).forEach((mt) => (mt.opacity = 0.42 * P.ghostA)); });
    // vapor de la olla
    W.steam.forEach((s, i) => { const ph = (T * 0.5 + i / 6) % 1; s.position.copy(s.userData.base).add(new THREE.Vector3(Math.sin(i * 2 + T) * 0.06, ph * 0.9, 0)); s.scale.setScalar(0.6 + ph * 1.6); s.material.opacity = 0.5 * (1 - ph); });
    // agua a chorros
    const wt = T - T_WATER; const on = wt > 0;
    W.jets.visible = on;
    if (on) { const m = new THREE.Matrix4(); const n = Math.floor(W.jetSeeds.length * clamp(wt / 0.4)); W.jets.count = n;
      for (let i = 0; i < n; i++) { const [src, sd, a, b, sp2] = W.jetSeeds[i]; const tau = ((T * 0.9 + sd) % 1) * 1.3;
        let p0, v; if (src === 0) { p0 = [TAP.x, 1.22, TAP.z + 0.42]; v = [a * 0.4, 1.4 + b * 0.4, 3.0 * sp2]; } else if (src === 1) { p0 = [VALVE.x + a * 0.2, 1.6, VALVE.z]; v = [a * 0.7, 6.0 * sp2, b * 0.7]; } else { p0 = [TANK.x + a * 1.8, 7.2, TANK.z + b * 1.8]; v = [a * 2.2, 3.5 * sp2, b * 2.2]; }
        const y = p0[1] + v[1] * tau - 4.9 * tau * tau; const s = y < 0.05 ? 0 : 1; m.makeScale(s, s, s); m.setPosition(p0[0] + v[0] * tau, Math.max(0.05, y), p0[2] + v[2] * tau); W.jets.setMatrixAt(i, m); }
      W.jets.instanceMatrix.needsUpdate = true; }
    const pk = clamp(wt / 2.5); W.puddle.visible = on; W.puddle.scale.set(1 + pk * 5, 1 + pk * 3.2, 1);
    W.basinWater.visible = on;
    grade.vignette.value = P.set === 'cave' ? 0.38 : 0.25;
    const fade = clamp((T - 48.4) / 0.19);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
