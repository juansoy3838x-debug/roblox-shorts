// Historia 11: "El loro dorado" (misterio, 84.7 s). Casa con comedor de cumpleaños y cuarto de los loros,
// juguetería, calle de noche (patrulla, sin violencia) y hospital. Nada gráfico. Se entrega solo el video limpio.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, checkerTex, wall, frame } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [0.09, 0.52, 'Cuando el'], [0.58, 0.85, 'niño'], [0.92, 1.53, 'cumplió quince años,'], [1.61, 2.17, 'le pidió a su'], [2.25, 3.26, 'papá un loro dorado de'], [3.34, 3.48, 'plástico'], [3.63, 4.12, 'como regalo.'],
  [4.2, 5.24, 'Aunque su padre no entendía'], [5.31, 5.43, 'para'], [5.5, 6, 'qué lo quería,'], [6.07, 6.8, 'decidió comprárselo.'], [6.87, 7.57, 'Pero unas semanas'], [7.65, 7.84, 'después,'], [7.92, 8.29, 'descubrió'], [8.35, 9.64, 'que el loro había desaparecido.'],
  [9.71, 10.59, 'No le dio demasiada'], [10.65, 10.9, 'importancia.'], [10.97, 12.19, 'Al cumplir dieciséis años,'], [12.27, 12.47, 'su'], [12.54, 13.74, 'hijo volvió a pedirle loros de'], [13.8, 13.94, 'plástico,'], [14.21, 15.19, 'pero esta vez quería seis.'],
  [15.27, 15.34, 'Su'], [15.41, 16.2, 'papá se los compró,'], [16.27, 17.03, 'aunque poco tiempo'], [17.11, 17.32, 'después'], [17.4, 18.47, 'todos desaparecieron'], [18.54, 18.97, 'misteriosamente.'],
  [19.04, 19.05, 'A'], [19.13, 20.02, 'los diecisiete años'], [20.09, 20.3, 'pidió'], [20.37, 20.85, 'doce loros.'], [20.93, 20.97, 'A'], [21.05, 21.74, 'los dieciocho pidió'], [21.82, 22.27, 'veinticuatro.'],
  [22.34, 22.46, 'Y'], [22.68, 24.2, 'así continuó durante muchos años.'], [24.38, 25.05, 'Cada cumpleaños'], [25.13, 25.46, 'pedía el'], [25.53, 26.34, 'doble que el anterior.'],
  [26.42, 27.03, 'Su padre estaba'], [27.1, 27.66, 'cada vez'], [27.72, 27.81, 'más'], [27.88, 28.11, 'confundido.'], [28.18, 28.97, 'La habitación de'], [29.05, 29.96, 'su hijo se llenaba'], [30.03, 30.18, 'de'], [30.33, 30.41, 'loros'], [30.48, 30.58, 'de'], [30.64, 31.1, 'plástico,'],
  [31.16, 31.75, 'pero por alguna'], [31.83, 32.18, 'extraña razón'], [32.24, 33.26, 'siempre terminaban desapareciendo.'], [33.34, 34.48, 'Y el muchacho nunca quiso explicarle'], [34.54, 34.6, 'qué'], [34.66, 34.91, 'hacía'], [34.98, 35.66, 'con ellos.'],
  [35.93, 37, 'Pasaron más de diez años y'], [37.08, 37.48, 'el niño'], [37.56, 38.38, 'finalmente se convirtió'], [38.46, 38.99, 'en un adulto.'], [39.07, 39.12, 'Sin'], [39.2, 39.68, 'embargo,'], [39.75, 40.03, 'cada'], [40.11, 40.24, 'vez'], [40.31, 40.91, 'visitaba menos a'], [40.98, 41.19, 'su padre.'],
  [41.26, 43.12, 'Hasta que una noche recibió una llamada'], [43.19, 43.29, 'del'], [43.37, 43.51, 'hospital.'], [43.58, 44.22, 'Le informaron'], [44.29, 44.84, 'que su hijo'], [44.91, 45.09, 'había'], [45.16, 45.6, 'resultado'], [45.66, 46.54, 'gravemente herido durante'], [46.6, 46.75, 'un'], [46.82, 47.15, 'tiroteo'], [47.21, 47.32, 'en'], [47.4, 47.42, 'la'], [47.47, 47.67, 'calle.'],
  [47.74, 48.04, 'Desesperado,'], [48.11, 48.2, 'el'], [48.26, 48.46, 'padre'], [48.52, 48.99, 'corrió'], [49.16, 49.25, 'al'], [49.33, 49.79, 'hospital.'], [49.86, 50.52, 'Cuando llegó,'], [50.6, 51.65, 'encontró a su hijo en'], [51.72, 51.9, 'condiciones'], [52.1, 52.17, 'muy'], [52.24, 52.78, 'delicadas.'],
  [52.86, 53.48, 'El joven lo miró'], [53.56, 53.76, 'y,'], [53.84, 54.68, 'reuniendo las pocas fuerzas'], [54.75, 54.93, 'que le'], [54.99, 55.23, 'quedaban,'], [55.41, 55.47, 'le'], [55.55, 55.65, 'dijo'], [55.73, 55.79, 'con'], [55.86, 56.23, 'dificultad'], [56.29, 56.69, 'que todavía'], [56.76, 57.19, 'quería otro'], [57.26, 57.42, 'loro'], [57.58, 57.6, 'de'], [57.68, 58.12, 'plástico.'],
  [58.18, 58.47, 'Pero antes'], [58.54, 59.16, 'de poder explicar'], [59.24, 59.59, 'algo más,'], [59.66, 60.21, 'falleció.'], [60.27, 60.39, 'Su'], [60.46, 60.56, 'padre'], [60.62, 61.07, 'quedó completamente'], [61.14, 61.44, 'destrozado.'],
  [61.52, 61.78, 'Durante'], [61.86, 62.48, 'tantos años había'], [62.56, 63.29, 'querido saber por'], [63.37, 63.47, 'qué'], [63.55, 63.91, 'su hijo'], [63.99, 64.11, 'le'], [64.18, 64.5, 'pedía'], [64.56, 64.92, 'aquellos'], [64.99, 65.23, 'extraños'], [65.31, 65.72, 'regalos,'], [65.8, 66.23, 'pero ahora'], [66.3, 66.58, 'jamás'], [66.65, 67.48, 'podría preguntárselo.'],
  [67.62, 67.87, 'Mientras'], [67.94, 68.37, 'permanecía'], [68.44, 69, 'junto a la cama,'], [69.08, 69.84, 'comenzó a recordar'], [69.92, 70.75, 'todos los loros'], [70.83, 70.98, 'de'], [71.05, 71.51, 'plástico'], [71.57, 71.69, 'que'], [71.76, 72.2, 'había comprado'], [72.27, 72.53, 'desde'], [72.61, 72.65, 'que'], [72.71, 72.96, 'su'], [73.04, 73.45, 'hijo tenía'], [73.63, 74.12, 'quince años.'],
  [74.2, 74.61, 'Entonces recordó'], [74.68, 74.72, 'un'], [74.79, 75.08, 'pequeño'], [75.15, 75.36, 'detalle'], [75.44, 75.69, 'que había'], [75.76, 76.02, 'pasado'], [76.1, 76.29, 'por alto.'], [76.37, 76.41, 'De'], [76.49, 76.66, 'repente,'], [76.73, 76.87, 'todas'], [76.93, 77, 'las'], [77.08, 77.44, 'piezas'], [77.52, 78.52, 'comenzaron a encajar.'],
  [78.6, 78.69, 'Y'], [78.78, 80.55, 'cuando comprendió lo que realmente había'], [80.62, 80.96, 'ocurrido,'], [81.04, 81.54, 'se derrumbó'], [81.62, 81.69, 'por'], [81.76, 81.99, 'completo.'],
  [82.07, 82.1, '¿Tú,'], [82.18, 82.32, 'que'], [82.4, 82.66, 'eres tan'], [82.74, 83.09, 'inteligente,'], [83.17, 83.28, 'sabes'], [83.36, 83.43, 'cuál'], [83.5, 83.76, 'era'], [83.84, 84.5, 'la verdad?'],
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
function grassTex() { const rnd = mulberry32(5); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6cb35a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? '#5fa34e' : '#7cc468'; g.fillRect(rnd() * w, rnd() * h, 2, 5); } }, { repeat: true }); }
function asphaltTex() { const rnd = mulberry32(8); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, { repeat: true }); }
function pavingTex(c = '#d8cfc0') { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, { repeat: true }); }
const textTex = (txt, bg, fg, { w = 512, h = 128, font = 'bold 80px Arial' } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
function bannerTex() {
  return canvasTex(768, 160, (g, w, h) => {
    const cols = ['#ff6b8b', '#ffd23f', '#4fc3f7', '#7ed957', '#b07cff'];
    for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 5]; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 42); g.fill(); }
    g.fillStyle = '#ffffff'; g.strokeStyle = '#e4352e'; g.lineWidth = 8; g.font = 'bold 76px Arial'; g.textAlign = 'center'; g.strokeText('¡FELIZ CUMPLE!', w / 2, 120); g.fillText('¡FELIZ CUMPLE!', w / 2, 120);
  });
}
function plaqueTex(n) { return canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#fff7e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb703'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#e4352e'; g.font = 'bold 66px Arial'; g.textAlign = 'center'; g.fillText(String(n), w / 2, 72); }); }
function heartTex(flat) {
  const t = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#04140c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,0.15)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = '#5bff9a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 70);
    if (!flat) for (const x0 of [0, 128]) { g.lineTo(x0 + 50, 70); g.lineTo(x0 + 58, 60); g.lineTo(x0 + 64, 20); g.lineTo(x0 + 72, 105); g.lineTo(x0 + 80, 70); g.lineTo(x0 + 128, 70); }
    else g.lineTo(w, 70);
    g.stroke();
  }, { repeat: true });
  return t;
}
function familyPhoto(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9fd3ff'); sky.addColorStop(1, '#fde7c4'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8fd17a'; g.fillRect(0, h * 0.72, w, h);
  const person = (x, shirt, hair, size) => { g.fillStyle = shirt; g.fillRect(x - 22 * size, 130 - 40 * size, 44 * size, 70 * size); g.fillStyle = '#f2c9a6'; g.beginPath(); g.arc(x, 120 - 46 * size, 18 * size, 0, PI * 2); g.fill(); g.fillStyle = hair; g.fillRect(x - 19 * size, 120 - 66 * size, 38 * size, 14 * size); g.fillStyle = '#222'; g.fillRect(x - 7 * size, 120 - 50 * size, 3, 3); g.fillRect(x + 4 * size, 120 - 50 * size, 3, 3); };
  person(90, '#6a8caf', '#3b2a1e', 1.15); person(170, '#ff8c42', '#5a3720', 0.85);
  g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(196, 84, 9, 0, PI * 2); g.fill();
}
function posterTex(kind) {
  return canvasTex(128, 176, (g, w, h) => {
    if (kind === 0) { g.fillStyle = '#1d3557'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; for (let i = 0; i < 14; i++) g.fillRect((i * 37) % w, (i * 53) % h, 3, 3); g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(64, 30); g.lineTo(84, 110); g.lineTo(44, 110); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('SPACE', 64, 150); }
    else { g.fillStyle = '#2a9d8f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4a261'; g.beginPath(); g.arc(64, 70, 34, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('GOAL!', 64, 150); }
  });
}

// ---------------------------------------------------------------- el loro dorado de plástico
let GOLD = null;
const PARROT_GEO = {};
function parrotMats() {
  if (GOLD) return GOLD;
  GOLD = {
    body: new THREE.MeshStandardMaterial({ color: '#ffc93c', metalness: 0.35, roughness: 0.25, emissive: '#7a5200', emissiveIntensity: 0.35 }),
    beak: new THREE.MeshStandardMaterial({ color: '#e8891c', metalness: 0.3, roughness: 0.3 }),
    eye: new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.2 }),
  };
  PARROT_GEO.sphere = new THREE.SphereGeometry(1, 16, 12);
  PARROT_GEO.cone = new THREE.ConeGeometry(1, 1, 10);
  PARROT_GEO.box = new THREE.BoxGeometry(1, 1, 1);
  PARROT_GEO.disc = new THREE.CylinderGeometry(1, 1, 1, 16);
  return GOLD;
}
/** Loro de juguete dorado (~0.36 de alto con s = 1), base en y = 0, mira hacia +z. */
function makeParrot(s = 1, shadow = true) {
  const m = parrotMats(), G = PARROT_GEO, g = new THREE.Group();
  const add = (geo, mat, sc, pos, rot = [0, 0, 0]) => { const o = new THREE.Mesh(geo, mat); o.scale.set(...sc); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = shadow; g.add(o); return o; };
  add(G.disc, m.body, [0.075, 0.02, 0.075], [0, 0.01, 0]);
  add(G.sphere, m.body, [0.085, 0.12, 0.085], [0, 0.14, 0]);
  add(G.sphere, m.body, [0.066, 0.066, 0.066], [0, 0.275, 0.015]);
  add(G.cone, m.beak, [0.026, 0.06, 0.026], [0, 0.255, 0.085], [PI / 2 + 0.55, 0, 0]);
  add(G.cone, m.body, [0.022, 0.07, 0.022], [0, 0.35, -0.01], [-0.35, 0, 0]);
  for (const sx of [-1, 1]) {
    add(G.sphere, m.eye, [0.013, 0.013, 0.013], [sx * 0.038, 0.29, 0.06]);
    add(G.box, m.body, [0.03, 0.15, 0.1], [sx * 0.082, 0.14, -0.01], [0.25, 0, sx * 0.12]);
  }
  add(G.box, m.body, [0.065, 0.15, 0.025], [0, 0.05, -0.085], [-0.65, 0, 0]);
  g.scale.setScalar(s);
  return g;
}

