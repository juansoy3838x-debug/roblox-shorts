// Historia 12: "El país de los brazos largos" (fábula, 51.6 s). Plaza de piedra con casas de dos pisos y alcaldía,
// máquina estiradora gigante, aguacero que inunda la plaza y compuerta del desagüe con un aro escondido en un recodo.
// Cara clásica de Roblox por defecto; el pelo nunca tapa los ojos. Motion graphics vectoriales solo en momentos clave.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, frame } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [0.96, 2.47, 'En este país, entre más largos son tus brazos,'], [2.6, 3.28, 'más mandas.'], [4.03, 4.58, 'Cada mañana,'], [4.8, 7.73, 'una máquina gigante estiraba los brazos hasta dejarlos tiesos.'],
  [8.16, 8.95, 'La abuela decía'], [9.23, 10.2, '«Si no entra de frente,'], [10.34, 10.93, 'prueba de lado».'], [11.41, 13.07, 'Nico siempre quedaba en último lugar.'],
  [13.82, 14.17, 'Un día,'], [14.41, 16.58, 'la máquina se trabó y le encogió el brazo derecho.'], [16.97, 18.2, 'Quedó doblado como un gancho.'],
  [18.95, 20.26, 'Un aguacero inundó la plaza.'], [20.6, 21.99, 'La compuerta del desagüe se atoró.'], [22.35, 25.77, 'Solo abría si alguien jalaba un aro de hierro escondido al fondo de un recodo.'],
  [26.51, 28, 'Los adultos volvieron a estirarse.'], [28.34, 30.1, 'Sus brazos tiesos golpearon la piedra.'], [30.44, 31.85, 'El agua alcanzó las ventanas.'],
  [32.33, 33.7, 'Nico vio una ranura lateral.'], [34.06, 34.47, 'Repitió'], [34.79, 35.92, '«Si no entra de frente,'], [36.06, 36.66, 'prueba de lado».'],
  [37.14, 38.63, 'Metió su brazo corto por la ranura,'], [38.86, 40.41, 'giró el hombro y enganchó el aro.'], [40.7, 41.56, '¡Jaló con todo!'], [41.94, 42.79, 'La compuerta cedió.'], [43.09, 43.7, 'El agua bajó.'],
  [44.07, 45.47, 'Su abuela aplaudió desde arriba.'], [45.79, 47.29, 'El alcalde sacó su cinta métrica.'], [47.64, 48.68, 'Nico escondió el brazo.'], [49.03, 51.38, 'Pero el alcalde la enrolló y chocó codos con Nico.'],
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

// ---------------------------------------------------------------- texturas
function stoneTex(base = '#cbbfa8', seed = 3) {
  const rnd = mulberry32(seed);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9d927f'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const off = r % 2 ? 16 : 0; const k = 0.88 + rnd() * 0.2; const col = new THREE.Color(base).multiplyScalar(k);
      g.fillStyle = '#' + col.getHexString(); g.fillRect(c * 32 + off + 2, r * 32 + 2, 28, 28);
    }
  }, { repeat: true });
}
function wallStoneTex() {
  const rnd = mulberry32(11);
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { const off = r % 2 ? 32 : 0; const k = 0.85 + rnd() * 0.25; const col = new THREE.Color('#a59c8c').multiplyScalar(k); g.fillStyle = '#' + col.getHexString(); g.fillRect(c * 64 + off + 3, r * 32 + 3, 58, 26); }
  }, { repeat: true });
}
function grassTex() { const rnd = mulberry32(5); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6cb35a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? '#5fa34e' : '#7cc468'; g.fillRect(rnd() * w, rnd() * h, 2, 5); } }, { repeat: true }); }
const textTex = (txt, bg, fg, { w = 512, h = 128, font = 'bold 80px Arial' } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
function gaugeTex() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 58, 0, PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2b2d31'; g.stroke(); g.strokeStyle = '#e63946'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 44, -0.4, 0.5); g.stroke(); g.fillStyle = '#2b2d31'; for (let i = 0; i < 9; i++) { const a = PI * 0.8 + (i / 8) * PI * 1.4; g.fillRect(64 + Math.cos(a) * 46 - 2, 64 + Math.sin(a) * 46 - 2, 5, 5); } }); }
function clockTex() { return canvasTex(128, 128, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 60, 0, PI * 2); g.fill(); g.strokeStyle = '#2b2d31'; g.lineWidth = 6; g.stroke(); g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 26); g.moveTo(64, 64); g.lineTo(90, 72); g.stroke(); }); }

