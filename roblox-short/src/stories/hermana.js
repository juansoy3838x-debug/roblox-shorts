// Historia 10: "Mi hermana" (misterio, 63 s). Casa acogedora (sala, cocina, cuarto rosa), jardín, calle y tienda.
// Tono respetuoso: nada gráfico. Se entrega solo el video limpio. Sin pantalla dividida.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, checkerTex, wall, frame, curtains } from '../props.js';
import { loadHairModel, attachHairModel } from '../glbParts.js';
import { HAIR_LIBRARY } from '../hairLibrary.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [0.08, 2.28, 'Mi hermana pesaba más de doscientos kilos y'], [2.36, 3.43, 'ya no podía caminar,'], [3.85, 4.35, 'así que pasaba'], [4.45, 5.92, 'todo el día acostada en su cama.'],
  [6.36, 8.81, 'Un día tuve que salir de casa por trabajo durante una semana,'], [9.08, 10.68, 'así que mi padre se quedó cuidando de ella.'],
  [11.14, 11.82, 'Ese mismo día,'], [12.03, 14.19, 'mi hermana comenzó a gritar que tenía mucha hambre y'], [14.42, 16.65, 'le pidió a mi padre que fuera a comprarle algo de comer.'],
  [17.12, 18.99, 'Mi padre estaba en la sala viendo la televisión'], [19.16, 19.23, 'y'], [19.32, 20.8, 'claramente molesto por los gritos,'],
  [21.08, 23.09, 'fue hasta su habitación para decirle que esperara,'], [23.42, 24.16, 'pero mi hermana'], [24.25, 24.89, 'tenía tanta hambre'],
  [25.09, 28.24, 'que siguió insistiendo hasta que mi padre salió de casa para comprarle comida.'],
  [28.7, 29.55, 'Cuando llegó a la tienda,'], [29.79, 30.35, 'se quejó de que'], [30.45, 31.69, 'todo estaba demasiado caro,'], [32.03, 32.59, 'pero aún así'], [32.83, 34.63, 'compró algunos alimentos baratos para ella.'],
  [35.09, 36.43, 'Mi hermana finalmente pudo comer'], [36.58, 36.66, 'y'], [36.75, 37.8, 'todo parecía estar bien.'],
  [38.28, 38.78, 'Sin embargo,'], [39.04, 40.93, 'esa misma noche ocurrió algo inesperado.'],
  [41.4, 43.04, 'Mi padre sufrió un problema cardíaco y'], [43.23, 44.8, 'necesitaba tomar sus medicamentos,'], [45.07, 47.42, 'pero no había nadie que pudiera ayudarlo a conseguirlos.'],
  [47.85, 48.65, 'Desde ese momento,'], [48.89, 50.71, 'aunque mi hermana gritara y pidiera comida,'], [50.99, 52.84, 'mi padre nunca volvió a llevarle nada.'],
  [53.3, 54.06, 'Pasó una semana'], [54.25, 55.53, 'y finalmente regresé a casa,'], [55.89, 56.58, 'pero cuando entré'], [56.67, 57.81, 'y vi lo que había ocurrido,'],
  [58.12, 58.63, 'me quedé'], [58.71, 59.84, 'completamente destrozado.'], [60.3, 62.02, 'Tú sabes cuál era la verdadera razón de'], [62.15, 62.81, 'todo lo que pasó.'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' '); const weights = words.map((w) => syllables(w) + 0.35); const total = weights.reduce((a, b) => a + b, 0);
  let t = t0; words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡¿?—]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.18;
});
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); if (!hits[n - 1]) throw new Error('palabra ' + w + ' #' + n); return +hits[n - 1].t0.toFixed(2); };
const captions = WORDS.map((w) => ({ ...w, color: '#ffffff' }));

// ---------------------------------------------------------------- texturas
function grassTex() { const rnd = mulberry32(5); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6cb35a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? '#5fa34e' : '#7cc468'; g.fillRect(rnd() * w, rnd() * h, 2, 5); } }, { repeat: true }); }
function asphaltTex() { const rnd = mulberry32(8); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, { repeat: true }); }
function pavingTex(c = '#d8cfc0') { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, { repeat: true }); }
function tvShow() {
  return canvasTex(320, 180, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6ec6ff'); gr.addColorStop(1, '#bff0a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(260, 40, 22, 0, PI * 2); g.fill();
    g.fillStyle = '#5bbf4a'; g.fillRect(0, 130, w, 50);
    g.fillStyle = '#ff7eb6'; g.fillRect(90, 70, 50, 60); g.fillStyle = '#f5d7c3'; g.fillRect(95, 40, 40, 34); g.fillStyle = '#222'; g.fillRect(104, 52, 6, 6); g.fillRect(120, 52, 6, 6);
    g.fillStyle = '#4f7fd9'; g.fillRect(170, 80, 40, 50); g.fillStyle = '#f5d7c3'; g.fillRect(172, 52, 36, 30);
    g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.fillText('★ SHOW ★', 12, 28);
  });
}
let STATIC = null;
const makeStatic = () => [0, 1, 2].map((s) => { const rnd = mulberry32(40 + s); return canvasTex(160, 90, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = Math.floor(rnd() * 255); im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); }); });
function signTex() {
  return canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1f6f5c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6c9'; g.font = 'bold 84px Arial'; g.textAlign = 'center'; g.fillText('TIENDA 24h', w / 2, 96); });
}
function priceTex(txt, bg = '#ffe14d') { return canvasTex(128, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#c0182b'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText(txt, w / 2, 46); }); }
function noodleTex() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4352e'; g.fillRect(0, 30, w, 50); g.fillStyle = '#fff'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('RAMEN', w / 2, 66); g.fillStyle = '#ffd23f'; g.fillRect(0, 96, w, 10); }); }
function photoDraw(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9fd3ff'); sky.addColorStop(1, '#fde7c4'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8fd17a'; g.fillRect(0, h * 0.72, w, h);
  const person = (x, shirt, hair, size, wide = 1) => { g.fillStyle = shirt; g.fillRect(x - 22 * wide * size, 130 - 40 * size, 44 * wide * size, 70 * size); g.fillStyle = '#f2c9a6'; g.beginPath(); g.arc(x, 120 - 46 * size, 18 * size, 0, PI * 2); g.fill(); g.fillStyle = hair; g.fillRect(x - 19 * size, 120 - 66 * size, 38 * size, 14 * size); g.fillStyle = '#222'; g.fillRect(x - 7 * size, 120 - 50 * size, 3, 3); g.fillRect(x + 4 * size, 120 - 50 * size, 3, 3); g.fillStyle = '#c0392b'; g.fillRect(x - 5 * size, 120 - 40 * size, 10 * size, 2); };
  person(64, '#7f8c8d', '#bbbbbb', 1.15); person(128, '#ff9ec7', '#a0602c', 1.05, 1.8); person(196, '#34495e', '#141414', 1.0);
}

// ---------------------------------------------------------------- escenario
// Casa: x -7..7, z -4..4, alto H. Sala/cocina x -7..1; cuarto de la hermana x 1..7. Fachada al frente (z = 4).
// Jardín z 4..8 (cerca en z = 8), calle z 9..15, tienda enfrente: x 14..22, z 17..25 (fachada en z = 17).
const H = 3.0;
const FRONT_DOOR = [-4.2, -3.2];
const HALL_DOOR = [-0.6, 0.6];             // puerta sala -> cuarto (pared x = 1)
const BED = { x: 4.3, z: -2.6, top: 0.62 };
const ARMCHAIR = [-1.6, 1.1];
const PILLS = [-5.2, 2.2, -3.72];
const STORE = { x0: 14, x1: 22, z0: 17, z1: 25, door: [17.2, 18.6] };

function makeHouseBox(scene, x, z, w, d, h, wall, roofCol) {
  box(scene, M(wall), w, h, d, x, h / 2, z);
  for (const s of [-1, 1]) { const r = box(scene, M(roofCol, { roughness: 0.6 }), w + 0.6, 0.18, d / 2 + 0.6, x, h + 0.8, z + s * (d / 4)); r.rotation.x = s * 0.6; }
  box(scene, M('#6b3e22'), 0.9, 1.8, 0.1, x, 0.9, z - d / 2 - 0.02);
  for (const dx of [-w * 0.28, w * 0.28]) { box(scene, E('#ffe7a8', 0), 0.8, 0.8, 0.05, x + dx, h * 0.6, z - d / 2 - 0.03); }
}
function plant(scene, x, z, s = 1) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.14 * s, 0.32 * s, 14), M('#c8724a')); pot.position.set(x, 0.16 * s, z); pot.castShadow = true; scene.add(pot);
  const lm = M('#3f9a4a', { flatShading: true });
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.6 * s, 5), lm); l.position.set(x + Math.cos(i) * 0.06 * s, 0.55 * s, z + Math.sin(i) * 0.06 * s); l.rotation.set(Math.sin(i * 2) * 0.5, 0, Math.cos(i * 2) * 0.5); l.castShadow = true; scene.add(l); }
}
function tree(scene, x, z, s = 1) {
  box(scene, M('#7a5232'), 0.4 * s, 2.4 * s, 0.4 * s, x, 1.2 * s, z);
  const lm = M('#58b04a', { flatShading: true });
  for (const [dx, dy, dz, r] of [[0, 3.0, 0, 1.2], [0.6, 2.6, 0.3, 0.8], [-0.6, 2.7, -0.2, 0.9], [0.1, 3.7, -0.1, 0.8]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), lm); b.position.set(x + dx * s, dy * s, z + dz * s); b.castShadow = true; scene.add(b); }
}