// ---------------------------------------------------------------- escenario
// Casa: x -7..7, z -4..4. Comedor/sala x -7..1; cuarto del hijo x 1..7. Jardín z 4..8, calle z 9..15.
// Juguetería (interior): x 40..50, z -4..4. Hospital: cuarto x -40..-32, z -4..3; fachada en z = 26 (x -44..-28).
// Patrulla de policía en la calle, x 22..30.
const H = 3.0;
const FRONT_DOOR = [-4.2, -3.2];
const HALL_DOOR = [-0.6, 0.6];
const TABLE = { x: -3.5, z: -1.0, top: 0.8 };
const KID_CHAIR = [-3.5, -2.25];
const DAD_CHAIR = [-1.85, -1.0];
const ARMCHAIR = [-5.5, 2.3];
const SHELF = { x: 3.65, z: -3.72, rows: [0.86, 1.36, 1.86, 2.36] };
const BED = { x: 6.0, z: -1.6 };
const DESK = [1.55, 2.6];
const STORE = { x0: 40, x1: 50 };
const HOSP = { bedX: -36.5, top: 0.72, headZ: -3.65 };

function tree(scene, x, z, s = 1) {
  box(scene, M('#7a5232'), 0.4 * s, 2.4 * s, 0.4 * s, x, 1.2 * s, z);
  const lm = M('#58b04a', { flatShading: true });
  for (const [dx, dy, dz, r] of [[0, 3.0, 0, 1.2], [0.6, 2.6, 0.3, 0.8], [-0.6, 2.7, -0.2, 0.9], [0.1, 3.7, -0.1, 0.8]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), lm); b.position.set(x + dx * s, dy * s, z + dz * s); b.castShadow = true; scene.add(b); }
}
function plant(scene, x, z, s = 1) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.14 * s, 0.32 * s, 14), M('#c8724a')); pot.position.set(x, 0.16 * s, z); pot.castShadow = true; scene.add(pot);
  const lm = M('#3f9a4a', { flatShading: true });
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.6 * s, 5), lm); l.position.set(x + Math.cos(i) * 0.06 * s, 0.55 * s, z + Math.sin(i) * 0.06 * s); l.rotation.set(Math.sin(i * 2) * 0.5, 0, Math.cos(i * 2) * 0.5); l.castShadow = true; scene.add(l); }
}
function makeHouseBox(scene, x, z, w, d, h, wallC, roofCol) {
  box(scene, M(wallC), w, h, d, x, h / 2, z);
  for (const s of [-1, 1]) { const r = box(scene, M(roofCol, { roughness: 0.6 }), w + 0.6, 0.18, d / 2 + 0.6, x, h + 0.8, z + s * (d / 4)); r.rotation.x = s * 0.6; }
  box(scene, M('#6b3e22'), 0.9, 1.8, 0.1, x, 0.9, z - d / 2 - 0.02);
  for (const dx of [-w * 0.28, w * 0.28]) box(scene, E('#ffe7a8', 0), 0.8, 0.8, 0.05, x + dx, h * 0.6, z - d / 2 - 0.03);
}
function chair(scene, x, z, ry, col, L) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const m = M(col, { roughness: 0.6 });
  box(g, m, 0.62, 0.07, 0.6, 0, 0.47, 0, L); box(g, m, 0.62, 0.75, 0.07, 0, 0.85, -0.28);
  for (const [dx, dz] of [[-0.27, -0.26], [0.27, -0.26], [-0.27, 0.26], [0.27, 0.26]]) box(g, m, 0.06, 0.47, 0.06, dx, 0.235, dz);
  return g;
}