// ---------------------------------------------------------------- piezas del escenario
const LEAF = ['#3f8f3a', '#58b04a', '#7cc85c'];
function tree(scene, x, z, s = 1) {
  const rnd = mulberry32(Math.floor(Math.abs(x * 31 + z * 17) * 10) + 1);
  const leaf = LEAF.map((c) => M(c, { flatShading: true, roughness: 0.9 })), bark = M('#6b4528', { roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 2.7 * s, 9), bark); tr.position.set(x, 1.35 * s, z); tr.castShadow = true; scene.add(tr);
  for (const [ang, h] of [[0.8, 1.9], [-1.1, 2.2], [2.6, 2.0]]) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 1.0 * s, 6), bark); br.position.set(x + Math.cos(ang) * 0.3 * s, h * s, z + Math.sin(ang) * 0.3 * s); br.rotation.set(Math.sin(ang) * 0.7, 0, -Math.cos(ang) * 0.7); scene.add(br); }
  [[0, 3.3, 0, 1.25], [0.75, 2.85, 0.35, 0.85], [-0.75, 2.95, -0.25, 0.9], [0.2, 4.05, -0.1, 0.85], [-0.35, 3.6, 0.6, 0.75], [0.5, 3.55, -0.65, 0.75], [-0.6, 3.75, -0.5, 0.65]].forEach(([dx, dy, dz, r], i) => {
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
function lamp(scene, x, z, W) {
  const iron = M('#2b2d31', { metalness: 0.5, roughness: 0.4 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.4, 10), iron); p.position.set(x, 1.7, z); p.castShadow = true; scene.add(p);
  box(scene, iron, 0.5, 0.06, 0.5, x, 3.42, z); const g = E('#fff1c4', 0.2); box(scene, g, 0.36, 0.45, 0.36, x, 3.2, z, { cast: false }); W.lampGlass.push(g);
}
/** Casa de dos pisos (fachada hacia +z en su grupo local). */
function house(scene, x, z, ry, w, h, wall, roof, L, { balcony = false, door = '#7a4a2a' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const d = 4;
  box(g, M(wall, { roughness: 0.9 }), w, h, d, 0, h / 2, 0, L);
  box(g, M('#e9e2d4'), w + 0.1, 0.18, d + 0.1, 0, h / 2 + 0.1, 0); // cornisa entre pisos
  const roofM = M(roof, { roughness: 0.7 });
  for (const s of [-1, 1]) { const r = box(g, roofM, w + 0.5, 0.18, d / 2 + 0.55, 0, h + 0.75, s * (d / 4)); r.rotation.x = s * 0.62; }
  box(g, M(wall), w, 1.3, 0.1, 0, h + 0.4, 0); // hastial
  box(g, M(door, { roughness: 0.5 }), 0.95, 1.9, 0.08, -w * 0.25, 0.95, d / 2 + 0.02); box(g, M('#e9e2d4'), 1.15, 0.12, 0.12, -w * 0.25, 1.95, d / 2 + 0.05);
  box(g, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.07, 0.07, 0.08, -w * 0.25 + 0.3, 1.0, d / 2 + 0.08);
  const glass = M('#9fd3f2', { roughness: 0.1, metalness: 0.2 });
  const win = (wx, wy) => { box(g, M('#ffffff'), 0.95, 1.05, 0.08, wx, wy, d / 2 + 0.03); box(g, glass, 0.8, 0.9, 0.06, wx, wy, d / 2 + 0.05); box(g, M('#ffffff'), 0.05, 0.9, 0.08, wx, wy, d / 2 + 0.07); box(g, M('#ffffff'), 0.8, 0.05, 0.08, wx, wy, d / 2 + 0.07);
    for (const sx of [-1, 1]) box(g, M(roof, { roughness: 0.6 }), 0.32, 1.05, 0.06, wx + sx * 0.66, wy, d / 2 + 0.04);
    box(g, M('#8a5a3a'), 0.95, 0.16, 0.25, wx, wy - 0.62, d / 2 + 0.14); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(['#ff6b8b', '#ffd23f', '#ffffff', '#b07cff'][(i + Math.round(wx * 3)) & 3])); f.position.set(wx - 0.33 + i * 0.22, wy - 0.48, d / 2 + 0.16); g.add(f); } };
  win(w * 0.22, 1.45); win(-w * 0.25, h * 0.5 + 1.0); win(w * 0.22, h * 0.5 + 1.0);
  if (balcony) { box(g, M('#e9e2d4'), 2.0, 0.14, 1.0, -w * 0.25, h * 0.5 + 0.3, d / 2 + 0.5); for (let i = 0; i <= 8; i++) box(g, M('#2b2d31', { metalness: 0.5 }), 0.04, 0.75, 0.04, -w * 0.25 - 0.95 + i * 0.2375, h * 0.5 + 0.72, d / 2 + 0.98); box(g, M('#2b2d31', { metalness: 0.5 }), 2.0, 0.05, 0.05, -w * 0.25, h * 0.5 + 1.1, d / 2 + 0.98); }
  return g;
}

// ---------------------------------------------------------------- escenario
// Plaza: x -13..13, z -12..10 (piedra). Casas al norte (z -14), oeste (x -15) y este (x 15). Alcaldía al centro norte.
// Máquina estiradora en (0, -6). Muro del desagüe en z = 10 con compuerta x -1.4..1.4 y el recodo (contrafuerte hueco)
// en x 1.4..2.8, z 8.7..10 con una ranura en su cara lateral (x = 2.8) y el aro adentro.
const MACH = { x: 0, z: -6, plat: 0.3 };
const GATE = { x0: -1.4, x1: 1.4, h: 1.9, z: 10 };
const NOOK = { x0: 1.4, x1: 2.8, z0: 8.7, z1: 10, h: 2.2, slot: [9.2, 9.55, 0.55, 1.45] };
const RING = [2.42, 1.12, 9.375];
const BALC = { x: -7 - 5.5 * 0.25, y: 3.0 + 0.37, z: -12 + 0.6 };

function build(scene) {
  const colliders = [];
  const W = { colliders, lampGlass: [] };
  const rnd = mulberry32(42);
  const L = { label: 'muro', colliders };

  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { storm: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float storm; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 lo = mix(vec3(0.88,0.94,1.0), vec3(0.42,0.46,0.52), storm), hi = mix(vec3(0.33,0.6,0.95), vec3(0.2,0.22,0.27), storm);
      gl_FragColor = vec4(mix(lo, hi, pow(h, 0.6)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  W.cloudMat = M('#ffffff', { roughness: 1 });
  for (let i = 0; i < 16; i++) { const c = new THREE.Group(); const a = rnd() * PI * 2, r = 60 + rnd() * 60; c.position.set(Math.cos(a) * r, 26 + rnd() * 10, Math.sin(a) * r); for (let k = 0; k < 4; k++) box(c, W.cloudMat, 6 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false }); W.clouds.add(c); }
  scene.fog = new THREE.Fog('#dfe9f5', 40, 150); W.fog = scene.fog;
  W.hemi = new THREE.HemisphereLight('#fff6e8', '#6b8a5a', 1.1); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.0); W.sun.position.set(-12, 24, 16); W.sun.target.position.set(0, 0, 0);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);

  // suelo: césped alrededor, plaza de piedra, canal detrás del muro
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, texMat(stoneTex(), 13, 11, { roughness: 0.85 }), 26, 0.06, 22, 0, 0.03, -1, { cast: false });
  box(scene, texMat(stoneTex('#d8cdb6', 5), 2, 2, { roughness: 0.8 }), 4.2, 0.08, 4.2, MACH.x, 0.04, MACH.z + 0.6, { cast: false });
  box(scene, M('#2f6f8f', { roughness: 0.2, metalness: 0.1 }), 40, 0.05, 2.6, 0, -0.55, 11.5, { cast: false });
  box(scene, texMat(wallStoneTex(), 20, 1), 40, 0.7, 0.4, 0, -0.35, 12.95, { cast: false });
  W.canal = new THREE.MeshStandardMaterial({ color: '#4a90c2', transparent: true, opacity: 0.85, roughness: 0.15, metalness: 0.1 });
  W.canalWater = box(scene, W.canal, 40, 0.05, 2.6, 0, -0.5, 11.5, { cast: false });
  // muro del desagüe con la compuerta
  const wallM = () => texMat(wallStoneTex(), 4, 1.3, { roughness: 0.9 });
  box(scene, wallM(), 13 - 2.8 + 0.0, 2.6, 0.5, (2.8 + 13) / 2, 1.3, 10.25, L);
  box(scene, wallM(), 13 - 1.4, 2.6, 0.5, (-13 - 1.4) / 2, 1.3, 10.25, L);
  box(scene, wallM(), 4.2, 0.7, 0.5, 0.7, 2.25, 10.25, L);
  box(scene, M('#8c8577'), 26.4, 0.2, 0.7, 0, 2.7, 10.25);
  W.gate = new THREE.Group(); scene.add(W.gate);
  const gm = M('#3d6b5a', { metalness: 0.6, roughness: 0.45 });
  box(W.gate, gm, 2.8, 1.9, 0.12, 0, 0.95, 10.05);
  for (let i = 0; i < 4; i++) box(W.gate, M('#2d4f42', { metalness: 0.6, roughness: 0.4 }), 2.8, 0.1, 0.16, 0, 0.25 + i * 0.47, 10.0);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M('#b8c2c8', { metalness: 0.8 })); r.position.set(-1.25 + (i % 6) * 0.5, i < 6 ? 0.25 : 1.66, 9.97); W.gate.add(r); }
  box(scene, M('#2b2d31', { metalness: 0.6 }), 0.14, 2.3, 0.2, -1.47, 1.15, 10.0); box(scene, M('#2b2d31', { metalness: 0.6 }), 0.14, 2.3, 0.2, 1.47, 1.15, 10.0);
  // recodo (contrafuerte hueco) con ranura lateral
  const nk = M('#8f8778', { roughness: 0.95 }), nkT = () => texMat(wallStoneTex(), 0.8, 0.9, { roughness: 0.95 });
  box(scene, nkT(), NOOK.x1 - NOOK.x0, NOOK.h, 0.2, (NOOK.x0 + NOOK.x1) / 2, NOOK.h / 2, NOOK.z0 + 0.1, L);
  const [s0, s1, y0, y1] = NOOK.slot, sx = NOOK.x1 - 0.1;
  box(scene, nkT(), 0.2, y0, NOOK.z1 - NOOK.z0 - 0.2, sx, y0 / 2, (NOOK.z0 + 0.2 + NOOK.z1) / 2, L);
  box(scene, nkT(), 0.2, NOOK.h - y1, NOOK.z1 - NOOK.z0 - 0.2, sx, (y1 + NOOK.h) / 2, (NOOK.z0 + 0.2 + NOOK.z1) / 2, L);
  box(scene, nk, 0.2, y1 - y0, s0 - (NOOK.z0 + 0.2), sx, (y0 + y1) / 2, (NOOK.z0 + 0.2 + s0) / 2, L);
  box(scene, nk, 0.2, y1 - y0, NOOK.z1 - s1, sx, (y0 + y1) / 2, (s1 + NOOK.z1) / 2, L);
  box(scene, M('#7d766a'), NOOK.x1 - NOOK.x0 + 0.1, 0.16, NOOK.z1 - NOOK.z0 + 0.1, (NOOK.x0 + NOOK.x1) / 2, NOOK.h + 0.08, (NOOK.z0 + NOOK.z1) / 2, L);
  box(scene, nk, 0.15, NOOK.h, NOOK.z1 - NOOK.z0 - 0.2, NOOK.x0 + 0.075, NOOK.h / 2, (NOOK.z0 + 0.2 + NOOK.z1) / 2);
  // aro de hierro (al fondo del recodo) unido con cadena al pestillo de la compuerta
  W.ring = new THREE.Group(); W.ring.position.set(...RING); scene.add(W.ring);
  const ringM = M('#5a5e63', { metalness: 0.85, roughness: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 24), ringM); ring.rotation.y = PI / 2; ring.position.y = -0.15; W.ring.add(ring);
  box(W.ring, ringM, 0.04, 0.12, 0.04, 0, 0.02, 0);
  box(scene, ringM, 0.8, 0.04, 0.04, (RING[0] + NOOK.x0) / 2, RING[1] + 0.06, RING[2]);
  W.ringLight = new THREE.PointLight('#ffd9a0', 0, 1.6, 1.5); W.ringLight.position.set(RING[0] + 0.25, RING[1] + 0.3, RING[2]); scene.add(W.ringLight);

  // casas alrededor de la plaza
  house(scene, -10.5, -14, 0, 4.5, 5.6, '#ffcf9e', '#c0392b', L);
  house(scene, -7 + 0.0, -14, 0, 5.5, 6.0, '#bfe3c8', '#2c6e8f', L, { balcony: true });  // casa de la abuela
  house(scene, 7, -14, 0, 5.5, 5.8, '#ffe08a', '#8e44ad', L);
  house(scene, 10.5, -14, 0, 4.0, 5.4, '#f7c6d9', '#16a085', L);
  house(scene, -15, -7, PI / 2, 5.0, 5.6, '#cfe0ff', '#d35400', L);
  house(scene, -15, -1.5, PI / 2, 5.0, 6.0, '#fff1b8', '#c0392b', L);
  house(scene, -15, 4, PI / 2, 5.0, 5.4, '#ffd6e0', '#2c3e50', L);
  house(scene, 15, -7, -PI / 2, 5.0, 5.8, '#e6d3f5', '#27ae60', L);
  house(scene, 15, -1.5, -PI / 2, 5.0, 5.4, '#d9f2c4', '#c0392b', L);
  house(scene, 15, 4, -PI / 2, 5.0, 6.0, '#ffcf9e', '#2c6e8f', L);
  // alcaldía
  { const hall = new THREE.Group(); hall.position.set(0, 0, -15.5); scene.add(hall);
    box(hall, M('#f4efe4', { roughness: 0.85 }), 7, 7, 5, 0, 3.5, 0, L);
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 14), M('#ffffff')); c.position.set(-2.6 + i * 1.3, 2.1, 2.9); c.castShadow = true; hall.add(c); }
    box(hall, M('#e9e2d4'), 7.4, 0.5, 1.4, 0, 4.45, 2.8); box(hall, M('#e9e2d4'), 7.6, 0.3, 1.6, 0, 0.15, 2.9);
    const tri = new THREE.Shape(); tri.moveTo(-3.7, 0); tri.lineTo(3.7, 0); tri.lineTo(0, 1.6); tri.closePath(); const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.4, bevelEnabled: false }), M('#e9e2d4')); fr.position.set(0, 4.7, 2.5); hall.add(fr);
    box(hall, M('#f4efe4'), 2.2, 3.0, 2.2, 0, 8.4, -0.5); { const cl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 })); cl.position.set(0, 8.6, 0.62); hall.add(cl); }
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.6, 4), M('#2c6e8f', { roughness: 0.6 })); rf.position.set(0, 10.7, -0.5); rf.rotation.y = PI / 4; hall.add(rf);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.6), new THREE.MeshBasicMaterial({ map: textTex('ALCALDÍA', '#1d3557', '#ffd23f', { w: 512, h: 96, font: 'bold 70px Arial' }), toneMapped: false })); sign.position.set(0, 4.45, 3.51); hall.add(sign);
    box(hall, M('#7a4a2a', { roughness: 0.5 }), 1.4, 2.4, 0.1, 0, 1.2, 2.52);
    for (const sx of [-1, 1]) { box(hall, M('#2b2d31', { metalness: 0.5 }), 0.06, 3.5, 0.06, sx * 3.2, 6.6, 2.4); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.65), new THREE.MeshStandardMaterial({ color: sx < 0 ? '#e63946' : '#2e86de', side: THREE.DoubleSide })); fl.position.set(sx * 3.2 + 0.52, 7.95, 2.4); hall.add(fl); W.flags = (W.flags || []).concat(fl); } }
  // máquina estiradora gigante
  { const m = new THREE.Group(); m.position.set(MACH.x, 0, MACH.z); scene.add(m); W.machine = m;
    const brass = M('#c9a227', { metalness: 0.7, roughness: 0.35 }), teal = M('#2a7f7a', { metalness: 0.5, roughness: 0.45 }), dark = M('#2b2d31', { metalness: 0.6, roughness: 0.4 });
    box(m, teal, 3.6, MACH.plat, 2.6, 0, MACH.plat / 2, 0, L);
    for (let i = 0; i < 7; i++) box(m, i % 2 ? M('#ffd23f') : M('#1f1f1f'), 0.5, 0.02, 0.18, -1.5 + i * 0.5, MACH.plat + 0.01, 1.2, { cast: false });
    for (const sx of [-1, 1]) { box(m, teal, 0.5, 6.0, 0.5, sx * 1.75, 3.0, -0.6, L); box(m, brass, 0.65, 0.25, 0.65, sx * 1.75, 0.45, -0.6); }
    box(m, teal, 4.3, 0.6, 0.7, 0, 6.1, -0.6, L);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.5), new THREE.MeshBasicMaterial({ map: textTex('ESTIRADORA', '#2a7f7a', '#ffd23f', { w: 512, h: 86, font: 'bold 66px Arial' }), toneMapped: false })); sign.position.set(0, 6.1, -0.24); m.add(sign);
    W.gears = [];
    for (const sx of [-1, 1]) { const gr = new THREE.Group(); gr.position.set(sx * 1.4, 5.2, -0.15); m.add(gr); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 24), brass); disc.rotation.x = PI / 2; gr.add(disc); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; const t = box(gr, brass, 0.16, 0.2, 0.18, Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0); t.rotation.z = a; } box(gr, dark, 0.9, 0.12, 0.22, 0, 0, 0.02); W.gears.push(gr); }
    W.chains = []; W.clamps = [];
    for (const sx of [-1, 1]) { const ch = box(m, dark, 0.06, 1, 0.06, sx * 0.62, 4.5, 0.0); W.chains.push(ch); const cl = new THREE.Group(); m.add(cl); box(cl, brass, 0.36, 0.22, 0.36, 0, 0, 0); box(cl, dark, 0.42, 0.06, 0.42, 0, -0.12, 0); W.clamps.push(cl); }
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshStandardMaterial({ map: gaugeTex(), roughness: 0.5 })); gauge.position.set(1.75, 2.6, -0.34); m.add(gauge);
    W.needle = box(m, M('#e63946'), 0.03, 0.26, 0.02, 1.75, 2.6, -0.32, { cast: false });
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 10), brass); p.rotation.z = PI / 2; p.position.set(-1.75 + 0.3, 1.2 + i * 0.5, -0.9); m.add(p); }
    W.steam = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: '#f2f2f2', transparent: true, opacity: 0.7, roughness: 1, depthWrite: false })); m.add(s); W.steam.push(s); }
    W.sparks = []; for (let i = 0; i < 14; i++) { const s = box(m, E('#ffb347', 3), 0.05, 0.05, 0.05, 0, 0, 0, { cast: false }); W.sparks.push(s); }
    W.smoke = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshStandardMaterial({ color: '#555', transparent: true, opacity: 0.6, roughness: 1, depthWrite: false })); m.add(s); W.smoke.push(s); }
  }
  // fuente, bancas, faroles, árboles, macetas, banderines
  { const f = new THREE.Group(); f.position.set(7, 0, 3); scene.add(f); const st = M('#d8cdb6', { roughness: 0.8 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.6, 28), st); basin.position.y = 0.3; basin.castShadow = true; f.add(basin);
    const wtr = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.05, 28), M('#6fb7e0', { roughness: 0.1 })); wtr.position.y = 0.55; f.add(wtr);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.4, 14), st); col.position.y = 1.0; f.add(col); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.4, 0.2, 20), st); top.position.y = 1.7; f.add(top); }
  bench(scene, 4.2, 4.6, -PI / 2); bench(scene, -6, 2.5, PI / 2); bench(scene, -6, -2.5, PI / 2); bench(scene, 9.6, 3, -PI / 2);
  for (const [x, z] of [[-11, -9], [11, -9], [-11, 7.5], [11, 7.5], [-4, 8.2], [5, 8.2], [-4, -10], [4, -10]]) lamp(scene, x, z, W);
  for (const [x, z, s] of [[-12, -11, 0.9], [12, -11, 0.9], [-12, 8.5, 1.0], [12.4, 8.6, 1.0], [-20, 14, 1.4], [-10, 15.5, 1.3], [0, 16, 1.5], [10, 15.5, 1.2], [20, 14.5, 1.4], [-24, -6, 1.3], [24, -4, 1.3], [-22, -18, 1.5], [22, -18, 1.4]]) tree(scene, x, z, s);
  for (const [x, z, c] of [[-9, 9.3, '#ff6b8b'], [-6.5, 9.3, '#ffd23f'], [5.5, 9.3, '#b07cff'], [8.5, 9.3, '#ffffff'], [-12.2, -4, '#ff9f43'], [12.2, -4, '#ff6b8b']]) bush(scene, x, z, 1.0, c);
  // colinas lejanas
  for (const [x, z, r, c] of [[-60, 80, 30, '#7fbf6a'], [10, 95, 38, '#6aae5a'], [70, 75, 28, '#86c873'], [-80, -70, 35, '#7fbf6a'], [60, -90, 40, '#6aae5a']]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, PI * 2, 0, PI / 2), M(c, { roughness: 1 })); h.position.set(x, -2, z); h.scale.y = 0.45; scene.add(h); }
  const bcols = ['#e63946', '#ffd23f', '#2e86de', '#7ed957', '#b07cff'];
  for (const [xa, za, xb, zb] of [[-12.5, -11.5, 12.5, -11.5], [-12.5, -11.5, -12.5, 8], [12.5, -11.5, 12.5, 8]]) for (let i = 0; i <= 26; i++) { const t = i / 26; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), M(bcols[i % 5], { roughness: 0.7 })); fl.rotation.x = PI; fl.position.set(lerp(xa, xb, t), 4.4 - Math.sin(t * PI * 3 % PI) * 0.0 - Math.sin(t * PI) * 0.6, lerp(za, zb, t)); scene.add(fl); }

  // agua de la inundación y lluvia
  W.water = new THREE.Mesh(new THREE.PlaneGeometry(26, 22, 1, 1), new THREE.MeshStandardMaterial({ color: '#3f7fa8', transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.15 }));
  W.water.rotation.x = -PI / 2; W.water.position.set(0, 0, -1); scene.add(W.water);
  W.rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.015, 0.5, 0.015), new THREE.MeshBasicMaterial({ color: '#cfe3f5', transparent: true, opacity: 0.55 }), 1400);
  W.rainSeeds = []; const r2 = mulberry32(77); for (let i = 0; i < 1400; i++) W.rainSeeds.push([r2() * 34 - 17, r2() * 30 - 16, r2() * 12, 0.8 + r2() * 0.4]);
  W.rain.frustumCulled = false; scene.add(W.rain);
  W.splash = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: '#d6ecff', transparent: true, opacity: 0.8, roughness: 0.2 })); scene.add(s); W.splash.push(s); }
  W.stormLights = [];
  for (const [x, z] of [[-4, 8.2], [5, 8.2], [-11, -9], [11, -9], [0, 1]]) { const l = new THREE.PointLight('#ffd9a0', 0, 14, 1.3); l.position.set(x, 3.0, z); scene.add(l); W.stormLights.push(l); }
  W.key = new THREE.PointLight('#ffe2c8', 0, 5, 1.5); scene.add(W.key);
  W.flash = new THREE.PointLight('#e8f0ff', 0, 60, 1.0); W.flash.position.set(0, 20, 0); scene.add(W.flash);
  return W;
}