function build(scene) {
  const colliders = [];
  const W = { colliders, emis: [], lamps: [] };
  STATIC = makeStatic();
  const rnd = mulberry32(101);
  const L = { label: 'mueble', colliders };

  // cielo con modo día / atardecer / noche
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
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.0); W.sun.position.set(-14, 22, 18); W.sun.target.position.set(4, 0, 6);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);

  // ------------------------------------------------ exteriores
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, texMat(asphaltTex(), 30, 3, { roughness: 0.9 }), 80, 0.04, 6, 4, 0.02, 12, { cast: false });
  for (let x = -34; x < 42; x += 3) box(scene, E('#f6f0d0', 0.2), 1.4, 0.01, 0.15, x, 0.045, 12, { cast: false });
  for (const z of [8.6, 15.4]) box(scene, texMat(pavingTex(), 40, 1, { roughness: 0.85 }), 80, 0.08, 1.2, 4, 0.04, z, { cast: false });
  box(scene, texMat(pavingTex('#e8d9c0'), 1, 3, { roughness: 0.85 }), 1.1, 0.05, 4, (FRONT_DOOR[0] + FRONT_DOOR[1]) / 2, 0.025, 6, { cast: false });
  // cerca blanca con puerta, macetas de flores, buzón, árboles
  const fenceM = M('#fbfbf6', { roughness: 0.6 });
  for (let x = -7.5; x <= 7.5; x += 0.32) { if (x > -4.4 && x < -3.0) continue; box(scene, fenceM, 0.12, 0.9, 0.06, x, 0.45, 8); }
  for (const y of [0.3, 0.7]) { box(scene, fenceM, 3.2, 0.07, 0.04, -5.9, y, 7.98); box(scene, fenceM, 10.5, 0.07, 0.04, 2.25, y, 7.98); }
  const flowerCols = ['#ff6b8b', '#ffd23f', '#b07cff', '#ffffff', '#ff9f43'];
  for (const [x0, x1] of [[-6.8, -4.6], [-2.8, 6.8]]) { box(scene, M('#7a4f33', { roughness: 1 }), x1 - x0, 0.12, 0.8, (x0 + x1) / 2, 0.06, 4.6, { cast: false }); for (let x = x0 + 0.15; x < x1; x += 0.28) { box(scene, M('#3f9a4a'), 0.05, 0.3, 0.05, x, 0.25, 4.6 + (rnd() - 0.5) * 0.4); const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), M(flowerCols[Math.floor(rnd() * 5)])); f.position.set(x, 0.42, 4.6 + (rnd() - 0.5) * 0.4); scene.add(f); } }
  box(scene, M('#6b4a30'), 0.1, 1.0, 0.1, -2.2, 0.5, 8.4); box(scene, M('#e74c3c', { roughness: 0.4 }), 0.35, 0.3, 0.5, -2.2, 1.1, 8.4);
  tree(scene, 5.5, 6.3, 1.0); tree(scene, -9.5, 2, 1.2); tree(scene, 10, -3, 1.3); tree(scene, 24, 13.3, 0.9); tree(scene, 9, 16.6, 1.1);
  // casas vecinas enfrente
  [[-14, 20, '#ffd6e0', '#c0392b'], [-6, 20, '#d9f2c4', '#2c3e50'], [2, 20, '#fff1b8', '#8e44ad'], [30, 20, '#cfe8ff', '#d35400'], [-18, 2, '#f7d9c4', '#34495e'], [16, 0, '#e6d3f5', '#27ae60']].forEach(([x, z, wc, rc]) => makeHouseBox(scene, x, z, 5, 4, 3.2, wc, rc));
  // farolas
  for (const x of [-8, 6, 20]) {
    box(scene, M('#2b2d31', { metalness: 0.5 }), 0.12, 4, 0.12, x, 2, 9.2);
    const bulb = E('#fff3c4', 0); box(scene, bulb, 0.4, 0.2, 0.4, x, 4.05, 9.2, { cast: false });
    const l = new THREE.PointLight('#ffcf8a', 0, 14, 1.4); l.position.set(x, 3.8, 9.2); scene.add(l); W.lamps.push([l, bulb]);
  }

  // ------------------------------------------------ la casa
  const wp = {
    living: (w, h) => texMat(wallpaperTex('#f3e6cf', '#e5cfa8', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    pink: (w, h) => texMat(wallpaperTex('#ffd9e6', '#ffffff', 'stars'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    out: () => M('#a8d8ea', { roughness: 0.9 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  const WIN = (a, b, y0 = 1.0, y1 = 2.2) => ({ a, b, y0, y1 });
  wall(scene, 'x', -4, -7, 1, opt(wp.living, wp.out));
  wall(scene, 'x', -4, 1, 7, opt(wp.pink, wp.out, [WIN(2.0, 2.4, 2.9, 2.95)]));
  wall(scene, 'x', 4, -7, 1, opt(wp.out, wp.living, [{ a: FRONT_DOOR[0], b: FRONT_DOOR[1], y0: 0, y1: 2.2 }, WIN(-1.6, 0.0)]));
  wall(scene, 'x', 4, 1, 7, opt(wp.out, wp.pink, [WIN(3.4, 5.2)]));
  wall(scene, 'z', -7, -4, 4, opt(wp.living, wp.out, [WIN(0.6, 2.8)]));
  wall(scene, 'z', 7, -4, 4, opt(wp.out, wp.pink, [WIN(-1.2, 0.8)]));
  wall(scene, 'z', 1, -4, 4, opt(wp.pink, wp.living, [{ a: HALL_DOOR[0], b: HALL_DOOR[1], y0: 0, y1: 2.2 }]));
  box(scene, texMat(woodTex('#b98a5e', 4), 8, 4, { roughness: 0.6 }), 8, 0.1, 8, -3, -0.03, 0, { cast: false });
  box(scene, texMat(woodTex('#d8b48a', 6), 6, 4, { roughness: 0.6 }), 6, 0.1, 8, 4, -0.03, 0, { cast: false });
  box(scene, M('#fbf7f0', { roughness: 0.95 }), 14.4, 0.12, 8.4, 0, H + 0.06, 0);
  for (const s of [-1, 1]) { const r = box(scene, M('#e07a5f', { roughness: 0.6 }), 15.2, 0.2, 5.0, 0, H + 0.95, s * 2.15); r.rotation.x = s * 0.42; }
  const gable = new THREE.Shape(); gable.moveTo(-4.3, 0); gable.lineTo(4.3, 0); gable.lineTo(0, 1.85); gable.closePath();
  for (const x of [-7.02, 7.02]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M('#a8d8ea')); gm.rotation.y = x < 0 ? -PI / 2 : PI / 2; gm.position.set(x, H, 0); scene.add(gm); }
  // vidrios de ventanas (brillan de noche)
  W.glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, roughness: 0.05, emissive: '#ffcf8a', emissiveIntensity: 0 });
  for (const [x, z, w, ry] of [[-0.8, 4, 1.6, 0], [4.3, 4, 1.8, 0], [-7, 1.7, 2.2, PI / 2], [7, -0.2, 2.0, PI / 2]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), W.glass); g.position.set(x, 1.6, z); g.rotation.y = ry; scene.add(g); }
  // jardineras bajo las ventanas del frente
  for (const x of [-0.8, 4.3]) { box(scene, M('#8a5a3a'), 1.8, 0.2, 0.3, x, 0.88, 4.2); for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), M(flowerCols[i % 5])); f.position.set(x - 0.7 + i * 0.28, 1.05, 4.22); scene.add(f); } }
  // puerta principal (gira hacia dentro)
  W.door = new THREE.Group(); W.door.position.set(FRONT_DOOR[0], 0, 3.93); scene.add(W.door);
  box(W.door, M('#e05c5c', { roughness: 0.5 }), 1.0, 2.18, 0.07, 0.5, 1.09, 0); box(W.door, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.08, 0.12, 0.85, 1.05, 0.02);
  box(scene, M('#c9c2b6'), 1.6, 0.14, 0.8, (FRONT_DOOR[0] + FRONT_DOOR[1]) / 2, 0.07, 4.45, { cast: false });
  // luz del porche
  W.porch = new THREE.PointLight('#ffcf8a', 0, 7, 1.5); W.porch.position.set(-3.7, 2.5, 4.6); scene.add(W.porch);

  // ------------------------------------------------ sala
  box(scene, texMat(rugTex('#c26a4a', '#5a3b2a', '#f3d9a4'), 1, 1, { roughness: 1 }), 3.6, 0.012, 2.6, -2.2, 0.006, -0.3, { cast: false });
  // tele
  box(scene, M('#6b4a30', { roughness: 0.5 }), 2.2, 0.55, 0.5, ARMCHAIR[0], 0.275, -3.65, L);
  box(scene, M('#151515', { roughness: 0.3 }), 1.9, 1.1, 0.08, ARMCHAIR[0], 1.25, -3.82);
  W.tvTex = { show: tvShow(), off: canvasTex(8, 8, (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 8, 8); }) };
  W.tvMat = new THREE.MeshBasicMaterial({ map: W.tvTex.show, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.98), W.tvMat); scr.position.set(ARMCHAIR[0], 1.25, -3.775); scene.add(scr);
  W.tvLight = new THREE.PointLight('#bfe0ff', 0, 6, 1.4); W.tvLight.position.set(ARMCHAIR[0], 1.3, -3.0); scene.add(W.tvLight);
  // sillón del papá (mira a la tele)
  const chairM = M('#8e5a7a', { roughness: 0.95 });
  W.armchair = new THREE.Group(); W.armchair.position.set(ARMCHAIR[0], 0, ARMCHAIR[1]); scene.add(W.armchair);
  box(W.armchair, chairM, 1.2, 0.45, 0.95, 0, 0.32, 0, L); box(W.armchair, chairM, 1.2, 0.9, 0.25, 0, 0.85, 0.42); for (const s of [-1, 1]) box(W.armchair, chairM, 0.22, 0.65, 0.95, s * 0.6, 0.45, 0);
  box(W.armchair, M('#f4e3b5'), 0.5, 0.35, 0.12, 0.2, 0.68, 0.25); // cojín
  // sofá, mesa baja, lámpara de pie, librero, plantas
  const sofaM = M('#5a7d9a', { roughness: 0.9 });
  box(scene, sofaM, 0.9, 0.45, 2.4, -6.4, 0.3, 1.6, L); box(scene, sofaM, 0.25, 0.75, 2.4, -6.8, 0.75, 1.6); for (const s of [-1, 1]) box(scene, sofaM, 0.9, 0.6, 0.22, -6.4, 0.45, 1.6 + s * 1.2);
  for (const z of [1.1, 2.1]) box(scene, M('#ffd23f'), 0.15, 0.35, 0.35, -6.6, 0.72, z);
  box(scene, M('#7a5232', { roughness: 0.5 }), 1.2, 0.06, 0.7, -2.4, 0.42, -0.4); for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) box(scene, M('#7a5232'), 0.05, 0.4, 0.05, -2.4 + dx, 0.2, -0.4 + dz);
  W.remote = box(scene, M('#222'), 0.06, 0.03, 0.18, -2.2, 0.47, -0.3);
  box(scene, M('#2b2d31', { metalness: 0.5 }), 0.06, 1.7, 0.06, -0.3, 0.85, 2.0); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.35, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#fff2d6', emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.DoubleSide })); shade.position.set(-0.3, 1.8, 2.0); scene.add(shade); W.shades = [shade.material];
  W.livingLamp = new THREE.PointLight('#ffd6a0', 0, 9, 1.4); W.livingLamp.position.set(-0.3, 1.7, 2.0); W.livingLamp.castShadow = true; W.livingLamp.shadow.mapSize.set(1024, 1024); scene.add(W.livingLamp);
  box(scene, M('#7a5232'), 0.4, 2.2, 1.6, -6.75, 1.1, -1.8, L);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) box(scene, M(['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#8e44ad'][(i + k) % 5]), 0.25, 0.32, 0.1, -6.6, 0.45 + i * 0.5, -2.4 + k * 0.22, { cast: false });
  plant(scene, -6.5, 3.4, 1.4); plant(scene, 0.4, -3.4, 1.2); plant(scene, -4.6, 3.5, 1.0);
  // foto familiar en la pared del pasillo (lado sala)
  frame(scene, 0.91, 1.85, 2.4, -PI / 2, 0.9, 0.62, photoDraw, '#d9b44a');
  // cocina: barra y repisa alta con el frasco de pastillas
  const cab = M('#f7f3ea', { roughness: 0.55 }), top = M('#6b8f71', { roughness: 0.35 });
  box(scene, cab, 2.6, 0.9, 0.6, -5.5, 0.45, -3.65, L); box(scene, top, 2.7, 0.05, 0.66, -5.5, 0.92, -3.63);
  box(scene, M('#7a5232'), 1.6, 0.05, 0.3, -5.5, PILLS[1] - 0.04, -3.8);
  for (const [x, c] of [[-6.1, '#ffd23f'], [-5.8, '#4fc3f7'], [-4.9, '#ef9a9a']]) box(scene, M(c), 0.18, 0.3, 0.18, x, PILLS[1] + 0.13, -3.8);
  W.pills = new THREE.Group(); W.pills.position.set(PILLS[0], PILLS[1], PILLS[2]); scene.add(W.pills);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 14), new THREE.MeshStandardMaterial({ color: '#ff8c1a', roughness: 0.3, transparent: true, opacity: 0.9 })); b.position.y = 0.1; W.pills.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), M('#ffffff')); c.position.y = 0.22; W.pills.add(c); box(W.pills, M('#ffffff'), 0.1, 0.08, 0.01, 0, 0.1, 0.07, { cast: false }); }
  W.ceilLiving = new THREE.PointLight('#fff2dc', 0, 12, 1.2); W.ceilLiving.position.set(-3, 2.8, 0); scene.add(W.ceilLiving);

  // ------------------------------------------------ cuarto de la hermana (rosa)
  box(scene, texMat(rugTex('#ffb3cf', '#ffffff', '#c39bff'), 1, 1, { roughness: 1 }), 2.6, 0.012, 2.0, 3.6, 0.006, 1.4, { cast: false });
  const bedW = M('#f7f0ff', { roughness: 0.6 });
  box(scene, bedW, 2.8, 0.36, 2.8, BED.x, 0.18, BED.z, L);
  box(scene, M('#ffe4ef', { roughness: 0.9 }), 2.7, 0.24, 2.7, BED.x, BED.top - 0.12, BED.z);
  box(scene, bedW, 2.9, 1.4, 0.14, BED.x, 0.7, -3.9);
  for (const dx of [-0.65, 0.65]) box(scene, M('#ffffff', { roughness: 1 }), 0.9, 0.22, 0.5, BED.x + dx, BED.top + 0.12, -3.55);
  W.blanket = box(scene, M('#c39bff', { roughness: 1 }), 2.75, 0.14, 1.6, BED.x, BED.top + 0.06, -1.9);
  box(scene, M('#a17fe0', { roughness: 1 }), 2.75, 0.02, 0.2, BED.x, BED.top + 0.14, -1.25);
  // peluche
  const bear = new THREE.Group(); bear.position.set(BED.x + 1.1, BED.top + 0.05, -3.2); scene.add(bear);
  const bm = M('#c8955f', { roughness: 1 }); box(bear, bm, 0.32, 0.36, 0.25, 0, 0.18, 0); box(bear, bm, 0.28, 0.26, 0.24, 0, 0.5, 0); for (const s of [-1, 1]) box(bear, bm, 0.09, 0.09, 0.06, s * 0.11, 0.66, 0);
  // mesita, lámpara, posters, luces de hada, andadera
  box(scene, M('#ffffff', { roughness: 0.6 }), 0.7, 0.62, 0.6, 6.3, 0.31, -3.4, L);
  const nShade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.25, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#ffd1e4', emissive: '#ff9fc6', emissiveIntensity: 0, side: THREE.DoubleSide })); nShade.position.set(6.3, 0.95, -3.4); scene.add(nShade); W.shades.push(nShade.material);
  box(scene, M('#d9b44a', { metalness: 0.5 }), 0.04, 0.3, 0.04, 6.3, 0.75, -3.4);
  W.roomLamp = new THREE.PointLight('#ffc4dc', 0, 7, 1.4); W.roomLamp.position.set(6.2, 1.0, -3.2); W.roomLamp.castShadow = true; W.roomLamp.shadow.mapSize.set(1024, 1024); scene.add(W.roomLamp);
  frame(scene, 2.1, 1.9, -3.92, 0, 0.7, 0.9, (g, w, h) => { g.fillStyle = '#ffe14d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6b8b'; g.beginPath(); g.arc(w / 2, h / 2, 70, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('♥', w / 2, h / 2 + 14); }, '#ffffff');
  frame(scene, 6.92, 1.8, 1.8, -PI / 2, 0.9, 0.6, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9fd3ff'); gr.addColorStop(1, '#c39bff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.fillText('K-POP ★', 20, 90); }, '#ffffff');
  W.fairy = E('#ffe08a', 1.6); W.emis.push(W.fairy);
  for (let i = 0; i < 26; i++) { const x = 1.3 + i * 0.22, sag = -Math.sin((i / 25) * PI) * 0.25; const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), W.fairy); b.position.set(x, 2.75 + sag, -3.88); scene.add(b); }
  W.fairyLight = new THREE.PointLight('#ffd27a', 0, 6, 1.6); W.fairyLight.position.set(4, 2.5, -3.4); scene.add(W.fairyLight);
  curtains(scene, 6.85, 1.65, -0.2, -PI / 2, 2.0, 1.5, '#ff9ec7');
  curtains(scene, -6.85, 1.65, 1.7, PI / 2, 2.2, 1.5, '#e9c46a');
  const al = M('#c8ccd0', { metalness: 0.7, roughness: 0.3 });
  for (const dx of [-0.13, 0.13]) { const sl = new THREE.Group(); sl.position.set(3.0 + dx, 0, -0.95); sl.rotation.y = 0.3; scene.add(sl); box(sl, M('#ff9ec7', { roughness: 1 }), 0.2, 0.08, 0.38, 0, 0.04, 0); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M('#ffffff', { roughness: 1 })); pom.position.set(0, 0.1, 0.12); sl.add(pom); }
  const walker = new THREE.Group(); walker.visible = false;
  for (const [dx, dz] of [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]]) box(walker, al, 0.04, 0.85, 0.04, dx, 0.42, dz);
  for (const dz of [-0.25, 0.25]) box(walker, al, 0.64, 0.04, 0.04, 0, 0.84, dz); box(walker, al, 0.04, 0.04, 0.54, -0.3, 0.84, 0); box(walker, al, 0.04, 0.04, 0.54, 0.3, 0.84, 0);
  plant(scene, 1.5, 3.4, 1.1);
  // comida en la mesita: ramen (lleno / vacío) y platos
  W.ramen = new THREE.Group(); W.ramen.position.set(6.25, 0.62, -3.15); scene.add(W.ramen);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.17, 18), new THREE.MeshStandardMaterial({ map: noodleTex(), roughness: 0.6 })); cup.position.y = 0.085; W.ramen.add(cup);
  W.noodles = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), M('#f0d58a')); W.noodles.position.y = 0.165; W.ramen.add(W.noodles);
  W.plates = new THREE.Group(); scene.add(W.plates);
  for (const [x, z] of [[6.0, -3.55], [5.6, -1.0], [3.0, -1.1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.025, 22), M('#f4f2ec', { roughness: 0.35 })); p.position.set(x, x > 5.9 ? 0.635 : BED.top + 0.14, z); W.plates.add(p); }
  W.ceilRoom = new THREE.PointLight('#fff0f5', 0, 10, 1.2); W.ceilRoom.position.set(4, 2.8, 0); scene.add(W.ceilRoom);

  // ------------------------------------------------ la tienda
  const S = STORE;
  const swall = (len, h) => M('#f4f1e8', { roughness: 0.9 });
  const sopt = (pos, neg, openings = []) => ({ H: 3.4, matPos: pos, matNeg: neg, openings, colliders, trim: '#1f6f5c' });
  const outS = () => M('#2f8f74', { roughness: 0.8 });
  wall(scene, 'x', S.z0, S.x0, S.x1, sopt(outS, swall, [{ a: S.door[0], b: S.door[1], y0: 0, y1: 2.4 }, { a: S.door[1] + 0.3, b: S.x1 - 0.4, y0: 0.6, y1: 2.6 }, { a: S.x0 + 0.4, b: S.door[0] - 0.3, y0: 0.6, y1: 2.6 }]));
  wall(scene, 'x', S.z1, S.x0, S.x1, sopt(swall, outS));
  wall(scene, 'z', S.x0, S.z0, S.z1, sopt(swall, outS));
  wall(scene, 'z', S.x1, S.z0, S.z1, sopt(outS, swall));
  box(scene, texMat(checkerTex('#ffffff', '#cfd8dc'), 8, 8, { roughness: 0.4 }), 8, 0.06, 8, 18, 0.0, 21, { cast: false });
  box(scene, M('#ffffff'), 8.4, 0.15, 8.4, 18, 3.45, 21);
  W.storeGlass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.2, roughness: 0.05 });
  for (const [a, b] of [[S.door[1] + 0.3, S.x1 - 0.4], [S.x0 + 0.4, S.door[0] - 0.3]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.0), W.storeGlass); g.position.set((a + b) / 2, 1.6, S.z0); scene.add(g); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: signTex(), emissive: '#ffffff', emissiveMap: signTex(), emissiveIntensity: 0.6 })); sign.position.set(18, 3.0, S.z0 - 0.09); sign.rotation.y = PI; scene.add(sign);
  box(scene, M('#ff6b6b'), 8.2, 0.12, 1.2, 18, 2.75, S.z0 - 0.6); // toldo
  for (let i = 0; i < 8; i++) box(scene, M(i % 2 ? '#ffffff' : '#ff6b6b'), 1.0, 0.4, 0.06, 14.5 + i * 1.0, 2.55, S.z0 - 1.2);
  // estantes con productos
  const prodCols = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#ff9f43', '#ff7eb6', '#ffffff'];
  for (const sx of [15.6, 17.6, 19.6]) {
    box(scene, M('#dfe6e9'), 0.6, 1.9, 5.0, sx, 0.95, 21.8, L);
    for (let lvl = 0; lvl < 4; lvl++) for (let k = 0; k < 14; k++) for (const side of [-1, 1]) box(scene, M(prodCols[Math.floor(rnd() * prodCols.length)], { roughness: 0.5 }), 0.12, 0.28 + rnd() * 0.1, 0.25, sx + side * 0.34, 0.35 + lvl * 0.45, 19.65 + k * 0.33, { cast: false });
  }
  // etiquetas de precio (caro) y ramen barato
  W.priceBig = priceTex('$99.99');
  for (const [x, z, t] of [[15.15, 20.4, W.priceBig], [15.15, 21.6, priceTex('$75')], [15.15, 22.8, priceTex('$120')]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.14), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.set(x, 1.02, z); p.rotation.y = -PI / 2; scene.add(p); }
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: priceTex('$1', '#a8ff9e'), toneMapped: false })); p.position.set(20.03, 0.57, 20.6); p.rotation.y = PI / 2; scene.add(p); }
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 16), new THREE.MeshStandardMaterial({ map: noodleTex(), roughness: 0.6 })); c.position.set(20.06, 0.42, 20.0 + k * 0.24); scene.add(c); }
  // refrigerador luminoso
  box(scene, M('#dfe6e9'), 0.6, 2.2, 3.0, 21.6, 1.1, 22.5, L);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.9), new THREE.MeshStandardMaterial({ color: '#bfe9ff', emissive: '#bfe9ff', emissiveIntensity: 0.9, transparent: true, opacity: 0.6 })); fr.position.set(21.29, 1.15, 22.5); fr.rotation.y = -PI / 2; scene.add(fr);
  // mostrador y caja
  box(scene, M('#1f6f5c'), 2.2, 1.0, 0.8, 20.6, 0.5, 18.6, L); box(scene, M('#f4f1e8'), 2.3, 0.05, 0.9, 20.6, 1.02, 18.6);
  box(scene, M('#2b2d31'), 0.45, 0.3, 0.35, 20.9, 1.2, 18.6); box(scene, E('#7ef0a8', 0.8), 0.3, 0.12, 0.02, 20.9, 1.32, 18.42, { cast: false });
  W.storeLights = [];
  for (const z of [19, 21.5, 24]) { box(scene, E('#ffffff', 1.4), 3.0, 0.05, 0.25, 18, 3.36, z, { cast: false }); const l = new THREE.PointLight('#f4fbff', 6, 10, 1.3); l.position.set(18, 3.0, z); scene.add(l); W.storeLights.push(l); }

  W.key = new THREE.PointLight('#ffe2c8', 0, 5, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'yo', height: 2.0, skin: '#f1d3bd', shirt: '#34495e', pants: '#2c3e50', shoes: '#f5f5f5', hair: '#141414', hairStyle: 'emo' },
  { name: 'papa', height: 2.15, skin: '#e8b892', shirt: '#8d9a9b', pants: '#6b4a30', shoes: '#3a2a1a', hair: '#bdbdbd', hairStyle: 'curly' },
  { name: 'hermana', height: 1.95, skin: '#f5d7c3', shirt: '#ff9ec7', pants: '#c39bff', shoes: '#ffffff' },
  { name: 'cajera', height: 1.9, skin: '#c99a6e', shirt: '#2f8f74', pants: '#2c3e50', shoes: '#111', hair: '#2b1a12', hairStyle: 'chongo' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
/** Ella, sentada en la cama con la espalda en los cojines y las piernas bajo la manta. */
function inBed(C, { expr = 'neutral' } = {}) { const h = C.hermana; seat(h, BED.x, BED.top + 0.22, -3.25, BED.x, 5); h.expression = expr; h.brazos(-0.5, -0.5); return h; }
function inArmchair(C) { const p = C.papa; seat(p, ARMCHAIR[0], 0.55, ARMCHAIR[1] + 0.05, ARMCHAIR[0], -10); p.brazos(-0.7, -0.7); return p; }
const DAY = 0, SUNSET = 1, NIGHT = 2;
const FACE = { hermanaBed: [BED.x, 1.95, -3.2] };

const SHOTS = [
  // ---------------- la hermana
  { t: 0.0, word: 'Mi hermana', subject: 'hermana', desc: 'Su cuarto rosa: luces de hada, peluche, posters; ella en su cama grande',
    setup({ C, P }) { only(C, ['hermana']); inBed(C, { expr: 'smile' }); P.mode = DAY; P.ramen = 1; },
    cam: { fov: 62, from: { pos: [2.0, 2.3, 2.6], look: [4.4, 1.0, -2.4] }, to: { pos: [2.3, 2.1, 2.2], look: [4.4, 1.0, -2.5] }, ease: easeInOut } },
  { t: at('doscientos'), word: 'doscientos', subject: 'hermana', desc: 'Ella sonríe y come ramen en la cama',
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'smile' }); h.brazos(-0.5, -1.35 + Math.max(0, Math.sin(t * 6)) * 0.25); P.mode = DAY; P.ramen = 1; P.handRamen = true; P.key = [BED.x + 0.6, 2.4, -1.4, 1.2]; },
    cam: { from: { pos: [BED.x + 0.4, 2.0, -1.0], look: [BED.x, 1.8, -3.2] }, to: { pos: [BED.x + 0.35, 1.98, -1.2], look: [BED.x, 1.8, -3.2] }, ease: easeInOut } },
  { t: at('caminar'), word: 'no podía caminar', subject: [3.0, 0.1, -0.95], desc: 'Sus pantuflas, sin usar, junto a la cama',
    setup({ C, P }) { only(C, ['hermana']); inBed(C); P.mode = DAY; },
    cam: { fov: 50, from: { pos: [2.4, 0.7, 0.4], look: [3.2, 0.3, -1.4] }, to: { pos: [2.5, 0.65, 0.2], look: [3.2, 0.3, -1.4] }, ease: easeInOut } },
  { t: at('pasaba'), word: 'todo el día', subject: 'hermana', desc: 'Paso del tiempo: la luz de la ventana cambia; ella sigue en la cama',
    setup({ C, P, u }) { only(C, ['hermana']); const h = inBed(C, { expr: 'neutral' }); h.brazos(-1.2, -1.2); h.lookDown(0.25); P.mode = u * 1.6; P.phone = true; },
    cam: { fov: 62, from: { pos: [6.3, 2.2, 1.8], look: [BED.x, 1.0, -2.6] }, to: { pos: [6.2, 2.1, 1.6], look: [BED.x, 1.0, -2.6] }, ease: linear } },
  // ---------------- el viaje
  { t: at('Un'), word: 'Un día', subject: 'yo', desc: 'La casa por fuera, con jardín y flores: él sale con su maleta',
    setup({ C, P, u, t }) { only(C, ['yo']); const k = C.yo; const e = easeInOut(u); k.place(lerp(-3.7, -3.7, e), 0, lerp(4.8, 7.0, e), -3.7, 12); k.pose('walk', t * 0.6); k.expression = 'smile'; k.brazos(-0.3, -0.15); P.mode = DAY; P.suitcase = true; P.door = 1; },
    cam: { fov: 55, from: { pos: [-0.6, 2.2, 13.0], look: [-3.0, 1.6, 5.0] }, to: { pos: [-0.9, 2.1, 12.4], look: [-3.3, 1.5, 5.5] }, ease: easeInOut } },
  { t: at('semana'), word: 'una semana', subject: 'yo', desc: 'En la puerta del jardín, se despide con la mano',
    setup({ C, P, t }) { only(C, ['yo', 'papa']); const k = C.yo; k.place(-3.7, 0, 8.6, -3.7, 4); k.brazos(-2.6 + Math.sin(t * 9) * 0.3, -0.15); k.expression = 'smile'; P.mode = DAY; P.suitcase = true; P.door = 1; const p = C.papa; p.place(-3.7, 0, 4.7, -3.7, 9); p.brazos(-0.2, -2.5 + Math.sin(t * 8 + 1) * 0.3); p.expression = 'smile'; },
    cam: { fov: 55, from: { pos: [-6.2, 2.2, 12.2], look: [-3.7, 1.5, 6.8] }, to: { pos: [-6.0, 2.2, 11.8], look: [-3.7, 1.5, 6.8] }, ease: easeInOut } },
  { t: at('padre'), word: 'mi padre', subject: 'papa', desc: 'Papá en la entrada, sonriendo tranquilo',
    setup({ C, P, t }) { only(C, ['papa']); const p = C.papa; p.place(-3.7, 0, 4.7, -3.7, 9); p.brazos(-0.2, -0.2); p.expression = 'smile'; P.mode = DAY; P.door = 1; },
    cam: { from: { pos: [-3.2, 2.0, 6.6], look: [-3.7, 1.95, 4.7] }, to: { pos: [-3.25, 2.0, 6.4], look: [-3.7, 1.95, 4.7] }, ease: easeInOut } },
  { t: at('ella'), word: 'cuidando de ella', subject: 'papa', desc: 'Dentro, papá mira hacia el cuarto de su hija',
    setup({ C, P }) { only(C, ['papa', 'hermana']); const p = C.papa; p.place(0.2, 0, 0.0, 4, -2.6); p.expression = 'neutral'; inBed(C, { expr: 'smile' }); P.mode = DAY; },
    cam: { fov: 58, from: { pos: [0.55, 1.95, -2.4], look: [0.2, 1.85, 0.0] }, to: { pos: [0.5, 1.95, -2.2], look: [0.2, 1.85, 0.0] }, ease: easeInOut } },
  // ---------------- el hambre
  { t: at('Ese'), word: 'Ese mismo día', subject: 'hermana', desc: 'Ella grita desde la cama, agitando los brazos',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'angry' }); h.brazos(-2.2 + Math.sin(t * 12) * 0.4, -2.2 - Math.sin(t * 12) * 0.4); P.mode = DAY; },
    cam: { fov: 60, from: { pos: [BED.x - 1.4, 1.9, 0.2], look: [BED.x, 1.6, -3.1] }, to: { pos: [BED.x - 1.3, 1.9, 0.0], look: [BED.x, 1.6, -3.1] }, ease: easeInOut } },
  { t: at('hambre'), word: 'hambre', subject: 'hermana', desc: 'Primer plano: «¡tengo hambre!»',
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'cry' }); h.lookUp(0.1 + Math.sin(t * 9) * 0.05); h.brazos(-1.0, -1.0); P.mode = DAY; P.key = [BED.x + 0.4, 2.4, -1.6, 1.0]; },
    cam: { from: { pos: [BED.x + 0.2, 2.05, -1.65], look: [BED.x, 1.95, -3.2] }, to: { pos: [BED.x + 0.18, 2.05, -1.8], look: [BED.x, 1.95, -3.2] }, ease: easeInOut } },
  { t: at('pidió'), word: 'le pidió', subject: 'hermana', desc: 'Desde la puerta del cuarto: ella llama hacia el pasillo',
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'angry' }); h.turnHead(-0.4); h.brazos(-1.6 + Math.sin(t * 8) * 0.3, -0.6); P.mode = DAY; },
    cam: { fov: 58, from: { pos: [1.4, 1.7, 0.6], look: [BED.x, 1.4, -2.8] }, to: { pos: [1.5, 1.7, 0.4], look: [BED.x, 1.4, -2.8] }, ease: easeInOut } },
  { t: at('Mi', 5), word: 'en la sala', subject: 'papa', desc: 'La sala acogedora: papá en su sillón viendo la tele',
    setup({ C, P }) { only(C, ['papa']); inArmchair(C); C.papa.expression = 'smile'; P.mode = DAY; P.tv = 'show'; },
    cam: { fov: 62, from: { pos: [-5.6, 2.4, 3.4], look: [-1.8, 1.0, -0.8] }, to: { pos: [-5.3, 2.3, 3.2], look: [-1.8, 1.0, -0.8] }, ease: easeInOut } },
  { t: at('televisión'), word: 'televisión', subject: [ARMCHAIR[0], 1.25, -3.8], desc: 'La tele: un programa colorido',
    setup({ C, P }) { only(C, ['papa']); inArmchair(C); P.mode = DAY; P.tv = 'show'; },
    cam: { from: { pos: [ARMCHAIR[0] + 0.4, 1.6, -0.2], look: [ARMCHAIR[0], 1.25, -3.8] }, to: { pos: [ARMCHAIR[0] + 0.3, 1.5, -0.8], look: [ARMCHAIR[0], 1.25, -3.8] }, ease: easeInOut } },
  { t: at('molesto'), word: 'molesto', subject: 'papa', desc: 'Papá frunce el ceño por los gritos',
    setup({ C, P }) { only(C, ['papa']); inArmchair(C); C.papa.expression = 'angry'; C.papa.turnHead(0.5); P.mode = DAY; P.tv = 'show'; P.key = [ARMCHAIR[0] - 0.4, 2.0, -0.4, 1.0]; },
    cam: { from: { pos: [ARMCHAIR[0] - 0.2, 1.75, -0.5], look: [ARMCHAIR[0], 1.68, ARMCHAIR[1]] }, to: { pos: [ARMCHAIR[0] - 0.15, 1.75, -0.4], look: [ARMCHAIR[0], 1.68, ARMCHAIR[1]] }, ease: easeInOut } },
  { t: at('fue'), word: 'fue hasta su habitación', subject: 'papa', desc: 'Camina por la sala hacia el cuarto',
    setup({ C, P, u, t }) { only(C, ['papa']); const p = C.papa; const e = easeInOut(u); p.place(lerp(-1.6, 0.6, e), 0, lerp(0.4, 0.0, e), 3, 0); p.pose('walk', t * 0.6); p.expression = 'angry'; P.mode = DAY; P.tv = 'show'; },
    cam: { fov: 60, from: { pos: [-4.2, 1.9, 2.8], look: [-0.5, 1.3, 0.0] }, to: { pos: [-3.9, 1.9, 2.6], look: [0.2, 1.3, 0.0] }, ease: easeInOut } },
  { t: at('esperara'), word: 'esperara', subject: 'papa', desc: 'En la puerta: «¡espera!», con la mano levantada',
    setup({ C, P }) { only(C, ['papa', 'hermana']); const p = C.papa; p.place(1.6, 0, 0.2, BED.x, -2.8); p.brazos(-0.2, -1.6); p.expression = 'angry'; inBed(C, { expr: 'sad' }); P.mode = DAY; },
    cam: { fov: 60, from: { pos: [6.3, 2.0, 1.6], look: [2.8, 1.5, -0.9] }, to: { pos: [6.1, 2.0, 1.4], look: [2.8, 1.5, -0.9] }, ease: easeInOut } },
  { t: at('pero'), word: 'pero mi hermana', subject: 'hermana', desc: 'Ella insiste, agitando los brazos',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['hermana', 'papa']); const h = inBed(C, { expr: 'cry' }); h.brazos(-2.0 + Math.sin(t * 12) * 0.4, -2.0 - Math.sin(t * 12) * 0.4); C.papa.place(1.6, 0, 0.2, BED.x, -2.8); P.mode = DAY; P.key = [BED.x - 0.6, 2.4, -1.6, 0.9]; },
    cam: { fov: 58, from: { pos: [BED.x - 0.9, 2.1, -0.9], look: [BED.x, 1.8, -3.2] }, to: { pos: [BED.x - 0.85, 2.1, -1.1], look: [BED.x, 1.8, -3.2] }, ease: easeInOut } },
  { t: at('insistiendo'), word: 'insistiendo', subject: 'papa', desc: 'Papá suspira, toma las llaves y sale de casa',
    setup({ C, P, u, t }) { only(C, ['papa']); const p = C.papa; const e = easeInOut(u); p.place(-3.7, 0, lerp(4.1, 6.6, e), -3.7, 12); p.pose('walk', t * 0.6); p.expression = 'sad'; P.mode = DAY; P.door = 1; },
    cam: { fov: 55, from: { pos: [-0.6, 1.8, 9.0], look: [-3.7, 1.4, 4.5] }, to: { pos: [-0.8, 1.8, 8.8], look: [-3.7, 1.4, 5.2] }, ease: easeInOut } },
  { t: at('comida'), word: 'comida', subject: 'papa', desc: 'Camina por la calle soleada hacia la tienda',
    setup({ C, P, u, t }) { only(C, ['papa']); const p = C.papa; p.place(lerp(2, 12, u), 0, 15.4, 30, 15.4); p.pose('walk', t * 0.6); p.expression = 'neutral'; P.mode = DAY; },
    cam: { follow: 'papa', from: { pos: [-1.5, 1.6, -3.6], look: [1.5, 1.3, 0.5] }, to: { pos: [-1.5, 1.6, -3.6], look: [1.5, 1.3, 0.5] }, ease: linear } },
  // ---------------- la tienda
  { t: at('Cuando'), word: 'la tienda', subject: [18, 2.0, STORE.z0], desc: 'La tienda 24h con su toldo a rayas; papá entra',
    setup({ C, P, u, t }) { only(C, ['papa']); const p = C.papa; const e = easeInOut(u); p.place(lerp(16.2, 17.9, e), 0, lerp(15.6, 17.4, e), 17.9, 20); p.pose('walk', t * 0.6); P.mode = DAY; },
    cam: { fov: 55, from: { pos: [12.5, 2.0, 11.4], look: [18, 2.0, 17] }, to: { pos: [13.0, 2.0, 11.8], look: [18, 1.9, 17] }, ease: easeInOut } },
  { t: at('quejó'), word: 'se quejó', subject: 'papa', desc: 'Dentro, mira los precios con la boca abierta',
    setup({ C, P }) { only(C, ['papa']); const p = C.papa; p.place(14.6, 0, 21.3, 15.2, 20.7); p.expression = 'scared'; p.brazos(-0.6, -1.0); p.lookDown(0.1); P.mode = DAY; P.basket = true; P.key = [14.6, 2.4, 19.8, 1.0]; },
    cam: { fov: 58, from: { pos: [15.0, 1.95, 19.3], look: [14.6, 1.9, 21.3] }, to: { pos: [14.98, 1.95, 19.45], look: [14.6, 1.9, 21.3] }, ease: easeInOut } },
  { t: at('caro'), word: 'demasiado caro', subject: [15.15, 1.02, 20.4], desc: 'La etiqueta: $99.99',
    setup({ C, P }) { only(C, []); P.mode = DAY; },
    cam: { fov: 45, from: { pos: [14.3, 1.15, 20.9], look: [15.15, 1.02, 20.4] }, to: { pos: [14.6, 1.08, 20.6], look: [15.15, 1.02, 20.4] }, ease: easeIn } },
  { t: at('aún'), word: 'aún así', subject: 'papa', desc: 'Toma unos ramen baratos de $1',
    setup({ C, P, u }) { only(C, ['papa']); const p = C.papa; p.place(20.7, 0, 20.8, 20, 20.5); p.brazos(-0.6, lerp(-1.0, -0.6, u)); p.expression = 'neutral'; P.mode = DAY; P.basket = true; P.key = [20.8, 2.4, 19.4, 1.0]; },
    cam: { fov: 58, from: { pos: [21.0, 1.85, 18.9], look: [20.3, 1.1, 20.7] }, to: { pos: [20.95, 1.8, 19.05], look: [20.3, 1.1, 20.7] }, ease: easeInOut } },
  { t: at('baratos'), word: 'baratos', subject: 'cajera', desc: 'En la caja, la cajera sonríe; papá paga',
    setup({ C, P }) { only(C, ['papa', 'cajera']); C.cajera.place(20.6, 0, 19.25, 20.6, 17); C.cajera.expression = 'smile'; C.cajera.brazos(-0.8, -0.6); const p = C.papa; p.place(20.4, 0, 17.8, 20.6, 19); p.brazos(-0.5, -1.1); p.expression = 'neutral'; P.mode = DAY; P.basket = true; },
    cam: { fov: 55, from: { pos: [18.6, 2.0, 18.2], look: [20.6, 1.7, 19.0] }, to: { pos: [18.8, 2.0, 18.0], look: [20.6, 1.7, 19.0] }, ease: easeInOut } },
  // ---------------- todo parece bien
  { t: at('Mi', 8), word: 'pudo comer', subject: 'hermana', desc: 'Ella come ramen feliz; papá en la puerta, aliviado',
    setup({ C, P, t }) { only(C, ['hermana', 'papa']); const h = inBed(C, { expr: 'smile' }); h.brazos(-0.5, -1.35 + Math.max(0, Math.sin(t * 6)) * 0.25); P.handRamen = true; C.papa.place(1.6, 0, 0.2, BED.x, -2.8); C.papa.expression = 'smile'; P.mode = 0.5; P.ramen = 1; },
    cam: { fov: 60, from: { pos: [6.3, 2.0, 1.6], look: [3.6, 1.4, -1.4] }, to: { pos: [6.1, 2.0, 1.4], look: [3.6, 1.4, -1.4] }, ease: easeInOut } },
  { t: at('todo', 3), word: 'todo parecía bien', subject: [0, 2.2, 4], desc: 'La casa al atardecer, tranquila',
    setup({ C, P }) { only(C, []); P.mode = SUNSET; P.lightsOn = 0.6; },
    cam: { fov: 50, from: { pos: [9.0, 2.0, 16.0], look: [0, 2.2, 3.5] }, to: { pos: [8.2, 2.0, 15.2], look: [0, 2.2, 3.5] }, ease: easeInOut } },
  // ---------------- esa noche
  { t: at('Sin'), word: 'Sin embargo', subject: [0, 2.2, 4], desc: 'La casa de noche: ventanas encendidas, farolas',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.lightsOn = 1; },
    cam: { fov: 50, from: { pos: [-8.0, 1.6, 15.5], look: [-1, 2.0, 3.5] }, to: { pos: [-7.4, 1.6, 14.8], look: [-1, 2.0, 3.5] }, ease: easeInOut } },
  { t: at('noche'), word: 'esa misma noche', subject: 'papa', desc: 'Papá dormita en el sillón con la tele encendida',
    setup({ C, P }) { only(C, ['papa']); inArmchair(C); C.papa.expression = 'sleepy'; C.papa.lookDown(0.25); P.mode = NIGHT; P.lightsOn = 1; P.tv = 'show'; P.dim = true; },
    cam: { fov: 60, from: { pos: [-4.6, 2.1, -1.8], look: [ARMCHAIR[0], 1.2, ARMCHAIR[1]] }, to: { pos: [-4.4, 2.0, -1.6], look: [ARMCHAIR[0], 1.2, ARMCHAIR[1]] }, ease: easeInOut } },
  { t: at('inesperado'), word: 'inesperado', subject: 'papa', desc: 'Despierta de golpe, con la mano en el pecho',
    shake: () => 0.006,
    setup({ C, P }) { only(C, ['papa']); const p = inArmchair(C); p.expression = 'strain'; p.brazos(-1.4, -1.6); p.lookDown(0.1); P.mode = NIGHT; P.lightsOn = 1; P.tv = 'show'; P.dim = true; P.key = [ARMCHAIR[0] - 0.5, 2.0, -0.6, 1.0]; },
    cam: { from: { pos: [ARMCHAIR[0] - 0.25, 1.75, -0.55], look: [ARMCHAIR[0], 1.62, ARMCHAIR[1]] }, to: { pos: [ARMCHAIR[0] - 0.2, 1.73, -0.45], look: [ARMCHAIR[0], 1.62, ARMCHAIR[1]] }, ease: easeIn } },
  { t: at('cardíaco'), word: 'problema cardíaco', subject: 'papa', desc: 'Se levanta tambaleándose hacia la cocina',
    shake: () => 0.004,
    setup({ C, P, u, t }) { only(C, ['papa']); const p = C.papa; const e = easeInOut(u); p.place(lerp(-1.9, -4.6, e), 0, lerp(0.4, -2.6, e), -5.2, -3.6); p.pose('walk', t * 0.4, 0.6); p.brazos(-1.4, -0.6); p.root.rotation.order = 'YXZ'; p.root.rotation.z = Math.sin(t * 3) * 0.08; p.expression = 'strain'; P.mode = NIGHT; P.lightsOn = 1; P.tv = 'show'; P.dim = true; P.key = [-2.6, 2.4, 0.6, 2.0]; },
    cam: { fov: 60, from: { pos: [-1.2, 2.0, 2.8], look: [-4.0, 1.3, -1.8] }, to: { pos: [-1.5, 2.0, 2.4], look: [-4.6, 1.3, -2.4] }, ease: easeInOut } },
  { t: at('medicamentos'), word: 'medicamentos', subject: [PILLS[0], PILLS[1] + 0.1, PILLS[2]], desc: 'El frasco de pastillas, arriba en la repisa; su mano no alcanza',
    setup({ C, P, t }) { only(C, ['papa']); const p = C.papa; p.place(-5.0, 0, -2.75, -5.2, -4); p.brazos(-0.4, -2.55 + Math.sin(t * 5) * 0.1); p.expression = 'strain'; p.lookUp(0.3); P.mode = NIGHT; P.lightsOn = 1; P.dim = true; P.key = [-4.6, 2.4, -2.4, 1.2]; },
    cam: { fov: 55, from: { pos: [-3.5, 2.3, -2.9], look: [PILLS[0], PILLS[1], PILLS[2]] }, to: { pos: [-3.7, 2.3, -3.0], look: [PILLS[0], PILLS[1], PILLS[2]] }, ease: easeInOut } },
  { t: at('nadie'), word: 'no había nadie', subject: [-5.0, 0.6, -2.9], desc: 'Papá cae sentado contra la barra, en penumbra',
    setup({ C, P, u }) { only(C, ['papa']); const p = C.papa; seat(p, -5.0, 0.05, -2.95, -5.0, 5); p.brazos(0.1, -0.2); p.lookDown(0.4 * easeOut(clamp(u / 0.5))); p.expression = 'sleepy'; P.mode = NIGHT; P.lightsOn = 1; P.dim = true; P.key = [-3.6, 1.8, -1.4, 1.4]; },
    cam: { fov: 55, from: { pos: [-2.6, 1.6, -0.4], look: [-5.0, 0.6, -2.9] }, to: { pos: [-2.8, 1.5, -0.6], look: [-5.0, 0.6, -2.9] }, ease: easeInOut } },
  { t: at('conseguirlos'), word: 'conseguirlos', subject: 'hermana', desc: 'En su cuarto, ella oye el golpe e intenta levantarse, sin poder',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'scared' }); h.brazos(-0.9 + Math.sin(t * 7) * 0.2, -0.9); h.root.rotation.order = 'YXZ'; h.root.rotation.x = 0.06 + Math.sin(t * 7) * 0.04; P.mode = NIGHT; P.lightsOn = 1; P.dim = true; P.key = [BED.x - 0.5, 2.2, -1.6, 0.9]; },
    cam: { fov: 60, from: { pos: [BED.x - 1.2, 1.9, -0.6], look: [BED.x, 1.6, -3.1] }, to: { pos: [BED.x - 1.1, 1.9, -0.8], look: [BED.x, 1.6, -3.1] }, ease: easeInOut } },
  // ---------------- la semana
  { t: at('Desde'), word: 'Desde ese momento', subject: [1, 1.2, 0], desc: 'La sala vacía; la puerta del cuarto entreabierta; pasan los días',
    setup({ C, P, u }) { only(C, []); P.mode = lerp(NIGHT, 0.6, (Math.sin(u * PI * 3) + 1) / 2); P.lightsOn = 0.4; P.tv = 'static'; },
    cam: { fov: 60, from: { pos: [-5.6, 2.3, 3.2], look: [0.8, 1.2, -0.2] }, to: { pos: [-5.4, 2.2, 3.0], look: [0.8, 1.2, -0.2] }, ease: linear } },
  { t: at('gritara'), word: 'gritara', subject: 'hermana', desc: 'Ella llama y llama, en el cuarto oscuro, platos vacíos',
    setup({ C, P, t }) { only(C, ['hermana']); const h = inBed(C, { expr: 'cry' }); h.brazos(-1.6 + Math.sin(t * 6) * 0.2, -1.6 - Math.sin(t * 6) * 0.2); P.mode = NIGHT; P.dim = true; P.lightsOn = 0.4; P.ramen = 0; P.plates = true; P.key = [BED.x - 0.6, 2.2, -1.4, 0.7]; },
    cam: { fov: 60, from: { pos: [BED.x - 1.3, 1.9, -0.4], look: [BED.x, 1.5, -3.0] }, to: { pos: [BED.x - 1.2, 1.9, -0.6], look: [BED.x, 1.5, -3.0] }, ease: easeInOut } },
  { t: at('nunca'), word: 'nunca volvió', subject: [ARMCHAIR[0], 1.0, ARMCHAIR[1]], desc: 'El sillón vacío; la tele solo muestra estática',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.dim = true; P.lightsOn = 0.2; P.tv = 'static'; },
    cam: { fov: 58, from: { pos: [-4.6, 1.7, 2.8], look: [ARMCHAIR[0], 0.9, -0.8] }, to: { pos: [-4.4, 1.65, 2.6], look: [ARMCHAIR[0], 0.9, -0.8] }, ease: easeInOut } },
  { t: at('nada'), word: 'nada', subject: [6.25, 0.7, -3.15], desc: 'El vaso de ramen, vacío, en la mesita',
    setup({ C, P }) { only(C, []); P.mode = NIGHT; P.dim = true; P.lightsOn = 0.4; P.ramen = 0; P.plates = true; P.key = [6.0, 1.4, -2.4, 0.8]; },
    cam: { fov: 45, from: { pos: [5.6, 1.15, -2.3], look: [6.25, 0.7, -3.15] }, to: { pos: [5.7, 1.05, -2.45], look: [6.25, 0.7, -3.15] }, ease: easeIn } },
  // ---------------- el regreso
  { t: at('Pasó'), word: 'Pasó una semana', subject: [0, 2.2, 4], desc: 'Los días pasan sobre la casa: sol, atardecer, noche',
    setup({ C, P, u }) { only(C, []); P.mode = (u * 6) % 2; P.lightsOn = 0; },
    cam: { fov: 50, from: { pos: [9.0, 2.0, 16.0], look: [0, 2.2, 3.5] }, to: { pos: [8.6, 2.0, 15.6], look: [0, 2.2, 3.5] }, ease: linear } },
  { t: at('regresé'), word: 'regresé a casa', subject: 'yo', desc: 'Vuelve con su maleta, sonriente, y abre la puerta',
    setup({ C, P, u, t }) { only(C, ['yo']); const k = C.yo; const e = easeOut(clamp(u / 0.8)); k.place(-3.7, 0, lerp(9.6, 7.0, e), -3.7, 0); if (e < 1) k.pose('walk', t * 0.6, 1 - e); k.expression = 'smile'; P.mode = DAY; P.suitcase = true; P.door = clamp((u - 0.75) / 0.25); },
    cam: { fov: 62, from: { pos: [-2.7, 2.0, 4.4], look: [-3.7, 1.4, 9.4] }, to: { pos: [-2.7, 2.0, 4.4], look: [-3.7, 1.5, 7.0] }, ease: easeInOut } },
  { t: at('entré'), word: 'cuando entré', subject: [-2.0, 1.0, -1.0], desc: 'Su punto de vista: la sala en penumbra, la tele con estática',
    setup({ C, P, u }) { only(C, []); P.mode = DAY; P.door = 1; P.tv = 'static'; P.dim = true; P.lightsOn = 0; P.inside = true; },
    cam: { fov: 62, from: { pos: [-3.7, 1.8, 4.6], look: [-2.4, 1.1, -1.0] }, to: { pos: [-3.6, 1.8, 3.6], look: [-2.4, 1.0, -1.0] }, ease: easeIn } },
  { t: at('ocurrido'), word: 'lo que había ocurrido', subject: 'yo', desc: 'Su cara: la sonrisa se le borra',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(-3.7, 0, 3.2, -3.7, -3); k.expression = u > 0.35 ? 'scared' : 'neutral'; k.blinkPeriod = 99; P.mode = DAY; P.door = 1; P.dim = true; P.inside = true; P.tv = 'static'; P.suitcase = true; P.key = [-3.4, 2.2, 1.8, 1.0]; },
    cam: { from: { pos: [-3.55, 1.82, 1.95], look: [-3.7, 1.78, 3.2] }, to: { pos: [-3.58, 1.81, 2.1], look: [-3.7, 1.78, 3.2] }, ease: easeIn } },
  { t: at('quedé'), word: 'destrozado', subject: 'yo', desc: 'De rodillas, llorando; la maleta caída a su lado',
    shake: () => 0.002,
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(-3.4, 0, 1.4, -4.6, -2.6); k.pose('kneel', 0, easeOut(clamp(u / 0.4))); k.brazos(-2.9, -2.9); k.expression = 'cry'; P.mode = DAY; P.door = 1; P.dim = true; P.inside = true; P.tv = 'static'; P.dropCase = true; P.key = [-2.6, 2.0, 2.6, 1.0]; },
    cam: { fov: 58, from: { pos: [-5.0, 1.55, -0.7], look: [-3.4, 0.95, 1.4] }, to: { pos: [-4.8, 1.45, -0.5], look: [-3.4, 0.95, 1.4] }, ease: easeInOut } },
  { t: at('Tú'), word: 'Tú sabes', subject: [0.91, 1.85, 2.4], desc: 'Final: la foto familiar en la pared, los tres sonriendo',
    setup({ C, P }) { only(C, []); P.mode = DAY; P.dim = true; P.inside = true; P.tv = 'static'; P.key = [-0.4, 2.2, 2.4, 1.2]; },
    cam: { fov: 45, from: { pos: [-1.4, 1.85, 2.4], look: [0.91, 1.85, 2.4] }, to: { pos: [-0.3, 1.85, 2.4], look: [0.91, 1.85, 2.4] }, ease: easeInOut } },
];