function build(scene) {
  const colliders = [];
  const W = { colliders, lamps: [], dust: [] };
  const rnd = mulberry32(77);
  const L = { label: 'mueble', colliders };
  parrotMats();

  // cielo día / atardecer / noche
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { mode: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float mode; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 dLo = vec3(0.86,0.93,1.0), dHi = vec3(0.35,0.62,0.95);
      vec3 sLo = vec3(1.0,0.62,0.42), sHi = vec3(0.45,0.36,0.72);
      vec3 nLo = vec3(0.08,0.09,0.18), nHi = vec3(0.01,0.015,0.05);
      vec3 lo = mode < 1. ? mix(dLo, sLo, mode) : mix(sLo, nLo, mode - 1.);
      vec3 hi = mode < 1. ? mix(dHi, sHi, mode) : mix(sHi, nHi, mode - 1.);
      gl_FragColor = vec4(mix(lo, hi, pow(h, 0.6)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  const sp = []; for (let i = 0; i < 600; i++) { const a = rnd() * PI * 2, e = 0.15 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })); scene.add(W.stars);
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  for (let i = 0; i < 14; i++) { const c = new THREE.Group(); const a = rnd() * PI * 2, r = 70 + rnd() * 70; c.position.set(Math.cos(a) * r, 30 + rnd() * 12, Math.sin(a) * r); for (let k = 0; k < 4; k++) box(c, M('#ffffff', { roughness: 1 }), 6 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false }); W.clouds.add(c); }
  scene.fog = new THREE.Fog('#dfe9f5', 40, 170); W.fog = scene.fog;

  W.hemi = new THREE.HemisphereLight('#fff6e8', '#6b8a5a', 1.1); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.0); W.sun.position.set(-14, 22, 18); W.sun.target.position.set(2, 0, 4);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 110 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);

  // ------------------------------------------------ exteriores
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, texMat(asphaltTex(), 40, 3, { roughness: 0.9 }), 110, 0.04, 6, 0, 0.02, 12, { cast: false });
  for (let x = -54; x < 54; x += 3) box(scene, E('#f6f0d0', 0.2), 1.4, 0.01, 0.15, x, 0.045, 12, { cast: false });
  for (const z of [8.6, 15.4]) box(scene, texMat(pavingTex(), 55, 1, { roughness: 0.85 }), 110, 0.08, 1.2, 0, 0.04, z, { cast: false });
  box(scene, texMat(pavingTex('#e8d9c0'), 1, 3, { roughness: 0.85 }), 1.1, 0.05, 4, -3.7, 0.025, 6, { cast: false });
  const fenceM = M('#fbfbf6', { roughness: 0.6 });
  for (let x = -7.5; x <= 7.5; x += 0.32) { if (x > -4.4 && x < -3.0) continue; box(scene, fenceM, 0.12, 0.9, 0.06, x, 0.45, 8); }
  for (const y of [0.3, 0.7]) { box(scene, fenceM, 3.2, 0.07, 0.04, -5.9, y, 7.98); box(scene, fenceM, 10.5, 0.07, 0.04, 2.25, y, 7.98); }
  const flowerCols = ['#ff6b8b', '#ffd23f', '#b07cff', '#ffffff', '#ff9f43'];
  for (const [x0, x1] of [[-6.8, -4.6], [-2.8, 6.8]]) { box(scene, M('#7a4f33', { roughness: 1 }), x1 - x0, 0.12, 0.8, (x0 + x1) / 2, 0.06, 4.6, { cast: false }); for (let x = x0 + 0.15; x < x1; x += 0.28) { box(scene, M('#3f9a4a'), 0.05, 0.3, 0.05, x, 0.25, 4.6 + (rnd() - 0.5) * 0.4); const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), M(flowerCols[Math.floor(rnd() * 5)])); f.position.set(x, 0.42, 4.6 + (rnd() - 0.5) * 0.4); scene.add(f); } }
  box(scene, M('#6b4a30'), 0.1, 1.0, 0.1, -2.2, 0.5, 8.4); box(scene, M('#3d7be0', { roughness: 0.4 }), 0.35, 0.3, 0.5, -2.2, 1.1, 8.4);
  tree(scene, 5.5, 6.3, 1.0); tree(scene, -9.5, 2, 1.2); tree(scene, 10, -3, 1.3); tree(scene, 9, 16.8, 1.1); tree(scene, -12, 16.8, 1.0); tree(scene, 33, 16.8, 1.0);
  [[-14, 20, '#ffd6e0', '#c0392b'], [-6, 20, '#d9f2c4', '#2c3e50'], [2, 20, '#fff1b8', '#8e44ad'], [16, 20, '#cfe8ff', '#d35400'], [24, 20, '#ffe3c2', '#16a085'], [-18, 2, '#f7d9c4', '#34495e'], [16, 0, '#e6d3f5', '#27ae60']].forEach(([x, z, wc, rc]) => makeHouseBox(scene, x, z, 5, 4, 3.2, wc, rc));
  for (const x of [-30, -20, -8, 6, 20, 32]) {
    box(scene, M('#2b2d31', { metalness: 0.5 }), 0.12, 4, 0.12, x, 2, 9.2);
    const bulb = E('#fff3c4', 0); box(scene, bulb, 0.4, 0.2, 0.4, x, 4.05, 9.2, { cast: false });
    const l = new THREE.PointLight('#ffcf8a', 0, 14, 1.4); l.position.set(x, 3.8, 9.2); scene.add(l); W.lamps.push([l, bulb]);
  }

  // ------------------------------------------------ la casa
  const wp = {
    living: (w, h) => texMat(wallpaperTex('#f6ead2', '#ead6b0', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    room: (w, h) => texMat(wallpaperTex('#cfe3ff', '#ffffff', 'stars'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    out: () => M('#f6d8a8', { roughness: 0.9 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  const WIN = (a, b, y0 = 1.0, y1 = 2.2) => ({ a, b, y0, y1 });
  wall(scene, 'x', -4, -7, 1, opt(wp.living, wp.out));
  wall(scene, 'x', -4, 1, 7, opt(wp.room, wp.out));
  wall(scene, 'x', 4, -7, 1, opt(wp.out, wp.living, [{ a: FRONT_DOOR[0], b: FRONT_DOOR[1], y0: 0, y1: 2.2 }, WIN(-1.6, 0.0)]));
  wall(scene, 'x', 4, 1, 7, opt(wp.out, wp.room, [WIN(3.4, 5.2)]));
  wall(scene, 'z', -7, -4, 4, opt(wp.living, wp.out, [WIN(0.8, 2.8)]));
  wall(scene, 'z', 7, -4, 4, opt(wp.out, wp.room, [WIN(1.0, 2.6)]));
  wall(scene, 'z', 1, -4, 4, opt(wp.room, wp.living, [{ a: HALL_DOOR[0], b: HALL_DOOR[1], y0: 0, y1: 2.2 }]));
  box(scene, texMat(woodTex('#b98a5e', 4), 8, 4, { roughness: 0.6 }), 8, 0.1, 8, -3, -0.03, 0, { cast: false });
  box(scene, texMat(woodTex('#c9a27a', 6), 6, 4, { roughness: 0.6 }), 6, 0.1, 8, 4, -0.03, 0, { cast: false });
  box(scene, M('#fbf7f0', { roughness: 0.95 }), 14.4, 0.12, 8.4, 0, H + 0.06, 0);
  for (const s of [-1, 1]) { const r = box(scene, M('#7a8fb0', { roughness: 0.6 }), 15.2, 0.2, 5.0, 0, H + 0.95, s * 2.15); r.rotation.x = s * 0.42; }
  const gable = new THREE.Shape(); gable.moveTo(-4.3, 0); gable.lineTo(4.3, 0); gable.lineTo(0, 1.85); gable.closePath();
  for (const x of [-7.02, 7.02]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M('#f6d8a8')); gm.rotation.y = x < 0 ? -PI / 2 : PI / 2; gm.position.set(x, H, 0); scene.add(gm); }
  W.glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, roughness: 0.05, emissive: '#ffcf8a', emissiveIntensity: 0, depthWrite: false });
  for (const [x, z, w, ry] of [[-0.8, 4.0, 1.6, 0], [4.3, 4.0, 1.8, 0], [-7, 1.8, 2.0, PI / 2], [7, 1.8, 1.6, PI / 2]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), W.glass); g.position.set(x, 1.6, z); g.rotation.y = ry; scene.add(g); }
  W.door = new THREE.Group(); W.door.position.set(FRONT_DOOR[0], 0, 3.93); scene.add(W.door);
  box(W.door, M('#2e86de', { roughness: 0.5 }), 1.0, 2.18, 0.07, 0.5, 1.09, 0); box(W.door, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.08, 0.12, 0.85, 1.05, 0.02);
  box(scene, M('#c9c2b6'), 1.6, 0.14, 0.8, -3.7, 0.07, 4.45, { cast: false });
  W.porch = new THREE.PointLight('#ffcf8a', 0, 7, 1.5); W.porch.position.set(-3.7, 2.5, 4.6); scene.add(W.porch);

  // comedor: mesa, sillas, pastel, globos y banderín
  const tableM = M('#8a5a3a', { roughness: 0.5 });
  box(scene, tableM, 2.6, 0.08, 1.5, TABLE.x, TABLE.top - 0.04, TABLE.z, L);
  for (const [dx, dz] of [[-1.2, -0.65], [1.2, -0.65], [-1.2, 0.65], [1.2, 0.65]]) box(scene, tableM, 0.08, TABLE.top - 0.08, 0.08, TABLE.x + dx, (TABLE.top - 0.08) / 2, TABLE.z + dz);
  box(scene, M('#fdfdfd', { roughness: 0.9 }), 2.4, 0.01, 1.3, TABLE.x, TABLE.top + 0.003, TABLE.z, { cast: false });
  chair(scene, KID_CHAIR[0], KID_CHAIR[1] - 0.05, 0, '#c0392b', L);
  chair(scene, DAD_CHAIR[0] + 0.05, DAD_CHAIR[1], -PI / 2, '#c0392b', L);
  W.cake = new THREE.Group(); W.cake.position.set(TABLE.x, TABLE.top, TABLE.z); scene.add(W.cake);
  { const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28), M('#ffd1dc', { roughness: 0.6 })); c1.position.y = 0.12; c1.castShadow = true; W.cake.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 28), M('#ffffff', { roughness: 0.6 })); c2.position.y = 0.29; W.cake.add(c2);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 28), M('#e8e8e8')); plate.position.y = 0.01; W.cake.add(plate);
    for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M(flowerCols[i % 5])); b.position.set(Math.cos(i * 0.63) * 0.29, 0.21, Math.sin(i * 0.63) * 0.29); W.cake.add(b); }
    W.flames = [];
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const cx = Math.cos(a) * 0.13, cz = Math.sin(a) * 0.13; box(W.cake, M(['#4fc3f7', '#ff6b8b', '#7ed957'][i % 3]), 0.025, 0.14, 0.025, cx, 0.43, cz); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), E('#ffb347', 2.5)); fl.scale.y = 1.6; fl.position.set(cx, 0.52, cz); W.cake.add(fl); W.flames.push(fl); }
    W.ageTex = { 15: plaqueTex(15), 16: plaqueTex(16), 17: plaqueTex(17), 18: plaqueTex(18) };
    W.plaqueMat = new THREE.MeshBasicMaterial({ map: W.ageTex[15], toneMapped: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), W.plaqueMat); pl.position.set(0, 0.47, 0.12); W.cake.add(pl);
    W.candleLight = new THREE.PointLight('#ffb347', 0, 3, 1.5); W.candleLight.position.set(0, 0.7, 0.2); W.cake.add(W.candleLight); }
  W.party = new THREE.Group(); scene.add(W.party);
  { const ban = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.54), new THREE.MeshStandardMaterial({ map: bannerTex(), transparent: true, roughness: 0.8 })); ban.position.set(TABLE.x, 2.45, -3.9); W.party.add(ban);
    const bc = ['#ff6b8b', '#ffd23f', '#4fc3f7', '#7ed957', '#b07cff', '#ff9f43'];
    [[-5.6, 2.1, -3.5], [-5.2, 1.85, -3.3], [-1.6, 2.15, -3.5], [-1.2, 1.9, -3.2], [-6.4, 2.0, 0.2], [-0.4, 2.0, -1.4]].forEach(([x, y, z], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), new THREE.MeshStandardMaterial({ color: bc[i % 6], roughness: 0.25 })); b.scale.y = 1.2; b.position.set(x, y, z); b.castShadow = true; W.party.add(b);
      box(W.party, M('#ffffff'), 0.01, y - 0.25, 0.01, x, (y - 0.25) / 2, z, { cast: false });
    });
    for (let i = 0; i < 40; i++) { const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshBasicMaterial({ color: bc[i % 6], side: THREE.DoubleSide })); cf.rotation.set(-PI / 2, 0, rnd() * 3); cf.position.set(TABLE.x + (rnd() - 0.5) * 2.3, TABLE.top + 0.012, TABLE.z + (rnd() - 0.5) * 1.2); W.party.add(cf); } }
  // regalo (caja con tapa)
  W.gift = new THREE.Group(); scene.add(W.gift);
  box(W.gift, M('#e63946', { roughness: 0.5 }), 0.42, 0.34, 0.42, 0, 0.17, 0);
  box(W.gift, M('#ffd23f', { roughness: 0.4 }), 0.07, 0.345, 0.425, 0, 0.17, 0, { cast: false });
  W.giftLid = new THREE.Group(); W.gift.add(W.giftLid); W.giftLid.position.y = 0.34;
  box(W.giftLid, M('#e63946', { roughness: 0.5 }), 0.46, 0.07, 0.46, 0, 0.035, 0); box(W.giftLid, M('#ffd23f', { roughness: 0.4 }), 0.07, 0.075, 0.465, 0, 0.035, 0);
  for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), M('#ffd23f')); bow.position.set(s * 0.05, 0.11, 0); bow.rotation.y = PI / 2; W.giftLid.add(bow); }

  // sala: sillón, mesita con teléfono, lámpara, librero, plantas, foto
  const chairM = M('#5a7d9a', { roughness: 0.95 });
  W.armchair = new THREE.Group(); W.armchair.position.set(ARMCHAIR[0], 0, ARMCHAIR[1]); W.armchair.rotation.y = PI; scene.add(W.armchair);
  box(W.armchair, chairM, 1.2, 0.45, 0.95, 0, 0.32, 0, L); box(W.armchair, chairM, 1.2, 0.9, 0.25, 0, 0.85, -0.42); for (const s of [-1, 1]) box(W.armchair, chairM, 0.22, 0.65, 0.95, s * 0.6, 0.45, 0);
  box(scene, M('#7a5232', { roughness: 0.5 }), 0.55, 0.6, 0.55, ARMCHAIR[0] - 1.0, 0.3, ARMCHAIR[1], L);
  W.phone = new THREE.Group(); W.phone.position.set(ARMCHAIR[0] - 1.0, 0.6, ARMCHAIR[1] - 0.05); scene.add(W.phone);
  box(W.phone, M('#111', { roughness: 0.3 }), 0.1, 0.02, 0.2, 0, 0.01, 0); W.phoneScreen = E('#8fd3ff', 0); box(W.phone, W.phoneScreen, 0.085, 0.004, 0.17, 0, 0.022, 0, { cast: false });
  W.phoneLight = new THREE.PointLight('#8fd3ff', 0, 2.5, 1.5); W.phoneLight.position.set(0, 0.25, 0); W.phone.add(W.phoneLight);
  box(scene, M('#2b2d31', { metalness: 0.5 }), 0.06, 1.7, 0.06, -6.5, 0.85, 3.4); { const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.35, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#fff2d6', emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.DoubleSide })); shade.position.set(-6.5, 1.8, 3.4); scene.add(shade); W.shade = shade.material; }
  W.floorLamp = new THREE.PointLight('#ffd6a0', 0, 8, 1.4); W.floorLamp.position.set(-6.5, 1.7, 3.3); scene.add(W.floorLamp);
  box(scene, M('#7a5232'), 0.4, 2.2, 1.6, -6.75, 1.1, -2.2, L);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) box(scene, M(['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#8e44ad'][(i + k) % 5]), 0.25, 0.32, 0.1, -6.6, 0.45 + i * 0.5, -2.8 + k * 0.22, { cast: false });
  plant(scene, -6.5, -0.4, 1.3); plant(scene, 0.4, -3.4, 1.2); plant(scene, -1.9, 3.5, 1.0);
  box(scene, texMat(rugTex('#3d7be0', '#1d3557', '#ffd23f'), 1, 1, { roughness: 1 }), 2.6, 0.012, 2.0, ARMCHAIR[0], 0.006, ARMCHAIR[1] - 0.4, { cast: false });
  frame(scene, 0.91, 1.8, 2.4, -PI / 2, 0.9, 0.62, familyPhoto, '#d9b44a');

  // cuarto del hijo: repisas de loros, cama, escritorio, posters
  const shelfM = M('#f4f1e8', { roughness: 0.6 });
  for (const y of SHELF.rows) box(scene, shelfM, 2.8, 0.05, 0.36, SHELF.x, y - 0.025, SHELF.z + 0.02, L);
  for (const dx of [-1.42, 1.42]) box(scene, shelfM, 0.05, 2.0, 0.36, SHELF.x + dx, 1.45, SHELF.z + 0.02);
  W.dustMat = new THREE.MeshBasicMaterial({ color: '#7d705c', transparent: true, opacity: 0.9, depthWrite: false });
  const ring = new THREE.RingGeometry(0.05, 0.1, 24);
  W.slots = [];
  for (const r of [1, 2, 0, 3]) { const cols = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => Math.abs(a - 3.5) - Math.abs(b - 3.5) || a - b); for (const c of cols) W.slots.push([SHELF.x - 1.12 + c * 0.32, SHELF.rows[r], SHELF.z + 0.02, 0]); }
  W.slots.forEach(([x, y, z]) => { const d = new THREE.Mesh(ring, W.dustMat); d.rotation.x = -PI / 2; d.position.set(x, y + 0.004, z); d.visible = false; scene.add(d); W.dust.push(d); });
  // cama
  box(scene, M('#7a5232', { roughness: 0.5 }), 1.7, 0.4, 2.8, BED.x, 0.2, BED.z, L);
  box(scene, M('#7a5232', { roughness: 0.5 }), 1.7, 1.0, 0.1, BED.x, 0.5, BED.z - 1.42);
  box(scene, M('#ffffff', { roughness: 0.9 }), 1.6, 0.2, 2.7, BED.x, 0.5, BED.z);
  box(scene, M('#3d7be0', { roughness: 0.95 }), 1.66, 0.06, 1.8, BED.x, 0.62, BED.z + 0.45, { cast: false });
  box(scene, M('#ffffff', { roughness: 0.9 }), 0.9, 0.14, 0.4, BED.x, 0.67, BED.z - 1.1);
  // escritorio + lámpara + laptop
  box(scene, M('#f4f1e8', { roughness: 0.5 }), 0.8, 0.05, 1.5, DESK[0], 0.75, DESK[1], L);
  for (const dz of [-0.68, 0.68]) box(scene, M('#f4f1e8'), 0.75, 0.75, 0.05, DESK[0], 0.375, DESK[1] + dz);
  box(scene, M('#2b2d31', { metalness: 0.4 }), 0.35, 0.02, 0.5, DESK[0] - 0.1, 0.785, DESK[1] - 0.25); { const scr = box(scene, E('#4fa3ff', 0.5), 0.02, 0.32, 0.48, DESK[0] - 0.28, 0.95, DESK[1] - 0.25); scr.rotation.z = -0.25; }
  box(scene, M('#2b2d31'), 0.04, 0.45, 0.04, DESK[0] - 0.2, 1.0, DESK[1] + 0.45);
  W.deskLamp = new THREE.PointLight('#ffe0b0', 0, 3, 1.5); W.deskLamp.position.set(DESK[0] - 0.1, 1.15, DESK[1] + 0.35); scene.add(W.deskLamp);
  box(scene, E('#ffe0b0', 0.8), 0.16, 0.1, 0.16, DESK[0] - 0.12, 1.22, DESK[1] + 0.4, { cast: false });
  chair(scene, DESK[0] + 0.7, DESK[1], -PI / 2, '#2e86de', L);
  for (const [z, k] of [[-0.2, 0], [1.3, 1]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.85), new THREE.MeshStandardMaterial({ map: posterTex(k), roughness: 0.8 })); p.position.set(6.91, 1.9, z); p.rotation.y = -PI / 2; scene.add(p); }
  box(scene, texMat(rugTex('#ff9f43', '#b5651d', '#fff3c4'), 1, 1, { roughness: 1 }), 2.4, 0.012, 1.8, 3.6, 0.006, 0.4, { cast: false });
  plant(scene, 6.5, 3.4, 1.1);
  // pool de loros (casa)
  W.parrots = []; for (let i = 0; i < 64; i++) { const p = makeParrot(0.85, i < 40); p.visible = false; scene.add(p); W.parrots.push(p); }
  W.roomSpots = [];
  { const r2 = mulberry32(9); let n = 0;
    while (W.roomSpots.length < 34 && n < 3000) { n++; const x = 1.4 + r2() * 4.0, z = -3.3 + r2() * 6.9;
      if (x > BED.x - 1.0 && z < BED.z + 1.5) continue; if (x < DESK[0] + 1.1 && z > DESK[1] - 0.9) continue;
      if (W.roomSpots.some(([a, , c]) => Math.hypot(a - x, c - z) < 0.3)) continue; W.roomSpots.push([x, 0, z, r2() * PI * 2]); } }
  for (const [x, z] of [[BED.x - 0.4, BED.z + 0.2], [BED.x + 0.3, BED.z + 0.6], [BED.x - 0.2, BED.z + 1.0], [DESK[0], DESK[1] + 0.1]]) W.roomSpots.unshift([x, x > 3 ? 0.65 : 0.775, z, 1.2]);
  W.tableSlots = [];
  for (let layer = 0; layer < 2; layer++) for (const z of [-0.42, -0.66, -1.34, -1.58]) for (let c = 0; c < 9; c++) {
    const x = TABLE.x - 1.12 + c * 0.28; if (Math.abs(x - TABLE.x) < 0.45 && Math.abs(z - TABLE.z) < 0.45) continue;
    W.tableSlots.push([x + (layer ? 0.14 : 0), TABLE.top + layer * 0.31, z, 0, layer, Math.abs(x - TABLE.x)]);
  }
  W.tableSlots.sort((a, b) => a[4] - b[4] || b[2] - a[2] || a[5] - b[5]);

  // ------------------------------------------------ juguetería
  const sx = (STORE.x0 + STORE.x1) / 2;
  const storeWall = () => texMat(wallpaperTex('#fff1b8', '#ffe07a', 'stripes'), 6, 2, { roughness: 0.9 });
  const sopt = (pos, neg, openings = []) => ({ H: 3.2, matPos: pos, matNeg: neg, openings, colliders });
  wall(scene, 'x', -4, STORE.x0, STORE.x1, sopt(storeWall, () => M('#ff9f43')));
  wall(scene, 'x', 4, STORE.x0, STORE.x1, sopt(() => M('#ff9f43'), storeWall, [WIN(41.0, 44.0, 0.6, 2.4), { a: 46, b: 47.6, y0: 0, y1: 2.4 }]));
  wall(scene, 'z', STORE.x0, -4, 4, sopt(storeWall, () => M('#ff9f43')));
  wall(scene, 'z', STORE.x1, -4, 4, sopt(() => M('#ff9f43'), storeWall));
  box(scene, texMat(checkerTex('#fdfdfd', '#a8d8ea'), 10, 8, { roughness: 0.5 }), 10, 0.1, 8, sx, -0.03, 0, { cast: false });
  box(scene, M('#fffaf0'), 10.3, 0.12, 8.3, sx, 3.26, 0);
  const unit = (x0, w) => { box(scene, M('#f25f5c', { roughness: 0.6 }), w, 2.4, 0.12, x0 + w / 2, 1.2, -3.86, L); for (const y of [0.4, 0.95, 1.5, 2.05]) box(scene, M('#ffffff'), w, 0.05, 0.5, x0 + w / 2, y, -3.6); };
  unit(40.6, 2.6); unit(43.6, 2.8); unit(46.8, 2.6);
  const toyCols = ['#e63946', '#2e86de', '#7ed957', '#ffd23f', '#b07cff', '#ff9f43'];
  for (const [x0, w] of [[40.6, 2.6], [46.8, 2.6]]) for (const y of [0.4, 0.95, 1.5, 2.05]) for (let x = x0 + 0.2; x < x0 + w - 0.15; x += 0.4) {
    const k = Math.floor(rnd() * 3), col = toyCols[Math.floor(rnd() * 6)];
    if (k === 0) box(scene, M(col, { roughness: 0.5 }), 0.3, 0.38, 0.3, x, y + 0.19, -3.6, { cast: false });
    else if (k === 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), M(col, { roughness: 0.3 })); b.position.set(x, y + 0.15, -3.55); scene.add(b); }
    else { const bear = new THREE.Group(); bear.position.set(x, y, -3.55); scene.add(bear); const bm = M('#a0673c', { roughness: 1 }); for (const [r, yy] of [[0.13, 0.13], [0.1, 0.32]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), bm); s.position.y = yy; bear.add(s); } for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), bm); e.position.set(s * 0.07, 0.41, 0); bear.add(e); } }
  }
  W.storeParrots = [];
  for (const y of [0.95, 1.5, 2.05]) for (let i = 0; i < 7; i++) { const p = makeParrot(1.0, false); p.position.set(43.85 + i * 0.38, y, -3.55); scene.add(p); W.storeParrots.push(p); }
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshBasicMaterial({ map: textTex('LOROS DORADOS', '#1d3557', '#ffd23f', { w: 640, h: 110, font: 'bold 70px Arial' }), toneMapped: false })); s.position.set(45.0, 2.75, -3.78); scene.add(s);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshBasicMaterial({ map: textTex('$9.99', '#ffe14d', '#c0182b', { w: 128, h: 60, font: 'bold 40px Arial' }), toneMapped: false })); tag.position.set(45.0, 0.9, -3.34); scene.add(tag);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.8), new THREE.MeshBasicMaterial({ map: textTex('JUGUETERÍA', '#e63946', '#ffffff', { w: 640, h: 128, font: 'bold 84px Arial' }), toneMapped: false })); sign.position.set(sx, 2.75, 4.1); scene.add(sign); }
  box(scene, M('#2e86de', { roughness: 0.5 }), 2.2, 1.0, 0.8, 47.8, 0.5, 1.6, L); box(scene, M('#ffffff'), 2.3, 0.05, 0.9, 47.8, 1.02, 1.6);
  box(scene, M('#2b2d31'), 0.45, 0.3, 0.35, 48.4, 1.2, 1.7); box(scene, E('#7ef0a8', 0.8), 0.3, 0.12, 0.02, 48.4, 1.32, 1.52, { cast: false });
  for (const [x, z] of [[41.0, 2.8], [49.4, -1.5]]) { const big = makeParrot(2.4, true); big.position.set(x, 0, z); big.rotation.y = x < 45 ? 0.8 : -0.9; scene.add(big); }
  W.storeLights = [];
  for (const x of [42.5, 45, 47.5]) { box(scene, E('#ffffff', 1.4), 0.25, 0.05, 3.0, x, 3.18, 0, { cast: false }); const l = new THREE.PointLight('#fff8ec', 7, 11, 1.3); l.position.set(x, 2.9, 0); scene.add(l); W.storeLights.push(l); }

  // ------------------------------------------------ patrulla (calle, de noche)
  W.police = new THREE.Group(); W.police.position.set(26.5, 0, 11.4); scene.add(W.police);
  { const pc = W.police; box(pc, M('#f4f6f8', { roughness: 0.4 }), 3.6, 0.7, 1.7, 0, 0.6, 0); box(pc, M('#1d3557', { roughness: 0.4 }), 3.62, 0.25, 1.72, 0, 0.55, 0);
    box(pc, M('#f4f6f8', { roughness: 0.4 }), 2.0, 0.55, 1.55, -0.2, 1.22, 0); box(pc, M('#1a1f2b', { roughness: 0.1 }), 2.02, 0.4, 1.57, -0.2, 1.24, 0, { cast: false });
    for (const [dx, dz] of [[-1.15, -0.85], [1.15, -0.85], [-1.15, 0.85], [1.15, 0.85]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 18), M('#111')); w.rotation.x = PI / 2; w.position.set(dx, 0.33, dz); pc.add(w); }
    W.barR = E('#ff2a2a', 0); W.barB = E('#2a6bff', 0);
    box(pc, W.barR, 0.35, 0.14, 0.8, -0.2, 1.57, -0.3, { cast: false }); box(pc, W.barB, 0.35, 0.14, 0.8, -0.2, 1.57, 0.3, { cast: false });
    W.lightR = new THREE.PointLight('#ff3030', 0, 14, 1.4); W.lightR.position.set(-0.2, 2.0, -0.4); pc.add(W.lightR);
    W.lightB = new THREE.PointLight('#3a6bff', 0, 14, 1.4); W.lightB.position.set(-0.2, 2.0, 0.6); pc.add(W.lightB); }
  const tapeM = M('#ffd23f', { roughness: 0.5 });
  for (const [x, z] of [[22.2, 13.8], [25.5, 13.9], [28.8, 13.8]]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 14), M('#ff7a1a')); cone.position.set(x, 0.3, z); scene.add(cone); }
  box(scene, tapeM, 6.6, 0.06, 0.02, 25.5, 0.55, 13.85, { cast: false });
  W.streetParrot = makeParrot(1.0); W.streetParrot.position.set(24.4, 0.11, 12.7); W.streetParrot.rotation.set(0, 0.7, PI / 2 - 0.1); scene.add(W.streetParrot);

  // ------------------------------------------------ hospital (fachada)
  { const hx = -36, hz = 22;
    box(scene, M('#f4f6f8', { roughness: 0.8 }), 16, 8, 8, hx, 4, hz, L);
    box(scene, M('#4fa3c7'), 16.1, 0.5, 8.1, hx, 2.9, hz, { cast: false });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { if (r === 0 && (c === 2 || c === 3)) continue; box(scene, E('#ffe7a8', 0.9), 1.2, 1.0, 0.05, hx - 6 + c * 2.4, 1.7 + r * 3.2 + (r ? 0.6 : 0), hz + 4.03, { cast: false }); }
    box(scene, E('#bfe9ff', 0.9), 3.0, 2.4, 0.05, hx, 1.2, hz + 4.03, { cast: false });
    box(scene, M('#d0d6dc'), 4.4, 0.2, 2.0, hx, 2.8, hz + 5.0); for (const s of [-1, 1]) box(scene, M('#d0d6dc'), 0.15, 2.8, 0.15, hx + s * 2.0, 1.4, hz + 5.9);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.0), new THREE.MeshBasicMaterial({ map: textTex('✚ HOSPITAL', '#ffffff', '#e01e37', { w: 640, h: 128, font: 'bold 88px Arial' }), toneMapped: false })); sign.position.set(hx, 6.6, hz + 4.05); scene.add(sign);
    box(scene, texMat(pavingTex('#cfd4da'), 8, 4, { roughness: 0.85 }), 16, 0.06, 8, hx, 0.03, hz + 8, { cast: false });
    const amb = new THREE.Group(); amb.position.set(hx + 5.5, 0, hz + 7.5); amb.rotation.y = 0.3; scene.add(amb);
    box(amb, M('#ffffff', { roughness: 0.4 }), 1.9, 1.9, 3.8, 0, 1.25, 0); box(amb, M('#e01e37'), 1.92, 0.3, 3.82, 0, 1.0, 0);
    for (const [dx, dz] of [[-0.9, -1.2], [0.9, -1.2], [-0.9, 1.2], [0.9, 1.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16), M('#111')); w.rotation.z = PI / 2; w.position.set(dx, 0.35, dz); amb.add(w); }
    box(amb, E('#ff2a2a', 2), 0.5, 0.15, 0.25, -0.4, 2.27, 1.6, { cast: false }); box(amb, E('#3a6bff', 2), 0.5, 0.15, 0.25, 0.4, 2.27, 1.6, { cast: false });
    W.hospDoor = new THREE.PointLight('#cfe9ff', 0, 10, 1.4); W.hospDoor.position.set(hx, 2.4, hz + 6); scene.add(W.hospDoor);
    for (const x of [hx - 7, hx + 7]) { box(scene, M('#2b2d31', { metalness: 0.5 }), 0.12, 4, 0.12, x, 2, hz + 11); const b = E('#fff3c4', 0); box(scene, b, 0.4, 0.2, 0.4, x, 4.05, hz + 11, { cast: false }); const l = new THREE.PointLight('#ffcf8a', 0, 14, 1.4); l.position.set(x, 3.8, hz + 11); scene.add(l); W.lamps.push([l, b]); }
  }

  // ------------------------------------------------ hospital (cuarto)
  { const hm = () => M('#d7efe8', { roughness: 0.9 });
    const hopt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
    wall(scene, 'x', -4, -40, -32, hopt(hm, hm));
    wall(scene, 'x', 3, -40, -32, hopt(hm, hm, [{ a: -34.2, b: -33.1, y0: 0, y1: 2.2 }]));
    wall(scene, 'z', -40, -4, 3, hopt(hm, hm, [WIN(-0.6, 1.4)]));
    wall(scene, 'z', -32, -4, 3, hopt(hm, hm));
    box(scene, texMat(checkerTex('#eef2f3', '#cfdadd'), 8, 7, { roughness: 0.5 }), 8, 0.1, 7, -36, -0.03, -0.5, { cast: false });
    box(scene, M('#f7f9fa'), 8.3, 0.12, 7.3, -36, H + 0.06, -0.5);
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2), new THREE.MeshBasicMaterial({ color: '#0d1630' })); winGlass.position.set(-40.1, 1.6, 0.4); winGlass.rotation.y = PI / 2; scene.add(winGlass);
    // cama
    const met = M('#b8c2c8', { metalness: 0.6, roughness: 0.35 });
    box(scene, met, 1.4, 0.12, 2.9, HOSP.bedX, 0.42, -2.35, L); for (const [dx, dz] of [[-0.62, -3.7], [0.62, -3.7], [-0.62, -1.0], [0.62, -1.0]]) box(scene, met, 0.06, 0.42, 0.06, HOSP.bedX + dx, 0.21, dz);
    box(scene, met, 1.4, 0.9, 0.06, HOSP.bedX, 0.85, -3.82); box(scene, met, 1.4, 0.45, 0.06, HOSP.bedX, 0.6, -0.9);
    box(scene, M('#ffffff', { roughness: 0.9 }), 1.3, 0.22, 2.8, HOSP.bedX, 0.6, -2.35);
    box(scene, M('#ffffff', { roughness: 0.9 }), 0.8, 0.1, 0.42, HOSP.bedX, 0.76, -3.45);
    W.blanket = box(scene, M('#eef3f6', { roughness: 0.95 }), 1.4, 0.46, 1.75, HOSP.bedX, 0.94, -1.82);
    // monitor, suero, mesita, silla, cortina
    box(scene, M('#9aa3a8', { metalness: 0.5 }), 0.06, 1.5, 0.06, -35.2, 0.75, -3.55);
    box(scene, M('#2b2d31'), 0.7, 0.5, 0.12, -35.2, 1.65, -3.55);
    W.hbTex = heartTex(false); W.flatTex = heartTex(true);
    W.monitorMat = new THREE.MeshBasicMaterial({ map: W.hbTex, toneMapped: false });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), W.monitorMat); scr.position.set(-35.2, 1.65, -3.485); scene.add(scr);
    box(scene, M('#9aa3a8', { metalness: 0.5 }), 0.05, 2.0, 0.05, -34.6, 1.0, -3.6); box(scene, M('#e8f4ff', { transparent: true, opacity: 0.8 }), 0.2, 0.32, 0.08, -34.6, 1.85, -3.6);
    box(scene, M('#d9c8a8', { roughness: 0.6 }), 0.55, 0.62, 0.5, -37.65, 0.31, -3.4, L);
    
    chair(scene, -35.25, -1.95, -PI / 2, '#4fa3c7', L);
    
    plant(scene, -32.6, 2.4, 1.0);
    W.hospLight = new THREE.PointLight('#f2fbff', 0, 10, 1.3); W.hospLight.position.set(-36.2, 2.8, -1.4); scene.add(W.hospLight);
    box(scene, E('#ffffff', 1.0), 1.2, 0.05, 0.3, -36.2, 2.98, -1.4, { cast: false });
    W.hospMoon = new THREE.PointLight('#6f86ff', 0, 7, 1.4); W.hospMoon.position.set(-39.2, 1.8, 0.4); scene.add(W.hospMoon);
    W.monLight = new THREE.PointLight('#5bff9a', 0, 2.5, 1.5); W.monLight.position.set(-35.2, 1.65, -3.2); scene.add(W.monLight);
  }

  // luces interiores de la casa
  W.ceilLiving = new THREE.PointLight('#fff1dc', 0, 10, 1.3); W.ceilLiving.position.set(-3.2, 2.8, -0.5); W.ceilLiving.castShadow = true; W.ceilLiving.shadow.mapSize.set(1024, 1024); scene.add(W.ceilLiving);
  W.ceilRoom = new THREE.PointLight('#fff1dc', 0, 9, 1.3); W.ceilRoom.position.set(4.0, 2.8, -0.6); W.ceilRoom.castShadow = true; W.ceilRoom.shadow.mapSize.set(1024, 1024); scene.add(W.ceilRoom);
  for (const [x, z] of [[-3.2, -0.5], [4.0, -0.6]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), E('#fff6e0', 1.0)); d.position.set(x, 2.97, z); scene.add(d); }

  // loro protagonista (primeros planos)
  W.hero = makeParrot(1.0); W.hero.visible = false; scene.add(W.hero);
  W.heroLight = new THREE.PointLight('#ffd27a', 0, 2.5, 1.6); scene.add(W.heroLight);
  W.key = new THREE.PointLight('#ffe2c8', 0, 5, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'nino', height: 1.75, skin: '#f1d3bd', shirt: '#ff8c42', pants: '#2c3e50', shoes: '#f5f5f5', hair: '#5a3720', hairStyle: 'curly' },
  { name: 'hijo', height: 2.05, skin: '#f1d3bd', shirt: '#3d5a80', pants: '#2c3e50', shoes: '#222222', hair: '#5a3720', hairStyle: 'curly' },
  { name: 'paciente', height: 2.05, skin: '#f1d3bd', shirt: '#a8d8ea', pants: '#a8d8ea', shoes: '#a8d8ea', hair: '#5a3720', hairStyle: 'curly' },
  { name: 'papa', height: 2.15, skin: '#e8b892', shirt: '#6a8caf', pants: '#4a3426', shoes: '#3a2a1a', hair: '#3b2a1e', hairStyle: 'curly' },
  { name: 'viejo', height: 2.12, skin: '#e8b892', shirt: '#8d7b68', pants: '#4a3426', shoes: '#3a2a1a', hair: '#d0d0d0', hairStyle: 'curly' },
  { name: 'vendedora', height: 1.95, skin: '#c99a6e', shirt: '#f25f5c', pants: '#2c3e50', shoes: '#111111', hair: '#2b1a12', hairStyle: 'coletas' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function lie(c, x, y, z, fx, fz) { c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2; c.root.position.y = y + 0.5 * c.dims.f; }
const DAY = 0, SUNSET = 1, NIGHT = 2;

/** Cumpleaños: el chico sentado frente al pastel y papá de pie a su lado. */
function party(C, P, age, { kid = 'smile', dad = 'smile', candles = true } = {}) {
  only(C, ['nino', 'papa']);
  const k = C.nino; seat(k, KID_CHAIR[0], 0.5, KID_CHAIR[1], KID_CHAIR[0], 5); k.expression = kid; k.brazos(-0.9, -0.9);
  const p = C.papa; p.place(-1.75, 0, -1.55, -3.4, -2.2); p.expression = dad;
  Object.assign(P, { mode: DAY, lights: 1, party: 1, age, candles, cake: true });
  return { k, p };
}
function inBed(C) { const s = C.paciente; lie(s, HOSP.bedX, 0.74, HOSP.headZ + s.height, HOSP.bedX, 10); s.brazos(0, 0); return s; }
function hospital(P, extra = {}) { Object.assign(P, { mode: NIGHT, hosp: 1, monitor: 'beat' }, extra); }
const HEAD_BED = [HOSP.bedX, 0.95, HOSP.headZ + 0.24];

/** Cámara de primer plano calculada desde la cabeza del personaje (de frente, un poco de lado). */
const faceCam = (name, o = {}) => ({
  fov: o.fov ?? 48,
  ease: o.ease ?? easeInOut,
  dyn(u, d) {
    const c = d.C[name]; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y + (o.yaw ?? 0);
    const e = (o.ease ?? easeInOut)(u);
    const dist = 1.5 * lerp(o.dist ?? 1.2, o.dist1 ?? (o.dist ?? 1.2) * 0.88, e), side = lerp(o.side ?? 0.3, o.side1 ?? o.side ?? 0.3, e), up = o.up ?? 0.06;
    const fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return { pos: new THREE.Vector3(h.x + fx * dist + rx * side, h.y + up, h.z + fz * dist + rz * side), look: new THREE.Vector3(h.x + rx * (o.lookSide ?? 0), h.y + (o.lookDy ?? -0.04), h.z + rz * (o.lookSide ?? 0)) };
  },
});
const MEMORY = () => 0.85;
const bedCam = (o0, o1, fov = 46) => ({ fov, ease: easeInOut, dyn(u, d) { const h = d.C.paciente.headWorld(new THREE.Vector3()); const e = easeInOut(u); const o = o0.map((v, i) => lerp(v, o1[i], e)); return { pos: new THREE.Vector3(h.x + o[0], h.y + o[1], h.z + o[2]), look: h.clone() }; } });

const SHOTS = [
  // ---------------- 15 años: el primer loro
  { t: 0.0, word: 'Cuando el niño cumplió', subject: 'nino', desc: 'Fiesta: banderín, globos, pastel con velas; el chico y su papá',
    setup({ C, P, t }) { const { p } = party(C, P, 15); p.brazos(-1.3 + Math.sin(t * 10) * 0.25, -1.3 - Math.sin(t * 10) * 0.25); },
    cam: { fov: 60, from: { pos: [-1.2, 2.25, 2.5], look: [-3.2, 1.1, -1.6] }, to: { pos: [-1.5, 2.1, 2.0], look: [-3.3, 1.1, -1.6] }, ease: easeInOut } },
  { t: at('cumplió'), word: 'quince años', subject: [TABLE.x, 1.25, TABLE.z], desc: 'El pastel con el «15» y las velas',
    setup({ C, P }) { party(C, P, 15); P.key = [TABLE.x + 0.5, 1.8, TABLE.z + 1.2, 1.0]; },
    cam: { fov: 46, from: { pos: [TABLE.x + 0.35, 1.55, TABLE.z + 1.15], look: [TABLE.x, 1.2, TABLE.z] }, to: { pos: [TABLE.x + 0.25, 1.5, TABLE.z + 0.95], look: [TABLE.x, 1.2, TABLE.z] }, ease: easeInOut } },
  { t: at('le'), word: 'le pidió a su papá', subject: 'nino', desc: 'El chico, ilusionado, le pide algo a su papá',
    setup({ C, P, t }) { const { k } = party(C, P, 15); k.turnHead(0.45); k.brazos(-1.5 + Math.sin(t * 7) * 0.2, -1.5); P.key = [TABLE.x + 0.8, 2.0, TABLE.z, 1.0]; },
    cam: faceCam('nino', { dist: 1.05, side: 0.45, up: 0.08 }) },
  { t: at('loro'), word: 'un loro dorado de plástico', subject: [TABLE.x, 0.97, -0.4], desc: 'El loro dorado de plástico, girando y brillando',
    setup({ C, P, t }) { party(C, P, 15, { candles: false }); P.cake = false; P.hero = [TABLE.x, TABLE.top, -0.4, t * 1.4, 1.0]; P.heroGlow = 1; },
    cam: { fov: 40, from: { pos: [TABLE.x + 0.15, 1.12, 0.45], look: [TABLE.x, 0.97, -0.4] }, to: { pos: [TABLE.x + 0.05, 1.06, 0.25], look: [TABLE.x, 0.98, -0.4] }, ease: easeInOut } },
  { t: at('como'), word: 'como regalo', subject: [TABLE.x, 1.0, -0.45], desc: 'Abre el regalo: el loro sale de la caja',
    setup({ C, P, u }) { const { k } = party(C, P, 15, { candles: false }); P.cake = false; P.gift = clamp((u - 0.15) / 0.4); P.hero = [TABLE.x, TABLE.top + lerp(0.05, 0.36, easeOut(clamp((u - 0.3) / 0.5))), -0.45, 0.2, 1.0]; k.brazos(-1.6, -1.6); P.heroGlow = 1; },
    cam: { fov: 50, from: { pos: [TABLE.x + 0.9, 1.6, 0.75], look: [TABLE.x, 1.05, -0.8] }, to: { pos: [TABLE.x + 0.8, 1.55, 0.6], look: [TABLE.x, 1.05, -0.8] }, ease: easeInOut } },
  { t: at('Aunque'), word: 'Aunque su padre no entendía', subject: 'papa', desc: 'Papá se rasca la cabeza, sin entender',
    setup({ C, P, t }) { const { p } = party(C, P, 15, { dad: 'neutral' }); p.brazos(-0.2, -2.75 + Math.sin(t * 9) * 0.12); p.turnHead(0.12); p.lookDown(-0.08); P.key = [-1.0, 2.2, -0.4, 1.0]; },
    cam: faceCam('papa', { dist: 1.25, side: -0.25, up: 0.02, fov: 50 }) },
  { t: at('para'), word: 'para qué lo quería', subject: 'nino', desc: 'El chico levanta su loro, feliz',
    setup({ C, P, t }) { const { k } = party(C, P, 15, { candles: false }); k.brazos(-0.8, -2.3 + Math.sin(t * 6) * 0.15); P.kidParrot = true; P.key = [TABLE.x + 0.6, 2.0, TABLE.z + 0.4, 1.0]; },
    cam: faceCam('nino', { dist: 1.6, side: -0.3, up: -0.05, lookDy: -0.2, fov: 52 }) },
  { t: at('decidió'), word: 'decidió comprárselo', subject: 'papa', desc: 'Juguetería: papá toma un loro dorado del estante',
    setup({ C, P, u }) { only(C, ['papa', 'vendedora']); const p = C.papa; p.place(45.0, 0, -2.2, 45.0, -4); p.brazos(-0.2, lerp(-0.4, -1.5, easeInOut(clamp(u / 0.5)))); P.dadParrot = u > 0.5; P.mode = DAY;
      const v = C.vendedora; v.place(47.8, 0, 2.5, 46, -1); v.expression = 'smile'; },
    cam: { fov: 58, from: { pos: [48.6, 2.3, 2.4], look: [45.0, 1.3, -2.6] }, to: { pos: [48.3, 2.2, 2.0], look: [45.0, 1.3, -2.6] }, ease: easeInOut } },
  { t: at('Pero'), word: 'unas semanas después', subject: [SHELF.x, 1.45, SHELF.z], desc: 'Su loro en la repisa del cuarto; pasan los días',
    setup({ P, C, u }) { only(C, []); P.mode = (u * 4) % 2; P.lights = 0.5; P.layout = ['shelf', 1]; },
    cam: { fov: 50, from: { pos: [SHELF.x + 0.3, 1.6, -1.0], look: [SHELF.x, 1.45, SHELF.z] }, to: { pos: [SHELF.x + 0.2, 1.55, -1.5], look: [SHELF.x, 1.42, SHELF.z] }, ease: linear } },
  { t: at('descubrió'), word: 'descubrió', subject: 'papa', desc: 'Papá entra al cuarto y mira la repisa',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(1.9, 0, 0.4, SHELF.x, SHELF.z); p.expression = 'neutral'; P.mode = DAY; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 1; },
    cam: { fov: 56, from: { pos: [3.7, 1.85, -2.7], look: [1.9, 1.6, 0.4] }, to: { pos: [3.5, 1.85, -2.4], look: [1.9, 1.65, 0.4] }, ease: easeInOut } },
  { t: at('desaparecido'), word: 'había desaparecido', subject: [SHELF.x, 1.4, SHELF.z], desc: 'La repisa vacía: solo queda la marca en el polvo',
    setup({ C, P }) { only(C, []); P.mode = DAY; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 1; P.key = [SHELF.x, 2.0, -2.6, 0.8]; },
    cam: { fov: 42, from: { pos: [SHELF.x + 0.4, 2.0, -2.6], look: [SHELF.x, 1.38, SHELF.z] }, to: { pos: [SHELF.x + 0.3, 1.95, -2.85], look: [SHELF.x, 1.38, SHELF.z] }, ease: easeInOut } },
  { t: at('no', 2), word: 'No le dio importancia', subject: 'papa', desc: 'Papá se encoge de hombros y sonríe',
    setup({ C, P, u }) { only(C, ['papa']); const p = C.papa; p.place(2.8, 0, -1.2, 5.0, 2.0); const s = Math.sin(clamp(u / 0.6) * PI); p.brazos(-0.25 - s * 0.6, -0.25 - s * 0.6); p.lookUp(s * 0.1); p.expression = 'smile'; P.mode = DAY; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 1; },
    cam: { fov: 56, from: { pos: [5.2, 2.0, 1.4], look: [2.9, 1.6, -1.2] }, to: { pos: [4.9, 1.95, 1.0], look: [2.9, 1.6, -1.2] }, ease: easeInOut } },
  // ---------------- 16 años: seis loros
  { t: at('Al'), word: 'Al cumplir dieciséis', subject: 'nino', desc: 'Otro cumpleaños: pastel con el «16»',
    setup({ C, P, t }) { const { p } = party(C, P, 16); p.brazos(-1.3 + Math.sin(t * 10) * 0.25, -1.3 - Math.sin(t * 10) * 0.25); },
    cam: { fov: 58, from: { pos: [-5.6, 2.3, 1.5], look: [-3.2, 1.1, -1.6] }, to: { pos: [-5.3, 2.2, 1.2], look: [-3.2, 1.1, -1.6] }, ease: easeInOut } },
  { t: at('hijo'), word: 'volvió a pedirle loros', subject: 'nino', desc: 'El chico pide más, con los brazos en alto',
    setup({ C, P, t }) { const { k } = party(C, P, 16); k.brazos(-2.6 + Math.sin(t * 9) * 0.25, -2.6 - Math.sin(t * 9) * 0.25); k.turnHead(0.3); P.key = [TABLE.x + 0.6, 2.0, TABLE.z + 0.4, 1.0]; },
    cam: faceCam('nino', { dist: 1.7, side: 0.3, up: 0.1, lookDy: -0.05, fov: 54 }) },
  { t: at('esta'), word: 'esta vez quería seis', subject: [TABLE.x, 1.0, -0.42], desc: 'Seis loros dorados en fila sobre la mesa',
    setup({ C, P }) { party(C, P, 16); P.layout = ['table', 6]; P.key = [TABLE.x, 1.6, 0.4, 1.0]; },
    cam: { fov: 50, from: { pos: [TABLE.x - 0.7, 1.4, 1.0], look: [TABLE.x - 0.2, 0.98, -0.5] }, to: { pos: [TABLE.x + 0.7, 1.4, 1.0], look: [TABLE.x + 0.2, 0.98, -0.5] }, ease: easeInOut } },
  { t: at('su', 4), word: 'Su papá se los compró', subject: 'papa', desc: 'Papá paga en la caja con su canasta llena de loros',
    setup({ C, P }) { only(C, ['papa', 'vendedora']); const p = C.papa; p.place(47.6, 0, 0.6, 47.6, 3); p.brazos(-0.2, -0.75); p.expression = 'smile'; P.basket = true; P.mode = DAY;
      const v = C.vendedora; v.place(47.9, 0, 2.6, 47.6, 0); v.expression = 'smile'; v.brazos(-0.3, -0.9); },
    cam: { fov: 56, from: { pos: [48.9, 2.15, 3.6], look: [47.6, 1.35, 0.6] }, to: { pos: [48.7, 2.1, 3.4], look: [47.6, 1.35, 0.6] }, ease: easeInOut } },
  { t: at('aunque', 2), word: 'aunque poco tiempo después', subject: [SHELF.x, 1.45, SHELF.z], desc: 'Los seis loros en la repisa; pasan los días',
    setup({ C, P, u }) { only(C, []); P.mode = (u * 4) % 2; P.lights = 0.5; P.layout = ['shelf', 6]; },
    cam: { fov: 52, from: { pos: [2.3, 1.7, -1.4], look: [SHELF.x + 0.1, 1.45, SHELF.z] }, to: { pos: [2.45, 1.65, -1.8], look: [SHELF.x + 0.1, 1.42, SHELF.z] }, ease: linear } },
  { t: at('todos'), word: 'todos desaparecieron', subject: [SHELF.x, 1.4, SHELF.z], desc: 'La repisa vacía con seis marcas',
    setup({ C, P }) { only(C, []); P.mode = DAY; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 6; },
    cam: { fov: 46, from: { pos: [SHELF.x + 1.1, 1.75, -2.2], look: [SHELF.x, 1.38, SHELF.z] }, to: { pos: [SHELF.x + 0.9, 1.7, -2.45], look: [SHELF.x, 1.38, SHELF.z] }, ease: easeInOut } },
  { t: at('misteriosamente'), word: 'misteriosamente', subject: 'papa', desc: 'Papá, desconcertado frente a la repisa',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(2.4, 0, -0.9, SHELF.x, SHELF.z); p.expression = 'scared'; p.lookDown(-0.05); P.mode = DAY; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 6; P.key = [3.4, 2.2, -2.2, 1.0]; },
    cam: faceCam('papa', { dist: 1.05, side: 0.2, up: 0.05, fov: 50 }) },
  // ---------------- 17 y 18 años
  { t: at('diecisiete'), word: 'A los diecisiete, doce loros', subject: [TABLE.x, 1.0, -0.8], desc: 'Pastel «17» y doce loros en la mesa',
    setup({ C, P }) { const { k } = party(C, P, 17); k.brazos(-1.8, -1.8); P.layout = ['table', 12]; },
    cam: { fov: 54, from: { pos: [-2.1, 1.85, 1.2], look: [TABLE.x, 1.05, -1.1] }, to: { pos: [-2.3, 1.8, 1.0], look: [TABLE.x, 1.05, -1.1] }, ease: easeInOut } },
  { t: at('dieciocho'), word: 'A los dieciocho, veinticuatro', subject: [TABLE.x, 1.0, -1.0], desc: 'Pastel «18» y veinticuatro loros',
    setup({ C, P }) { const { k, p } = party(C, P, 18); k.brazos(-2.4, -2.4); p.expression = 'neutral'; P.layout = ['table', 24]; },
    cam: { fov: 56, from: { pos: [TABLE.x - 0.4, 2.65, 1.3], look: [TABLE.x, 0.95, -1.1] }, to: { pos: [TABLE.x + 0.2, 2.55, 1.1], look: [TABLE.x, 0.95, -1.1] }, ease: easeInOut } },
  { t: at('así'), word: 'así continuó muchos años', subject: [-1, 1.8, 3.5], desc: 'La casa por fuera: los días y las noches pasan rápido',
    setup({ C, P, u }) { only(C, []); P.mode = (u * 6) % 2; P.lights = P.mode > 1.3 ? 1 : 0; },
    cam: { fov: 55, from: { pos: [4.0, 2.3, 15.6], look: [-1.0, 1.9, 3.0] }, to: { pos: [3.0, 2.2, 14.6], look: [-1.0, 1.9, 3.0] }, ease: linear } },
  { t: at('Cada'), word: 'pedía el doble', subject: [TABLE.x, 1.0, -1.0], desc: 'La mesa llena de loros; la cámara sube',
    setup({ C, P, t }) { const { k, p } = party(C, P, 18); k.brazos(-2.6 + Math.sin(t * 8) * 0.2, -2.6 - Math.sin(t * 8) * 0.2); p.expression = 'scared'; P.layout = ['table', 52]; },
    cam: { fov: 56, from: { pos: [TABLE.x, 1.3, 0.75], look: [TABLE.x, 0.98, -0.9] }, to: { pos: [TABLE.x + 0.3, 2.7, 1.3], look: [TABLE.x, 0.9, -1.1] }, ease: easeInOut } },
  { t: at('padre', 2), word: 'cada vez más confundido', subject: 'papa', desc: 'Papá con las manos en la cabeza',
    setup({ C, P, t }) { const { p } = party(C, P, 18); p.pose('headHands'); p.expression = 'scared'; p.turnHead(Math.sin(t * 3) * 0.15); P.layout = ['table', 52]; P.key = [-1.0, 2.3, -0.3, 1.0]; },
    cam: faceCam('papa', { dist: 1.7, dist1: 1.35, side: -0.3, up: 0.0, lookDy: -0.15, fov: 52 }) },
  { t: at('habitación'), word: 'La habitación se llenaba', subject: [3.6, 0.8, -1.5], desc: 'El cuarto lleno de loros dorados por todas partes',
    setup({ C, P }) { only(C, []); P.mode = DAY; P.lights = 1; P.layout = ['room', 64]; },
    cam: { fov: 60, from: { pos: [1.5, 2.2, 2.4], look: [4.2, 0.8, -1.8] }, to: { pos: [1.8, 2.0, 1.8], look: [4.2, 0.8, -1.8] }, ease: easeInOut } },
  { t: at('loros', 3), word: 'loros de plástico', subject: 'nino', desc: 'El chico sentado en su cama, rodeado de loros',
    setup({ C, P }) { only(C, ['nino']); const k = C.nino; seat(k, BED.x - 0.45, 0.62, BED.z + 0.6, 2, BED.z + 0.6); k.expression = 'smile'; k.brazos(-0.8, -1.2); P.mode = DAY; P.lights = 1; P.layout = ['room', 64]; P.kidParrot = true; },
    cam: { fov: 54, from: { pos: [3.1, 1.25, 0.6], look: [BED.x - 0.6, 1.0, BED.z + 0.4] }, to: { pos: [3.3, 1.3, 0.3], look: [BED.x - 0.6, 1.05, BED.z + 0.4] }, ease: easeInOut } },
  { t: at('pero', 3), word: 'por alguna extraña razón', subject: [3.6, 0.8, -1.5], desc: 'El mismo cuarto, ahora vacío, al atardecer',
    setup({ C, P }) { only(C, []); P.mode = 1.0; P.lights = 0.3; P.layout = ['room', 0]; P.dust = 32; },
    cam: { fov: 60, from: { pos: [1.5, 2.2, 2.4], look: [4.2, 0.8, -1.8] }, to: { pos: [1.6, 2.15, 2.2], look: [4.2, 0.8, -1.8] }, ease: easeInOut } },
  { t: at('siempre'), word: 'siempre terminaban desapareciendo', subject: [SHELF.x, 1.6, SHELF.z], desc: 'Las repisas vacías, llenas de marcas',
    setup({ C, P }) { only(C, []); P.mode = 1.0; P.lights = 0.4; P.layout = ['shelf', 0]; P.dust = 32; P.key = [SHELF.x, 2.2, -2.3, 1.0]; },
    cam: { fov: 50, from: { pos: [SHELF.x - 0.9, 2.15, -2.5], look: [SHELF.x - 0.5, 1.45, SHELF.z] }, to: { pos: [SHELF.x + 0.9, 2.15, -2.5], look: [SHELF.x + 0.5, 1.45, SHELF.z] }, ease: easeInOut } },
  { t: at('muchacho'), word: 'nunca quiso explicarle', subject: 'nino', desc: 'Papá le pregunta desde la puerta; él se cruza de brazos',
    setup({ C, P, t }) { only(C, ['nino', 'papa']); const k = C.nino; k.place(3.9, 0, 0.9, 2.4, 0.3); k.brazos(-1.35, -1.35); k.expression = 'neutral'; k.turnHead(Math.sin(t * 6) * 0.3);
      const p = C.papa; p.place(2.4, 0, 0.3, 3.9, 0.9); p.brazos(-0.9, -0.9); p.expression = 'sad'; P.mode = 1.0; P.lights = 1; P.layout = ['shelf', 0]; P.dust = 32; },
    cam: { fov: 60, from: { pos: [3.3, 1.95, -3.2], look: [3.15, 1.45, 0.6] }, to: { pos: [3.2, 1.9, -2.95], look: [3.15, 1.45, 0.6] }, ease: easeInOut } },
  { t: at('qué', 2), word: 'qué hacía con ellos', subject: 'nino', desc: 'Él niega con la cabeza, serio',
    setup({ C, P, t }) { only(C, ['nino']); const k = C.nino; k.place(3.9, 0, 0.9, 2.4, 0.3); k.brazos(-1.35, -1.35); k.expression = 'determined'; k.turnHead(Math.sin(t * 9) * 0.35); P.mode = 1.0; P.lights = 1; P.key = [2.6, 2.2, 0.0, 1.0]; },
    cam: faceCam('nino', { dist: 1.15, side: 0.15, up: 0.05, fov: 50 }) },
  // ---------------- pasan los años
  { t: at('Pasaron'), word: 'Pasaron más de diez años', subject: [-1, 1.8, 3.5], desc: 'La casa por fuera: muchos días y noches',
    setup({ C, P, u }) { only(C, []); P.mode = (u * 8) % 2; P.lights = P.mode > 1.3 ? 1 : 0; },
    cam: { fov: 55, from: { pos: [-8.5, 2.6, 13.5], look: [-2.0, 1.9, 4.0] }, to: { pos: [-7.5, 2.4, 12.6], look: [-2.0, 1.9, 4.0] }, ease: linear } },
  { t: at('finalmente'), word: 'se convirtió en un adulto', subject: 'hijo', desc: 'El hijo, ya adulto, se va de casa con su caja; papá (canoso) lo despide',
    setup({ C, P, u, t }) { only(C, ['hijo', 'viejo']); const h = C.hijo; const e = easeInOut(u); h.place(-3.7, 0, lerp(5.6, 6.9, e), -3.7, 12); h.pose('walk', t * 0.6); h.pose('hold'); h.expression = 'smile'; P.box = true;
      const v = C.viejo; v.place(-3.7, 0, 4.55, -3.7, 9); v.brazos(-0.2, -2.6 + Math.sin(t * 8) * 0.3); v.expression = 'smile'; P.mode = DAY; P.door = 1; },
    cam: { fov: 54, from: { pos: [-5.8, 2.0, 10.4], look: [-3.7, 1.6, 5.6] }, to: { pos: [-5.6, 2.0, 10.1], look: [-3.7, 1.6, 5.8] }, ease: easeInOut } },
  { t: at('Sin'), word: 'cada vez visitaba menos', subject: 'viejo', desc: 'Papá solo en la mesa, frente a la silla vacía, al atardecer',
    setup({ C, P }) { only(C, ['viejo']); const v = C.viejo; seat(v, DAD_CHAIR[0], 0.5, DAD_CHAIR[1], TABLE.x, TABLE.z); v.expression = 'sad'; v.lookDown(0.2); v.brazos(-1.2, -1.2); P.mode = 1.0; P.lights = 0.35; },
    cam: { fov: 56, from: { pos: [-5.4, 1.85, 0.9], look: [-2.4, 1.2, -1.2] }, to: { pos: [-5.1, 1.8, 0.7], look: [-2.4, 1.2, -1.2] }, ease: easeInOut } },
  { t: at('visitaba'), word: 'visitaba menos a su padre', subject: 'viejo', desc: 'Papá mira por la ventana, esperando',
    setup({ C, P }) { only(C, ['viejo']); const v = C.viejo; v.place(-0.8, 0, 3.4, -0.8, 9); v.expression = 'sad'; v.brazos(-0.15, -0.15); P.mode = 1.15; P.lights = 0.6; P.key = [-0.8, 2.2, 2.2, 1.4]; },
    cam: { fov: 46, from: { pos: [-0.55, 1.95, 6.6], look: [-0.8, 1.85, 3.4] }, to: { pos: [-0.62, 1.93, 5.9], look: [-0.8, 1.85, 3.4] }, ease: easeInOut } },
  // ---------------- la llamada
  { t: at('Hasta'), word: 'Hasta que una noche', subject: [-1, 1.8, 3.5], desc: 'La casa de noche, con una ventana encendida',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.lights = 1; },
    cam: { fov: 55, from: { pos: [2.8, 2.0, 14.2], look: [-1.0, 1.8, 3.8] }, to: { pos: [2.5, 2.0, 13.4], look: [-1.0, 1.8, 3.8] }, ease: easeInOut } },
  { t: at('llamada'), word: 'recibió una llamada del hospital', subject: 'viejo', desc: 'Suena el teléfono en la mesita; papá contesta',
    setup({ C, P, u }) { only(C, ['viejo']); const v = C.viejo; seat(v, ARMCHAIR[0], 0.55, ARMCHAIR[1] - 0.05, ARMCHAIR[0], -10); v.brazos(-0.7, -0.7);
      if (u > 0.5) { v.brazos(-0.7, -2.55); P.phoneHand = true; v.expression = 'scared'; } else { P.ring = true; v.turnHead(0.35); v.expression = 'neutral'; }
      P.mode = NIGHT; P.lights = 0.4; P.key = [ARMCHAIR[0] + 0.2, 2.0, ARMCHAIR[1] - 1.4, 1.2]; },
    shake: (u) => (u < 0.5 ? 0.0015 : 0),
    cam: { fov: 56, from: { pos: [ARMCHAIR[0] + 1.3, 1.85, ARMCHAIR[1] - 2.7], look: [ARMCHAIR[0] - 0.4, 1.05, ARMCHAIR[1]] }, to: { pos: [ARMCHAIR[0] + 1.1, 1.85, ARMCHAIR[1] - 2.4], look: [ARMCHAIR[0] - 0.3, 1.15, ARMCHAIR[1]] }, ease: easeInOut } },
  { t: at('informaron'), word: 'su hijo, gravemente herido', subject: 'viejo', desc: 'Papá, en shock, con el teléfono en la oreja',
    setup({ C, P }) { only(C, ['viejo']); const v = C.viejo; seat(v, ARMCHAIR[0], 0.55, ARMCHAIR[1] - 0.05, ARMCHAIR[0], -10); v.brazos(-0.7, -2.55); P.phoneHand = true; v.expression = 'scared'; P.mode = NIGHT; P.lights = 0.4; P.key = [ARMCHAIR[0] + 0.2, 2.0, ARMCHAIR[1] - 1.2, 1.3]; },
    shake: () => 0.002,
    cam: faceCam('viejo', { dist: 1.15, dist1: 0.85, side: 0.25, up: 0.04, fov: 48 }) },
  { t: at('gravemente'), word: 'durante un tiroteo', subject: [26.5, 1.2, 11.4], desc: 'La calle de noche: patrulla con luces, cinta amarilla',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.police = true; },
    cam: { fov: 52, from: { pos: [19.5, 1.9, 16.2], look: [26.0, 0.9, 11.6] }, to: { pos: [20.2, 1.8, 15.6], look: [26.0, 0.9, 11.6] }, ease: easeInOut } },
  { t: at('tiroteo'), word: 'en la calle', subject: [24.4, 0.15, 12.7], desc: 'Un loro dorado tirado en el asfalto, bajo las luces',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.police = true; },
    cam: { fov: 44, from: { pos: [23.55, 0.42, 13.5], look: [24.5, 0.14, 12.6] }, to: { pos: [23.7, 0.38, 13.35], look: [24.5, 0.14, 12.6] }, ease: easeInOut } },
  { t: at('Desesperado'), word: 'Desesperado, corrió', subject: 'viejo', desc: 'Papá corre por la vereda de noche',
    setup({ C, P, u, t }) { only(C, ['viejo']); const v = C.viejo; v.place(lerp(-3.0, 3.0, u), 0, 8.9, 20, 8.9); v.pose('run', t * 0.9); v.expression = 'scared'; P.mode = NIGHT; P.lights = 1; P.key = [lerp(-1.0, 5.0, u), 2.2, 10.6, 1.2]; },
    cam: { fov: 54, follow: 'viejo', from: { pos: [3.0, 1.6, 2.6], look: [0, 1.3, 0] }, to: { pos: [2.6, 1.5, 2.4], look: [0, 1.3, 0] }, ease: linear } },
  { t: at('al', 2), word: 'al hospital', subject: 'viejo', desc: 'El hospital de noche: papá corre hacia la entrada',
    setup({ C, P, u, t }) { only(C, ['viejo']); const v = C.viejo; v.place(-36.3, 0, lerp(33.5, 29.0, u), -36, 20); v.pose('run', t * 0.9); v.expression = 'scared'; P.mode = NIGHT; P.hospOut = true; },
    cam: { fov: 58, from: { pos: [-34.6, 2.2, 37.8], look: [-36.2, 2.6, 25.0] }, to: { pos: [-34.9, 2.1, 36.8], look: [-36.2, 2.5, 25.0] }, ease: easeInOut } },
  // ---------------- el hospital
  { t: at('Cuando', 2), word: 'encontró a su hijo', subject: HEAD_BED, desc: 'El cuarto del hospital: su hijo en la cama, papá entra',
    setup({ C, P, u, t }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.forceBlink = true; const v = C.viejo; const e = easeOut(clamp(u / 0.8)); v.place(lerp(-33.6, -35.2, e), 0, lerp(2.2, -0.6, e), HOSP.bedX, -2.4); if (e < 1) v.pose('walk', t * 0.7, 1 - e); v.expression = 'scared'; hospital(P); },
    cam: { fov: 58, from: { pos: [-37.7, 2.75, 0.2], look: [-36.2, 0.95, -2.9] }, to: { pos: [-37.6, 2.7, -0.04999999999999999], look: [-36.2, 0.95, -2.9] }, ease: easeInOut } },
  { t: at('condiciones'), word: 'condiciones muy delicadas', subject: [-35.2, 1.65, -3.5], desc: 'El monitor marca el pulso; él está vendado',
    setup({ C, P }) { only(C, ['paciente']); const s = inBed(C); s.forceBlink = true; hospital(P); },
    cam: { fov: 46, from: { pos: [-35.65, 1.55, -2.0], look: [-35.4, 1.45, -3.5] }, to: { pos: [-35.6, 1.55, -2.3], look: [-35.35, 1.5, -3.5] }, ease: easeInOut } },
  { t: at('joven'), word: 'El joven lo miró', subject: HEAD_BED, desc: 'Abre los ojos y gira la cabeza hacia su papá',
    setup({ C, P, u }) { only(C, ['paciente']); const s = inBed(C); s.forceBlink = u < 0.25; s.turnHead(lerp(0, 0.55, easeInOut(clamp((u - 0.2) / 0.5)))); s.expression = 'sad'; s.blinkPeriod = 99; hospital(P); P.key = [-35.6, 1.8, -3.0, 0.9]; },
    cam: bedCam([0.6, 1.05, 0.45], [0.5, 0.92, 0.38]) },
  { t: at('reuniendo'), word: 'reuniendo las pocas fuerzas', subject: HEAD_BED, desc: 'Papá le toma la mano junto a la cama',
    setup({ C, P, u }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.turnHead(0.55); s.expression = 'sad'; s.blinkPeriod = 99; s.brazos(lerp(0, -0.45, easeInOut(clamp(u / 0.6))), 0);
      const v = C.viejo; v.place(-35.45, 0, -2.75, HOSP.bedX, -2.75); v.brazos(-0.2, -1.0); v.lookDown(0.3); v.expression = 'sad'; hospital(P); },
    cam: { fov: 58, from: { pos: [-37.7, 2.75, -0.5], look: [-36.2, 0.95, -2.9] }, to: { pos: [-37.6, 2.7, -0.75], look: [-36.2, 0.95, -2.9] }, ease: easeInOut } },
  { t: at('le', 5), word: 'le dijo con dificultad', subject: HEAD_BED, desc: 'Primer plano: le habla con dificultad',
    setup({ C, P, t }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.turnHead(0.55); s.expression = 'sad'; s.lookDown(Math.sin(t * 5) * 0.03); s.brazos(-0.45, 0); const v = C.viejo; v.place(-35.45, 0, -2.75, HOSP.bedX, -2.75); v.lookDown(0.3); hospital(P); P.key = [-35.6, 1.8, -3.1, 1.0]; },
    cam: bedCam([0.5, 0.85, 0.32], [0.42, 0.78, 0.28], 44) },
  { t: at('quería', 3), word: 'quería otro loro de plástico', subject: [TABLE.x, 0.97, -0.4], desc: 'Recuerdo: el loro dorado gira sobre la mesa del cumpleaños',
    sepia: MEMORY,
    setup({ C, P, t }) { party(C, P, 15, { candles: false }); P.cake = false; P.hero = [TABLE.x, TABLE.top, -0.4, t * 1.2, 1.0]; P.heroGlow = 1; },
    cam: { fov: 38, from: { pos: [TABLE.x - 0.1, 1.08, 0.3], look: [TABLE.x, 0.98, -0.4] }, to: { pos: [TABLE.x - 0.05, 1.05, 0.15], look: [TABLE.x, 0.98, -0.4] }, ease: easeInOut } },
  { t: at('antes'), word: 'antes de poder explicar', subject: HEAD_BED, desc: 'Papá se inclina; el hijo cierra los ojos',
    setup({ C, P, u }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.turnHead(0.55); s.expression = 'sad'; s.forceBlink = u > 0.55; s.brazos(lerp(-0.45, 0, clamp((u - 0.55) / 0.3)), 0);
      const v = C.viejo; v.place(-35.45, 0, -2.75, HOSP.bedX, -2.75); v.brazos(-0.2, -1.0); v.lookDown(0.45); v.expression = 'scared'; hospital(P); },
    cam: { fov: 58, from: { pos: [-37.7, 2.75, -0.7], look: [-36.2, 0.95, -2.9] }, to: { pos: [-37.6, 2.7, -0.95], look: [-36.2, 0.95, -2.9] }, ease: easeInOut } },
  { t: at('falleció'), word: 'falleció', subject: HEAD_BED, desc: 'La luz baja; papá agacha la cabeza junto a la cama',
    setup({ C, P, u }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.forceBlink = true; s.turnHead(0.55);
      const v = C.viejo; v.place(-35.45, 0, -2.75, HOSP.bedX, -2.75); v.brazos(-0.2, -1.0); v.lookDown(0.5); v.expression = 'cry'; hospital(P, { hosp: lerp(1, 0.35, clamp(u / 0.6)), monitor: 'off' }); },
    cam: { fov: 58, from: { pos: [-37.7, 2.75, 0.6], look: [-36.2, 0.95, -2.9] }, to: { pos: [-37.6, 2.7, 0.35], look: [-36.2, 0.95, -2.9] }, ease: easeInOut } },
  { t: at('padre', 5), word: 'completamente destrozado', subject: 'viejo', desc: 'Papá de rodillas junto a la cama, llorando',
    shake: () => 0.0015,
    setup({ C, P, u }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.forceBlink = true; s.turnHead(0.55);
      const v = C.viejo; v.place(-35.45, 0, -2.6, HOSP.bedX, -2.6); v.pose('kneel', 0, easeOut(clamp(u / 0.35))); v.brazos(-1.45, -1.45); v.expression = 'cry'; hospital(P, { hosp: 0.35, monitor: 'off' }); P.key = [-34.6, 1.8, -1.6, 0.9]; },
    cam: { fov: 54, from: { pos: [-38.0, 1.65, -0.6], look: [-35.5, 1.0, -2.6] }, to: { pos: [-37.9, 1.6, -0.8], look: [-35.5, 1.0, -2.6] }, ease: easeInOut } },
  // ---------------- recuerdos
  { t: at('Durante', 3), word: 'había querido saber', subject: 'nino', desc: 'Recuerdo: el cumpleaños de los 15',
    sepia: MEMORY,
    setup({ C, P, t }) { const { p } = party(C, P, 15); p.brazos(-1.3 + Math.sin(t * 10) * 0.25, -1.3 - Math.sin(t * 10) * 0.25); P.kidParrot = true; C.nino.brazos(-0.8, -2.3); },
    cam: { fov: 58, from: { pos: [-1.6, 2.1, 1.8], look: [-3.3, 1.15, -1.6] }, to: { pos: [-1.9, 2.0, 1.5], look: [-3.3, 1.15, -1.6] }, ease: easeInOut } },
  { t: at('aquellos'), word: 'aquellos extraños regalos', subject: [TABLE.x, 1.0, -1.0], desc: 'Recuerdo: la mesa llena de loros',
    sepia: MEMORY,
    setup({ C, P }) { party(C, P, 18); P.layout = ['table', 52]; C.nino.brazos(-2.4, -2.4); },
    cam: { fov: 54, from: { pos: [TABLE.x + 1.2, 1.6, 0.9], look: [TABLE.x, 0.95, -1.0] }, to: { pos: [TABLE.x + 0.9, 1.75, 1.1], look: [TABLE.x, 0.95, -1.0] }, ease: easeInOut } },
  { t: at('ahora'), word: 'jamás podría preguntárselo', subject: 'viejo', desc: 'Papá sentado junto a la cama, cabizbajo, en penumbra',
    setup({ C, P }) { only(C, ['paciente', 'viejo']); const s = inBed(C); s.forceBlink = true; s.turnHead(0.55);
      const v = C.viejo; seat(v, -35.25, 0.5, -1.95, HOSP.bedX, -1.95); v.lookDown(0.45); v.brazos(-1.0, -1.0); v.expression = 'cry'; hospital(P, { hosp: 0.35, monitor: 'off' }); P.key = [-34.4, 1.9, -0.6, 0.8]; },
    cam: { fov: 56, from: { pos: [-38.0, 1.75, -0.4], look: [-35.4, 1.05, -2.0] }, to: { pos: [-37.9, 1.7, -0.6], look: [-35.4, 1.05, -2.0] }, ease: easeInOut } },
  { t: at('comenzó'), word: 'recordar todos los loros', subject: [3.6, 0.8, -1.5], desc: 'Recuerdo: el cuarto lleno de loros',
    sepia: MEMORY,
    setup({ C, P }) { only(C, []); P.mode = DAY; P.lights = 1; P.layout = ['room', 64]; },
    cam: { fov: 56, from: { pos: [5.2, 2.0, 2.6], look: [3.0, 0.7, -1.8] }, to: { pos: [4.4, 1.8, 2.4], look: [3.0, 0.7, -1.8] }, ease: easeInOut } },
  { t: at('comprado'), word: 'desde que tenía quince años', subject: 'papa', desc: 'Recuerdo: papá comprando el primer loro',
    sepia: MEMORY,
    setup({ C, P }) { only(C, ['papa', 'vendedora']); const p = C.papa; p.place(45.0, 0, -2.2, 45.0, -4); p.brazos(-0.2, -1.5); P.dadParrot = true; P.mode = DAY; const v = C.vendedora; v.place(47.8, 0, 2.5, 46, -1); v.expression = 'smile'; },
    cam: { fov: 58, from: { pos: [47.3, 1.8, -3.1], look: [45.0, 1.4, -2.2] }, to: { pos: [47.1, 1.8, -3.1], look: [45.0, 1.4, -2.2] }, ease: easeInOut } },
  { t: at('Entonces'), word: 'recordó un pequeño detalle', subject: 'viejo', desc: 'Papá levanta la mirada: algo le vino a la mente',
    setup({ C, P, u }) { only(C, ['viejo']); const v = C.viejo; seat(v, -35.25, 0.5, -1.95, HOSP.bedX, -1.95); v.lookDown(lerp(0.4, -0.05, easeInOut(clamp(u / 0.4)))); v.brazos(-1.0, -1.0); v.expression = u > 0.35 ? 'scared' : 'cry'; v.blinkPeriod = 99; hospital(P, { hosp: 0.35, monitor: 'off' }); P.key = [-35.0, 1.9, -1.0, 1.4]; },
    cam: faceCam('viejo', { dist: 1.0, dist1: 0.8, side: -0.15, up: 0.02, fov: 46 }) },
  { t: at('detalle'), word: 'detalle', subject: [DESK[0], 0.95, DESK[1]], desc: 'Primerísimo plano del loro dorado sobre el escritorio',
    sepia: () => 0.4,
    setup({ C, P, t }) { only(C, []); P.mode = SUNSET; P.lights = 0.3; P.hero = [DESK[0] - 0.05, 0.775, DESK[1] + 0.1, 1.0 + t * 0.25, 1.0]; P.heroGlow = 1.2; },
    cam: { fov: 34, from: { pos: [DESK[0] + 0.5, 1.07, DESK[1] + 0.25], look: [DESK[0] - 0.05, 1.03, DESK[1] + 0.1] }, to: { pos: [DESK[0] + 0.38, 1.06, DESK[1] + 0.2], look: [DESK[0] - 0.05, 1.04, DESK[1] + 0.1] }, ease: easeInOut } },
  { t: at('repente'), word: 'todas las piezas encajan', subject: [SHELF.x, 1.6, SHELF.z], desc: 'Las repisas se llenan, loro por loro',
    sepia: MEMORY,
    setup({ C, P, u }) { only(C, []); P.mode = DAY; P.lights = 1; P.layout = ['shelf', Math.min(32, 1 + Math.floor(easeIn(u) * 34))]; },
    cam: { fov: 56, from: { pos: [SHELF.x, 1.7, -0.3], look: [SHELF.x, 1.6, SHELF.z] }, to: { pos: [SHELF.x, 1.68, -0.7], look: [SHELF.x, 1.6, SHELF.z] }, ease: easeInOut } },
  { t: at('comprendió'), word: 'cuando comprendió', subject: 'viejo', desc: 'Papá comprende: el rostro se le quiebra',
    shake: (u) => 0.001 + u * 0.002,
    setup({ C, P, u }) { only(C, ['viejo']); const v = C.viejo; seat(v, -35.25, 0.5, -1.95, HOSP.bedX, -1.95); v.brazos(-1.0, -1.0); v.expression = u > 0.5 ? 'cry' : 'scared'; v.blinkPeriod = 99; hospital(P, { hosp: 0.35, monitor: 'off' }); P.key = [-35.0, 1.9, -1.0, 1.4]; },
    cam: faceCam('viejo', { dist: 1.5, dist1: 0.75, side: 0.2, side1: 0.05, up: 0.02, fov: 46 }) },
  { t: at('derrumbó'), word: 'se derrumbó por completo', subject: 'viejo', desc: 'Cae de rodillas con las manos en la cabeza',
    shake: () => 0.002,
    setup({ C, P, u }) { only(C, ['viejo', 'paciente']); const s = inBed(C); s.forceBlink = true; s.turnHead(0.55); const v = C.viejo; v.place(-35.4, 0, -0.4, -37.6, 0.8); v.pose('kneel', 0, easeOut(clamp(u / 0.3))); v.brazos(-PI, -PI); v.expression = 'cry'; hospital(P, { hosp: 0.3, monitor: 'off' }); P.key = [-34.4, 2.4, -0.6, 1.0]; },
    cam: { fov: 56, from: { pos: [-37.5, 2.3, 1.1], look: [-35.4, 0.75, -0.5] }, to: { pos: [-37.3, 2.2, 0.9], look: [-35.4, 0.75, -0.5] }, ease: easeInOut } },
  { t: at('Tú'), word: '¿sabes cuál era la verdad?', subject: [-37.65, 0.8, -3.4], desc: 'Final: un loro dorado sobre la mesita del hospital, en penumbra',
    setup({ C, P }) { only(C, []); hospital(P, { hosp: 0.25, monitor: 'off' }); P.hero = [-37.65, 0.62, -3.4, 1.0, 1.0]; P.heroGlow = 1.3; },
    cam: { fov: 42, from: { pos: [-38.5, 1.15, -2.3], look: [-37.65, 0.8, -3.4] }, to: { pos: [-38.35, 1.05, -2.55], look: [-37.65, 0.8, -3.4] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'loro',
  title: 'El loro dorado',
  audio: 'audio/loro.mp3',
  duration: 84.66,
  exposure: 1.12,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    if (!C.papa.dressed) {
      C.papa.dressed = true;
      // papá (joven y canoso): lentes y bigote
      for (const [c, mc] of [[C.papa, '#3b2a1e'], [C.viejo, '#bdbdbd']]) {
        const frameM = M('#2b2b2b', { roughness: 0.4 });
        for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20), frameM); r.position.set(s * 0.22, 0.72, 0.63); c.cuello.add(r); }
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), frameM); br.position.set(0, 0.74, 0.64); c.cuello.add(br);
        const mus = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.06), M(mc)); mus.position.set(0, 0.42, 0.62); c.cuello.add(mus);
      }
      // loros en la mano (chico y papá), canasta con loros, teléfono, caja de mudanza, venda
      const handParrot = (c) => { const p = makeParrot(1 / c.scale); p.position.set(0, -2.15, 0.45); p.rotation.x = PI / 2; c.hombroDer.add(p); return p; };
      C.nino.parrot = handParrot(C.nino); C.papa.parrot = handParrot(C.papa);
      const bk = new THREE.Group(); box(bk, M('#c8a165', { roughness: 0.9 }), 1.1, 0.6, 0.8, 0, -2.5, 0.25); box(bk, M('#8a6a3a'), 0.08, 0.5, 0.08, 0, -2.0, 0.25);
      for (let i = 0; i < 6; i++) { const p = makeParrot(1.6, false); p.position.set(-0.35 + (i % 3) * 0.35, -2.3, 0.05 + Math.floor(i / 3) * 0.35); bk.add(p); }
      C.papa.hombroDer.add(bk); C.papa.basket = bk;
      const ph = new THREE.Group(); box(ph, M('#111', { roughness: 0.3 }), 0.3, 0.55, 0.1, 0, -2.15, 0.4); C.viejo.hombroDer.add(ph); C.viejo.phone = ph;
      const bx = new THREE.Group(); box(bx, M('#c89b62', { roughness: 0.9 }), 2.6, 1.7, 1.6, 0, 3.0, 1.55); box(bx, M('#e8d3a8'), 2.62, 0.2, 1.62, 0, 3.86, 1.55, { cast: false }); C.hijo.root.add(bx); C.hijo.box = bx;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.645, 0.645, 0.22, 28, 1, true), M('#ffffff', { roughness: 0.9, side: THREE.DoubleSide })); band.position.y = 0.95; C.paciente.cuello.add(band);
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.x = 0; }
    return { mode: 0, lights: 0, party: 0, age: 15, candles: false, cake: false, gift: -1, hero: null, heroGlow: 0, layout: null, dust: 0, kidParrot: false, dadParrot: false, basket: false, box: false,
      phoneHand: false, ring: false, police: false, hospOut: false, hosp: 0, monitor: 'beat', door: 0, key: null };
  },

  apply(W, { T, P, C, grade }) {
    const m = P.mode; // 0 día, 1 atardecer, 2 noche
    const night = clamp(m - 1), sunset = m < 1 ? m : 2 - m;
    W.sky.uniforms.mode.value = m;
    W.stars.visible = night > 0.5; W.clouds.visible = night < 0.5;
    W.sun.intensity = 3.0 * (1 - night) * (1 - sunset * 0.35);
    W.sun.color.set(sunset > 0.4 ? '#ffb070' : '#fff0d6');
    W.sun.position.set(-14, 22 - sunset * 14, 18);
    W.hemi.intensity = 1.1 * (1 - night * 0.75);
    W.hemi.color.set(night > 0.5 ? '#7f8fc9' : '#fff6e8');
    W.fog.color.set(night > 0.5 ? '#121626' : sunset > 0.4 ? '#f2c7a8' : '#dfe9f5');
    const lit = clamp(P.lights || 0);
    W.glass.emissiveIntensity = night > 0.5 ? lit * 0.9 : 0;
    W.lamps.forEach(([l, b]) => { l.intensity = night > 0.5 ? 12 : 0; b.emissiveIntensity = night > 0.5 ? 1.6 : 0; });
    W.porch.intensity = night > 0.5 ? 4 : 0;
    W.ceilLiving.intensity = 5 * lit; W.ceilRoom.intensity = 5 * lit;
    W.floorLamp.intensity = 6 * lit; W.shade.emissiveIntensity = 0.8 * lit; W.deskLamp.intensity = 2 * lit;
    // cumpleaños
    W.party.visible = !!P.party; W.cake.visible = !!P.cake;
    W.plaqueMat.map = W.ageTex[P.age] || W.ageTex[15];
    W.flames.forEach((f, i) => { f.visible = !!P.candles; f.scale.y = 1.6 + Math.sin(T * 23 + i * 1.7) * 0.25; });
    W.candleLight.intensity = P.candles && P.cake ? 1.5 + Math.sin(T * 19) * 0.3 : 0;
    W.gift.visible = P.gift >= 0; W.gift.position.set(TABLE.x, TABLE.top, -0.45);
    W.giftLid.position.set(0, 0.34 + clamp(P.gift) * 0.35, -clamp(P.gift) * 0.25); W.giftLid.rotation.x = -clamp(P.gift) * 0.9;
    // loro protagonista
    W.hero.visible = !!P.hero; W.heroLight.intensity = 0;
    if (P.hero) { const [x, y, z, ry, s] = P.hero; W.hero.position.set(x, y, z); W.hero.rotation.set(0, ry, 0); W.hero.scale.setScalar(s); W.heroLight.position.set(x + 0.35, y + 0.55, z + 0.45); W.heroLight.intensity = 2.2 * (P.heroGlow || 1); }
    // loros de la casa
    W.parrots.forEach((p) => (p.visible = false));
    W.dust.forEach((d, i) => (d.visible = i < (P.dust || 0)));
    if (P.layout) {
      const [kind, n] = P.layout;
      const spots = kind === 'shelf' ? W.slots : kind === 'table' ? W.tableSlots : [...W.slots, ...W.roomSpots];
      for (let i = 0; i < Math.min(n, spots.length, W.parrots.length); i++) { const p = W.parrots[i], s = spots[i]; p.visible = true; p.position.set(s[0], s[1], s[2]); p.rotation.set(0, s[3] || 0, 0); }
    }
    C.nino.parrot.visible = !!P.kidParrot; C.papa.parrot.visible = !!P.dadParrot; C.papa.basket.visible = !!P.basket;
    C.viejo.phone.visible = !!P.phoneHand; C.hijo.box.visible = !!P.box;
    W.door.rotation.y = (P.door || 0) * 1.4;
    // teléfono que suena
    W.phone.visible = !P.phoneHand;
    W.phoneScreen.emissiveIntensity = P.ring ? 1.6 : 0; W.phoneLight.intensity = P.ring ? 1.5 + Math.sin(T * 30) * 0.5 : 0;
    W.phone.rotation.y = P.ring ? Math.sin(T * 60) * 0.12 : 0;
    // patrulla
    const flip = Math.sin(T * 9) > 0;
    W.lightR.intensity = P.police ? (flip ? 16 : 2) : 0; W.lightB.intensity = P.police ? (flip ? 2 : 16) : 0;
    W.barR.emissiveIntensity = P.police ? (flip ? 3 : 0.4) : 0; W.barB.emissiveIntensity = P.police ? (flip ? 0.4 : 3) : 0;
    W.hospDoor.intensity = P.hospOut ? 6 : 0;
    // hospital
    W.hospLight.intensity = 7 * (P.hosp || 0); W.hospMoon.intensity = P.hosp ? 3 : 0;
    W.monitorMat.map = P.monitor === 'beat' ? W.hbTex : W.flatTex;
    W.monitorMat.color.set(P.monitor === 'off' ? '#000000' : '#ffffff');
    W.hbTex.offset.x = T * 0.6;
    W.monLight.intensity = P.hosp && P.monitor === 'beat' ? 1.2 : 0;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    const sad = P.hosp && P.hosp < 0.6;
    grade.vignette.value = sad ? 0.45 : 0.25;
    grade.desat.value = sad ? 0.2 : 0;
    const fade = clamp((T - 84.15) / 0.45);
    const blue = sad ? 0.08 : 0;
    grade.tint.value.setRGB((1 - fade) * (1 - blue), (1 - fade) * (1 - blue * 0.5), 1 - fade);
  },
};