// ---------------------------------------------------------------- reparto
// Largo de brazos (escala del hombro): manda el que los tiene más largos.
const ARMS = { alcalde: 1.9, vecino: 1.7, vecina: 1.6, panadero: 1.5, abuela: 1.15, nico: 1.0 };
const cast = [
  { name: 'nico', height: 1.6, skin: '#f1d3bd', shirt: '#ffd23f', pants: '#2e86de', shoes: '#ffffff', hair: '#5a3720', hairStyle: 'curly' },
  { name: 'abuela', height: 1.85, skin: '#f1d3bd', shirt: '#b07cff', pants: '#5a4a7a', shoes: '#3a2a1a', hair: '#d6d6d6', hairStyle: 'bun', glasses: true },
  { name: 'alcalde', height: 2.3, skin: '#e8b892', shirt: '#2c3e50', pants: '#1f2a36', shoes: '#111111', hair: '#2b1a12', hairStyle: 'curly' },
  { name: 'vecino', height: 2.15, skin: '#c99a6e', shirt: '#e67e22', pants: '#2c3e50', shoes: '#3a2a1a', hair: '#1b1b1b', hairStyle: 'curly' },
  { name: 'vecina', height: 2.05, skin: '#f5d7c3', shirt: '#ff6b8b', pants: '#34495e', shoes: '#ffffff', hair: '#a0602c', hairStyle: 'bun' },
  { name: 'panadero', height: 2.1, skin: '#e8b892', shirt: '#f4f1e8', pants: '#7a5232', shoes: '#3a2a1a', hair: '#7a5232', hairStyle: 'curly' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
/** Brazos tiesos colgando, un poco abiertos. */
function stiff(c, open = 0.06) { c.brazos(0, 0); c.hombroIzq.rotation.z = -open; c.hombroDer.rotation.z = open; }
function arms(c, k) { c.hombroIzq.scale.y = k; c.hombroDer.scale.y = k; }
const SUN = 0, STORM = 1;
const QUEUE = [['alcalde', -3.3], ['vecino', -2.0], ['vecina', -0.8], ['panadero', 0.4], ['abuela', 1.5], ['nico', 2.5]];
/** Fila frente a la máquina, ordenada por largo de brazos (Nico al final). */
function queue(C, skip = []) { QUEUE.forEach(([n, z]) => { if (skip.includes(n)) return; const c = C[n]; c.place(0.2 + (n === 'nico' ? 0.1 : 0), 0, z, 0.2, -10); stiff(c); }); }
/** Pone a alguien en la máquina con los brazos arriba estirándose (k = largo actual). */
function onMachine(c, k, P) {
  c.place(MACH.x, MACH.plat, MACH.z + 0.25, MACH.x, 10); c.brazos(-PI, -PI); arms(c, k);
  const f = c.dims.f, hy = MACH.plat + (4 + 2 * k) * f + 0.08;
  P.clampY = hy; P.clampX = 1.5 * f;
}
const faceCam = (name, o = {}) => ({
  fov: o.fov ?? 46, ease: o.ease ?? easeInOut,
  dyn(u, d) {
    const c = d.C[name]; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y + (o.yaw ?? 0);
    const e = (o.ease ?? easeInOut)(u);
    const dist = lerp(o.dist ?? 1.8, o.dist1 ?? (o.dist ?? 1.8) * 0.9, e), side = lerp(o.side ?? 0.4, o.side1 ?? o.side ?? 0.4, e), up = o.up ?? 0.08;
    const fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return { pos: new THREE.Vector3(h.x + fx * dist + rx * side, h.y + up, h.z + fz * dist + rz * side), look: new THREE.Vector3(h.x, h.y + (o.lookDy ?? -0.05), h.z) };
  },
});
// Nico junto a la ranura: de espaldas al muro lateral del recodo, mirando hacia -x
const NICO_SLOT = [NOOK.x1 + 0.38, (NOOK.slot[0] + NOOK.slot[1]) / 2 - 0.25];

const SHOTS = [
  // ---------------- el país
  { t: 0.0, word: 'En este país', subject: 'alcalde', desc: 'La plaza soleada: el alcalde de brazos larguísimos frente a la alcaldía',
    setup({ C, P, t }) { only(C, ['alcalde', 'vecino', 'vecina', 'panadero']); const a = C.alcalde; a.place(0, 0, -9.6, 0, 10); stiff(a, 0.1); a.expression = 'classic';
      C.vecino.place(-3.2, 0, -5.5, 0, -9.6); stiff(C.vecino); C.vecina.place(3.0, 0, -5.2, 0, -9.6); stiff(C.vecina); C.panadero.place(-1.0, 0, -3.8, 0, -9.6); stiff(C.panadero); P.mode = SUN; },
    cam: { fov: 58, from: { pos: [3.5, 7.5, 9.0], look: [0, 2.0, -8.0] }, to: { pos: [2.6, 4.2, 5.5], look: [0, 2.0, -8.5] }, ease: easeInOut } },
  { t: at('brazos'), word: 'más largos, más mandas', subject: [0, 2.2, -9.6], ignore: ['vecino', 'panadero', 'alcalde'], desc: 'El alcalde señala con su brazo larguísimo; los vecinos obedecen',
    setup({ C, P, u }) { only(C, ['alcalde', 'vecino', 'panadero']); const a = C.alcalde; a.place(0, 0, -9.6, 0, 10); stiff(a, 0.1); a.hombroDer.rotation.x = lerp(0, -PI / 2, easeOut(clamp(u / 0.4))); a.expression = 'determined';
      C.vecino.place(-1.6, 0, -6.4, 2, 10); stiff(C.vecino); C.vecino.lookDown(0.3 * clamp((u - 0.4) / 0.2)); C.panadero.place(1.4, 0, -6.6, 3, 10); stiff(C.panadero); C.panadero.lookDown(0.3 * clamp((u - 0.45) / 0.2)); P.mode = SUN; },
    cam: { fov: 56, from: { pos: [0.9, 2.5, -3.6], look: [0, 2.1, -9.6] }, to: { pos: [0.7, 2.45, -4.1], look: [0, 2.1, -9.6] }, ease: easeInOut } },
  // ---------------- la máquina
  { t: at('Cada'), word: 'Cada mañana', subject: [MACH.x, 3, MACH.z], desc: 'Mañana: la máquina estiradora gigante y la fila de vecinos',
    setup({ C, P, u }) { only(C, ['alcalde', 'vecino', 'vecina', 'panadero', 'abuela', 'nico']); queue(C); P.mode = SUN; P.sunrise = 1 - u * 0.5; P.machine = 1; },
    cam: { fov: 58, from: { pos: [6.5, 3.4, 6.0], look: [0, 2.6, -4.5] }, to: { pos: [5.8, 3.2, 5.0], look: [0, 2.6, -4.5] }, ease: easeInOut } },
  { t: at('máquina'), word: 'una máquina gigante', subject: [MACH.x, 5.2, MACH.z], desc: 'Engranajes girando, vapor y manómetro',
    setup({ C, P }) { only(C, []); P.mode = SUN; P.machine = 1; P.clampY = 4.0; P.clampX = 0.6; },
    cam: { fov: 50, from: { pos: [2.6, 3.4, MACH.z + 3.6], look: [0.4, 5.0, MACH.z] }, to: { pos: [2.2, 3.6, MACH.z + 3.2], look: [0.3, 5.1, MACH.z] }, ease: easeInOut } },
  { t: at('estiraba'), word: 'estiraba los brazos', subject: 'vecino', desc: 'El vecino en la máquina: los brazos se alargan',
    setup({ C, P, u }) { only(C, ['vecino']); const v = C.vecino; onMachine(v, lerp(1.1, ARMS.vecino, easeInOut(clamp(u / 0.85))), P); v.expression = 'strain'; P.mode = SUN; P.machine = 1; },
    cam: { fov: 56, from: { pos: [1.2, 2.6, MACH.z + 4.6], look: [0, 2.8, MACH.z] }, to: { pos: [1.0, 2.7, MACH.z + 4.2], look: [0, 2.9, MACH.z] }, ease: easeInOut } },
  { t: at('tiesos'), word: 'hasta dejarlos tiesos', subject: 'vecino', desc: 'Salen caminando con los brazos tiesos, muy orgullosos',
    setup({ C, P, u, t }) { only(C, ['vecino', 'vecina']); const v = C.vecino; v.place(-0.8, 0, lerp(-3.2, -1.6, u), -0.8, 10); v.pose('walk', t * 0.5); stiff(v); v.expression = 'classic'; v.lookUp(0.12);
      const w = C.vecina; w.place(0.9, 0, lerp(-3.6, -2.0, u), 0.9, 10); w.pose('walk', t * 0.5 + 1); stiff(w); w.lookUp(0.12); P.mode = SUN; P.machine = 1; },
    cam: { fov: 54, from: { pos: [0.2, 1.7, 2.6], look: [0, 1.3, -2.6] }, to: { pos: [0.2, 1.7, 3.2], look: [0, 1.3, -1.8] }, ease: linear } },
  // ---------------- la abuela
  { t: at('abuela'), word: 'La abuela decía', subject: 'abuela', desc: 'La abuela, en la banca con Nico, levanta un dedo',
    setup({ C, P }) { only(C, ['abuela', 'nico']); const ab = C.abuela; ab.place(-5.7, 0.45 - ab.dims.L, 2.0, 0, 2.0); ab.pose('sit'); ab.brazos(-0.6, -2.4); ab.turnHead(-0.4);
      const n = C.nico; n.place(-5.7, 0.45 - n.dims.L, 3.0, 0, 3.0); n.pose('sit'); n.brazos(-0.6, -0.6); n.turnHead(0.45); P.mode = SUN; },
    cam: { fov: 52, from: { pos: [-2.4, 1.6, 3.6], look: [-5.6, 1.15, 2.5] }, to: { pos: [-2.6, 1.55, 3.2], look: [-5.6, 1.15, 2.5] }, ease: easeInOut } },
  { t: at('prueba'), word: 'prueba de lado', subject: 'abuela', desc: 'La abuela sonríe y gira la mano de lado',
    setup({ C, P, u }) { only(C, ['abuela', 'nico']); const ab = C.abuela; ab.place(-5.7, 0.45 - ab.dims.L, 2.0, 0, 2.0); ab.pose('sit'); ab.brazos(-0.6, -1.5); ab.hombroDer.rotation.z = lerp(0, 0.9, easeInOut(u)); ab.turnHead(-0.4);
      const n = C.nico; n.place(-5.7, 0.45 - n.dims.L, 3.0, 0, 3.0); n.pose('sit'); n.brazos(-0.6, -0.6); n.turnHead(0.45); P.mode = SUN; },
    cam: faceCam('abuela', { dist: 1.8, side: -0.5, up: 0.1, lookDy: -0.25, fov: 50 }) },
  { t: at('Nico'), word: 'Nico siempre último', subject: 'nico', desc: 'La fila: Nico al final, el de brazos más cortos',
    setup({ C, P }) { only(C, ['alcalde', 'vecino', 'vecina', 'panadero', 'abuela', 'nico']); queue(C); C.nico.expression = 'sad'; P.mode = SUN; P.machine = 1; },
    cam: { fov: 52, from: { pos: [3.0, 1.6, 5.4], look: [0.2, 1.1, 0.5] }, to: { pos: [2.6, 1.55, 4.8], look: [0.2, 1.1, 0.5] }, ease: easeInOut } },
  // ---------------- el accidente
  { t: at('Un'), word: 'Un día', subject: 'nico', desc: 'Nico por fin en la máquina, feliz con los brazos arriba',
    setup({ C, P }) { only(C, ['nico']); onMachine(C.nico, 1.0, P); C.nico.expression = 'classic'; P.mode = SUN; P.machine = 1; },
    cam: { fov: 54, from: { pos: [-1.2, 2.0, MACH.z + 4.0], look: [0, 2.0, MACH.z] }, to: { pos: [-1.0, 2.0, MACH.z + 3.6], look: [0, 2.0, MACH.z] }, ease: easeInOut } },
  { t: at('trabó'), word: 'la máquina se trabó', subject: 'nico', desc: 'La máquina se traba: chispas, humo y un golpe',
    shake: (u) => (u < 0.6 ? 0.012 * (1 - u) : 0),
    setup({ C, P }) { only(C, ['nico']); onMachine(C.nico, 1.0, P); C.nico.expression = 'scared'; P.mode = SUN; P.machine = 0; P.jam = 1; },
    cam: { fov: 58, from: { pos: [3.2, 3.0, MACH.z + 5.6], look: [0.3, 3.0, MACH.z] }, to: { pos: [3.0, 3.1, MACH.z + 5.3], look: [0.3, 3.1, MACH.z] }, ease: easeInOut } },
  { t: at('encogió'), word: 'le encogió el brazo derecho', subject: 'nico', desc: 'El brazo derecho de Nico se encoge',
    setup({ C, P, u }) { only(C, ['nico']); const n = C.nico; n.place(0.3, 0, MACH.z + 2.4, 0.3, 10); stiff(n); const k = lerp(1, 0.55, easeInOut(clamp(u / 0.7))); n.hombroDer.scale.y = k; n.hombroDer.rotation.x = -0.3; n.expression = 'scared'; n.lookDown(0.25); n.turnHead(-0.4); P.mode = SUN; P.jam = 0.5; },
    cam: { fov: 50, from: { pos: [-0.9, 1.4, MACH.z + 4.2], look: [0.1, 0.95, MACH.z + 2.4] }, to: { pos: [-0.8, 1.35, MACH.z + 4.0], look: [0.1, 0.95, MACH.z + 2.4] }, ease: easeInOut } },
  { t: at('Quedó'), word: 'doblado como un gancho', subject: 'nico', desc: 'Nico mira su brazo doblado como un gancho',
    setup({ C, P, t }) { only(C, ['nico']); const n = C.nico; n.place(0.3, 0, MACH.z + 2.4, 0.3, 10); stiff(n); P.hook = true; n.hombroDer.rotation.x = -1.2 + Math.sin(t * 2) * 0.05; n.expression = 'sad'; n.lookDown(0.3); n.turnHead(-0.45); P.mode = SUN; },
    cam: faceCam('nico', { dist: 1.8, side: 0.8, up: -0.1, lookDy: -0.3, fov: 52 }) },
  // ---------------- el aguacero
  { t: at('Un', 3), word: 'Un aguacero', subject: [0, 1.5, 0], desc: 'Tormenta: lluvia fuerte sobre la plaza, la gente corre',
    setup({ C, P, u, t }) { only(C, ['vecino', 'vecina', 'panadero']); for (const [n, x, z, ph] of [['vecino', -3, 2, 0], ['vecina', 2, 0, 1], ['panadero', 4, 4, 2]]) { const c = C[n]; c.place(x + u * 2, 0, z - u * 2, x + 10, z - 10); c.pose('run', t * 0.9 + ph); c.expression = 'scared'; }
      P.mode = STORM; P.rain = 1; P.water = lerp(0.0, 0.15, u); P.flash = u < 0.12 ? 1 : 0; },
    cam: { fov: 60, from: { pos: [-6.0, 5.0, 8.5], look: [1, 1.0, -2.0] }, to: { pos: [-5.4, 4.6, 7.8], look: [1, 1.0, -2.0] }, ease: easeInOut } },
  { t: at('inundó'), word: 'inundó la plaza', subject: [0, 0.4, 2], desc: 'El agua sube sobre las piedras de la plaza',
    setup({ C, P, u }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = lerp(0.15, 0.45, u); },
    cam: { fov: 56, from: { pos: [-2.0, 0.9, 6.5], look: [1, 0.6, -3.0] }, to: { pos: [-1.8, 1.0, 6.0], look: [1, 0.7, -3.0] }, ease: easeInOut } },
  { t: at('compuerta'), word: 'La compuerta del desagüe', subject: [0, 1.0, 10], desc: 'La compuerta del desagüe, cerrada bajo la lluvia',
    setup({ C, P }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 0.5; },
    cam: { fov: 54, from: { pos: [-1.8, 1.8, 4.8], look: [0.4, 1.0, 10.0] }, to: { pos: [-1.5, 1.7, 5.4], look: [0.4, 1.0, 10.0] }, ease: easeInOut } },
  { t: at('atoró'), word: 'se atoró', subject: [0, 1.0, 10], desc: 'Se atoró: tiembla pero no se abre',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 0.55; P.gate = 0.02 + Math.abs(Math.sin(t * 25)) * 0.015; },
    cam: { fov: 46, from: { pos: [0.6, 1.3, 7.0], look: [0.2, 0.9, 10.0] }, to: { pos: [0.55, 1.3, 7.4], look: [0.2, 0.9, 10.0] }, ease: easeInOut } },
  { t: at('Solo'), word: 'Solo abría si alguien jalaba', subject: [2.1, 1.2, 9.0], desc: 'El recodo de piedra junto a la compuerta',
    setup({ C, P }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 0.6; },
    cam: { fov: 52, from: { pos: [5.0, 2.2, 5.6], look: [1.8, 1.1, 9.4] }, to: { pos: [4.6, 2.0, 6.2], look: [1.8, 1.1, 9.4] }, ease: easeInOut } },
  { t: at('aro'), word: 'un aro de hierro escondido', subject: RING, ignore: [], desc: 'Dentro del recodo: el aro de hierro en la penumbra',
    setup({ C, P }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 0.62; P.ringGlow = 1; },
    cam: { fov: 50, from: { pos: [1.72, 1.45, 8.95], look: [RING[0], RING[1] - 0.1, RING[2]] }, to: { pos: [1.75, 1.4, 9.0], look: [RING[0], RING[1] - 0.12, RING[2]] }, ease: easeInOut } },
  { t: at('recodo'), word: 'al fondo de un recodo', subject: [2.1, 1.1, 8.7], desc: 'Por fuera: solo una pared lisa, el aro no se ve',
    setup({ C, P }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 0.65; },
    cam: { fov: 50, from: { pos: [2.0, 1.4, 6.4], look: [2.1, 1.1, 8.7] }, to: { pos: [2.05, 1.4, 6.8], look: [2.1, 1.1, 8.7] }, ease: easeInOut } },
  // ---------------- los adultos fallan
  { t: at('adultos'), word: 'Los adultos volvieron a estirarse', subject: 'alcalde', desc: 'Bajo la lluvia, el alcalde vuelve a la máquina',
    setup({ C, P, u }) { only(C, ['alcalde', 'vecino', 'vecina']); onMachine(C.alcalde, lerp(ARMS.alcalde, 2.2, easeInOut(u)), P); C.alcalde.expression = 'strain'; C.vecino.place(-2.6, 0, MACH.z + 2.6, 0, MACH.z); stiff(C.vecino); C.vecina.place(2.7, 0, MACH.z + 2.8, 0, MACH.z); stiff(C.vecina);
      P.mode = STORM; P.rain = 1; P.water = 0.7; P.machine = 1; },
    cam: { fov: 58, from: { pos: [-3.2, 2.4, MACH.z + 6.6], look: [0, 2.8, MACH.z] }, to: { pos: [-2.8, 2.5, MACH.z + 6.0], look: [0, 2.8, MACH.z] }, ease: easeInOut } },
  { t: at('Sus'), word: 'Sus brazos tiesos', subject: [2.0, 1.2, 8.5], ignore: ['alcalde', 'vecino'], desc: 'Meten de frente sus brazos tiesos contra el recodo',
    setup({ C, P, t }) { only(C, ['alcalde', 'vecino']); const a = C.alcalde; a.place(2.1, 0, 7.0, 2.1, 10); arms(a, 2.0); a.brazos(-PI / 2 + Math.sin(t * 7) * 0.08, -PI / 2 - Math.sin(t * 7) * 0.08); a.expression = 'strain';
      const v = C.vecino; v.place(0.4, 0, 6.6, 1.6, 10); arms(v, ARMS.vecino); stiff(v); v.expression = 'scared'; P.mode = STORM; P.rain = 1; P.water = 0.8; },
    cam: { fov: 56, from: { pos: [7.8, 2.8, 5.4], look: [2.0, 1.3, 8.0] }, to: { pos: [7.4, 2.7, 5.6], look: [2.0, 1.3, 8.0] }, ease: easeInOut } },
  { t: at('golpearon'), word: 'golpearon la piedra', subject: [2.1, 1.3, 8.6], ignore: ['alcalde'], desc: '¡Pum! Las manos chocan con la piedra',
    shake: (u) => 0.01 * Math.max(0, Math.sin(u * PI * 3)),
    setup({ C, P, u }) { only(C, ['alcalde']); const a = C.alcalde; a.place(2.1, 0, 6.85, 2.1, 10); arms(a, 2.0); const hit = Math.abs(Math.sin(u * PI * 3)); a.root.position.z += -0.12 * (1 - hit); a.brazos(-PI / 2, -PI / 2); a.expression = 'strain'; P.mode = STORM; P.rain = 1; P.water = 0.85; P.splash = [2.1, 8.6, 1 - hit]; },
    cam: { fov: 44, from: { pos: [5.2, 2.1, 6.9], look: [2.2, 1.5, 8.5] }, to: { pos: [5.0, 2.05, 7.0], look: [2.2, 1.5, 8.5] }, ease: easeInOut } },
  { t: at('agua'), word: 'El agua alcanzó las ventanas', subject: [-7, 1.4, -11.9], desc: 'El agua llega a las ventanas; la abuela mira desde su balcón',
    setup({ C, P, u }) { only(C, ['abuela']); const ab = C.abuela; ab.place(BALC.x, BALC.y, BALC.z, BALC.x, 10); ab.brazos(-0.7, -0.7); ab.expression = 'scared'; P.mode = STORM; P.rain = 1; P.water = lerp(0.9, 1.05, u); },
    cam: { fov: 56, from: { pos: [-4.0, 1.3, -5.5], look: [-7.2, 2.0, -12] }, to: { pos: [-4.3, 1.4, -6.2], look: [-7.2, 2.1, -12] }, ease: easeInOut } },
  // ---------------- Nico
  { t: at('Nico', 2), word: 'Nico vio', subject: 'nico', desc: 'Nico, con el agua a la cintura, mira el recodo',
    setup({ C, P }) { only(C, ['nico']); const n = C.nico; n.place(4.6, 0, 7.2, NOOK.x1, 9.4); stiff(n); P.hook = true; n.hombroDer.rotation.x = -0.6; n.expression = 'classic'; P.mode = STORM; P.rain = 1; P.water = 1.0; P.key = [4.2, 2.2, 8.4, 1.0]; },
    cam: faceCam('nico', { dist: 1.6, side: 0.45, up: 0.05, fov: 50 }) },
  { t: at('ranura'), word: 'una ranura lateral', subject: [NOOK.x1, 1.0, 9.375], desc: 'La ranura en el costado del recodo',
    setup({ C, P }) { only(C, []); P.mode = STORM; P.rain = 1; P.water = 1.0; P.ringGlow = 0.6; },
    cam: { fov: 44, from: { pos: [4.6, 1.2, 9.2], look: [NOOK.x1, 1.0, 9.375] }, to: { pos: [4.0, 1.1, 9.3], look: [NOOK.x1, 1.0, 9.375] }, ease: easeInOut } },
  { t: at('Repitió'), word: 'Repitió el dicho', subject: 'nico', desc: 'Nico recuerda el dicho de la abuela (gráfico clave)',
    setup({ C, P }) { only(C, ['nico']); const n = C.nico; n.place(4.4, 0, 8.3, NOOK.x1, 9.4); stiff(n); P.hook = true; n.hombroDer.rotation.x = -0.6; n.expression = 'determined'; P.mode = STORM; P.rain = 1; P.water = 1.0; P.key = [4.0, 2.2, 9.6, 1.1]; },
    cam: faceCam('nico', { dist: 2.2, dist1: 1.5, side: -0.3, up: 0.05, fov: 48 }) },
  { t: at('Metió'), word: 'Metió su brazo corto', subject: 'nico', desc: 'Mete el brazo-gancho de lado por la ranura',
    setup({ C, P, u }) { only(C, ['nico']); const n = C.nico; n.place(NICO_SLOT[0], 0, NICO_SLOT[1], 0, NICO_SLOT[1]); P.hook = true; n.hombroDer.rotation.x = lerp(-0.4, -PI / 2, easeInOut(clamp(u / 0.6))); n.brazos(0, n.hombroDer.rotation.x); n.expression = 'determined'; n.turnHead(0.5); P.mode = STORM; P.rain = 1; P.water = 1.0; },
    cam: { fov: 52, from: { pos: [3.9, 3.0, 7.9], look: [NOOK.x1 + 0.1, 1.0, 9.3] }, to: { pos: [3.8, 2.9, 8.1], look: [NOOK.x1 + 0.1, 1.0, 9.3] }, ease: easeInOut } },
  { t: at('giró'), word: 'giró el hombro y enganchó el aro', subject: RING, ignore: [], desc: 'Dentro del recodo: el gancho entra, gira y engancha el aro',
    setup({ C, P, u }) { only(C, ['nico']); const n = C.nico; n.place(NICO_SLOT[0] - 0.1, 0, NICO_SLOT[1], 0, NICO_SLOT[1]); P.hook = true; n.brazos(0, -PI / 2); P.twist = lerp(0, PI / 2, easeInOut(clamp((u - 0.15) / 0.55))); P.mode = STORM; P.rain = 1; P.water = 1.0; P.ringGlow = 1; P.ringHooked = u > 0.7; },
    cam: { fov: 52, from: { pos: [1.72, 1.5, 8.95], look: [RING[0] + 0.15, RING[1] - 0.05, RING[2]] }, to: { pos: [1.74, 1.45, 8.98], look: [RING[0] + 0.15, RING[1] - 0.05, RING[2]] }, ease: easeInOut } },
  { t: at('Jaló'), word: '¡Jaló con todo!', subject: 'nico', desc: 'Nico tira con todas sus fuerzas',
    shake: (u) => 0.004 + 0.004 * u,
    setup({ C, P, u, t }) { only(C, ['nico']); const n = C.nico; n.place(NICO_SLOT[0] + 0.05 * Math.sin(t * 20), 0, NICO_SLOT[1], 0, NICO_SLOT[1]); P.hook = true; P.twist = PI / 2; n.brazos(-0.6 + Math.sin(t * 14) * 0.15, -PI / 2); n.root.rotation.z = -0.12 * easeOut(u); n.expression = 'strain'; P.mode = STORM; P.rain = 1; P.water = 1.0; P.gate = 0.04 * u; },
    cam: { fov: 52, from: { pos: [4.8, 2.1, 7.2], look: [3.1, 1.25, 9.1] }, to: { pos: [4.6, 2.0, 7.4], look: [3.1, 1.25, 9.1] }, ease: easeInOut } },
  { t: at('compuerta', 2), word: 'La compuerta cedió', subject: [0, 1.0, 10], desc: '¡La compuerta sube y el agua se va con fuerza!',
    shake: (u) => 0.014 * Math.max(0, 1 - u * 1.5),
    setup({ C, P, u }) { only(C, []); P.mode = STORM; P.rain = lerp(1, 0.3, u); P.water = lerp(1.0, 0.75, u); P.gate = easeOut(clamp(u / 0.35)); P.rush = 1; },
    cam: { fov: 56, from: { pos: [-1.4, 1.6, 4.6], look: [0.2, 0.9, 10.0] }, to: { pos: [-1.0, 1.4, 5.6], look: [0.2, 0.9, 10.0] }, ease: easeOut } },
  { t: at('bajó'), word: 'El agua bajó', subject: [0, 0.5, 0], desc: 'El agua baja y vuelve a salir el sol sobre la plaza',
    setup({ C, P, u }) { only(C, ['nico', 'vecino', 'vecina']); const n = C.nico; n.place(3.4, 0, 6.6, 0, 0); stiff(n); P.hook = true; n.hombroDer.rotation.x = -0.5; n.expression = 'classic';
      C.vecino.place(-1.5, 0, 3.0, 3, 6); stiff(C.vecino); C.vecino.expression = 'classic'; C.vecina.place(1.2, 0, 2.2, 3, 6); stiff(C.vecina);
      P.mode = lerp(0.7, 0.2, u); P.rain = 0; P.water = lerp(0.6, 0.02, easeInOut(u)); P.gate = 1; P.rush = 1; },
    cam: { fov: 60, from: { pos: [-4.5, 4.6, -2.5], look: [1.5, 0.4, 6.0] }, to: { pos: [-4.0, 4.2, -1.8], look: [1.5, 0.4, 6.0] }, ease: easeInOut } },
  // ---------------- final
  { t: at('aplaudió'), word: 'Su abuela aplaudió desde arriba', subject: 'abuela', desc: 'La abuela aplaude feliz desde su balcón',
    setup({ C, P, t }) { only(C, ['abuela']); const ab = C.abuela; ab.place(BALC.x, BALC.y, BALC.z, BALC.x, 10); const c = Math.abs(Math.sin(t * 9)); ab.brazos(-1.35, -1.35); ab.hombroIzq.rotation.z = 0.25 + 0.35 * c; ab.hombroDer.rotation.z = -0.25 - 0.35 * c; ab.expression = 'smile'; P.mode = 0.15; P.water = 0; P.gate = 1; },
    cam: { fov: 50, from: { pos: [-7.6, 1.6, -6.4], look: [BALC.x, BALC.y + 0.9, BALC.z] }, to: { pos: [-7.4, 1.7, -6.9], look: [BALC.x, BALC.y + 1.0, BALC.z] }, ease: easeInOut } },
  { t: at('alcalde'), word: 'El alcalde sacó su cinta métrica', subject: 'alcalde', desc: 'El alcalde, serio, saca su cinta métrica frente a Nico',
    setup({ C, P, u }) { only(C, ['alcalde', 'nico']); const a = C.alcalde; a.place(1.4, 0, 3.2, 1.4, 10); arms(a, ARMS.alcalde); stiff(a, 0.08); a.hombroDer.rotation.x = lerp(0, -1.0, easeInOut(clamp(u / 0.5))); P.tape = lerp(0, 1, easeOut(clamp((u - 0.4) / 0.5))); a.expression = 'determined';
      const n = C.nico; n.place(1.4, 0, 5.6, 1.4, 0); stiff(n); P.hook = true; n.hombroDer.rotation.x = -0.4; n.expression = 'scared'; n.lookUp(0.2); P.mode = 0.1; P.gate = 1; },
    cam: { fov: 58, from: { pos: [5.6, 1.8, 4.6], look: [1.4, 1.5, 4.4] }, to: { pos: [5.3, 1.8, 4.5], look: [1.4, 1.5, 4.4] }, ease: easeInOut } },
  { t: at('escondió'), word: 'Nico escondió el brazo', subject: 'nico', desc: 'Nico esconde su brazo-gancho detrás de la espalda',
    setup({ C, P, u }) { only(C, ['nico', 'alcalde']); const n = C.nico; n.place(1.4, 0, 5.6, 1.4, 0); stiff(n); P.hook = true; n.hombroDer.rotation.x = lerp(-0.4, 0.75, easeInOut(clamp(u / 0.5))); n.expression = 'sad'; n.lookDown(0.2);
      const a = C.alcalde; a.place(1.4, 0, 3.2, 1.4, 10); arms(a, ARMS.alcalde); stiff(a, 0.08); a.hombroDer.rotation.x = -1.0; P.tape = 1; P.mode = 0.1; P.gate = 1; },
    cam: { fov: 52, from: { pos: [-0.6, 1.4, 7.6], look: [1.4, 1.05, 5.6] }, to: { pos: [-0.4, 1.4, 7.3], look: [1.4, 1.05, 5.6] }, ease: easeInOut } },
  { t: at('enrolló'), word: 'la enrolló', subject: 'alcalde', desc: 'El alcalde enrolla la cinta y sonríe',
    setup({ C, P, u }) { only(C, ['alcalde', 'nico']); const a = C.alcalde; a.place(1.4, 0, 3.2, 1.4, 10); arms(a, ARMS.alcalde); stiff(a, 0.08); a.hombroDer.rotation.x = -1.0; P.tape = 1 - easeInOut(clamp(u / 0.7)); P.holdTape = true; a.expression = u > 0.4 ? 'smile' : 'determined';
      const n = C.nico; n.place(1.4, 0, 5.6, 1.4, 0); stiff(n); P.hook = true; n.hombroDer.rotation.x = 0.75; n.expression = 'classic'; P.mode = 0.1; P.gate = 1; },
    cam: faceCam('alcalde', { dist: 2.2, side: 0.6, up: -0.1, lookDy: -0.35, fov: 52 }) },
  { t: at('chocó'), word: 'y chocó codos con Nico', subject: 'nico', desc: 'Final: chocan codos, los dos sonríen',
    setup({ C, P, u }) { only(C, ['alcalde', 'nico', 'abuela']); const a = C.alcalde; a.place(0.75, 0, 4.4, 2.0, 4.6); arms(a, ARMS.alcalde); stiff(a, 0.08); const b = easeOut(clamp(u / 0.35)); a.hombroIzq.rotation.x = 0; a.hombroDer.rotation.x = 0; a.hombroIzq.rotation.z = -0.06; a.expression = 'smile';
      a.hombroDer.rotation.z = lerp(0.06, 0.55, b); const n = C.nico; n.place(2.05, 0, 4.6, 0.5, 4.4); stiff(n); P.hook = true; n.hombroDer.rotation.x = lerp(0, -0.25, b); n.hombroDer.rotation.z = lerp(0.06, 1.1, b); n.expression = 'smile';
      const ab = C.abuela; ab.place(3.2, 0, 2.6, 1.4, 4.6); ab.brazos(-2.6, -2.6); ab.expression = 'smile'; P.mode = 0; P.gate = 1; P.tape = 0; },
    cam: { fov: 62, from: { pos: [1.5, 1.9, 9.4], look: [1.6, 1.35, 4.0] }, to: { pos: [1.5, 1.8, 8.8], look: [1.6, 1.3, 4.0] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- motion graphics (solo momentos clave)
// Dirección de arte: paneles oscuros neutros, sans clara, blanco + UN acento dorado, trazos redondos.
const ACCENT = '#F2B705';
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const PANEL = 'rgba(12,12,14,0.8)';
// Metáfora propia: el dicho de la abuela como diagrama — de frente choca con la pared; de lado entra por la ranura.
function motto(g, k, T, t0, x, y, s, pFront, pSide) {
  g.save(); g.translate(x, y); g.scale(s, s);
  k.drawPath(g, 'M-170 0 L120 0', 1, { color: 'rgba(255,255,255,0.9)', width: 10 });           // pared
  k.drawPath(g, 'M120 0 L120 -30', 1, { color: 'rgba(255,255,255,0.9)', width: 10 });
  k.drawPath(g, 'M-60 120 L-60 26', pFront, { color: 'rgba(255,255,255,0.55)', width: 8 });   // de frente: choca
  if (pFront >= 1) { k.drawPath(g, 'M-78 14 L-42 14', 1, { color: 'rgba(255,255,255,0.55)', width: 8 }); }
  k.drawPath(g, 'M40 120 C130 120 175 80 175 20 L175 -110', pSide, { color: ACCENT, width: 9 });  // de lado: entra
  if (pSide >= 0.98) k.drawPath(g, 'M150 -84 L175 -112 L200 -84', 1, { color: ACCENT, width: 9 });
  g.restore();
}
function drawOverlay(g, T, k) {
  const { prog, ease } = k;
  let drew = false;
  g.globalAlpha = 1;

  // A) el dicho de la abuela (cada línea aparece cuando la voz la dice)
  const m0 = at('Si') - 0.1, m1 = at('Nico') - 0.1;
  if (T >= m0 && T < m1) {
    drew = true;
    const inn = ease.outCubic(prog(T, m0, m0 + 0.3)), out = 1 - prog(T, m1 - 0.25, m1);
    g.save(); g.globalAlpha *= inn * out; g.translate(0, (1 - inn) * 30);
    k.roundRect(g, 140, 1170, 800, 460, 44); g.fillStyle = PANEL; g.fill();
    motto(g, k, T, m0, 540, 1330, 0.85, ease.outCubic(prog(T, m0 + 0.15, at('frente'))), ease.inOutCubic(prog(T, at('prueba'), at('prueba') + 0.6)));
    g.textAlign = 'center'; g.font = `700 50px ${SANS}`;
    g.fillStyle = '#ffffff'; g.globalAlpha *= 1; const l1 = prog(T, at('Si'), at('Si') + 0.2); g.save(); g.globalAlpha *= l1; g.fillText('«Si no entra de frente,', 540, 1505); g.restore();
    const l2 = prog(T, at('prueba'), at('prueba') + 0.2); g.save(); g.globalAlpha *= l2; g.fillStyle = '#ffffff'; g.fillText('prueba ', 470, 1575); g.fillStyle = ACCENT; g.fillText('de lado»', 655, 1575); g.restore();
    g.restore();
  }

  // B) ranking por largo de brazos: Nico, el último (su barra llega con la palabra "último")
  const r0 = at('Nico') + 0.05, r1 = at('Un') - 0.05;
  if (T >= r0 && T < r1) {
    drew = true;
    const inn = ease.outCubic(prog(T, r0, r0 + 0.3)), out = 1 - prog(T, r1 - 0.25, r1);
    g.save(); g.globalAlpha *= inn * out; g.translate(0, (1 - inn) * 30);
    k.roundRect(g, 140, 1150, 800, 480, 44); g.fillStyle = PANEL; g.fill();
    g.fillStyle = 'rgba(255,255,255,0.72)'; g.font = `600 26px ${SANS}`; g.textAlign = 'left'; g.fillText('LARGO DE BRAZOS', 196, 1212);
    const rows = [['ALCALDE', 1.9], ['VECINO', 1.7], ['VECINA', 1.6], ['ABUELA', 1.15], ['NICO', 1.0]];
    rows.forEach(([name, v], i) => {
      const ts = i < 4 ? r0 + 0.15 + i * 0.12 : at('último') - 0.3;
      const p = ease.outCubic(prog(T, ts, ts + 0.3)); if (p <= 0) return;
      const y = 1262 + i * 74, isN = name === 'NICO';
      g.globalAlpha = inn * out * Math.min(1, p * 1.5);
      g.fillStyle = isN ? ACCENT : '#ffffff'; g.font = `${isN ? 800 : 600} 30px ${SANS}`; g.fillText(name, 196, y + 10);
      k.roundRect(g, 380, y - 16, Math.max(8, v * 260 * p), 32, 16); g.fillStyle = isN ? ACCENT : 'rgba(255,255,255,0.85)'; g.fill();
      g.fillStyle = isN ? ACCENT : 'rgba(255,255,255,0.6)'; g.font = `700 26px ${SANS}`; g.fillText('#' + (i + 1), 870, y + 9);
    });
    g.restore();
  }

  // C) nivel del agua: la línea dorada toca la marca "VENTANAS" justo cuando se dice
  const w0 = at('agua') - 0.05, w1 = at('Nico', 2) - 0.1;
  if (T >= w0 && T < w1) {
    drew = true;
    const inn = ease.outCubic(prog(T, w0, w0 + 0.25)), out = 1 - prog(T, w1 - 0.2, w1);
    g.save(); g.globalAlpha *= inn * out;
    k.roundRect(g, 120, 520, 200, 680, 36); g.fillStyle = PANEL; g.fill();
    k.drawPath(g, 'M220 1140 L220 620', ease.outCubic(prog(T, w0, w0 + 0.35)), { color: 'rgba(255,255,255,0.5)', width: 4 });
    for (let i = 0; i <= 8; i++) { const tp = prog(T, w0 + 0.05 + i * 0.03, w0 + 0.2 + i * 0.03); if (tp > 0) k.drawPath(g, `M200 ${1140 - i * 65} L240 ${1140 - i * 65}`, tp, { color: 'rgba(255,255,255,0.5)', width: 3 }); }
    const mark = 1140 - 6 * 65;
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = `700 22px ${SANS}`; g.textAlign = 'center'; g.fillText('VENTANAS', 220, mark - 22);
    const lvl = ease.inOutCubic(prog(T, w0 + 0.1, at('ventanas'))), y = 1140 - lvl * (1140 - mark);
    g.fillStyle = 'rgba(79,163,199,0.55)'; g.fillRect(150, y, 140, 1170 - y);
    k.drawPath(g, `M150 ${y} L290 ${y}`, 1, { color: ACCENT, width: 6 });
    g.restore();
  }

  // D) revelación clave (>= 2 s): Nico repite el dicho. Anticipación (oscurece, retrocede), acción (el trazo entra de lado),
  //    asentamiento (rebote 1.03 -> 1) y espera antes de que actúe.
  const d0 = at('Repitió'), dA = d0 + 0.45, dB = at('prueba', 2) + 0.35, dC = dB + 0.45, d1 = at('Metió') - 0.05;
  if (T >= d0 && T < d1) {
    drew = true;
    const out = 1 - prog(T, d1 - 0.3, d1);
    const ant = prog(T, d0, dA), act = prog(T, dA, dB), set = prog(T, dB, dC);
    g.save(); g.globalAlpha *= out * (0.45 * ease.inOutCubic(ant) + 0.25 * ease.inOutCubic(act)); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 1080, 1920); g.restore();
    const sc = act > 0 ? 0.92 + 0.11 * ease.inOutExpo(act) - 0.03 * ease.spring(set) : 1 - 0.03 * ease.outCubic(ant);
    g.save(); g.globalAlpha *= out * ease.outCubic(ant);
    k.roundRect(g, 120, 620, 840, 760, 56); g.fillStyle = PANEL; g.fill();
    motto(g, k, T, d0, 540, 960, 1.35 * sc, ease.outCubic(prog(T, d0 + 0.1, at('frente', 2))), ease.inOutCubic(act));
    g.textAlign = 'center'; g.font = `700 54px ${SANS}`;
    g.save(); g.globalAlpha *= prog(T, at('Si', 2), at('Si', 2) + 0.2); g.fillStyle = '#ffffff'; g.fillText('«Si no entra de frente,', 540, 1225); g.restore();
    g.save(); g.globalAlpha *= prog(T, at('prueba', 2), at('prueba', 2) + 0.2); g.fillStyle = '#ffffff'; g.fillText('prueba ', 465, 1300); g.fillStyle = ACCENT; g.fillText('de lado»', 665, 1300); g.restore();
    g.restore();
  }
  return drew;
}

// ---------------------------------------------------------------- historia
export default {
  id: 'pais',
  title: 'El país de los brazos largos',
  audio: 'audio/pais.mp3',
  duration: 51.62,
  exposure: 1.1,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,
  // sin gráficos superpuestos (a pedido)

  reset(W, C) {
    if (!C.nico.dressed) {
      C.nico.dressed = true;
      // brazo-gancho de Nico (sustituye al brazo derecho): antebrazo doblado hacia delante con la punta curvada
      const n = C.nico, shirtM = n.torso.material, skinM = Array.isArray(n.cabeza.material) ? n.cabeza.material[0] : n.cabeza.material;
      const hook = new THREE.Group(); n.hombroDer.add(hook);
      box(hook, shirtM, 1.0, 1.1, 1.0, 0, -0.55, 0);
      box(hook, skinM, 0.92, 0.85, 1.35, 0, -1.4, 0.2);
      box(hook, skinM, 0.75, 0.75, 0.45, 0, -0.98, 0.7);
      n.hook = hook;
      // cinta métrica del alcalde (en la mano derecha; compensa el estiramiento del brazo)
      const a = C.alcalde, tape = new THREE.Group(); tape.position.set(0, -2.05, 0.2); a.hombroDer.add(tape);
      box(tape, M('#ffd23f', { roughness: 0.4 }), 0.75, 0.75, 0.45, 0, 0, 0.1); box(tape, M('#2b2d31'), 0.3, 0.3, 0.47, 0, 0, 0.1);
      const strip = box(tape, M('#ffe680', { roughness: 0.5 }), 0.4, 1, 0.05, 0, -0.5, 0.3); a.tape = tape; a.strip = strip;
      // abuela: chal
      box(C.abuela.torso, M('#e8d3a8', { roughness: 0.95 }), 2.1, 0.5, 1.1, 0, 0.75, 0);
      // alcalde: banda roja y sombrero de copa
      box(a.torso, M('#e63946', { roughness: 0.6 }), 2.06, 0.35, 1.06, 0, 0.2, 0);
      const hat = new THREE.Group(); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), M('#111')); hb.position.y = 1.32; hat.add(hb); const ht = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 24), M('#111')); ht.position.y = 1.78; hat.add(ht); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24), M('#e63946')); band.position.y = 1.42; hat.add(band); a.cuello.add(hat);
      // panadero: gorro
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.55, 0.7, 20), M('#ffffff')); ch.position.y = 1.5; C.panadero.cuello.add(ch);
    }
    for (const [name, c] of Object.entries(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); arms(c, ARMS[name] ?? 1); }
    return { mode: 0, rain: 0, water: 0, gate: 0, rush: 0, machine: 0, jam: 0, clampY: 4.2, clampX: 0.6, hook: false, twist: 0, ringGlow: 0, ringHooked: false, tape: 0, splash: null, flash: 0, key: null };
  },

  apply(W, { T, P, C, grade }) {
    const st = clamp(P.mode); // 0 sol, 1 tormenta
    W.sky.uniforms.storm.value = st;
    W.cloudMat.color.set(st > 0.5 ? '#8a8f99' : '#ffffff');
    W.sun.intensity = 3.0 * (1 - st * 0.6); W.hemi.intensity = 1.1 + st * 0.2; W.stormLights.forEach((l) => (l.intensity = st > 0.5 ? 9 : 0));
    W.hemi.color.set(st > 0.5 ? '#b8c4d6' : '#fff6e8');
    W.fog.color.set(st > 0.5 ? '#7d8796' : '#dfe9f5'); W.fog.near = st > 0.5 ? 28 : 40; W.fog.far = st > 0.5 ? 110 : 150;
    W.lampGlass.forEach((g) => (g.emissiveIntensity = st > 0.5 ? 1.4 : 0.2));
    W.flash.intensity = P.flash ? 40 : 0;
    W.flags?.forEach((f, i) => (f.rotation.y = Math.sin(T * 3 + i) * 0.25));
    // máquina
    const spin = P.machine ? T * 2.2 : 0.3;
    W.gears.forEach((g, i) => (g.rotation.z = (i ? -1 : 1) * spin + (P.jam ? Math.sin(T * 60) * 0.04 : 0)));
    W.needle.rotation.z = P.jam ? -1.2 + Math.sin(T * 40) * 0.2 : -0.3 + Math.sin(T * 2) * 0.3;
    W.clamps.forEach((c, i) => { const sx = i ? 1 : -1; c.position.set(sx * P.clampX, P.clampY, 0.25); });
    W.chains.forEach((ch, i) => { const sx = i ? 1 : -1; const top = 5.0, len = Math.max(0.1, top - P.clampY - 0.1); ch.scale.y = len; ch.position.set(sx * P.clampX, P.clampY + 0.1 + len / 2, 0.25); });
    W.steam.forEach((s, i) => { const ph = ((T * 0.6 + i / 8) % 1); s.visible = !!P.machine && !P.jam; s.position.set(-1.75 + Math.sin(i) * 0.2, 6.4 + ph * 2.0, -0.6); s.scale.setScalar(0.5 + ph * 1.4); s.material.opacity = 0.6 * (1 - ph); });
    W.sparks.forEach((s, i) => { const ph = ((T * 2.5 + i / 14) % 1); s.visible = P.jam > 0.7; const a = i * 2.4; s.position.set(1.4 + Math.cos(a) * ph * 1.4, 5.2 + Math.sin(a) * ph * 0.8 - ph * ph * 1.5, 0.2 + ph * 0.4); });
    W.smoke.forEach((s, i) => { const ph = ((T * 0.45 + i / 8) % 1); s.visible = P.jam > 0; s.position.set(1.3 + Math.sin(i * 1.7) * 0.4, 5.4 + ph * 2.6, -0.2); s.scale.setScalar(0.6 + ph * 2.0); s.material.opacity = 0.55 * (1 - ph) * P.jam; });
    // agua, lluvia, compuerta
    W.water.visible = P.water > 0.01; W.water.position.y = P.water;
    W.water.material.color.set(st > 0.5 ? '#3f6f8f' : '#4f95c0');
    W.gate.position.y = clamp(P.gate) * 1.75;
    W.canal.color.set(P.rush ? '#5aa0cf' : '#4a90c2'); W.canalWater.position.y = P.rush ? -0.3 : -0.5;
    W.rain.visible = P.rain > 0;
    if (P.rain > 0) { const m = new THREE.Matrix4(); const n = Math.floor(W.rainSeeds.length * P.rain); W.rain.count = n; for (let i = 0; i < n; i++) { const [x, z, y0, sp] = W.rainSeeds[i]; const y = ((y0 - T * 14 * sp) % 12 + 12) % 12; m.makeTranslation(x, y + Math.max(0, P.water), z); W.rain.setMatrixAt(i, m); } W.rain.instanceMatrix.needsUpdate = true; }
    W.splash.forEach((s, i) => { s.visible = !!P.splash && P.splash[2] > 0.05; if (!P.splash) return; const a = (i / 10) * PI * 2, r = 0.15 + P.splash[2] * 0.35; s.position.set(P.splash[0] + Math.cos(a) * r, 1.2 + Math.sin(a) * r * 0.8, P.splash[1] - 0.05); s.scale.setScalar(0.4 + P.splash[2] * 0.6); });
    W.ringLight.intensity = (P.ringGlow || 0) * 1.6;
    W.ring.rotation.z = P.ringHooked ? 0.25 : Math.sin(T * 2) * 0.05;
    // gancho de Nico
    const n = C.nico; n.hook.visible = !!P.hook; n.brazoDer.visible = !P.hook; if (P.hook) n.hombroDer.scale.y = 1; n.hook.rotation.y = P.twist || 0;
    // cinta métrica
    const a = C.alcalde; a.tape.visible = P.tape > 0.001 || false; a.tape.scale.y = 1 / a.hombroDer.scale.y; a.strip.scale.y = 0.05 + P.tape * 3.2; a.strip.position.y = -0.37 - (0.05 + P.tape * 3.2) / 2;
    a.tape.visible = P.tape > 0.001 || !!P.holdTape;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    grade.vignette.value = 0.25 + st * 0.15;
    grade.desat.value = st * 0.12;
    const fade = clamp((T - 51.42) / 0.2);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
