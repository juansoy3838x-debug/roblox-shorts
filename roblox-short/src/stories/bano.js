// Historia: "Los golpes en la puerta" (74.1 s). Casa de un piso: baño con tina y regadera, pasillo, sala, cocina y cuarto de mamá.
// El hijo ignora los golpes de su mamá con audífonos; al salir la casa está vacía y en la pared hay cuatro letras: X R Q Z.
// Cara clásica de Roblox; el pelo nunca tapa los ojos. Sin gráficos 2D superpuestos.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [2.22, 4.4, 'Desde pequeño me encantaba bañarme, pero mi mamá tenía'], [4.86, 5.94, 'una costumbre bastante extraña.'], [6.13, 7.91, 'Cada vez que entraba al baño, ella tocaba la'], [8.36, 9.47, 'puerta para recordarme algo.'],
  [9.78, 10.95, 'Al principio no me molestaba,'], [11.17, 12.21, 'pero conforme fui creciendo,'], [12.59, 15.12, 'comencé a desesperarme. Sentía que mi mamá me trataba como si todavía fuera un niño.'],
  [15.63, 17.4, 'Un día decidí que ya no iba a escucharla.'], [17.72, 18.4, 'Entré al baño,'], [18.6, 19.55, 'me puse los audífonos'], [19.67, 20.94, 'y subí el volumen al máximo.'],
  [21.4, 22.23, 'Como era de esperarse,'], [22.42, 24.63, 'unos minutos después mi mamá comenzó a tocar la puerta.'], [25.04, 25.59, 'Pero esta'], [25.74, 27.2, 'vez decidí ignorarla por completo.'],
  [27.62, 29.52, 'Los golpes se hicieron cada vez más fuertes.'], [29.84, 31.85, 'Incluso podía sentir las vibraciones de la puerta.'], [32.26, 34.39, 'Por un momento pensé que algo malo estaba ocurriendo,'],
  [34.68, 36.85, 'pero estaba tan molesto que preferí seguir bañándome.'], [37.27, 38.26, 'Después de varios minutos,'], [38.45, 40.06, 'los golpes finalmente se detuvieron.'],
  [40.5, 42.66, 'Pensé que mi mamá se había cansado y se había marchado.'], [43.06, 43.64, 'Cuando terminé,'], [43.84, 45.57, 'me quité los audífonos y salí del baño.'],
  [45.97, 46.93, 'Pero había algo extraño.'], [47.29, 49.24, 'La casa estaba completamente silenciosa.'], [49.67, 51.82, 'Comencé a buscar a mi mamá por todas las habitaciones,'], [52.01, 52.72, 'pero no la encontré.'],
  [53.15, 53.62, 'Entonces'], [53.77, 55.07, 'descubrí algo escrito en la pared.'], [55.46, 56.37, 'Eran cuatro letras:'], [56.74, 57.14, 'X,'], [57.45, 57.77, 'R,'], [58.04, 58.24, 'Q,'], [58.54, 58.9, 'Z.'],
  [59.32, 61.21, 'Me quedé observándolas durante varios segundos.'], [61.58, 62.08, 'De repente,'], [62.28, 64.23, 'recordé los golpes desesperados en la puerta'], [64.39, 65.62, 'y comprendí algo terrible.'],
  [66.02, 67.45, 'Mis piernas comenzaron a temblar.'], [67.8, 68.88, 'Me arrodillé en el suelo'], [69.01, 70.74, 'y rompí a llorar desconsoladamente.'], [71.2, 71.37, '¿Tú,'], [71.56, 72.6, 'que eres tan inteligente,'], [72.79, 73.82, 'sabes cuál era la verdad?'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' '); const weights = words.map((w) => syllables(w) + 0.35); const total = weights.reduce((a, b) => a + b, 0);
  let t = t0; words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡¿?—]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.12;
});
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); if (!hits[n - 1]) throw new Error('palabra ' + w + ' #' + n); return +hits[n - 1].t0.toFixed(2); };
const K = (i) => CHUNKS[i][0];
const captions = WORDS.map((w) => ({ ...w, color: '#ffffff' }));
const T_STOP = K(20) + 1.0; // los golpes se detienen
const T_GONE = K(19);       // desde aquí mamá ya no está en casa

// ---------------------------------------------------------------- texturas
function woodFloorTex() { const rnd = mulberry32(9); return canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { const k = 0.85 + rnd() * 0.25; const col = new THREE.Color('#c4925e').multiplyScalar(k); g.fillStyle = '#' + col.getHexString(); g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(60,30,10,0.3)'; g.fillRect(rnd() * w, i * 32, 2, 31); } }, { repeat: true }); }
function tileTex(a = '#ffffff', b = '#bfe3f2') { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#9fb3bf'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? a : b; g.fillRect(c * 32 + 1, r * 32 + 1, 30, 30); } }, { repeat: true }); }
function checkTex() { return canvasTex(128, 128, (g) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#2b2d31' : '#f4f1e8'; g.fillRect(c * 32, r * 32, 32, 32); } }, { repeat: true }); }
function wallpaper(base, stripe) { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = stripe; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); }, { repeat: true }); }
const textTex = (txt, bg, fg, { w = 512, h = 128, font = 'bold 80px Arial' } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
/** Las cuatro letras escritas a prisa con plumón negro. */
const LETTER_PX = [150, 395, 640, 880];
function lettersTex() {
  return canvasTex(1024, 400, (g) => {
    g.clearRect(0, 0, 1024, 400);
    const rnd = mulberry32(13);
    g.strokeStyle = '#1a1a1d'; g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (pts, wdt = 26) => { g.lineWidth = wdt; g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (rnd() - 0.5) * 8, jy = y + (rnd() - 0.5) * 8; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); g.stroke(); };
    const [x0, x1, x2, x3] = LETTER_PX;
    // X
    line([[x0 - 85, 70], [x0 - 20, 190], [x0 + 80, 330]]); line([[x0 + 75, 80], [x0 - 85, 320]]);
    // R
    line([[x1 - 70, 330], [x1 - 70, 200], [x1 - 66, 72]]); g.lineWidth = 26; g.beginPath(); g.moveTo(x1 - 66, 74); g.bezierCurveTo(x1 + 110, 50, x1 + 110, 210, x1 - 62, 200); g.stroke(); line([[x1 - 30, 205], [x1 + 30, 270], [x1 + 78, 335]]);
    // Q
    g.lineWidth = 26; g.beginPath(); g.ellipse(x2, 195, 88, 125, 0.08, 0, PI * 2); g.stroke(); line([[x2 + 15, 250], [x2 + 60, 300], [x2 + 105, 345]]);
    // Z
    line([[x3 - 85, 80], [x3 + 85, 74], [x3 - 90, 325], [x3 + 92, 318]]);
    // goteo/raya suelta del plumón
    line([[x3 + 92, 318], [x3 + 120, 352]], 12);
  });
}
function phoneTex(vol) {
  return canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2f6b'); gr.addColorStop(1, '#0f1230'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff6b8b'; g.fillRect(48, 50, 160, 160); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(108, 95); g.lineTo(108, 165); g.lineTo(158, 130); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('MI MÚSICA', 128, 250);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(28, 300, 200, 22); g.fillStyle = vol > 0.95 ? '#ff3b3b' : '#7ed957'; g.fillRect(28, 300, 200 * vol, 22);
    g.font = 'bold 38px Arial'; g.fillStyle = vol > 0.95 ? '#ff3b3b' : '#ffffff'; g.fillText(Math.round(vol * 100) + '%', 128, 380);
    g.font = '60px Arial'; g.fillStyle = '#ffffff'; g.fillText('🔊', 128, 460);
  });
}
function clockTex() { return canvasTex(128, 128, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 60, 0, PI * 2); g.fill(); g.strokeStyle = '#2b2d31'; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); } }); }

