// Historia 13: "El cero verde" (misterio, 77.8 s). Salón de clases, casa (sala con sofá, cuarto con puerta), hospital de noche.
// Cara clásica de Roblox por defecto; el pelo no tapa los ojos. Sin gráficos superpuestos. Nada gráfico.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, checkerTex, wall, frame } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
[1.91,2.22,"Saqué diez"],
[2.34,4.02,"en mi examen de matemáticas y tenía tanto"],
[4.27,5.66,"miedo de que mi papá se enojara que"],
[6.21,7.18,"decidí cambiar la calificación."],
[7.38,9.91,"Sin que nadie me viera, agregué un cero para convertir aquel diez en un cien."],
[10.43,11.23,"Cuando llegué a casa,"],
[11.47,12.78,"le entregué el examen a mi papá."],
[13.26,14.75,"Lo extraño fue que apenas lo miró"],
[14.92,16.2,"y no pareció darle importancia."],
[16.62,17.21,"Pero mi hermana,"],
[17.44,18.92,"que tenía una enfermedad del corazón,"],
[19.17,20.91,"se acercó y señaló la calificación."],
[21.38,22.21,"Entonces susurró:"],
[22.65,24.08,"«Esos dos ceros son diferentes."],
[24.44,25.05,"Uno es rojo y"],
[25.18,25.88,"el otro es verde."],
[26.29,27.47,"¿Acaso papá no se da cuenta?»."],
[28.03,29.51,"Me quedé completamente confundido."],
[29.92,32.29,"Yo estaba seguro de que había hecho el cambio perfectamente."],
[32.72,35.48,"¿Cómo era posible que mi hermana hubiera notado algo que mi papá no vio?"],
[36.06,37.28,"Después de regañarme un poco,"],
[37.57,39,"mi papá me dejó ir a mi habitación."],
[39.47,40.79,"Pensé que todo había terminado"],
[40.98,42.55,"y que pronto se olvidaría del asunto."],
[43.02,43.87,"Pero un rato después,"],
[44.11,45.93,"escuché sus pasos acercándose a mi puerta."],
[46.4,47.87,"Con una voz muy tranquila, me dijo:"],
[48.32,48.56,"«Hijo,"],
[49.02,51.46,"tu hermana tiene que ir al hospital para hacerse unos estudios."],
[51.82,52.94,"Quiero que vengas con nosotros»."],
[53.48,56.45,"Estaba a punto de abrir la puerta cuando recordé las palabras de mi hermana."],
[56.92,58.89,"Uno de los ceros era rojo y el otro verde."],
[59.43,60.81,"Entonces pensé en su enfermedad,"],
[61.14,62.26,"en la reacción de mi papá"],
[62.46,64.31,"y en aquella extraña visita al hospital."],
[64.78,65.3,"De repente,"],
[65.52,67.49,"comprendí un detalle que había pasado por alto."],
[67.91,69.92,"Mi rostro se puso completamente pálido."],
[70.38,72.63,"Y cuando entendí lo que realmente estaba ocurriendo,"],
[72.89,74.04,"me derrumbé por completo."],
[74.54,74.72,"¿Tú,"],
[75,76.19,"que eres tan inteligente,"],
[76.43,77.53,"sabes cuál era la verdad?"],
];
const DESKS = [[42.6, -0.4], [45, -0.4], [47.4, -0.4], [42.6, 1.6], [45, 1.6], [47.4, 1.6]];
const COFFEE = [-3.9, 0.43, 1.15];
const SOFA = [-2.4, 2.55];
const CABINET = [41.3, 1.0, 3.55];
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

  // ------------------------------------------------ salón de clases (interior): x 40..50, z -4..4
  { const cx = 45;
    const cwall = () => texMat(wallpaperTex('#e3f1dc', '#d2e8c6', 'stripes'), 6, 2, { roughness: 0.9 });
    const copt = (pos, neg, openings = []) => ({ H: 3.2, matPos: pos, matNeg: neg, openings, colliders });
    wall(scene, 'x', -4, 40, 50, copt(cwall, () => M('#d9c8a8')));
    wall(scene, 'x', 4, 40, 50, copt(() => M('#d9c8a8'), cwall, [{ a: 46.2, b: 47.4, y0: 0, y1: 2.3 }]));
    wall(scene, 'z', 40, -4, 4, copt(cwall, () => M('#d9c8a8')));
    wall(scene, 'z', 50, -4, 4, copt(() => M('#d9c8a8'), cwall, [WIN(-2.4, -0.6, 1.0, 2.4), WIN(0.6, 2.4, 1.0, 2.4)]));
    box(scene, texMat(woodTex('#c9a27a', 9), 10, 8, { roughness: 0.6 }), 10, 0.1, 8, cx, -0.03, 0, { cast: false });
    box(scene, M('#fbf7f0'), 10.3, 0.12, 8.3, cx, 3.26, 0);
    for (const z of [-1.5, 1.5]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, roughness: 0.05 })); g.position.set(49.95, 1.7, z); g.rotation.y = -PI / 2; scene.add(g); }
    // pizarrón con operaciones
    const bb = canvasTex(1024, 320, (g, w, h) => { g.fillStyle = '#20402f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a3a'; g.lineWidth = 24; g.strokeRect(0, 0, w, h); g.fillStyle = 'rgba(245,245,235,0.92)'; g.font = 'bold 64px "Comic Sans MS", Arial'; g.fillText('7 × 8 = 56', 70, 110); g.fillText('12 ÷ 3 = 4', 70, 220); g.fillText('x + 5 = 9', 560, 110); g.fillText('x = 4', 600, 220); g.fillStyle = 'rgba(255,214,90,0.9)'; g.fillText('EXAMEN', 560, 290); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.56), new THREE.MeshStandardMaterial({ map: bb, roughness: 0.9 })); board.position.set(cx, 1.75, -3.91); scene.add(board);
    box(scene, M('#8a6a3a'), 5.0, 0.06, 0.14, cx, 0.95, -3.86);
    { const cl = canvasTex(128, 128, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 60, 0, PI * 2); g.fill(); g.strokeStyle = '#2b2d31'; g.lineWidth = 6; g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke(); }); const c = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshStandardMaterial({ map: cl })); c.position.set(cx, 2.85, -3.9); scene.add(c); }
    // escritorio de la maestra, pupitres y sillas
    box(scene, M('#8a5a3a', { roughness: 0.5 }), 1.8, 0.08, 0.8, 44.2, 0.76, -2.6, L); box(scene, M('#7a4a2a'), 1.7, 0.7, 0.05, 44.2, 0.38, -2.95);
    box(scene, M('#e63946'), 0.25, 0.25, 0.25, 43.6, 0.93, -2.6); box(scene, M('#f4f1e8'), 0.5, 0.08, 0.35, 44.7, 0.84, -2.55);
    const deskM = M('#d8b48a', { roughness: 0.5 }), legM = M('#5a5e63', { metalness: 0.5, roughness: 0.4 }), seatM = M('#2e86de', { roughness: 0.5 });
    for (const [x, z] of DESKS) {
      box(scene, deskM, 0.95, 0.05, 0.62, x, 0.72, z, L); for (const [dx, dz] of [[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.26], [0.42, 0.26]]) box(scene, legM, 0.04, 0.7, 0.04, x + dx, 0.35, z + dz);
      box(scene, seatM, 0.55, 0.05, 0.5, x, 0.45, z + 0.62, L); box(scene, seatM, 0.55, 0.45, 0.05, x, 0.72, z + 0.88); for (const [dx, dz] of [[-0.24, 0.42], [0.24, 0.42], [-0.24, 0.82], [0.24, 0.82]]) box(scene, legM, 0.035, 0.45, 0.035, x + dx, 0.22, z + dz);
      box(scene, M(['#ffd23f', '#7ed957', '#ff9f43'][Math.floor(rnd() * 3)]), 0.3, 0.04, 0.22, x + 0.28, 0.76, z - 0.12);
    }
    // casilleros y gabinete del rincón
    for (let i = 0; i < 7; i++) { const x = 42.3 + i * 0.42; box(scene, M(i % 2 ? '#3d7be0' : '#2e6fcf', { metalness: 0.3, roughness: 0.5 }), 0.4, 2.0, 0.5, x, 1.0, 3.68, L); for (let k = 0; k < 3; k++) box(scene, M('#1d4f9a'), 0.24, 0.02, 0.02, x, 1.7 + k * 0.06, 3.42, { cast: false }); box(scene, M('#c8ccd2', { metalness: 0.7 }), 0.03, 0.12, 0.03, x + 0.14, 1.1, 3.42); }
    box(scene, M('#a0673c', { roughness: 0.6 }), 1.2, 1.0, 0.6, CABINET[0], 0.5, CABINET[2], L); box(scene, M('#8a5a3a'), 1.25, 0.04, 0.65, CABINET[0], 1.0, CABINET[2]);
    box(scene, M('#f4f1e8'), 0.25, 0.3, 0.2, CABINET[0] + 0.42, 1.17, CABINET[2] + 0.1);
    // carteles y plantas
    const poster = (x, z, ry, draw) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.65), new THREE.MeshStandardMaterial({ map: canvasTex(180, 130, draw), roughness: 0.8 })); p.position.set(x, 2.0, z); p.rotation.y = ry; scene.add(p); };
    poster(40.08, -1.5, PI / 2, (g, w, h) => { g.fillStyle = '#fff3c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#e63946'; g.font = 'bold 40px Arial'; g.fillText('A B C', 30, 60); g.fillStyle = '#2e86de'; g.fillText('1 2 3', 30, 110); });
    poster(40.08, 1.2, PI / 2, (g, w, h) => { g.fillStyle = '#bfe3ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#58b04a'; g.beginPath(); g.ellipse(70, 70, 50, 34, 0.3, 0, PI * 2); g.fill(); g.beginPath(); g.ellipse(135, 55, 26, 20, 0, 0, PI * 2); g.fill(); });
    plant(scene, 49.4, -3.4, 1.2); plant(scene, 40.6, -3.4, 1.0);
    W.classLights = [];
    for (const x of [42.5, 45, 47.5]) { box(scene, E('#ffffff', 1.4), 0.25, 0.05, 3.0, x, 3.18, 0, { cast: false }); const l = new THREE.PointLight('#fff8ec', 0, 11, 1.3); l.position.set(x, 2.9, 0); scene.add(l); W.classLights.push(l); }
  }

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
  // ------------------------------------------------ extras de "El cero verde"
  // examen: 10 en rojo encerrado por la maestra; en la versión 100 el cero añadido es verde y queda fuera del círculo
  const examDraw = (green) => (g, w, h) => {
    g.fillStyle = '#fdfdf8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b9d3f0'; g.lineWidth = 2; for (let y = 190; y < h; y += 30) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    g.strokeStyle = '#f2a0a0'; g.beginPath(); g.moveTo(52, 160); g.lineTo(52, h); g.stroke();
    g.fillStyle = '#2b2d31'; g.font = 'bold 22px Arial'; g.fillText('EXAMEN DE', 24, 46); g.fillText('MATEMÁTICAS', 24, 74); g.font = '18px Arial'; g.fillText('Nombre: ___________', 24, 120);
    g.font = '20px "Comic Sans MS", Arial'; const qs = ['1) 7 × 8 = 54', '2) 12 ÷ 3 = 5', '3) 9 + 6 = 13', '4) 15 − 7 = 9', '5) 6 × 6 = 36', '6) 81 ÷ 9 = 7'];
    qs.forEach((q, i) => { g.fillStyle = '#2b4a8a'; g.fillText(q, 62, 212 + i * 60); g.strokeStyle = '#d61f2c'; g.lineWidth = 4; const y = 204 + i * 60; if (i === 4) { g.beginPath(); g.moveTo(300, y); g.lineTo(310, y + 10); g.lineTo(330, y - 12); g.stroke(); } else { g.beginPath(); g.moveTo(300, y - 10); g.lineTo(322, y + 10); g.moveTo(322, y - 10); g.lineTo(300, y + 10); g.stroke(); } });
    g.fillStyle = '#d61f2c'; g.font = 'bold 92px "Comic Sans MS", Arial'; g.textAlign = 'center'; g.fillText('1', 260, 128); g.fillText('0', 312, 128);
    g.strokeStyle = '#d61f2c'; g.lineWidth = 5; g.beginPath(); g.ellipse(286, 96, 66, 52, 0, 0, PI * 2); g.stroke();
    if (green) { g.fillStyle = '#1faa59'; g.fillText('0', 366, 128); }
    g.textAlign = 'left';
  };
  W.examTex = { 10: canvasTex(420, 560, examDraw(false)), 100: canvasTex(420, 560, examDraw(true)) };
  W.examMat = new THREE.MeshStandardMaterial({ map: W.examTex[10], roughness: 0.9, side: THREE.DoubleSide });
  W.exam = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), W.examMat); W.exam.receiveShadow = true; W.exam.visible = false; scene.add(W.exam);
  W.pen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), M('#1faa59', { roughness: 0.4 })); W.pen.rotation.z = 0.5; W.pen.visible = false; scene.add(W.pen);
  // sofá de la hermana, manta, cojín de corazón, mesita con pastillas, mesa de centro
  { const sofaM = M('#e8a0bf', { roughness: 0.95 });
    box(scene, sofaM, 2.0, 0.45, 0.9, SOFA[0], 0.24, SOFA[1], L); box(scene, sofaM, 2.0, 0.9, 0.25, SOFA[0], 0.65, SOFA[1] + 0.55); for (const s of [-1, 1]) box(scene, sofaM, 0.22, 0.65, 0.9, SOFA[0] + s * 1.0, 0.4, SOFA[1]);
    W.sofaBlanket = box(scene, M('#9fc5e8', { roughness: 1 }), 0.95, 0.12, 0.75, SOFA[0] + 0.2, 0.62, SOFA[1] - 0.45);
    const hm = M('#e63946', { roughness: 0.6 }); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), hm); b.position.set(SOFA[0] - 0.62 + s * 0.08, 0.78, SOFA[1] + 0.25); scene.add(b); } const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.2, 14), hm); tip.rotation.x = PI; tip.position.set(SOFA[0] - 0.62, 0.62, SOFA[1] + 0.25); scene.add(tip);
    box(scene, M('#7a5232', { roughness: 0.5 }), 0.5, 0.55, 0.5, -0.9, 0.275, 2.6, L);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12), M('#ff9f43', { roughness: 0.3 })); b.position.set(-1.02 + i * 0.1, 0.61, 2.52); scene.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 12), M('#ffffff')); c.position.set(-1.02 + i * 0.1, 0.685, 2.52); scene.add(c); }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 12), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.5, roughness: 0.05 })); glass.position.set(-0.78, 0.62, 2.7); scene.add(glass);
    const ct = M('#8a5a3a', { roughness: 0.5 }); box(scene, ct, 1.1, 0.06, 0.65, COFFEE[0], COFFEE[1] - 0.03, COFFEE[2], L); for (const [dx, dz] of [[-0.5, -0.27], [0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]]) box(scene, ct, 0.05, 0.4, 0.05, COFFEE[0] + dx, 0.2, COFFEE[2] + dz);
    box(scene, M('#ffd23f'), 0.12, 0.1, 0.12, COFFEE[0] + 0.4, COFFEE[1] + 0.05, COFFEE[2] - 0.15); }
  // libros en las repisas del cuarto
  for (const y of SHELF.rows) for (let i = 0; i < 9; i++) { const hh = 0.22 + rnd() * 0.1; box(scene, M(['#e63946', '#2e86de', '#ffd23f', '#7ed957', '#b07cff'][Math.floor(rnd() * 5)]), 0.07 + rnd() * 0.04, hh, 0.24, SHELF.x - 1.2 + i * 0.27 + rnd() * 0.05, y + hh / 2, SHELF.z + 0.02, { cast: false }); }
  // puerta del cuarto (bisagra en z = -0.6), luz por debajo y sombras de pies
  W.roomDoor = new THREE.Group(); W.roomDoor.position.set(1.0, 0, -0.6); scene.add(W.roomDoor);
  box(W.roomDoor, M('#f4f1e8', { roughness: 0.6 }), 0.06, 2.12, 1.18, 0, 1.1, 0.6); box(W.roomDoor, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.06, 0.12, 0.06, 1.0, 1.02); box(W.roomDoor, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.06, 0.12, -0.06, 1.0, 1.02);
  W.doorStrip = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffcf8a', emissiveIntensity: 0, transparent: true, opacity: 0.85, depthWrite: false });
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.1), W.doorStrip); s.rotation.x = -PI / 2; s.position.set(1.32, 0.006, 0); scene.add(s); }
  W.doorLight = new THREE.PointLight('#ffcf8a', 0, 1.8, 1.6); W.doorLight.position.set(1.2, 0.08, 0); scene.add(W.doorLight);
  W.feet = [0, 1].map(() => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.14), new THREE.MeshBasicMaterial({ color: '#1a120a', transparent: true, opacity: 0.75, depthWrite: false })); f.rotation.x = -PI / 2; f.position.set(1.25, 0.009, 0); f.visible = false; scene.add(f); return f; });

  W.key = new THREE.PointLight('#ffe2c8', 0, 5, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'yo', height: 1.75, skin: '#f1d3bd', shirt: '#2e86de', pants: '#2c3e50', shoes: '#ffffff', hair: '#3b2a1e', hairStyle: 'curly' },
  { name: 'papa', height: 2.15, skin: '#e8b892', shirt: '#6a8caf', pants: '#4a3426', shoes: '#3a2a1a', hair: '#3b2a1e', hairStyle: 'curly' },
  { name: 'hermana', height: 1.6, skin: '#f6e2d6', shirt: '#ffc2d6', pants: '#ffc2d6', shoes: '#ffffff', hair: '#5a3720', hairStyle: 'coletas' },
  { name: 'maestra', height: 2.0, skin: '#c99a6e', shirt: '#8e44ad', pants: '#2c3e50', shoes: '#111111', hair: '#2b1a12', hairStyle: 'bun' },
  { name: 'companero', height: 1.72, skin: '#e8b892', shirt: '#27ae60', pants: '#2c3e50', shoes: '#ffffff', hair: '#7a5232', hairStyle: 'curly' },
  { name: 'companera', height: 1.68, skin: '#f5d7c3', shirt: '#ff9f43', pants: '#34495e', shoes: '#ffffff', hair: '#a0602c', hairStyle: 'bun' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function lie(c, x, y, z, fx, fz) { c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2; c.root.position.y = y + 0.5 * c.dims.f; }
const DAY = 0, SUNSET = 1, NIGHT = 2;
const MY = DESKS[5];
/** posición en el mundo de un punto (u, v) del examen apoyado en plano (ver examPose) */
const onExam = ([x, y, z], u, v, w = 0.42, h = 0.56) => [x - (u - 0.5) * w, y + 0.004, z + (v - 0.5) * h];
const RED0 = onExam(COFFEE, 0.743, 0.83), GREEN0 = onExam(COFFEE, 0.871, 0.83);
const studentsSeated = (C, who = ['companero', 'companera']) => { const spots = [[42.6, -0.4], [45, -0.4]]; who.forEach((n, i) => { const [x, z] = spots[i]; seat(C[n], x, 0.45, z + 0.55, x, -10); C[n].brazos(-1.2, -1.2); }); };
function papaArmchair(C) { const p = C.papa; seat(p, ARMCHAIR[0], 0.55, ARMCHAIR[1] - 0.05, ARMCHAIR[0], -10); p.brazos(-0.7, -0.7); return p; }
function sisterSofa(C) { const h = C.hermana; seat(h, SOFA[0] + 0.2, 0.45, SOFA[1] - 0.1, SOFA[0] + 0.2, -10); h.brazos(-0.7, -0.7); return h; }
function bedLie(C) { const k = C.yo; lie(k, BED.x, 0.6, BED.z - 1.25 + k.height, BED.x, 10); return k; }
const faceCam = (name, o = {}) => ({
  fov: o.fov ?? 46, ease: o.ease ?? easeInOut,
  dyn(u, d) {
    const c = d.C[name]; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y + (o.yaw ?? 0);
    const e = (o.ease ?? easeInOut)(u);
    const dist = lerp(o.dist ?? 1.8, o.dist1 ?? (o.dist ?? 1.8) * 0.88, e), side = o.side ?? 0.3, up = o.up ?? 0.06;
    const fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return { pos: new THREE.Vector3(h.x + fx * dist + rx * side, h.y + up, h.z + fz * dist + rz * side), look: new THREE.Vector3(h.x, h.y + (o.lookDy ?? -0.04), h.z) };
  },
});
const DREAM = { dream: true };

const SHOTS = [
  // ---------------- el examen
  { t: 0.0, word: '(intro) aula', subject: 'maestra', desc: 'El salón de clases: la maestra reparte los exámenes',
    setup({ C, P, u, t }) { only(C, ['yo', 'maestra', 'companero', 'companera']); studentsSeated(C); const k = C.yo; seat(k, MY[0], 0.45, MY[1] + 0.55, MY[0], -10); k.brazos(-1.2, -1.2);
      const m = C.maestra; m.place(lerp(45.6, 46.6, u), 0, 0.6, 47.4, 1.6); m.pose('walk', t * 0.5, 0.6); m.brazos(-0.3, -1.1); P.mode = DAY; P.classLights = 1; P.examAt = [MY[0], 0.752, MY[1] + 0.05, 0]; P.paperMaestra = true; },
    cam: { fov: 58, from: { pos: [48.9, 2.6, 3.6], look: [45.0, 1.0, -0.6] }, to: { pos: [48.6, 2.5, 3.3], look: [45.0, 1.0, -0.6] }, ease: easeInOut } },
  { t: at('Saqué'), word: 'Saqué diez', subject: [MY[0], 0.74, MY[1]], desc: 'El examen en el pupitre: un 10 en rojo',
    setup({ C, P }) { only(C, []); P.mode = DAY; P.classLights = 1; P.examAt = [MY[0], 0.752, MY[1] + 0.05, 0]; P.examTex = '10'; P.key = [MY[0] + 0.3, 1.8, MY[1] - 0.4, 0.9]; },
    cam: { fov: 40, from: { pos: [MY[0] - 0.05, 1.32, MY[1] - 0.45], look: [MY[0] - 0.06, 0.74, MY[1] + 0.12] }, to: { pos: [MY[0] - 0.06, 1.22, MY[1] - 0.35], look: [MY[0] - 0.07, 0.74, MY[1] + 0.14] }, ease: easeInOut } },
  { t: at('en'), word: 'en mi examen de matemáticas', subject: 'yo', desc: 'Él mira su examen, preocupado',
    setup({ C, P }) { only(C, ['yo', 'companero']); studentsSeated(C, ['companero']); const k = C.yo; seat(k, MY[0], 0.45, MY[1] + 0.55, MY[0], -10); k.brazos(-1.3, -1.3); k.lookDown(0.3); k.expression = 'sad'; P.mode = DAY; P.classLights = 1; P.examAt = [MY[0], 0.752, MY[1] + 0.05, 0]; },
    cam: faceCam('yo', { dist: 1.9, side: -0.4, up: 0.15, lookDy: -0.2, fov: 50 }) },
  { t: at('miedo'), word: 'miedo de que mi papá se enojara', subject: 'papa', desc: 'Lo que imagina: su papá furioso',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['papa']); const p = C.papa; p.place(-4.0, 0, 0.6, -4.0, -10); p.brazos(-2.4 + Math.sin(t * 9) * 0.35, -2.4 - Math.sin(t * 9) * 0.35); p.expression = 'angry'; Object.assign(P, { mode: 0.5, lights: 0.8, dream: true, key: [-4.0, 2.2, -0.6, 1.4] }); },
    cam: faceCam('papa', { dist: 2.2, dist1: 1.7, side: 0.2, up: -0.05, lookDy: -0.1, fov: 52 }) },
  { t: at('decidí'), word: 'decidí cambiar la calificación', subject: 'yo', desc: 'Él toma una decisión',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; seat(k, MY[0], 0.45, MY[1] + 0.55, MY[0], -10); k.brazos(-1.3, -1.3); k.expression = 'determined'; P.mode = DAY; P.classLights = 1; P.examAt = [MY[0], 0.752, MY[1] + 0.05, 0]; P.key = [MY[0], 2.0, MY[1] - 1.2, 1.0]; },
    cam: faceCam('yo', { dist: 1.6, dist1: 1.3, side: 0.35, up: 0.05, fov: 46 }) },
  { t: at('Sin'), word: 'Sin que nadie me viera', subject: 'yo', desc: 'En el rincón de los casilleros, mira que nadie lo vea',
    setup({ C, P, t }) { only(C, ['yo', 'maestra', 'companero', 'companera']); studentsSeated(C); const k = C.yo; k.place(CABINET[0] + 0.1, 0, CABINET[2] - 0.75, CABINET[0], 10); k.brazos(-1.1, -1.1); k.turnHead(Math.sin(t * 3) * 0.7); k.expression = 'scared';
      const m = C.maestra; m.place(44.2, 0, -3.0, 44.2, -10); m.brazos(-0.2, -2.2); P.mode = DAY; P.classLights = 1; P.examAt = [CABINET[0], CABINET[1] + 0.03, CABINET[2], 0.2]; },
    cam: { fov: 56, from: { pos: [45.4, 2.3, -1.4], look: [41.6, 1.2, 2.9] }, to: { pos: [45.0, 2.25, -1.0], look: [41.6, 1.2, 2.9] }, ease: easeInOut } },
  { t: at('agregué'), word: 'agregué un cero', subject: [CABINET[0], CABINET[1], CABINET[2]], desc: 'Con un plumón verde, agrega un cero',
    setup({ C, P, u }) { only(C, []); P.mode = DAY; P.classLights = 1; P.examAt = [CABINET[0], CABINET[1] + 0.03, CABINET[2], 0.2]; P.write = u; P.key = [CABINET[0] + 0.3, 1.8, CABINET[2] - 0.6, 1.0]; },
    cam: { fov: 38, from: { pos: [CABINET[0] + 0.05, 1.62, CABINET[2] - 0.42], look: [CABINET[0] - 0.08, CABINET[1], CABINET[2] + 0.1] }, to: { pos: [CABINET[0] + 0.0, 1.55, CABINET[2] - 0.36], look: [CABINET[0] - 0.1, CABINET[1], CABINET[2] + 0.12] }, ease: easeInOut } },
  { t: at('cien'), word: 'un diez en un cien', subject: [CABINET[0], CABINET[1], CABINET[2]], desc: 'Ahora dice 100',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(CABINET[0] + 0.1, 0, CABINET[2] - 0.75, CABINET[0], 10); k.brazos(-1.1, -1.1); P.mode = DAY; P.classLights = 1; P.examAt = [CABINET[0], CABINET[1] + 0.03, CABINET[2], 0.2]; P.examTex = '100'; },
    cam: { fov: 46, from: { pos: [CABINET[0] - 0.3, 1.75, CABINET[2] - 0.9], look: [CABINET[0] - 0.05, CABINET[1], CABINET[2] + 0.05] }, to: { pos: [CABINET[0] - 0.25, 1.65, CABINET[2] - 0.8], look: [CABINET[0] - 0.05, CABINET[1], CABINET[2] + 0.05] }, ease: easeInOut } },
  // ---------------- en casa
  { t: at('Cuando'), word: 'Cuando llegué a casa', subject: 'yo', desc: 'Llega a casa con su mochila',
    setup({ C, P, u, t }) { only(C, ['yo']); const k = C.yo; k.place(-3.7, 0, lerp(8.6, 5.4, u), -3.7, 0); k.pose('walk', t * 0.6); k.expression = 'classic'; P.backpack = true; P.mode = 0.45; P.door = clamp((u - 0.7) / 0.3); },
    cam: { fov: 56, from: { pos: [-1.0, 2.1, 11.0], look: [-3.7, 1.4, 5.6] }, to: { pos: [-1.3, 2.0, 10.4], look: [-3.7, 1.4, 5.4] }, ease: easeInOut } },
  { t: at('entregué'), word: 'le entregué el examen a mi papá', subject: 'papa', desc: 'Le da el examen a su papá, sentado en su sillón',
    setup({ C, P, u }) { only(C, ['yo', 'papa']); papaArmchair(C); const k = C.yo; k.place(ARMCHAIR[0] + 0.15, 0, ARMCHAIR[1] - 1.25, ARMCHAIR[0], ARMCHAIR[1]); k.brazos(-0.2, lerp(-0.3, -1.35, easeOut(clamp(u / 0.5)))); k.expression = 'scared'; P.paperYo = true; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 54, from: { pos: [-3.3, 1.75, 1.0], look: [-5.3, 1.15, 1.7] }, to: { pos: [-3.5, 1.7, 1.2], look: [-5.3, 1.15, 1.7] }, ease: easeInOut } },
  { t: at('extraño'), word: 'apenas lo miró', subject: 'papa', desc: 'Papá apenas mira el examen',
    setup({ C, P, u }) { only(C, ['papa']); const p = papaArmchair(C); p.brazos(-0.7, -1.3); P.paperPapa = true; p.lookDown(u < 0.5 ? 0.25 : 0.05); p.expression = 'classic'; P.mode = 0.45; P.lights = 1; P.key = [ARMCHAIR[0] + 0.3, 2.0, ARMCHAIR[1] - 1.3, 1.0]; },
    cam: faceCam('papa', { dist: 1.9, side: 0.35, up: 0.0, lookDy: -0.15, fov: 48 }) },
  { t: at('pareció'), word: 'no pareció darle importancia', subject: 'papa', desc: 'Lo deja en la mesita y vuelve a su periódico',
    setup({ C, P, u }) { only(C, ['papa', 'yo']); const p = papaArmchair(C); p.brazos(-1.2, -1.2); P.newspaper = true; p.expression = 'classic'; const k = C.yo; k.place(ARMCHAIR[0] + 1.0, 0, ARMCHAIR[1] - 1.3, ARMCHAIR[0], ARMCHAIR[1]); k.expression = u > 0.4 ? 'classic' : 'scared'; P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 56, from: { pos: [-2.8, 2.1, -0.7], look: [-4.9, 0.95, 1.7] }, to: { pos: [-3.0, 2.0, -0.5], look: [-4.9, 0.95, 1.7] }, ease: easeInOut } },
  // ---------------- la hermana
  { t: at('Pero'), word: 'Pero mi hermana', subject: 'hermana', desc: 'Su hermana en el sofá, con su manta',
    setup({ C, P }) { only(C, ['hermana']); const h = sisterSofa(C); h.expression = 'classic'; P.blanket = true; P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 52, from: { pos: [-2.0, 1.55, 0.1], look: [-2.2, 0.95, 2.4] }, to: { pos: [-2.05, 1.5, 0.35], look: [-2.2, 0.95, 2.4] }, ease: easeInOut } },
  { t: at('enfermedad'), word: 'enfermedad del corazón', subject: 'hermana', desc: 'Se lleva la mano al pecho; pastillas en la mesita',
    setup({ C, P }) { only(C, ['hermana']); const h = sisterSofa(C); h.brazos(-0.7, -1.15); h.hombroDer.rotation.z = -0.55; h.expression = 'sad'; P.blanket = true; P.mode = 0.45; P.lights = 1; P.key = [SOFA[0], 2.0, SOFA[1] - 1.4, 1.0]; },
    cam: faceCam('hermana', { dist: 1.7, side: -0.3, up: 0.0, lookDy: -0.2, fov: 48 }) },
  { t: at('acercó'), word: 'se acercó y señaló la calificación', subject: 'hermana', desc: 'Se acerca a la mesita y señala el examen',
    setup({ C, P, u, t }) { only(C, ['hermana', 'yo']); const h = C.hermana; const e = easeOut(clamp(u / 0.55)); h.place(lerp(-2.4, -3.25, e), 0, lerp(2.2, 1.55, e), COFFEE[0], COFFEE[2]); if (e < 1) h.pose('walk', t * 0.5, 1 - e); if (u > 0.55) { h.brazos(-0.2, -0.9); h.lookDown(0.3); }
      const k = C.yo; k.place(-4.5, 0, 0.55, COFFEE[0], COFFEE[2]); k.expression = 'classic'; P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 54, from: { pos: [-2.1, 1.9, -0.6], look: [-3.7, 0.85, 1.3] }, to: { pos: [-2.3, 1.85, -0.4], look: [-3.7, 0.85, 1.3] }, ease: easeInOut } },
  { t: at('Entonces'), word: 'Entonces susurró', subject: 'hermana', desc: 'Le susurra al oído',
    setup({ C, P }) { only(C, ['hermana', 'yo']); const h = C.hermana; h.place(-3.55, 0, 0.75, -4.3, 0.6); h.brazos(-0.2, -2.35); h.hombroDer.rotation.z = -0.35; h.expression = 'classic';
      const k = C.yo; k.place(-4.3, 0, 0.6, -4.3, 5); k.turnHead(0.5); k.expression = 'classic'; P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 50, from: { pos: [-3.85, 1.55, -1.4], look: [-3.9, 1.3, 0.65] }, to: { pos: [-3.85, 1.5, -1.1], look: [-3.9, 1.3, 0.65] }, ease: easeInOut } },
  { t: at('Esos'), word: 'Esos dos ceros son diferentes', subject: COFFEE, desc: 'El examen: los dos ceros',
    setup({ C, P }) { only(C, []); P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; P.key = [-3.6, 1.6, 0.6, 0.9]; },
    cam: { fov: 40, from: { pos: [-3.85, 1.15, 0.55], look: [COFFEE[0] - 0.05, 0.43, COFFEE[2] + 0.1] }, to: { pos: [-3.95, 0.95, 0.85], look: [-4.03, 0.43, 1.3] }, ease: easeInOut } },
  { t: at('Uno'), word: 'Uno es rojo', subject: RED0, desc: 'Un cero rojo...',
    setup({ C, P }) { only(C, []); P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; P.key = [-3.7, 1.2, 1.0, 0.9]; },
    cam: { fov: 30, from: { pos: [RED0[0] + 0.02, 0.66, RED0[2] - 0.25], look: RED0 }, to: { pos: [RED0[0] + 0.01, 0.62, RED0[2] - 0.2], look: RED0 }, ease: easeInOut } },
  { t: at('otro'), word: 'el otro es verde', subject: GREEN0, desc: '...y el otro, verde',
    setup({ C, P }) { only(C, []); P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; P.key = [-3.7, 1.2, 1.0, 0.9]; },
    cam: { fov: 30, from: { pos: [RED0[0] + 0.01, 0.62, RED0[2] - 0.2], look: RED0 }, to: { pos: [GREEN0[0], 0.62, GREEN0[2] - 0.2], look: GREEN0 }, ease: easeInOut } },
  { t: at('Acaso'), word: '¿Acaso papá no se da cuenta?', subject: 'papa', desc: 'Ella mira a papá, que sigue leyendo sin notar nada',
    setup({ C, P }) { only(C, ['hermana', 'papa']); const h = C.hermana; h.place(-3.6, 0, 0.7, ARMCHAIR[0], ARMCHAIR[1]); h.expression = 'sad'; const p = papaArmchair(C); p.brazos(-1.2, -1.2); P.newspaper = true; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 56, from: { pos: [-3.9, 1.6, -1.4], look: [-4.5, 1.2, 1.5] }, to: { pos: [-3.95, 1.55, -1.2], look: [-4.5, 1.2, 1.5] }, ease: easeInOut } },
  { t: at('quedé'), word: 'Me quedé confundido', subject: 'yo', desc: 'Él se queda confundido',
    setup({ C, P, t }) { only(C, ['yo']); const k = C.yo; k.place(-4.3, 0, 0.6, -4.3, 5); k.expression = 'scared'; k.turnHead(Math.sin(t * 2) * 0.2); k.lookDown(0.1); P.mode = 0.45; P.lights = 1; P.key = [-4.0, 2.0, 1.8, 1.0]; },
    cam: faceCam('yo', { dist: 1.6, side: -0.3, up: 0.05, fov: 46 }) },
  { t: at('Yo'), word: 'había hecho el cambio perfectamente', subject: [CABINET[0], CABINET[1], CABINET[2]], desc: 'Recuerdo: escribió el cero con mucho cuidado',
    setup({ C, P, u }) { only(C, []); Object.assign(P, DREAM); P.mode = DAY; P.classLights = 1; P.examAt = [CABINET[0], CABINET[1] + 0.03, CABINET[2], 0.2]; P.write = 0.55 + u * 0.45; },
    cam: { fov: 42, from: { pos: [CABINET[0] + 0.3, 1.6, CABINET[2] - 0.5], look: [CABINET[0] - 0.08, CABINET[1], CABINET[2] + 0.1] }, to: { pos: [CABINET[0] + 0.25, 1.5, CABINET[2] - 0.42], look: [CABINET[0] - 0.08, CABINET[1], CABINET[2] + 0.1] }, ease: easeInOut } },
  { t: at('Cómo'), word: '¿Cómo era posible...?', subject: 'yo', desc: 'Mira a su hermana y luego a su papá',
    setup({ C, P, u }) { only(C, ['yo', 'hermana', 'papa']); const k = C.yo; k.place(-4.3, 0, 0.6, -4.3, 5); k.turnHead(lerp(0.6, -0.6, easeInOut(u))); k.expression = 'scared'; const h = C.hermana; h.place(-3.55, 0, 0.75, -4.3, 0.6); h.expression = 'sad';
      const p = papaArmchair(C); p.brazos(-1.2, -1.2); P.newspaper = true; P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 1; },
    cam: { fov: 58, from: { pos: [-2.4, 2.4, -1.6], look: [-4.4, 1.0, 1.3] }, to: { pos: [-2.6, 2.3, -1.4], look: [-4.4, 1.0, 1.3] }, ease: easeInOut } },
  { t: at('vio'), word: 'que mi papá no vio', subject: 'papa', desc: 'Papá, tranquilo, leyendo su periódico',
    setup({ C, P }) { only(C, ['papa']); const p = papaArmchair(C); p.brazos(-1.2, -1.2); P.newspaper = true; p.lookDown(0.1); P.mode = 0.45; P.lights = 1; P.key = [ARMCHAIR[0] + 0.3, 2.2, ARMCHAIR[1] - 1.2, 1.0]; },
    cam: faceCam('papa', { dist: 2.3, side: 0.7, up: 0.15, lookDy: -0.25, fov: 50 }) },
  { t: at('Después'), word: 'Después de regañarme un poco', subject: 'papa', desc: 'Papá lo regaña con el dedo',
    setup({ C, P, t }) { only(C, ['papa', 'yo']); const p = C.papa; p.place(-4.8, 0, 1.75, -4.4, 0.55); p.brazos(-0.2, -1.6 + Math.sin(t * 8) * 0.12); p.expression = 'angry';
      const k = C.yo; k.place(-4.4, 0, 0.55, -4.8, 1.75); k.lookDown(0.3); k.expression = 'sad'; P.mode = 0.6; P.lights = 1; },
    cam: { fov: 54, from: { pos: [-2.4, 1.8, 0.8], look: [-4.6, 1.4, 1.2] }, to: { pos: [-2.6, 1.75, 0.9], look: [-4.6, 1.4, 1.2] }, ease: easeInOut } },
  { t: at('dejó'), word: 'me dejó ir a mi habitación', subject: 'yo', desc: 'Va hacia su cuarto; papá señala la puerta',
    setup({ C, P, u, t }) { only(C, ['papa', 'yo']); const p = C.papa; p.place(-4.8, 0, 1.75, 0.8, 0); p.brazos(-0.2, -1.5); p.expression = 'classic';
      const k = C.yo; k.place(lerp(-2.6, 0.4, u), 0, lerp(0.4, 0.0, u), 3, 0); k.pose('walk', t * 0.6); k.lookDown(0.2); k.expression = 'sad'; P.mode = 0.7; P.lights = 1; P.roomDoor = 1; },
    cam: { fov: 56, from: { pos: [-3.6, 2.1, 2.9], look: [0.2, 1.2, 0.0] }, to: { pos: [-3.4, 2.05, 2.7], look: [0.4, 1.2, 0.0] }, ease: easeInOut } },
  // ---------------- en su cuarto
  { t: at('Pensé'), word: 'Pensé que todo había terminado', subject: 'yo', desc: 'Acostado en su cama, aliviado',
    setup({ C, P }) { only(C, ['yo']); const k = bedLie(C); k.brazos(-2.9, -2.9); k.expression = 'classic'; P.mode = 0.85; P.lights = 0.6; P.roomDoor = 0; P.underDoor = 1; },
    cam: { fov: 52, from: { pos: [4.3, 2.3, 0.3], look: [BED.x, 0.85, BED.z - 0.5] }, to: { pos: [4.5, 2.25, 0.0], look: [BED.x, 0.85, BED.z - 0.5] }, ease: easeInOut } },
  { t: at('olvidaría'), word: 'pronto se olvidaría del asunto', subject: 'yo', desc: 'Mira el techo; afuera oscurece',
    setup({ C, P, u }) { only(C, ['yo']); const k = bedLie(C); k.brazos(-2.9, -2.9); k.expression = 'classic'; P.mode = lerp(1.0, 1.6, u); P.lights = 0.5; P.underDoor = 1; },
    cam: { fov: 46, from: { pos: [BED.x - 0.4, 1.9, BED.z - 0.55], look: [BED.x, 0.8, BED.z - 1.2] }, to: { pos: [BED.x - 0.35, 1.8, BED.z - 0.6], look: [BED.x, 0.8, BED.z - 1.2] }, ease: easeInOut } },
  { t: at('rato'), word: 'Pero un rato después', subject: [1.0, 1.1, 0], desc: 'De noche: la puerta cerrada y la luz por debajo',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; seat(k, BED.x - 0.55, 0.6, BED.z + 0.4, 1, 0); k.brazos(-0.8, -0.8); k.expression = 'classic'; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; },
    cam: { fov: 56, from: { pos: [5.3, 1.6, 2.4], look: [1.0, 0.9, 0.0] }, to: { pos: [5.0, 1.55, 2.2], look: [1.0, 0.9, 0.0] }, ease: easeInOut } },
  { t: at('escuché'), word: 'escuché sus pasos', subject: [1.08, 0.05, 0], desc: 'Bajo la puerta: las sombras de unos pies que se acercan',
    setup({ C, P, u }) { only(C, []); P.mode = NIGHT; P.lights = 0.1; P.livingOn = 1; P.underDoor = 1; P.steps = u; },
    cam: { fov: 46, from: { pos: [2.3, 0.28, 0.5], look: [1.05, 0.06, 0.0] }, to: { pos: [2.0, 0.24, 0.4], look: [1.05, 0.06, 0.0] }, ease: easeInOut } },
  { t: at('puerta'), word: 'acercándose a mi puerta', subject: 'yo', desc: 'Él mira la puerta, asustado',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; seat(k, BED.x - 0.55, 0.6, BED.z + 0.4, 1, 0); k.brazos(-1.0, -1.0); k.expression = 'scared'; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.steps = 1; P.key = [4.6, 1.9, 0.4, 1.0]; },
    cam: faceCam('yo', { dist: 1.5, dist1: 1.2, side: 0.3, up: 0.05, fov: 46 }) },
  { t: at('voz'), word: 'Con una voz muy tranquila', subject: 'papa', desc: 'Del otro lado: papá frente a la puerta cerrada',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(-1.1, 0, 0.1, 3, 0.1); p.brazos(-0.2, -0.2); p.expression = 'classic'; P.mode = NIGHT; P.lights = 0; P.livingOn = 0.7; P.underDoor = 1; },
    cam: { fov: 52, from: { pos: [-2.8, 1.75, 1.9], look: [0.2, 1.5, 0.0] }, to: { pos: [-2.6, 1.75, 1.7], look: [0.2, 1.5, 0.0] }, ease: easeInOut } },
  { t: at('Hijo'), word: '«Hijo, tu hermana tiene que ir al hospital...»', subject: 'papa', desc: 'Papá habla tranquilo, casi sonriendo',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(-1.1, 0, 0.1, 3, 0.1); p.brazos(-0.2, -0.2); p.expression = 'classic'; P.mode = NIGHT; P.lights = 0; P.livingOn = 0.7; P.key = [-1.2, 2.0, -1.2, 1.2]; },
    cam: { fov: 50, from: { pos: [0.7, 1.9, -1.4], look: [-1.1, 1.8, 0.1] }, to: { pos: [0.6, 1.9, -1.25], look: [-1.1, 1.8, 0.1] }, ease: easeInOut } },
  { t: at('estudios'), word: 'unos estudios', subject: [-36, 3, 26], desc: 'El hospital de noche',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.hospOut = true; },
    cam: { fov: 56, from: { pos: [-33.5, 2.2, 37.0], look: [-36.2, 3.4, 25.0] }, to: { pos: [-34.0, 2.4, 35.5], look: [-36.2, 3.6, 25.0] }, ease: easeInOut } },
  { t: at('Quiero'), word: '«Quiero que vengas con nosotros»', subject: 'papa', desc: 'Papá espera del otro lado de la puerta',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(-1.1, 0, 0.1, 3, 0.1); p.brazos(-0.2, -0.2); p.expression = 'classic'; p.lookDown(0.05); P.mode = NIGHT; P.lights = 0; P.livingOn = 0.7; P.key = [-1.2, 2.0, -1.2, 1.2]; },
    cam: { fov: 42, from: { pos: [0.2, 1.85, -0.7], look: [-1.1, 1.8, 0.1] }, to: { pos: [0.1, 1.84, -0.6], look: [-1.1, 1.8, 0.1] }, ease: easeInOut } },
  { t: at('Estaba', 2), word: 'Estaba a punto de abrir la puerta', subject: 'yo', desc: 'Él va a abrir la puerta...',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(1.75, 0, 0.15, -1, 0.15); k.brazos(-0.1, lerp(-0.3, -1.25, easeOut(clamp(u / 0.5)))); k.expression = 'classic'; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.steps = 1; },
    cam: { fov: 54, from: { pos: [3.7, 1.6, 1.6], look: [1.4, 1.1, 0.1] }, to: { pos: [3.5, 1.55, 1.4], look: [1.4, 1.1, 0.1] }, ease: easeInOut } },
  { t: at('recordé'), word: 'cuando recordé las palabras', subject: 'yo', desc: '...y se detiene en seco',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(2.1, 0, 0.15, -1, 0.15); k.brazos(-0.1, -1.25); k.expression = 'scared'; k.blinkPeriod = 99; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.key = [2.6, 1.9, 1.2, 1.1]; },
    cam: { fov: 48, from: { pos: [1.2, 1.62, 1.35], look: [2.1, 1.55, 0.15] }, to: { pos: [1.22, 1.6, 1.2], look: [2.1, 1.55, 0.15] }, ease: easeInOut } },
  { t: at('Uno', 2), word: 'Uno rojo y el otro verde', subject: COFFEE, desc: 'Recuerdo: los dos ceros de distinto color',
    setup({ C, P, u }) { only(C, []); P.examAt = [...COFFEE, 0]; P.examTex = '100'; P.mode = 0.45; P.lights = 0.7; P.key = [-3.7, 1.2, 1.0, 0.9]; },
    cam: { fov: 32, from: { pos: [RED0[0] + 0.02, 0.7, RED0[2] - 0.3], look: RED0 }, to: { pos: [GREEN0[0] + 0.0, 0.68, GREEN0[2] - 0.28], look: GREEN0 }, ease: easeInOut } },
  { t: at('Entonces', 2), word: 'pensé en su enfermedad', subject: 'hermana', desc: 'Recuerdo: su hermana con la mano en el pecho',
    setup({ C, P }) { only(C, ['hermana']); const h = sisterSofa(C); h.brazos(-0.7, -1.15); h.hombroDer.rotation.z = -0.55; h.expression = 'sad'; P.blanket = true; Object.assign(P, DREAM); P.mode = 0.45; P.lights = 1; },
    cam: faceCam('hermana', { dist: 2.0, dist1: 1.7, side: 0.4, up: 0.05, lookDy: -0.2, fov: 50 }) },
  { t: at('reacción'), word: 'en la reacción de mi papá', subject: 'papa', desc: 'Recuerdo: papá apenas mira el examen',
    setup({ C, P }) { only(C, ['papa']); const p = papaArmchair(C); p.brazos(-0.7, -1.3); P.paperPapa = true; p.lookDown(0.1); Object.assign(P, DREAM); P.mode = 0.45; P.lights = 1; },
    cam: faceCam('papa', { dist: 1.9, dist1: 1.6, side: -0.3, up: 0.0, lookDy: -0.15, fov: 48 }) },
  { t: at('aquella'), word: 'aquella extraña visita al hospital', subject: [-36, 3, 26], desc: 'El hospital, otra vez',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.hospOut = true; Object.assign(P, DREAM); },
    cam: { fov: 50, from: { pos: [-36.2, 1.8, 34.0], look: [-36.2, 4.0, 25.0] }, to: { pos: [-36.2, 2.0, 32.4], look: [-36.2, 4.4, 25.0] }, ease: easeInOut } },
  // ---------------- comprende
  { t: at('repente'), word: 'De repente, comprendí', subject: 'yo', desc: 'Abre mucho los ojos: lo entiende',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(2.1, 0, 0.15, -1, 0.15); k.expression = 'scared'; k.blinkPeriod = 99; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.key = [2.6, 1.9, 1.2, 1.2]; },
    cam: { fov: 46, from: { pos: [1.15, 1.62, 1.6], look: [2.1, 1.55, 0.15] }, to: { pos: [1.25, 1.6, 1.05], look: [2.1, 1.55, 0.15] }, ease: easeInOut } },
  { t: at('rostro'), word: 'Mi rostro se puso pálido', subject: 'yo', desc: 'Su cara se pone pálida',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(2.1, 0, 0.15, -1, 0.15); k.expression = 'scared'; k.blinkPeriod = 99; P.pale = easeInOut(clamp(u / 0.7)); P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.key = [2.6, 1.9, 1.2, 1.0]; },
    cam: { fov: 44, from: { pos: [1.25, 1.6, 1.05], look: [2.1, 1.56, 0.15] }, to: { pos: [1.28, 1.6, 0.95], look: [2.1, 1.56, 0.15] }, ease: easeInOut } },
  { t: at('entendí'), word: 'cuando entendí lo que ocurría', subject: 'yo', desc: 'Se deja caer contra la puerta',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(1.55, 0, 0.2, 4, 0.2); k.pose('kneel', 0, easeOut(clamp(u / 0.5))); k.brazos(-0.4, -0.4); k.expression = 'scared'; P.pale = 1; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.key = [2.8, 1.6, 0.8, 1.0]; },
    cam: { fov: 54, from: { pos: [3.6, 1.4, 1.0], look: [1.6, 0.8, 0.2] }, to: { pos: [3.4, 1.3, 0.9], look: [1.6, 0.75, 0.2] }, ease: easeInOut } },
  { t: at('derrumbé'), word: 'me derrumbé por completo', subject: 'yo', desc: 'De rodillas, llorando, con las manos en la cabeza',
    shake: () => 0.0015,
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(1.55, 0, 0.2, 4, 0.2); k.pose('kneel'); k.brazos(-PI, -PI); k.expression = 'cry'; P.pale = 1; P.mode = NIGHT; P.lights = 0.15; P.livingOn = 1; P.underDoor = 1; P.key = [2.6, 2.2, 0.6, 1.0]; },
    cam: { fov: 54, from: { pos: [3.1, 2.7, 1.3], look: [1.6, 0.5, 0.2] }, to: { pos: [3.0, 2.6, 1.2], look: [1.6, 0.5, 0.2] }, ease: easeInOut } },
  { t: at('Tú'), word: '¿sabes cuál era la verdad?', subject: [2.3, 0.02, -0.5], desc: 'Final: el examen en el suelo del cuarto, junto a la luz de la puerta',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.lights = 0.1; P.livingOn = 1; P.underDoor = 1; P.examAt = [2.3, 0.03, -0.55, 0.5]; P.examTex = '100'; P.key = [2.6, 1.0, -0.2, 0.7]; },
    cam: { fov: 42, from: { pos: [2.85, 0.9, -0.1], look: [2.3, 0.02, -0.55] }, to: { pos: [2.7, 0.7, -0.25], look: [2.3, 0.02, -0.55] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'cero',
  title: 'El cero verde',
  audio: 'audio/cero.mp3',
  duration: 77.76,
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
      const p = C.papa, frameM = M('#2b2b2b', { roughness: 0.4 });
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20), frameM); r.position.set(s * 0.22, 0.72, 0.63); p.cuello.add(r); }
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), frameM); br.position.set(0, 0.74, 0.64); p.cuello.add(br);
      const mus = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.06), M('#3b2a1e')); mus.position.set(0, 0.42, 0.62); p.cuello.add(mus);
      // hojas del examen en las manos (mismo material que el examen)
      const paper = (c, s = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42 / c.scale, 0.56 / c.scale), W.examMat); m.position.set(0, -2.15, 0.2 + 0.28 / c.scale); m.rotation.set(-PI / 2 + 0.25, 0, 0); c.hombroDer.add(m); return m; };
      C.yo.paper = paper(C.yo); C.papa.paper = paper(C.papa); C.maestra.paper = paper(C.maestra);
      // periódico (con las dos manos, frente al pecho)
      const np = new THREE.Group(); np.position.set(0, 3.35, 1.55); np.rotation.x = -0.25; p.root.add(np);
      box(np, M('#ecebe4', { roughness: 0.95 }), 2.8, 1.9, 0.03, 0, 0, 0); for (let i = 0; i < 6; i++) box(np, M('#9a9a9a'), 1.1, 0.06, 0.035, i < 3 ? -0.7 : 0.7, 0.55 - (i % 3) * 0.3, 0.005, { cast: false }); box(np, M('#3a3a3a'), 2.3, 0.22, 0.035, 0, 0.75, 0.005, { cast: false });
      p.newspaper = np;
      // mochila y plumón verde
      const bp = new THREE.Group(); bp.position.set(0, 3.0, -0.85); C.yo.root.add(bp); box(bp, M('#e63946', { roughness: 0.6 }), 1.6, 1.8, 0.7, 0, 0, 0); box(bp, M('#c0392b'), 1.2, 0.7, 0.3, 0, -0.35, -0.45); C.yo.backpack = bp;
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 10), M('#1faa59', { roughness: 0.4 })); pen.position.set(0, -2.2, 0.5); pen.rotation.x = 0.3; C.yo.hombroDer.add(pen); C.yo.pen = pen;
      // palidez: materiales de piel y cara
      for (const c of [C.yo]) { c.paleMats = [...new Set([...(Array.isArray(c.cabeza.material) ? c.cabeza.material : [c.cabeza.material]), c.mFace])]; }
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); }
    return { mode: 0, lights: 0, classLights: 0, livingOn: 0, examAt: null, examTex: '10', write: -1, paperYo: false, paperPapa: false, paperMaestra: false, newspaper: false, backpack: false, blanket: false,
      roomDoor: 0, underDoor: 0, steps: -1, door: 0, hospOut: false, dream: false, pale: 0, key: null };
  },

  apply(W, { T, P, C, grade }) {
    const m = P.mode;
    const night = clamp(m - 1), sunset = m < 1 ? m : 2 - m, day = 1 - clamp(m);
    W.sky.uniforms.mode.value = m;
    W.stars.visible = night > 0.5; W.clouds.visible = night < 0.5;
    W.sun.intensity = 3.0 * (1 - night) * (1 - sunset * 0.35);
    W.sun.color.set(sunset > 0.4 ? '#ffb070' : '#fff0d6');
    W.sun.position.set(-14, 22 - sunset * 14, 18);
    W.hemi.intensity = 1.1 * (1 - night * 0.75);
    W.hemi.color.set(night > 0.5 ? '#7f8fc9' : '#fff6e8');
    W.fog.color.set(night > 0.5 ? '#121626' : sunset > 0.4 ? '#f2c7a8' : '#dfe9f5');
    const lit = clamp(P.lights || 0), liv = Math.max(lit, P.livingOn || 0);
    W.glass.emissiveIntensity = night > 0.5 ? liv * 0.9 : 0;
    W.lamps.forEach(([l, b]) => { l.intensity = night > 0.5 ? 12 : 0; b.emissiveIntensity = night > 0.5 ? 1.6 : 0; });
    W.porch.intensity = night > 0.5 ? 4 : 0;
    W.ceilLiving.intensity = 5 * liv; W.ceilRoom.intensity = 5 * lit;
    W.floorLamp.intensity = 6 * liv; W.shade.emissiveIntensity = 0.8 * liv; W.deskLamp.intensity = 2 * lit;
    W.classLights.forEach((l) => (l.intensity = 7 * (P.classLights || 0)));
    // accesorios de la historia del loro: ocultos
    W.party.visible = false; W.cake.visible = false; W.gift.visible = false; W.hero.visible = false; W.heroLight.intensity = 0; W.candleLight.intensity = 0;
    W.hospDoor.intensity = P.hospOut ? 6 : 0;
    W.door.rotation.y = (P.door || 0) * 1.4;
    // examen
    W.examMat.map = P.write >= 0 ? (P.write > 0.55 ? W.examTex['100'] : W.examTex['10']) : W.examTex[P.examTex] || W.examTex['10'];
    W.exam.visible = !!P.examAt;
    if (P.examAt) { const [x, y, z, ry] = P.examAt; W.exam.position.set(x, y + 0.006, z); W.exam.rotation.set(-PI / 2, 0, PI + (ry || 0), 'XYZ'); }
    W.pen.visible = P.write >= 0 && P.write < 0.9; if (P.write >= 0) { const e = clamp((P.write - 0.15) / 0.4), a = e * PI * 2; const [x, y, z] = P.examAt; const c = onExam([x, y, z], 0.871, 0.83); W.pen.position.set(c[0] + Math.cos(a) * 0.02, y + 0.09, c[2] + Math.sin(a) * 0.028); }
    C.yo.paper.visible = !!P.paperYo; C.papa.paper.visible = !!P.paperPapa; C.maestra.paper.visible = !!P.paperMaestra;
    C.papa.newspaper.visible = !!P.newspaper; C.yo.backpack.visible = !!P.backpack; C.yo.pen.visible = false;
    W.sofaBlanket.visible = !!P.blanket;
    // puerta del cuarto y luz por debajo
    W.roomDoor.rotation.y = (P.roomDoor || 0) * 1.3;
    W.doorStrip.emissiveIntensity = P.underDoor ? 1.6 * Math.max(0.3, P.livingOn || lit) : 0; W.doorLight.intensity = P.underDoor ? 1.4 : 0;
    W.feet.forEach((f, i) => { f.visible = P.steps >= 0; if (P.steps < 0) return; const s = clamp(P.steps); f.position.z = lerp(-0.9, -0.12 + i * 0.24, easeOut(s)) + (s < 1 ? Math.sin(T * 9 + i * PI) * 0.04 : 0); f.material.opacity = 0.75 * clamp(s * 3); });
    // palidez
    C.yo.paleMats.forEach((mt) => { mt.emissive = mt.emissive || new THREE.Color(); mt.emissive.set('#d2dcea'); mt.emissiveIntensity = 0.18 * (P.pale || 0); });

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    grade.vignette.value = P.dream ? 0.5 : night > 0.5 ? 0.4 : 0.25;
    grade.desat.value = P.dream ? 0.55 : 0;
    const fade = clamp((T - 77.3) / 0.45);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