let SISTER_HAIR = null;

// ---------------------------------------------------------------- historia
export default {
  id: 'hermana',
  title: 'Mi hermana',
  audio: 'audio/hermana.mp3',
  duration: 63.05,
  exposure: 1.12,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,
  async preload() { SISTER_HAIR = await loadHairModel(HAIR_LIBRARY.bob.url); },

  reset(W, C) {
    if (!C.hermana.dressed) {
      // complexión grande (respetuosa): torso y piernas anchos, brazos hacia fuera; la cabeza se queda igual
      const h = C.hermana; h.dressed = true;
      h.torso.scale.set(1.75, 1, 1.6);
      h.hombroIzq.position.x = -2.25; h.hombroDer.position.x = 2.25;
      h.brazoIzq.scale.set(1.35, 1, 1.35); h.brazoDer.scale.set(1.35, 1, 1.35);
      h.caderaIzq.position.x = -0.78; h.caderaDer.position.x = 0.78;
      h.piernaIzq.scale.set(1.5, 1, 1.5); h.piernaDer.scale.set(1.5, 1, 1.5);
      attachHairModel(h, SISTER_HAIR, { ...HAIR_LIBRARY.bob, color: '#7a4a28' });
      // papá: lentes y bigote
      const p = C.papa, frameM = M('#2b2b2b', { roughness: 0.4 });
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20), frameM); r.position.set(s * 0.22, 0.72, 0.63); p.cuello.add(r); }
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), frameM); br.position.set(0, 0.74, 0.64); p.cuello.add(br);
      const mus = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.06), M('#9e9e9e')); mus.position.set(0, 0.42, 0.62); p.cuello.add(mus);
      // maleta y bolsa de compras (mano derecha)
      const sc = new THREE.Group(); box(sc, M('#e05c5c', { roughness: 0.5 }), 0.5, 1.4, 1.1, 0, -2.7, 0.15); box(sc, M('#2b2b2b'), 0.08, 0.25, 0.35, 0, -2.0, 0.15); C.yo.hombroDer.add(sc); C.yo.suitcase = sc;
      const bk = new THREE.Group(); box(bk, M('#ff6b6b', { roughness: 0.5 }), 0.8, 0.5, 0.6, 0, -2.45, 0.2); box(bk, M('#2b2b2b'), 0.06, 0.4, 0.06, 0, -2.05, 0.2); C.papa.hombroDer.add(bk); C.papa.basket = bk;
      const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 16), new THREE.MeshStandardMaterial({ map: noodleTex(), roughness: 0.6 })); rc.position.set(0, -2.25, 0.35); h.hombroDer.add(rc); h.ramenHand = rc;
      const ph = new THREE.Group(); box(ph, M('#111', { roughness: 0.3 }), 0.35, 0.6, 0.1, 0, -2.15, 0.4); box(ph, E('#ffb3d9', 0.8), 0.28, 0.48, 0.02, 0, -2.15, 0.46, { cast: false }); h.hombroDer.add(ph); h.phone = ph;
      // cajera: gorra
      const cap = new THREE.Group(); const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.3, 20), M('#1f6f5c')); ct.position.y = 1.32; cap.add(ct); box(cap, M('#1f6f5c'), 1.0, 0.06, 0.5, 0, 1.18, 0.6); C.cajera.cuello.add(cap);
    }
    for (const c of Object.values(C)) c.place(0, -50, 60);
    return { mode: 0, lightsOn: 0, tv: 'off', dim: false, ramen: 0, plates: false, handRamen: false, phone: false, suitcase: false, dropCase: false, basket: false, door: 0, inside: false, key: null };
  },

  apply(W, { T, P, C, grade }) {
    const m = P.mode; // 0 día, 1 atardecer, 2 noche (continuo)
    const night = clamp(m - 1), sunset = m < 1 ? m : 2 - m, day = 1 - clamp(m);
    W.sky.uniforms.mode.value = m;
    W.stars.visible = night > 0.5; W.clouds.visible = night < 0.5;
    W.sun.intensity = 3.0 * (1 - night) * (1 - sunset * 0.35);
    W.sun.color.set(sunset > 0.4 ? '#ffb070' : '#fff0d6');
    W.sun.position.set(-14, 22 - sunset * 14, 18);
    W.hemi.intensity = (P.dim ? 0.45 : 1.1) * (1 - night * 0.75);
    W.hemi.color.set(night > 0.5 ? '#7f8fc9' : '#fff6e8');
    W.fog.color.set(night > 0.5 ? '#121626' : sunset > 0.4 ? '#f2c7a8' : '#dfe9f5');
    const lit = Math.max(P.lightsOn || 0, night > 0.5 && !P.dim ? 1 : 0);
    W.glass.emissiveIntensity = lit * 0.9;
    W.lamps.forEach(([l, b]) => { l.intensity = night > 0.5 ? 12 : 0; b.emissiveIntensity = night > 0.5 ? 1.6 : 0; });
    W.porch.intensity = night > 0.5 ? 4 : 0;
    // luces interiores
    const inside = lit * (P.dim ? 0.35 : 1);
    W.livingLamp.intensity = 7 * inside; W.roomLamp.intensity = 5 * Math.max(inside, P.dim && night > 0.5 ? 0.25 : 0);
    W.ceilLiving.intensity = (P.dim ? 0 : 4 * day + 2 * lit); W.ceilRoom.intensity = (P.dim ? 0 : 4 * day + 2 * lit);
    W.shades.forEach((s) => (s.emissiveIntensity = 0.8 * inside));
    W.fairy.emissiveIntensity = P.dim ? 0.4 : 1.6; W.fairyLight.intensity = P.dim ? 0.6 : 2.2;
    // tele
    if (P.tv === 'show') { W.tvMat.map = W.tvTex.show; W.tvLight.intensity = 3; }
    else if (P.tv === 'static') { W.tvMat.map = STATIC[Math.floor(T * 30) % 3]; W.tvLight.intensity = 2.5 + Math.sin(T * 40); }
    else { W.tvMat.map = W.tvTex.off; W.tvLight.intensity = 0; }
    // comida
    W.ramen.visible = true; W.noodles.visible = (P.ramen || 0) > 0;
    W.plates.visible = !!P.plates;
    W.door.rotation.y = (P.door || 0) * 1.4;
    // accesorios
    C.yo.suitcase.visible = !!P.suitcase;
    C.papa.basket.visible = !!P.basket;
    C.hermana.ramenHand.visible = !!P.handRamen;
    C.hermana.phone.visible = !!P.phone;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    grade.vignette.value = P.dim ? 0.48 : 0.25;
    grade.desat.value = P.dim && P.inside ? 0.25 : 0;
    const fade = clamp((T - 62.6) / 0.45);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