// ---------------------------------------------------------------- casa
// Casa x -7..6, z -4..5, techo a 2.8. Baño x -7..-3, z -4..1 (puerta en x=-3, z -0.6..0.4). Pasillo x -3..-1.
// Cuarto de mamá x -7..-3, z 1..5 (puerta x=-3, z 2.6..3.6). Sala x -1..6, z -4..1.5 (arco en x=-1, z -3..0.6). Cocina z 1.5..5.
const H = 2.8, TH = 0.15;
const DOOR = { x: -3, z0: -0.6, z1: 0.4, zc: -0.1 };
const TUB = { x: -5.0, z: -3.42, floor: 0.12, top: 0.6 };
const WALLTXT = { x: 2.6, y: 1.65, z: -3.9, w: 2.8, h: 1.1 };
const letterX = (i) => WALLTXT.x - WALLTXT.w / 2 + (WALLTXT.w * LETTER_PX[i]) / 1024;
const MOMDOOR = [-2.55, 0.8]; const MOMFACE = [-3.1, -0.3];
const SHOWER = [TUB.x, 2.05, TUB.z - 0.35];

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(42);
  const L = { label: 'muro', colliders };

  scene.background = new THREE.Color('#bcd9f0');
  W.hemi = new THREE.HemisphereLight('#fff6e8', '#b59a7a', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 1.3); W.sun.position.set(3, 18, 6); W.sun.target.position.set(-0.5, 0, 0.5);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);
  W.lights = {};
  for (const [name, x, z, c, k] of [['bath', -5, -1.5, '#fff4e0', 5], ['hall', -2, 1.0, '#ffe2b8', 3.5], ['hall2', -2, -2.6, '#ffe2b8', 3], ['living', 2.5, -1.3, '#ffe9c8', 6], ['kitchen', 2.5, 3.3, '#fff4e0', 5], ['bed', -5, 3, '#ffd9a8', 4]]) {
    const l = new THREE.PointLight(c, k, 9, 1.2); l.position.set(x, 2.45, z); scene.add(l); W.lights[name] = l;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 18), E('#fff6dc', 1.2)); b.position.set(x, H - 0.05, z); scene.add(b);
  }

  // pisos y techo
  const wood = texMat(woodFloorTex(), 4, 4);
  box(scene, M('#7cbf6a', { roughness: 1 }), 80, 0.2, 80, 0, -0.12, 0, { cast: false });
  box(scene, wood, 13, 0.06, 9, -0.5, 0.0, 0.5, { cast: false });
  box(scene, texMat(tileTex('#ffffff', '#cdeaf7'), 6, 7), 3.9, 0.07, 4.9, -5, 0.005, -1.5, { cast: false });
  box(scene, texMat(checkTex(), 7, 4), 6.9, 0.07, 3.4, 2.5, 0.005, 3.3, { cast: false });
  box(scene, M('#fffaf2'), 13.4, 0.1, 9.4, -0.5, H + 0.05, 0.5, { cast: false });

  // muros con huecos: gaps = [[a, b, abajo, arriba]]
  const wallZ = (z, x0, x1, gaps, mat) => { let x = x0; const segs = [...gaps].sort((a, b) => a[0] - b[0]);
    for (const [a, b, lo, hi] of segs) { if (a > x) box(scene, mat, a - x, H, TH, (x + a) / 2, H / 2, z, L); if (lo > 0) box(scene, mat, b - a, lo, TH, (a + b) / 2, lo / 2, z, L); box(scene, mat, b - a, H - hi, TH, (a + b) / 2, (hi + H) / 2, z, L); x = b; }
    if (x < x1) box(scene, mat, x1 - x, H, TH, (x + x1) / 2, H / 2, z, L); };
  const wallX = (x, z0, z1, gaps, mat) => { let z = z0; const segs = [...gaps].sort((a, b) => a[0] - b[0]);
    for (const [a, b, lo, hi] of segs) { if (a > z) box(scene, mat, TH, H, a - z, x, H / 2, (z + a) / 2, L); if (lo > 0) box(scene, mat, TH, lo, b - a, x, lo / 2, (a + b) / 2, L); box(scene, mat, TH, H - hi, b - a, x, (hi + H) / 2, (a + b) / 2, L); z = b; }
    if (z < z1) box(scene, mat, TH, H, z1 - z, x, H / 2, (z + z1) / 2, L); };
  const wpLiving = texMat(wallpaper('#f6ead6', '#efdcc0'), 4, 1, { roughness: 0.9 }), wpHall = texMat(wallpaper('#e7f0e2', '#d8e6d0'), 3, 1, { roughness: 0.9 }), plain = M('#f4efe6', { roughness: 0.9 });
  wallZ(-4, -7, 6, [[-5.5, -4.5, 1.6, 2.4], [4.4, 5.6, 0.9, 2.2]], wpLiving);
  wallZ(5, -7, 6, [[-5.6, -4.4, 0.9, 2.2], [2.0, 3.4, 1.0, 2.2]], plain);
  wallX(-7, -4, 5, [[3.3, 4.3, 0.9, 2.2]], plain);
  wallX(6, -4, 5, [[-3.2, -2.0, 0.9, 2.2], [3.0, 4.2, 1.0, 2.2]], wpLiving);
  wallX(-3, -4, 5, [[DOOR.z0, DOOR.z1, 0, 2.1], [2.6, 3.6, 0, 2.1]], wpHall);
  wallZ(1, -7, -3, [], plain);
  wallX(-1, -4, 5, [[-3.0, 0.6, 0, 2.3], [2.4, 3.6, 0, 2.1]], wpHall);
  // azulejo dentro del baño (panel a media altura)
  const tl = () => texMat(tileTex(), 6, 2.5, { roughness: 0.4 });
  box(scene, tl(), 3.85, 1.5, 0.02, -5, 0.75, -3.92, { cast: false }); box(scene, tl(), 0.02, 1.5, 4.85, -6.92, 0.75, -1.5, { cast: false }); box(scene, tl(), 3.85, 1.5, 0.02, -5, 0.75, 0.92, { cast: false });
  box(scene, tl(), 0.02, 1.5, 1.0, -3.08, 0.75, -3.5, { cast: false }); box(scene, tl(), 0.02, 1.5, 0.45, -3.08, 0.75, 0.7, { cast: false });
  box(scene, tl(), 0.02, 1.5, 2.6, -3.08, 0.75, -2.1, { cast: false });
  // ventanas con luz de día
  const win = (x, y, z, w, h, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); box(g, E('#d9efff', 0.8), w, h, 0.03, 0, 0, 0, { cast: false }); box(g, M('#ffffff'), w + 0.1, 0.07, 0.2, 0, h / 2, 0); box(g, M('#ffffff'), w + 0.1, 0.07, 0.2, 0, -h / 2, 0); box(g, M('#ffffff'), 0.06, h, 0.1, 0, 0, 0); return g; };
  win(-5, 2.0, -4, 1.0, 0.8, 0); win(5, 1.55, -4, 1.2, 1.3, 0); win(-5, 1.55, 5, 1.2, 1.3, 0); win(2.7, 1.6, 5, 1.4, 1.2, 0); win(-7, 1.55, 3.8, 1.0, 1.3, PI / 2); win(6, 1.55, -2.6, 1.2, 1.3, PI / 2); win(6, 1.6, 3.6, 1.2, 1.2, PI / 2);
  for (const [x, z, ry] of [[4.35, -3.86, 0], [5.65, -3.86, 0], [5.92, -3.25, PI / 2], [5.92, -1.95, PI / 2]]) { const c = box(scene, M('#e8846b', { roughness: 0.95 }), 0.3, 1.6, 0.06, x, 1.55, z); c.rotation.y = ry; }

  // ---------- baño
  // puerta con bisagra (abre hacia el pasillo) y toalla colgada por dentro
  W.door = new THREE.Group(); W.door.position.set(DOOR.x, 0, DOOR.z0); scene.add(W.door);
  box(W.door, M('#ffffff', { roughness: 0.5 }), 0.06, 2.08, 1.0, 0, 1.04, 0.5);
  for (const y of [0.5, 1.5]) box(W.door, M('#ecebe6'), 0.08, 0.7, 0.75, 0, y, 0.5);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), M('#d9b44a', { metalness: 0.8, roughness: 0.3 })); h.position.set(sx * 0.07, 1.0, 0.85); W.door.add(h); }
  W.towel = new THREE.Group(); W.towel.position.set(-0.06, 1.75, 0.5); W.door.add(W.towel); box(W.towel, M('#ff9fb8', { roughness: 1 }), 0.05, 0.8, 0.45, -0.02, -0.4, 0); box(W.door, M('#c0c0c0', { metalness: 0.8 }), 0.08, 0.05, 0.05, -0.05, 1.78, 0.5);
  box(scene, M('#ffffff'), 0.2, 0.12, 1.25, DOOR.x, 2.12, DOOR.zc); for (const z of [DOOR.z0 - 0.04, DOOR.z1 + 0.04]) box(scene, M('#ffffff'), 0.2, 2.15, 0.08, DOOR.x, 1.07, z);
  // tina
  { const white = M('#ffffff', { roughness: 0.25 }); const x0 = TUB.x - 1.0, x1 = TUB.x + 1.0, z0 = -3.92, z1 = -2.92;
    box(scene, white, 2.0, 0.12, 1.0, TUB.x, 0.06, TUB.z); box(scene, white, 2.0, TUB.top, 0.1, TUB.x, TUB.top / 2, z1 - 0.05, L); box(scene, white, 2.0, TUB.top, 0.08, TUB.x, TUB.top / 2, z0 + 0.04); box(scene, white, 0.1, TUB.top, 1.0, x0 + 0.05, TUB.top / 2, TUB.z); box(scene, white, 0.1, TUB.top, 1.0, x1 - 0.05, TUB.top / 2, TUB.z);
    W.water = box(scene, M('#9ad7f2', { roughness: 0.05, transparent: true, opacity: 0.75 }), 1.8, 0.02, 0.8, TUB.x, 0.42, TUB.z, { cast: false });
    // espuma y patito
    W.bubbles = new THREE.Group(); scene.add(W.bubbles); for (let i = 0; i < 60; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + rnd() * 0.08, 10, 8), M('#ffffff', { roughness: 0.3 })); b.position.set(TUB.x + (rnd() - 0.5) * 1.7, 0.45 + rnd() * 0.06, TUB.z + (rnd() - 0.5) * 0.75); W.bubbles.add(b); }
    W.duck = new THREE.Group(); scene.add(W.duck); { const y = M('#ffd23f', { roughness: 0.4 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), y); b.scale.set(1.2, 0.8, 1); W.duck.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), y); h.position.set(0.07, 0.1, 0); W.duck.add(h); box(W.duck, M('#ff8c1a'), 0.06, 0.025, 0.05, 0.14, 0.09, 0); }
    // regadera, barra y cortina
    const chrome = M('#d0d4d8', { metalness: 0.9, roughness: 0.2 });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), chrome); pipe.position.set(TUB.x, 1.4, -3.89); scene.add(pipe);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), chrome); arm.rotation.x = PI / 2; arm.position.set(TUB.x, 2.1, -3.7); scene.add(arm);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.08, 16), chrome); head.position.set(...SHOWER); head.position.y += 0.04; scene.add(head);
    for (const dx of [-0.12, 0.12]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), chrome); k.rotation.x = PI / 2; k.position.set(TUB.x + dx, 1.0, -3.88); scene.add(k); }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 8), chrome); rod.rotation.z = PI / 2; rod.position.set(TUB.x, 2.25, z1 + 0.02); scene.add(rod);
    const cur = M('#8fd3c7', { roughness: 0.9, side: THREE.DoubleSide }); for (let i = 0; i < 6; i++) { const p = box(scene, cur, 0.13, 1.75, 0.03, x0 + 0.08 + i * 0.11, 1.37, z1 + 0.02 + (i % 2 ? 0.05 : -0.02)); p.rotation.y = (i % 2 ? 0.5 : -0.5); }
    // repisa con champús
    box(scene, M('#ffffff'), 0.6, 0.04, 0.18, TUB.x + 0.6, 1.25, -3.82); W.bottles = [];
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.2 + i * 0.03, 10), M(['#ff6b8b', '#4f9bd9', '#7ed957'][i], { roughness: 0.3 })); b.userData.base = new THREE.Vector3(TUB.x + 0.42 + i * 0.17, 1.37 + i * 0.015, -3.8); scene.add(b); W.bottles.push(b); }
  }
  // lavabo, espejo, excusado, tapete, reloj
  { const white = M('#ffffff', { roughness: 0.3 });
    box(scene, M('#9a6a42'), 0.55, 0.8, 0.9, -6.65, 0.4, -1.1); box(scene, white, 0.6, 0.08, 0.95, -6.63, 0.84, -1.1); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.08, 18), M('#e6f2f8', { roughness: 0.2 })); bowl.position.set(-6.6, 0.88, -1.1); scene.add(bowl);
    box(scene, M('#c0c0c0', { metalness: 0.9 }), 0.2, 0.05, 0.04, -6.8, 1.0, -1.1);
    box(scene, M('#ffffff'), 0.06, 1.0, 0.8, -6.9, 1.6, -1.1); box(scene, M('#b9dff0', { metalness: 0.6, roughness: 0.05 }), 0.04, 0.9, 0.7, -6.87, 1.6, -1.1);
    box(scene, white, 0.5, 0.42, 0.42, -6.6, 0.21, 0.2); box(scene, white, 0.2, 0.55, 0.5, -6.85, 0.55, 0.2); box(scene, M('#f0f0f0'), 0.48, 0.05, 0.44, -6.55, 0.44, 0.2);
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), M('#4f9bd9', { roughness: 1 })); mat.rotation.x = -PI / 2; mat.position.set(-4.9, 0.045, -2.45); scene.add(mat);
    const cl = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 })); cl.position.set(-4.4, 2.1, 0.92); cl.rotation.y = PI; scene.add(cl);
    W.clockH = new THREE.Group(); W.clockH.position.set(-4.4, 2.1, 0.905); scene.add(W.clockH); box(W.clockH, M('#2b2d31'), 0.025, 0.12, 0.01, 0, 0.05, 0, { cast: false }); W.clockM = new THREE.Group(); W.clockM.position.set(-4.4, 2.1, 0.9); scene.add(W.clockM); box(W.clockM, M('#e63946'), 0.018, 0.17, 0.01, 0, 0.075, 0, { cast: false });
    box(scene, M('#c0c0c0', { metalness: 0.8 }), 0.06, 0.05, 0.9, -6.9, 1.3, 0.2); box(scene, M('#7ed957', { roughness: 1 }), 0.05, 0.6, 0.5, -6.86, 1.05, 0.2); }
  // chorro de la regadera y vapor
  W.stream = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 4), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.7 }), 220); W.stream.frustumCulled = false; scene.add(W.stream);
  W.streamSeeds = []; { const r2 = mulberry32(5); for (let i = 0; i < 220; i++) W.streamSeeds.push([r2(), r2() * 2 - 1, r2() * 2 - 1]); }
  W.steam = []; for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false, roughness: 1 })); scene.add(s); W.steam.push(s); }

  // ---------- pasillo
  { const runner = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 7.5), M('#b3202f', { roughness: 1 })); runner.rotation.x = -PI / 2; runner.position.set(-2, 0.04, 0.6); scene.add(runner);
    box(scene, M('#8a5a3a'), 0.4, 0.8, 1.0, -1.3, 0.4, 3.9); const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.3, 14), M('#4f9bd9', { roughness: 0.3 })); vase.position.set(-1.3, 0.95, 3.9); scene.add(vase);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M(['#ff6b8b', '#ffd23f', '#ffffff', '#b07cff'][i])); f.position.set(-1.3 + (i - 1.5) * 0.06, 1.15 + (i % 2) * 0.05, 3.9); scene.add(f); }
    for (const [z, c] of [[-2.6, '#ffd23f'], [1.6, '#7ed957'], [4.2, '#4f9bd9']]) { box(scene, M('#8a5a3a'), 0.04, 0.6, 0.5, -2.9, 1.6, z); box(scene, M(c), 0.02, 0.48, 0.38, -2.87, 1.6, z); }
    box(scene, M('#8a5a3a'), 0.04, 0.5, 0.7, -1.1, 1.65, -3.5); box(scene, M('#e8846b'), 0.02, 0.38, 0.58, -1.12, 1.65, -3.5);
    // pantufla de mamá (aparece tirada cuando la casa queda en silencio)
    W.slipper = new THREE.Group(); scene.add(W.slipper); box(W.slipper, M('#ff9fb8', { roughness: 1 }), 0.13, 0.06, 0.3, 0, 0.03, 0); box(W.slipper, M('#ffffff', { roughness: 1 }), 0.14, 0.05, 0.12, 0, 0.07, 0.07); W.slipper.position.set(-1.85, 0.04, 1.6); W.slipper.rotation.set(0, 0.9, 0.25); }

  // ---------- sala
  { const sofaM = M('#5b7fbf', { roughness: 0.9 });
    box(scene, sofaM, 2.6, 0.45, 0.9, WALLTXT.x, 0.25, -3.4); box(scene, sofaM, 2.6, 0.55, 0.22, WALLTXT.x, 0.75, -3.78); for (const sx of [-1, 1]) box(scene, sofaM, 0.22, 0.65, 0.9, WALLTXT.x + sx * 1.3, 0.33, -3.4);
    for (let i = 0; i < 3; i++) box(scene, M('#6d92d1', { roughness: 0.95 }), 0.78, 0.12, 0.75, WALLTXT.x - 0.82 + i * 0.82, 0.53, -3.35);
    for (const [dx, c] of [[-0.9, '#ffd23f'], [0.9, '#ff6b8b']]) { const p = box(scene, M(c, { roughness: 1 }), 0.4, 0.38, 0.12, WALLTXT.x + dx, 0.75, -3.6); p.rotation.x = -0.2; }
    box(scene, M('#a0673c'), 1.3, 0.06, 0.7, WALLTXT.x, 0.42, -2.1); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(scene, M('#8a5a3a'), 0.05, 0.4, 0.05, WALLTXT.x + sx * 0.58, 0.2, -2.1 + sz * 0.3);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), M('#ffffff')); mug.position.set(WALLTXT.x + 0.3, 0.5, -2.1); scene.add(mug);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), M('#e8c27a', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.scale.set(1.3, 0.85, 1); rug.position.set(WALLTXT.x, 0.04, -2.3); scene.add(rug);
    // TV en el muro este
    box(scene, M('#8a5a3a'), 0.45, 0.5, 1.8, 5.7, 0.25, -0.6); box(scene, M('#111'), 0.08, 0.75, 1.3, 5.75, 1.15, -0.6); box(scene, M('#1d2633', { roughness: 0.2 }), 0.02, 0.66, 1.2, 5.7, 1.15, -0.6);
    // lámpara, librero, plantas, cuadros
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), M('#2b2d31')); pole.position.set(0.6, 0.75, -3.5); scene.add(pole); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.32, 16, 1, true), E('#fff1c4', 0.6)); shade.position.set(0.6, 1.6, -3.5); scene.add(shade);
    box(scene, M('#8a5a3a'), 1.2, 2.0, 0.35, -0.3, 1.0, 1.2); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) box(scene, M(['#e63946', '#ffd23f', '#2e86de', '#7ed957', '#b07cff', '#ff9f43'][(i + r) % 6]), 0.12, 0.3, 0.25, -0.7 + i * 0.16, 0.35 + r * 0.48, 1.12);
    for (const [x, z] of [[5.5, -3.5], [-0.6, -3.5]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.35, 14), M('#d35400')); pot.position.set(x, 0.18, z); scene.add(pot); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), M('#3f8f3a', { flatShading: true })); l.position.set(x + Math.cos(i * 1.3) * 0.12, 0.5 + i * 0.1, z + Math.sin(i * 1.3) * 0.12); scene.add(l); } }
    for (const [x, c] of [[0.6, '#7ed957'], [4.6, '#4f9bd9']]) { box(scene, M('#8a5a3a'), 0.6, 0.5, 0.04, x, 1.9, -3.9); box(scene, M(c), 0.48, 0.38, 0.02, x, 1.9, -3.87); }
    // las letras en la pared y el plumón tirado
    W.letters = new THREE.Mesh(new THREE.PlaneGeometry(WALLTXT.w, WALLTXT.h), new THREE.MeshStandardMaterial({ map: lettersTex(), transparent: true, roughness: 0.6 })); W.letters.position.set(WALLTXT.x, WALLTXT.y, WALLTXT.z); scene.add(W.letters);
    W.marker = new THREE.Group(); scene.add(W.marker); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), M('#1a1a1d')); b.rotation.z = PI / 2; W.marker.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.04, 8), M('#333')); tip.rotation.z = -PI / 2; tip.position.x = 0.1; W.marker.add(tip); }
    W.marker.position.set(WALLTXT.x + 1.6, 0.06, -2.85); W.marker.rotation.y = 0.6;
    W.cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 10), M('#1a1a1d')); W.cap.rotation.z = PI / 2; W.cap.position.set(WALLTXT.x + 0.9, 0.06, -2.7); scene.add(W.cap); }

  // ---------- cocina
  { const cab = M('#7ab8c9', { roughness: 0.6 }), top = M('#f4f1e8', { roughness: 0.3 });
    box(scene, cab, 4.0, 0.9, 0.65, 1.6, 0.45, 4.6); box(scene, top, 4.05, 0.06, 0.7, 1.6, 0.93, 4.6); box(scene, cab, 3.0, 0.7, 0.4, 1.4, 2.0, 4.75);
    box(scene, M('#e9edf0', { metalness: 0.3, roughness: 0.4 }), 0.8, 1.9, 0.7, 5.4, 0.95, 4.55); box(scene, M('#c0c0c0', { metalness: 0.8 }), 0.04, 0.5, 0.04, 5.1, 1.2, 4.18);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 16), M('#e63946', { roughness: 0.4 })); pot.position.set(0.8, 1.07, 4.55); scene.add(pot);
    box(scene, M('#a0673c'), 1.3, 0.06, 0.9, 2.6, 0.75, 2.9); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(scene, M('#8a5a3a'), 0.06, 0.73, 0.06, 2.6 + sx * 0.58, 0.37, 2.9 + sz * 0.38);
    for (const sx of [-1, 1]) { box(scene, M('#ffd23f'), 0.45, 0.06, 0.45, 2.6 + sx * 0.95, 0.46, 2.9); box(scene, M('#ffd23f'), 0.06, 0.55, 0.45, 2.6 + sx * 1.18, 0.75, 2.9); }
    const fruit = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.1, 16), M('#ffffff')); fruit.position.set(2.6, 0.83, 2.9); scene.add(fruit);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M(['#ff9f43', '#e63946', '#ffd23f', '#7ed957'][i])); f.position.set(2.53 + (i % 2) * 0.13, 0.9, 2.85 + Math.floor(i / 2) * 0.1); scene.add(f); }
    box(scene, M('#c99a6e'), 3.4, 1.0, 0.4, 2.2, 0.5, 1.5); box(scene, top, 3.5, 0.06, 0.5, 2.2, 1.03, 1.5); }

  // ---------- cuarto de mamá
  { box(scene, M('#8a5a3a'), 0.12, 1.2, 1.8, -6.88, 0.6, 3.0); box(scene, M('#8a5a3a'), 2.1, 0.35, 1.7, -5.85, 0.2, 3.0); box(scene, M('#ffffff', { roughness: 0.9 }), 2.0, 0.22, 1.6, -5.85, 0.48, 3.0);
    box(scene, M('#e07a9a', { roughness: 0.95 }), 1.45, 0.08, 1.66, -5.55, 0.62, 3.0); for (const dz of [-0.4, 0.4]) box(scene, M('#ffffff', { roughness: 1 }), 0.4, 0.14, 0.6, -6.55, 0.66, 3.0 + dz);
    box(scene, M('#a0673c'), 0.5, 0.5, 0.45, -6.65, 0.25, 1.55); const lmp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.2, 14, 1, true), E('#fff1c4', 0.5)); lmp.position.set(-6.65, 0.75, 1.55); scene.add(lmp);
    box(scene, M('#b07cff', { roughness: 0.7 }), 1.6, 2.1, 0.55, -4.6, 1.05, 4.6); box(scene, M('#9a6ae0'), 0.02, 1.9, 0.02, -4.6, 1.05, 4.32);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), M('#ffd6e0', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-4.4, 0.04, 3.0); scene.add(rug);
    box(scene, M('#8a5a3a'), 0.04, 0.55, 0.45, -6.9, 1.75, 1.6); box(scene, M('#ffd23f'), 0.02, 0.45, 0.35, -6.87, 1.75, 1.6); }

  // celular (pantallas con el volumen precalculadas)
  W.phoneTex = []; for (let i = 0; i <= 10; i++) W.phoneTex.push(phoneTex(i / 10));
  W.phone = new THREE.Group(); scene.add(W.phone); box(W.phone, M('#1b1b1f', { roughness: 0.3 }), 0.08, 0.16, 0.012, 0, 0, 0);
  W.screen = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.145), new THREE.MeshBasicMaterial({ map: W.phoneTex[0], toneMapped: false })); W.screen.position.z = 0.0065; W.phone.add(W.screen);
  // lágrimas
  W.tears = []; for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: '#9fd8ff', roughness: 0.05, transparent: true, opacity: 0.85 })); scene.add(t); W.tears.push(t); }
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'hijo', height: 1.75, skin: '#f1d3bd', shirt: '#2e86de', pants: '#2c3e50', shoes: '#ffffff', hair: '#3a2414', hairStyle: 'curly' },
  { name: 'mama', height: 2.0, skin: '#f1d3bd', shirt: '#e07a9a', pants: '#5a4a7a', shoes: '#ff9fb8', hair: '#5a3720', hairStyle: 'long' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
const KID = 1.15;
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
/** Niño sentado en la tina con espuma. */
function kidBath(c, t) { c.setHeight(KID); c.place(TUB.x - 0.2, TUB.floor - c.dims.L + 0.02, TUB.z, TUB.x - 0.2, TUB.z + 10); c.pose('sit'); const w = Math.sin(t * 5) * 0.4; c.brazos(-1.0 + w, -1.0 - w); c.expression = 'smile'; }
/** Joven de pie en la regadera. */
function shower(c, t, dance = 0) { c.place(TUB.x, TUB.floor, TUB.z + 0.05, TUB.x + 0.2, TUB.z + 10); const w = Math.sin(t * 6) * dance; c.brazos(-0.4 + w, -0.4 - w); c.root.rotation.z = Math.sin(t * 3) * 0.05 * dance; }
/** Mamá tocando la puerta del baño (k = fuerza; both = con los dos puños). */
function knock(m, t, k = 1, both = false) {
  m.place(MOMDOOR[0], 0, MOMDOOR[1], ...MOMFACE);
  const f = 7 + k * 6, s = Math.max(0, Math.sin(t * f)) * (0.25 + 0.15 * k);
  m.brazos(both ? -PI * 0.78 + Math.max(0, Math.sin(t * f + 1.6)) * (0.25 + 0.15 * k) : -0.1, (both ? -PI * 0.7 : -PI * 0.55) + s);
}
const inBath = { pos: [-4.8, 1.25, -0.9], look: [-5.0, 0.95, -3.4] };

const SHOTS = [
  // ---------------- la costumbre (recuerdo de niño, tono cálido)
  { t: 0.0, word: 'Desde pequeño me encantaba bañarme', subject: 'hijo', ignore: ['hijo'], sepia: () => 0.35, desc: 'De niño, feliz en la tina con espuma y patito',
    setup({ C, P, t }) { only(C, ['hijo']); kidBath(C.hijo, t); P.bubbles = true; P.duck = true; },
    cam: { fov: 50, from: { pos: [-4.3, 1.5, -0.3], look: [-5.1, 0.7, -3.4] }, to: { pos: [-4.7, 1.15, -1.5], look: [-5.15, 0.75, -3.4] }, ease: easeInOut } },
  { t: at('pero'), word: 'pero mi mamá', subject: 'mama', ignore: ['mama'], sepia: () => 0.35, desc: 'Mamá llega por el pasillo, sonriente, hasta la puerta del baño',
    setup({ C, P, u, t }) { only(C, ['mama']); const m = C.mama; const z = lerp(2.2, MOMDOOR[1] + 0.35, easeOut(u)); m.place(-2.15, 0, z, -2.15, z - 10); if (u < 0.85) m.pose('walk', t * 0.6); m.expression = 'smile'; },
    cam: { fov: 52, from: { pos: [0.6, 1.6, -1.6], look: [-2.2, 1.6, 1.2] }, to: { pos: [0.4, 1.6, -1.4], look: [-2.3, 1.55, 0.2] }, ease: easeInOut } },
  { t: K(1), word: 'una costumbre bastante extraña', subject: [DOOR.x + 0.05, 1.45, DOOR.zc], ignore: ['mama'], sepia: () => 0.35, desc: 'Los nudillos de mamá tocan la puerta: toc, toc',
    setup({ C, P, t }) { only(C, ['mama']); knock(C.mama, t, 0.4); C.mama.expression = 'smile'; P.knock = 0.4; },
    cam: { fov: 46, from: { pos: [-1.5, 1.6, -1.6], look: [-2.85, 1.5, 0.25] }, to: { pos: [-1.7, 1.55, -1.3], look: [-2.85, 1.5, 0.25] }, ease: easeInOut } },
  { t: K(2), word: 'Cada vez que entraba al baño', subject: 'hijo', ignore: ['hijo', 'mama'], sepia: () => 0.35, desc: 'El niño entra al baño con su toalla; mamá lo ve',
    setup({ C, P, u, t }) { only(C, ['hijo', 'mama']); const h = C.hijo; h.setHeight(KID); const x = lerp(-1.6, -3.6, easeInOut(clamp(u / 0.8))); h.place(x, 0, DOOR.zc, x - 10, DOOR.zc); h.pose('walk', t * 0.8); h.brazos(-0.6, -0.6); h.expression = 'smile';
      P.door = 1 - easeInOut(clamp((u - 0.75) / 0.25)); const m = C.mama; m.place(-1.9, 0, 2.6, -2.5, 0); m.expression = 'smile'; },
    cam: { fov: 54, from: { pos: [0.6, 1.4, -1.9], look: [-2.6, 0.9, 0.0] }, to: { pos: [0.4, 1.35, -1.7], look: [-3.0, 0.9, -0.1] }, ease: easeInOut } },
  { t: at('tocaba'), word: 'ella tocaba la puerta', subject: [DOOR.x, 1.2, DOOR.zc], ignore: ['hijo'], sepia: () => 0.35, desc: 'Desde la tina: la puerta tiembla con los toquidos; el niño voltea',
    setup({ C, P, t }) { only(C, ['hijo']); kidBath(C.hijo, t); C.hijo.brazos(-0.5, -0.5); C.hijo.turnHead(-0.6); C.hijo.expression = 'classic'; P.bubbles = true; P.duck = true; P.knock = 0.4; },
    cam: { fov: 54, from: { pos: [-6.2, 1.3, -2.2], look: [-3.0, 1.0, -0.2] }, to: { pos: [-6.2, 1.2, -2.0], look: [-3.0, 1.05, -0.15] }, ease: easeInOut } },
  { t: K(3), word: 'para recordarme algo', subject: 'mama', ignore: ['mama'], sepia: () => 0.35, desc: 'Mamá, junto a la puerta, levanta el dedo para recordarle algo',
    setup({ C, t }) { only(C, ['mama']); const m = C.mama; m.place(MOMDOOR[0], 0, MOMDOOR[1], ...MOMFACE); m.turnHead(0.3); m.brazos(-0.1, -PI * 0.75 + Math.sin(t * 5) * 0.08); m.expression = 'smile'; },
    cam: { fov: 48, from: { pos: [-1.35, 1.8, -2.2], look: [-2.6, 1.75, 0.7] }, to: { pos: [-1.4, 1.8, -1.8], look: [-2.6, 1.75, 0.7] }, ease: easeInOut } },
  { t: K(4), word: 'Al principio no me molestaba', subject: 'hijo', ignore: ['hijo'], sepia: () => 0.35, desc: 'El niño, en la tina, asiente feliz',
    setup({ C, P, t }) { only(C, ['hijo']); kidBath(C.hijo, t); C.hijo.lookDown(Math.max(0, Math.sin(t * 6)) * 0.25); P.bubbles = true; P.duck = true; },
    cam: faceCam('hijo', { dist: 1.25, dist1: 1.0, side: 0.2, up: 0.15, fov: 46 }) },
  { t: K(5), word: 'pero conforme fui creciendo', subject: 'hijo', ignore: ['hijo'], sepia: (u) => 0.35 * (1 - u), desc: 'Frente al espejo del baño va creciendo hasta ser adolescente',
    setup({ C, u }) { only(C, ['hijo']); const h = C.hijo; h.setHeight(lerp(KID, 1.75, easeInOut(u))); h.place(-5.6, 0, -1.1, -2, -1.1); h.turnHead(-0.15); h.expression = 'classic'; },
    cam: { fov: 54, from: { pos: [-3.7, 1.0, -0.6], look: [-5.6, 0.85, -1.1] }, to: { pos: [-3.6, 1.35, -0.5], look: [-5.6, 1.2, -1.1] }, ease: easeInOut } },
  // ---------------- ya no le gusta
  { t: K(6), word: 'comencé a desesperarme', subject: 'hijo', ignore: ['hijo'], desc: 'Ya adolescente, en la regadera, harto de los toquidos',
    shake: () => 0.004,
    setup({ C, P, t }) { only(C, ['hijo']); shower(C.hijo, t); C.hijo.expression = 'angry'; C.hijo.turnHead(-0.5); C.hijo.brazos(-0.2, -0.2); P.shower = true; P.knock = 0.5; },
    cam: { fov: 52, from: { pos: [-4.5, 1.65, -1.0], look: [-4.95, 1.45, -3.4] }, to: { pos: [-4.55, 1.62, -1.5], look: [-4.95, 1.5, -3.4] }, ease: easeInOut } },
  { t: at('Sentía'), word: 'me trataba como si fuera un niño', subject: 'hijo', ignore: ['hijo', 'mama'], desc: 'En el pasillo mamá le acaricia la cabeza como a un niño; él voltea los ojos',
    setup({ C, t }) { only(C, ['hijo', 'mama']); const h = C.hijo; h.place(-2.0, 0, 2.35, -2.0, 4); h.expression = 'angry'; h.lookUp(0.15); h.brazos(0.05, 0.05); h.hombroIzq.rotation.z = -0.3; h.hombroDer.rotation.z = 0.3;
      const m = C.mama; m.place(-2.0, 0, 3.2, -2.0, 0); m.brazos(-0.1, -PI * 0.62 + Math.sin(t * 7) * 0.08); m.expression = 'smile'; m.lookDown(0.3); },
    cam: { fov: 52, from: { pos: [1.6, 1.65, 2.9], look: [-2.0, 1.55, 2.8] }, to: { pos: [1.3, 1.65, 2.85], look: [-2.0, 1.55, 2.8] }, ease: easeInOut } },
  { t: K(7), word: 'Un día decidí que ya no iba a escucharla', subject: 'hijo', ignore: ['hijo'], desc: 'Solo en el pasillo, decidido, con sus audífonos en la mano',
    setup({ C, P }) { only(C, ['hijo']); const h = C.hijo; h.place(-2.0, 0, 1.0, -2.0, 4); h.brazos(-0.2, -1.2); h.expression = 'determined'; P.hpHand = true; },
    cam: faceCam('hijo', { dist: 2.0, dist1: 1.2, side: 0.3, up: 0.0, fov: 48 }) },
  { t: K(8), word: 'Entré al baño', subject: [DOOR.x, 1.2, DOOR.zc], ignore: ['hijo'], desc: 'Entra al baño y cierra la puerta',
    setup({ C, P, u, t }) { only(C, ['hijo']); const h = C.hijo; const x = lerp(-1.9, -3.7, easeInOut(clamp(u / 0.7))); h.place(x, 0, DOOR.zc, x - 10, DOOR.zc); h.pose('walk', t * 0.7); P.door = 1 - easeIn(clamp((u - 0.65) / 0.3)); },
    cam: { fov: 54, from: { pos: [0.5, 1.5, -2.0], look: [-2.8, 1.1, -0.1] }, to: { pos: [0.3, 1.45, -1.8], look: [-3.0, 1.1, -0.1] }, ease: easeInOut } },
  { t: K(9), word: 'me puse los audífonos', subject: 'hijo', ignore: ['hijo'], desc: 'Se pone los audífonos',
    setup({ C, P, u }) { only(C, ['hijo']); const h = C.hijo; h.place(-4.4, 0, -1.6, -3, 0); const k = easeInOut(clamp(u / 0.6)); h.brazos(lerp(-1.2, -2.6, k), lerp(-1.2, -2.6, k)); h.hombroIzq.rotation.z = -0.35 * k; h.hombroDer.rotation.z = 0.35 * k; P.headphones = k > 0.85; P.hpHand = k <= 0.85; h.expression = 'smile'; },
    cam: faceCam('hijo', { dist: 1.3, dist1: 1.1, side: 0.35, up: 0.05, fov: 48 }) },
  { t: K(10), word: 'subí el volumen al máximo', subject: 'hijo', ignore: ['hijo'], desc: 'En el celular sube el volumen hasta el 100 %',
    setup({ C, P, u }) { only(C, ['hijo']); const h = C.hijo; h.place(-4.4, 0, -1.6, -3, 0); h.brazos(-0.2, -1.15); h.hombroDer.rotation.z = -0.25; h.lookDown(0.35); h.expression = 'smile'; P.headphones = true; P.phone = true; P.vol = clamp(0.2 + u * 1.1); },
    cam: { fov: 40, dyn(u, d) { const p = d.world.phone.position; const hd = d.C.hijo.headWorld(new THREE.Vector3()); const dir = hd.clone().sub(p).normalize(); return { pos: p.clone().add(dir.multiplyScalar(lerp(0.32, 0.26, u))), look: p.clone() }; } } },
  { t: K(11), word: 'Como era de esperarse', subject: 'hijo', ignore: ['hijo'], desc: 'Bailando en la regadera con la música a todo volumen',
    setup({ C, P, t }) { only(C, ['hijo']); shower(C.hijo, t, 0.6); C.hijo.expression = 'smile'; C.hijo.turnHead(Math.sin(t * 3) * 0.3); P.headphones = true; P.shower = true; P.foam = true; },
    cam: { fov: 52, from: { pos: [-4.3, 1.6, -0.6], look: [-5.0, 1.3, -3.4] }, to: { pos: [-4.6, 1.6, -1.3], look: [-5.0, 1.4, -3.4] }, ease: easeInOut } },
  { t: K(12), word: 'mi mamá comenzó a tocar la puerta', subject: 'mama', ignore: ['mama'], desc: 'Mamá llega a la puerta y comienza a tocar',
    setup({ C, P, u, t }) { only(C, ['mama']); const m = C.mama; const tk = clamp((u - 0.45) / 0.1);
      if (tk <= 0) { const z = lerp(2.4, MOMDOOR[1], easeOut(u / 0.45)); const x = lerp(-2.0, MOMDOOR[0], u / 0.45); m.place(x, 0, z, x - 2, z - 6); m.pose('walk', t * 0.6); } else { knock(m, t, 0.5); P.knock = 0.5; }
      m.expression = 'classic'; },
    cam: { fov: 54, from: { pos: [0.4, 1.7, -2.4], look: [-2.3, 1.6, 0.8] }, to: { pos: [-1.3, 1.75, -2.4], look: [-2.6, 1.65, 0.7] }, ease: easeInOut } },
  { t: K(13), word: 'Pero esta vez decidí ignorarla', subject: 'hijo', ignore: ['hijo'], desc: 'Con los ojos cerrados la ignora y sigue bailando',
    setup({ C, P, t }) { only(C, ['hijo']); shower(C.hijo, t, 0.5); C.hijo.forceBlink = true; C.hijo.expression = 'smile'; P.headphones = true; P.shower = true; P.foam = true; P.knock = 0.6; },
    cam: faceCam('hijo', { dist: 1.5, dist1: 1.0, side: 0.25, up: 0.05, fov: 48 }) },
  { t: K(15), word: 'Los golpes se hicieron cada vez más fuertes', subject: 'mama', ignore: ['mama'], desc: 'Mamá golpea con los dos puños, preocupada',
    shake: (u) => 0.012 + u * 0.01,
    setup({ C, P, t, u }) { only(C, ['mama']); knock(C.mama, t, lerp(0.8, 1.4, u), true); C.mama.expression = 'scared'; P.knock = lerp(0.8, 1.3, u); },
    cam: { fov: 50, from: { pos: [-1.3, 1.8, -2.5], look: [-2.6, 1.7, 0.7] }, to: { pos: [-1.4, 1.8, -2.0], look: [-2.6, 1.72, 0.7] }, ease: easeInOut } },
  { t: K(16), word: 'Incluso podía sentir las vibraciones', subject: [DOOR.x, 1.3, DOOR.zc], desc: 'La puerta vibra, la toalla tiembla y los champús se sacuden',
    shake: () => 0.02,
    setup({ C, P }) { only(C, []); P.knock = 1.5; P.shower = true; },
    cam: { fov: 50, from: { pos: [-5.0, 1.45, -1.4], look: [-3.0, 1.3, -0.1] }, to: { pos: [-4.5, 1.4, -1.0], look: [-3.0, 1.3, -0.1] }, ease: easeInOut } },
  { t: K(17), word: 'pensé que algo malo estaba ocurriendo', subject: 'hijo', ignore: ['hijo'], desc: 'Se detiene y voltea a la puerta, preocupado',
    shake: () => 0.006,
    setup({ C, P }) { only(C, ['hijo']); shower(C.hijo, 0); C.hijo.brazos(-0.3, -0.3); C.hijo.turnHead(-0.7); C.hijo.expression = 'scared'; P.headphones = true; P.shower = true; P.foam = true; P.knock = 1.2; },
    cam: faceCam('hijo', { dist: 1.4, dist1: 1.15, side: 0.45, up: 0.05, yaw: 0.3, fov: 48 }) },
  { t: K(18), word: 'pero estaba tan molesto', subject: 'hijo', ignore: ['hijo'], desc: 'Frunce el ceño, se da la vuelta y sigue bañándose',
    setup({ C, P, t, u }) { only(C, ['hijo']); shower(C.hijo, t, 0.2); C.hijo.root.rotation.y += lerp(0, 0.6, easeInOut(u)); C.hijo.brazos(-2.6, -2.6); C.hijo.expression = 'angry'; P.headphones = true; P.shower = true; P.foam = true; P.knock = 1.0 * (1 - u * 0.3); },
    cam: { fov: 52, from: { pos: [-4.4, 1.6, -1.0], look: [-5.0, 1.4, -3.4] }, to: { pos: [-4.5, 1.6, -1.2], look: [-5.0, 1.4, -3.4] }, ease: easeInOut } },
  { t: K(19), word: 'Después de varios minutos', subject: [-4.4, 2.1, 0.9], desc: 'El reloj del baño gira rápido entre el vapor',
    setup({ C, P, u }) { only(C, []); P.clock = u * 4; P.shower = true; P.steamK = 1.5; P.knock = 0.6 * (1 - u); },
    cam: { fov: 44, from: { pos: [-4.5, 1.8, -1.0], look: [-4.4, 2.05, 0.9] }, to: { pos: [-4.45, 1.95, -0.4], look: [-4.4, 2.1, 0.9] }, ease: easeInOut } },
  { t: K(20), word: 'los golpes finalmente se detuvieron', subject: [DOOR.x, 1.2, DOOR.zc], desc: 'La puerta deja de temblar y se queda quieta',
    setup({ C, P, u }) { only(C, []); P.knock = Math.max(0, 0.6 - u * 1.2); P.shower = true; P.steamK = 1.4; },
    cam: { fov: 50, from: { pos: [-5.3, 1.3, -2.0], look: [-3.0, 1.15, -0.1] }, to: { pos: [-5.6, 1.35, -2.3], look: [-3.0, 1.15, -0.1] }, ease: easeInOut } },
  { t: K(21), word: 'Pensé que mi mamá se había cansado', subject: 'hijo', ignore: ['hijo'], desc: 'Sonríe satisfecho y se encoge de hombros',
    setup({ C, P, t }) { only(C, ['hijo']); shower(C.hijo, t, 0.3); C.hijo.expression = 'smile'; const s = Math.max(0, Math.sin(t * 4)) * 0.3; C.hijo.hombroIzq.rotation.z = -0.3 - s; C.hijo.hombroDer.rotation.z = 0.3 + s; P.headphones = true; P.shower = true; P.foam = true; P.steamK = 1.2; },
    cam: faceCam('hijo', { dist: 1.6, dist1: 1.3, side: 0.3, up: 0.05, fov: 48 }) },
  { t: K(22), word: 'Cuando terminé, me quité los audífonos', subject: 'hijo', ignore: ['hijo'], desc: 'Cierra la regadera y se quita los audífonos',
    setup({ C, P, u }) { only(C, ['hijo']); const h = C.hijo; h.place(-4.3, 0, -2.2, -3, 0); const k = easeInOut(clamp((u - 0.2) / 0.5)); h.brazos(lerp(-2.6, -0.6, k), lerp(-2.6, -0.6, k)); h.hombroIzq.rotation.z = -0.35 * (1 - k); h.hombroDer.rotation.z = 0.35 * (1 - k); P.headphones = k < 0.15; P.hpHand = k >= 0.15; P.steamK = 0.8; h.expression = 'classic'; },
    cam: faceCam('hijo', { dist: 1.5, dist1: 1.3, side: -0.3, up: 0.05, fov: 48 }) },
  { t: at('salí'), word: 'y salí del baño', subject: 'hijo', ignore: ['hijo'], desc: 'Abre la puerta y sale al pasillo',
    setup({ C, P, u, t }) { only(C, ['hijo']); P.door = easeOut(clamp(u / 0.35)); const h = C.hijo; const x = lerp(-3.9, -2.0, easeInOut(clamp((u - 0.25) / 0.75))); h.place(x, 0, DOOR.zc + 0.1, x + 10, DOOR.zc + 0.1); if (u > 0.25) h.pose('walk', t * 0.6); P.hpHand = true; P.steamK = 0.5; },
    cam: { fov: 54, from: { pos: [0.5, 1.5, -2.0], look: [-2.9, 1.2, -0.1] }, to: { pos: [0.3, 1.5, -1.8], look: [-2.2, 1.3, 0.0] }, ease: easeInOut } },
  // ---------------- la casa vacía
  { t: K(24), word: 'Pero había algo extraño', subject: 'hijo', ignore: ['hijo'], desc: 'En el pasillo encuentra la pantufla de mamá tirada',
    setup({ C }) { only(C, ['hijo']); const h = C.hijo; h.place(-2.05, 0, 0.3, -1.85, 1.6); h.lookDown(0.45); h.expression = 'classic'; },
    cam: { fov: 52, from: { pos: [-1.6, 0.55, 2.7], look: [-2.05, 1.0, 0.3] }, to: { pos: [-1.65, 0.45, 2.5], look: [-2.05, 1.1, 0.3] }, ease: easeInOut } },
  { t: K(25), word: 'La casa estaba completamente silenciosa', subject: [2.5, 1.2, -1.5], desc: 'La sala vacía y quieta',
    setup({ C }) { only(C, []); },
    cam: { fov: 60, from: { pos: [5.3, 2.2, 1.0], look: [0.0, 1.0, -2.5] }, to: { pos: [5.0, 2.0, 0.6], look: [0.0, 1.0, -2.5] }, ease: easeInOut } },
  { t: K(26), word: 'Comencé a buscar a mi mamá', subject: 'hijo', ignore: ['hijo'], desc: 'Busca en la cocina: no hay nadie',
    setup({ C, t, u }) { only(C, ['hijo']); const h = C.hijo; const x = lerp(-0.6, 1.0, easeOut(u)); h.place(x, 0, 2.9, x + 10, 2.9); if (u < 0.7) h.pose('walk', t * 0.6); h.turnHead(Math.sin(t * 2) * 0.5); h.expression = 'scared'; },
    cam: { fov: 56, from: { pos: [4.8, 1.6, 3.6], look: [0.0, 1.2, 2.9] }, to: { pos: [4.6, 1.55, 3.4], look: [0.5, 1.2, 2.9] }, ease: easeInOut } },
  { t: at('habitaciones'), word: 'por todas las habitaciones', subject: 'hijo', ignore: ['hijo'], desc: 'Se asoma al cuarto de mamá: la cama hecha, vacía',
    setup({ C }) { only(C, ['hijo']); const h = C.hijo; h.place(-2.7, 0, 3.1, -6, 3.0); h.expression = 'scared'; h.brazos(-0.5, -0.1); },
    cam: { fov: 58, from: { pos: [-6.3, 1.7, 4.4], look: [-2.8, 1.3, 3.1] }, to: { pos: [-6.2, 1.65, 4.3], look: [-2.8, 1.35, 3.1] }, ease: easeInOut } },
  { t: K(27), word: 'pero no la encontré', subject: 'hijo', ignore: ['hijo'], desc: 'En medio de la sala, preocupado',
    setup({ C, t }) { only(C, ['hijo']); const h = C.hijo; h.place(1.6, 0, -0.3, 6, 3); h.expression = 'sad'; h.turnHead(Math.sin(t * 1.5) * 0.3); },
    cam: faceCam('hijo', { dist: 2.0, dist1: 1.6, side: 0.4, up: 0.15, fov: 50 }) },
  { t: K(28), word: 'Entonces', subject: 'hijo', ignore: ['hijo'], desc: 'Algo le llama la atención y voltea hacia la pared',
    setup({ C, u }) { only(C, ['hijo']); const h = C.hijo; h.place(1.6, 0, -0.3, lerp(6, 2.6, easeInOut(u)), lerp(3, -4, easeInOut(u))); h.expression = 'scared'; },
    cam: { fov: 50, from: { pos: [1.9, 1.5, 1.4], look: [1.6, 1.45, -0.3] }, to: { pos: [2.1, 1.5, 1.3], look: [1.7, 1.45, -0.6] }, ease: easeInOut } },
  { t: K(29), word: 'descubrí algo escrito en la pared', subject: [WALLTXT.x, WALLTXT.y, WALLTXT.z], ignore: ['hijo'], desc: 'Sobre el sillón: letras garabateadas en la pared',
    setup({ C }) { only(C, ['hijo']); C.hijo.place(1.6, 0, -0.3, 2.6, -4); },
    cam: { fov: 54, from: { pos: [1.85, 1.75, 0.7], look: [WALLTXT.x, 1.4, -3.9] }, to: { pos: [2.2, 1.7, -0.6], look: [WALLTXT.x, 1.5, -3.9] }, ease: easeInOut } },
  { t: K(30), word: 'Eran cuatro letras', subject: [WALLTXT.x, WALLTXT.y, WALLTXT.z], desc: 'Las cuatro letras completas',
    setup({ C }) { only(C, []); },
    cam: { fov: 46, from: { pos: [WALLTXT.x, 1.6, -1.2], look: [WALLTXT.x, WALLTXT.y, WALLTXT.z] }, to: { pos: [WALLTXT.x, 1.62, -1.6], look: [WALLTXT.x, WALLTXT.y, WALLTXT.z] }, ease: easeInOut } },
  ...[0, 1, 2, 3].map((i) => ({ t: K(31 + i), word: ['X', 'R', 'Q', 'Z'][i], subject: [letterX(i), WALLTXT.y, WALLTXT.z], desc: 'Primer plano de la letra ' + ['X', 'R', 'Q', 'Z'][i],
    setup({ C }) { only(C, []); },
    cam: { fov: 40, from: { pos: [letterX(i) + (i % 2 ? 0.12 : -0.12), WALLTXT.y - 0.05, WALLTXT.z + 1.15], look: [letterX(i), WALLTXT.y, WALLTXT.z] }, to: { pos: [letterX(i), WALLTXT.y, WALLTXT.z + 0.95], look: [letterX(i), WALLTXT.y, WALLTXT.z] }, ease: easeOut } })),
  { t: K(35), word: 'Me quedé observándolas', subject: 'hijo', ignore: ['hijo'], desc: 'Inmóvil, mirando las letras',
    setup({ C }) { only(C, ['hijo']); const h = C.hijo; h.place(WALLTXT.x, 0, -1.3, WALLTXT.x, -4); h.lookUp(0.05); h.expression = 'classic'; },
    cam: { fov: 46, from: { pos: [WALLTXT.x + 0.35, 1.55, -2.75], look: [WALLTXT.x, 1.5, -1.3] }, to: { pos: [WALLTXT.x + 0.3, 1.55, -2.6], look: [WALLTXT.x, 1.52, -1.3] }, ease: linear } },
  { t: K(36), word: 'recordé los golpes desesperados en la puerta', subject: 'mama', ignore: ['mama'], sepia: () => 0.45, desc: 'Recuerdo: mamá golpea desesperada la puerta',
    shake: () => 0.02,
    setup({ C, P, t }) { only(C, ['mama']); knock(C.mama, t, 1.6, true); C.mama.expression = 'scared'; C.mama.turnHead(Math.sin(t * 4) * 0.3); P.knock = 1.5; P.desat = 0.4; },
    cam: { fov: 50, from: { pos: [-1.3, 1.8, -2.4], look: [-2.6, 1.7, 0.7] }, to: { pos: [-1.45, 1.8, -1.9], look: [-2.6, 1.72, 0.7] }, ease: easeInOut } },
  { t: K(38), word: 'y comprendí algo terrible', subject: 'hijo', ignore: ['hijo'], desc: 'Comprende y se asusta',
    setup({ C }) { only(C, ['hijo']); const h = C.hijo; h.place(WALLTXT.x, 0, -1.3, WALLTXT.x, -4); h.expression = 'scared'; h.brazos(-0.3, -0.3); },
    cam: { fov: 44, from: { pos: [WALLTXT.x + 0.2, 1.55, -2.8], look: [WALLTXT.x, 1.52, -1.3] }, to: { pos: [WALLTXT.x + 0.1, 1.53, -2.25], look: [WALLTXT.x, 1.52, -1.3] }, ease: easeIn } },
  { t: K(39), word: 'Mis piernas comenzaron a temblar', subject: [WALLTXT.x, 0.4, -1.3], ignore: ['hijo'], desc: 'Las piernas le tiemblan',
    setup({ C, t }) { only(C, ['hijo']); const h = C.hijo; h.place(WALLTXT.x + Math.sin(t * 40) * 0.006, 0, -1.3, WALLTXT.x, -4); const w = Math.sin(t * 45) * 0.06; h.piernas(w, -w); h.expression = 'scared'; },
    cam: { fov: 50, from: { pos: [WALLTXT.x + 1.5, 0.75, -0.1], look: [WALLTXT.x, 0.45, -1.3] }, to: { pos: [WALLTXT.x + 1.35, 0.7, -0.25], look: [WALLTXT.x, 0.5, -1.3] }, ease: easeInOut } },
  { t: K(40), word: 'Me arrodillé y rompí a llorar', subject: 'hijo', ignore: ['hijo'], desc: 'Cae de rodillas y llora',
    setup({ C, P, u }) { only(C, ['hijo']); const h = C.hijo; h.place(WALLTXT.x, 0, -1.3, WALLTXT.x, -4); h.pose('kneel', 0, easeIn(clamp(u / 0.25))); h.brazos(-0.2, -0.2); h.lookDown(0.25); h.expression = 'sad'; P.tears = clamp((u - 0.35) * 3); },
    cam: faceCam('hijo', { dist: 1.9, dist1: 1.15, side: 0.35, side1: 0.2, up: -0.05, fov: 48 }) },
  { t: K(42), word: '¿sabes cuál era la verdad?', subject: [WALLTXT.x, 1.2, -2.5], ignore: ['hijo'], desc: 'Arrodillado frente a las letras; la cámara se aleja',
    setup({ C, P }) { only(C, ['hijo']); const h = C.hijo; h.place(WALLTXT.x, 0, -1.3, WALLTXT.x, -4); h.pose('kneel'); h.brazos(-0.2, -0.2); h.lookUp(0.1); h.expression = 'sad'; P.tears = 1; },
    cam: { fov: 54, from: { pos: [WALLTXT.x + 0.8, 1.9, -0.2], look: [WALLTXT.x, 1.2, -3.9] }, to: { pos: [WALLTXT.x + 1.0, 2.2, 1.0], look: [WALLTXT.x, 1.25, -3.9] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'bano',
  title: 'Los golpes en la puerta',
  audio: 'audio/bano.mp3',
  duration: 74.08,
  exposure: 1.12,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    const h = C.hijo;
    if (!h.dressed) {
      h.dressed = true;
      // audífonos (sobre la cabeza) y otros en la mano
      const mk = () => { const g = new THREE.Group(); const blk = M('#1b1b1f', { roughness: 0.4 });
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.08, 8, 26, PI), blk); g.add(band);
        for (const sx of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 18), blk); cup.rotation.z = PI / 2; cup.position.set(sx * 0.78, 0, 0); g.add(cup); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 18), E('#2e86de', 1.2)); ring.rotation.y = PI / 2; ring.position.set(sx * 0.89, 0, 0); g.add(ring); }
        g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
      h.hp = mk(); h.hp.position.set(0, 0.62, 0); h.cuello.add(h.hp);
      h.hpHand = mk(); h.hpHand.scale.setScalar(0.8); h.hpHand.position.set(0, -2.3, 0.2); h.hombroDer.add(h.hpHand);
      // espuma de champú
      h.foam = new THREE.Group(); const rr = mulberry32(3); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16 + rr() * 0.12, 10, 8), M('#ffffff', { roughness: 0.3 })); const a = rr() * PI * 2; b.position.set(Math.cos(a) * 0.45, 1.35 + rr() * 0.2, Math.sin(a) * 0.4); h.foam.add(b); } h.cuello.add(h.foam);
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); }
    return { door: 0, knock: 0, shower: false, steamK: 0, bubbles: false, duck: false, foam: false, headphones: false, hpHand: false, phone: false, vol: 0, clock: 0, tears: 0, desat: 0 };
  },

  apply(W, { T, P, C, grade }) {
    // puerta del baño
    const kn = P.knock;
    W.door.rotation.y = P.door * 1.35 + (kn > 0 ? Math.sin(T * 38) * 0.006 * kn : 0);
    W.door.position.x = DOOR.x + (kn > 0 ? Math.sin(T * 47) * 0.008 * kn : 0);
    W.towel.rotation.x = kn > 0 ? Math.sin(T * 30) * 0.06 * kn : 0;
    W.bottles.forEach((b, i) => { b.position.copy(b.userData.base); if (kn > 0.9) { b.position.x += Math.sin(T * 50 + i) * 0.006 * kn; b.rotation.z = Math.sin(T * 41 + i * 2) * 0.05 * kn; } else b.rotation.z = 0; });
    // tina, espuma, regadera, vapor
    W.bubbles.visible = !!P.bubbles; W.water.visible = !!P.bubbles;
    W.duck.visible = !!P.duck; W.duck.position.set(TUB.x + 0.55 + Math.sin(T * 0.8) * 0.1, 0.47 + Math.sin(T * 2) * 0.01, TUB.z + 0.15); W.duck.rotation.y = Math.sin(T * 0.6) * 0.6 + PI;
    W.stream.visible = !!P.shower;
    if (P.shower) { const m = new THREE.Matrix4(); W.streamSeeds.forEach(([s, a, b], i) => { const ph = (T * 2.2 + s) % 1; m.makeTranslation(SHOWER[0] + a * (0.04 + ph * 0.22), SHOWER[1] - ph * (SHOWER[1] - TUB.floor), SHOWER[2] + b * (0.04 + ph * 0.18)); W.stream.setMatrixAt(i, m); }); W.stream.instanceMatrix.needsUpdate = true; }
    const sk = P.steamK || (P.shower ? 1 : 0);
    W.steam.forEach((s, i) => { s.visible = sk > 0; const ph = (T * 0.12 + i / 12) % 1; s.position.set(TUB.x + Math.sin(i * 2.1) * 0.8, 1.3 + ph * 1.3, TUB.z - 0.2 + Math.cos(i * 1.3) * 0.25); s.scale.setScalar(0.5 + ph * 0.8); s.material.opacity = 0.14 * Math.min(1, sk) * Math.sin(ph * PI); });
    // reloj (gira rápido cuando pasa el tiempo)
    W.clockM.rotation.z = -(P.clock || 0) * PI * 2 - 0.5; W.clockH.rotation.z = -(P.clock || 0) * PI / 6 - 2.0;
    
    // la casa vacía: pantufla tirada y letras (solo existen después de que mamá ya no está)
    W.slipper.visible = T >= T_GONE; W.letters.visible = T >= T_GONE; W.marker.visible = T >= T_GONE; W.cap.visible = T >= T_GONE;
    // accesorios del hijo
    const h = C.hijo; h.hp.visible = !!P.headphones; h.hpHand.visible = !!P.hpHand && !P.headphones; h.foam.visible = !!P.foam;
    W.phone.visible = !!P.phone;
    if (P.phone) { h.root.updateMatrixWorld(true); const ry = h.root.rotation.y; W.phone.position.set(h.root.position.x + Math.sin(ry) * 0.38, 1.22, h.root.position.z + Math.cos(ry) * 0.38); W.phone.lookAt(h.headWorld(new THREE.Vector3())); W.screen.material.map = W.phoneTex[Math.round(clamp(P.vol) * 10)]; }
    // lágrimas
    W.tears.forEach((t, i) => { t.visible = P.tears > 0 && h.root.visible; if (!t.visible) return; h.root.updateMatrixWorld(true); const side = i % 2 ? 1 : -1; const ph = ((T * 0.9 + i * 0.33) % 1); const p = h.cabeza.localToWorld(new THREE.Vector3(side * 0.28, -0.1 - ph * 0.5, 0.62)); t.position.copy(p); t.material.opacity = 0.85 * P.tears * (1 - ph * 0.6); });
    grade.vignette.value = 0.3 + (T > T_GONE ? 0.08 : 0);
    grade.desat.value = P.desat || (T > K(24) ? 0.12 : 0);
    const fade = clamp((T - 73.85) / 0.22);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
