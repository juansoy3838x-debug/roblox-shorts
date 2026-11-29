// Historia 8: "La mancha" (misterio, 60.75 s). Sala con una mancha en el techo, trampilla y ático.
// El audio ya trae su música: no se añaden SFX sintéticos. Sin pantalla dividida.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, wall, frame, curtains, tableLamp } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- voz y subtítulos
// Fragmentos medidos en audio/mancha.mp3 (silencedetect -32 dB / 70 ms).
const CHUNKS = [
  [0.09, 1.35, 'Una pareja descubrió una'], [1.45, 3.37, 'pequeña mancha negra en el techo de su casa.'],
  [3.93, 5.04, 'Al principio la ignoraron,'], [5.33, 6.76, 'pero con los días empezó a crecer.'],
  [7.37, 9.12, 'El novio intentó cubrirla con pintura,'], [9.42, 9.77, 'aunque,'], [9.87, 10.46, 'poco después,'],
  [10.74, 12.15, 'la mancha reapareció exactamente'], [12.27, 13.47, 'en el mismo lugar.'],
  [14.03, 16.3, 'Su novia sospechó que algo ocurría en el ático.'],
  [16.76, 17.64, 'Buscó una escalera'], [17.84, 20.54, 'y subió a investigar mientras él la sostenía desde abajo.'],
  [21.06, 21.53, 'De pronto,'], [21.76, 22.9, 'la escalera se tambaleó'], [23.02, 23.41, 'y cayó.'],
  [23.92, 27.02, 'El joven recibió un fuerte golpe en la cabeza y quedó inconsciente.'],
  [27.53, 27.98, 'Cuando despertó,'], [28.06, 28.2, 'habían'], [28.45, 29.08, 'pasado tres días.'],
  [29.18, 29.77, 'Desesperado,'], [30.23, 30.84, 'subió al'], [31.06, 32.74, 'ático para buscar a su novia.'],
  [33.2, 34.68, 'Allí encontró algo aterrador:'], [35.09, 36.03, 'su cuerpo estaba'], [36.1, 36.98, 'completamente negro,'],
  [37.26, 37.61, 'tendido'], [37.69, 39.4, 'justo encima de la misteriosa mancha.'],
  [39.91, 40.43, 'Temblando,'], [40.66, 41.56, 'llamó a la policía.'],
  [42.04, 42.56, 'Sin embargo,'], [42.81, 43.92, 'cuando los agentes llegaron,'],
  [44.17, 47.02, 'apenas observaron la escena unos segundos antes de arrestarlo.'],
  [47.53, 48.71, 'Él aseguró que había'], [48.81, 49.96, 'pasado tres días inconsciente'], [50.19, 51.71, 'y que no sabía qué había ocurrido.'],
  [52.17, 54.38, 'Pero había un detalle en su historia que no encajaba…'],
  [54.84, 56.18, 'y los policías lo descubrieron'], [56.25, 57.04, 'inmediatamente.'],
  [57.54, 57.69, 'Tú,'], [57.96, 58.99, 'que eres tan inteligente,'], [59.3, 60.5, '¿sabes cuál era la respuesta?'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' ');
  const weights = words.map((w) => syllables(w) + 0.35);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = t0;
  words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡¿?]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.18;
});
/** Instante en que la voz dice la palabra `w` (n-ésima aparición, desde 1). */
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); return +hits[n - 1].t0.toFixed(2); };
const KEY = {
  mancha: '#b06cff', negra: '#b06cff', negro: '#b06cff', novia: '#ffb3d9', ático: '#ffd23f', escalera: '#ff9f43',
  inconsciente: '#5fd0ff', días: '#5fd0ff', aterrador: '#ff5a3c', policía: '#4da3ff', policías: '#4da3ff', agentes: '#4da3ff',
  arrestarlo: '#ff5a3c', detalle: '#ffd23f', respuesta: '#ffd23f',
};
const captions = WORDS.map((w) => ({ ...w, color: KEY[w.text] || '#ffffff' }));

// ---------------------------------------------------------------- texturas
function stainTex(seed) {
  const rnd = mulberry32(seed);
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const blob = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, `rgba(12,10,10,${a})`); gr.addColorStop(0.7, `rgba(20,16,14,${a * 0.85})`); gr.addColorStop(1, 'rgba(30,24,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); };
    blob(256, 256, 150, 0.95);
    for (let i = 0; i < 18; i++) { const a = rnd() * PI * 2, d = 60 + rnd() * 120; blob(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 30 + rnd() * 60, 0.8); }
    // venitas que se extienden
    g.strokeStyle = 'rgba(15,12,10,0.7)'; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { let x = 256, y = 256, a = rnd() * PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * 24; y += Math.sin(a) * 24; g.lineTo(x, y); g.lineWidth = Math.max(1, 6 - k * 0.6); } g.stroke(); }
    // anillo de humedad amarillento
    g.strokeStyle = 'rgba(120,90,40,0.25)'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 205, 0, PI * 2); g.stroke();
  });
}
function paintTex() {
  const rnd = mulberry32(4);
  return canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,1)';
    for (let i = 0; i < 9; i++) g.fillRect(20 + i * 24 + rnd() * 6, 18 + rnd() * 14, 30, 212 + rnd() * 12); // pasadas del rodillo
    g.strokeStyle = 'rgba(200,196,188,0.8)'; g.lineWidth = 3; g.strokeRect(18, 18, 222, 220);
  });
}
function calendarTex(day, crossed) {
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 64);
    g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('NOVIEMBRE', w / 2, 47);
    g.fillStyle = '#222'; g.font = 'bold 150px Arial'; g.fillText(String(day), w / 2, 230);
    g.font = 'bold 30px Arial'; g.fillStyle = '#666'; g.fillText(['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES'][day - 12], w / 2, 290);
    if (crossed) { g.strokeStyle = 'rgba(200,30,30,0.85)'; g.lineWidth = 16; g.beginPath(); g.moveTo(40, 90); g.lineTo(216, 260); g.moveTo(216, 90); g.lineTo(40, 260); g.stroke(); }
  });
}
function plankTex() {
  const rnd = mulberry32(21);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6b5236'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${0.1 + rnd() * 0.15})`; g.fillRect(0, y, w, 3); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(rnd() * w, y + rnd() * 30, 40 + rnd() * 60, 2); } }
  }, { repeat: true });
}

// ---------------------------------------------------------------- escenario
// Sala x -5..5, z -4..4, techo H. Mancha en STAIN. Trampilla del ático en x -2.35..-0.65, z -0.9..0.3.
// Ático encima (suelo en AF) con tejado a dos aguas (cumbrera en z = 0).
const H = 2.9;
const AF = H + 0.12;
const STAIN = [1.0, -0.5];
const HATCH = { x0: -2.35, x1: -0.65, z0: -0.9, z1: 0.3 };
const LAD = { x: -1.5, z: 0.6, len: 3.3, lean: -0.3 };
const SOFA_Z = 2.65;
const DOOR = [1.6, 2.6]; // puerta en la pared x = -5
const roofY = (z) => AF + 2.1 * (1 - Math.abs(z) / 4.3);

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(81);
  const L = { label: 'mueble', colliders };

  scene.background = new THREE.Color('#0b0d14');
  scene.fog = new THREE.Fog('#0b0d14', 30, 90);
  W.hemi = new THREE.HemisphereLight('#ffe9cc', '#3a3028', 0.45); scene.add(W.hemi);
  W.roomLight = new THREE.PointLight('#ffe2b5', 6, 12, 1.2); W.roomLight.position.set(0.5, 2.6, 0.8); scene.add(W.roomLight);
  // luz de día por la ventana
  W.sun = new THREE.DirectionalLight('#fff1d6', 0);
  W.sun.position.set(12, 6, -2); W.sun.target.position.set(0, 0, 0); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(W.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); W.sun.shadow.bias = -0.0005;
  scene.add(W.sun, W.sun.target);

  // ------------------------------------------------ sala
  const wp = {
    sala: (w, h) => texMat(wallpaperTex('#d9cbb0', '#c2b08e', 'stripes'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    out: () => M('#8f8a80', { roughness: 0.95 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  wall(scene, 'x', -4, -5, 5, opt(wp.sala, wp.out));
  wall(scene, 'x', 4, -5, 5, opt(wp.out, wp.sala));
  wall(scene, 'z', -5, -4, 4, opt(wp.sala, wp.out, [{ a: DOOR[0], b: DOOR[1], y0: 0, y1: 2.15 }]));
  wall(scene, 'z', 5, -4, 4, opt(wp.out, wp.sala, [{ a: -1.2, b: 0.6, y0: 1.0, y1: 2.1 }]));
  box(scene, texMat(woodTex('#8a6142', 6), 6, 5, { roughness: 0.6 }), 10, 0.1, 8, 0, -0.05, 0, { cast: false });
  // techo con el hueco de la trampilla
  const ceilM = M('#efe9de', { roughness: 0.95 });
  const ceil = (x0, x1, z0, z1) => box(scene, ceilM, x1 - x0, 0.12, z1 - z0, (x0 + x1) / 2, H + 0.06, (z0 + z1) / 2);
  ceil(-5.1, HATCH.x0, -4.1, 4.1); ceil(HATCH.x1, 5.1, -4.1, 4.1); ceil(HATCH.x0, HATCH.x1, -4.1, HATCH.z0); ceil(HATCH.x0, HATCH.x1, HATCH.z1, 4.1);
  // marco y tapa de la trampilla
  const trim = M('#d8cfbf');
  for (const [w, d, x, z] of [[HATCH.x1 - HATCH.x0 + 0.1, 0.06, (HATCH.x0 + HATCH.x1) / 2, HATCH.z0], [HATCH.x1 - HATCH.x0 + 0.1, 0.06, (HATCH.x0 + HATCH.x1) / 2, HATCH.z1], [0.06, HATCH.z1 - HATCH.z0, HATCH.x0, (HATCH.z0 + HATCH.z1) / 2], [0.06, HATCH.z1 - HATCH.z0, HATCH.x1, (HATCH.z0 + HATCH.z1) / 2]]) box(scene, trim, w, 0.05, d, x, H - 0.02, z, { cast: false });
  W.lid = box(scene, M('#e6dfd2', { roughness: 0.9 }), HATCH.x1 - HATCH.x0 - 0.02, 0.05, HATCH.z1 - HATCH.z0 - 0.02, (HATCH.x0 + HATCH.x1) / 2, H + 0.03, (HATCH.z0 + HATCH.z1) / 2);
  box(scene, M('#555', { metalness: 0.7 }), 0.12, 0.03, 0.04, (HATCH.x0 + HATCH.x1) / 2, H - 0.01, (HATCH.z0 + HATCH.z1) / 2, { cast: false }); // tirador

  // la mancha (calcomanías bajo el techo)
  const decal = (tex, size, y, extra = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, ...extra }));
    m.rotation.x = PI / 2; m.position.set(STAIN[0], y, STAIN[1]); scene.add(m); return m;
  };
  W.stain = decal(stainTex(3), 1.6, H - 0.004);
  W.paint = decal(paintTex(), 1.25, H - 0.007, { color: '#ffffff' });
  W.stain2 = decal(stainTex(3), 1.6, H - 0.01);

  // muebles de la sala
  box(scene, texMat(rugTex('#6f3a3a', '#2e2a26', '#d9b36c'), 1, 1, { roughness: 1 }), 3.6, 0.012, 2.4, 0.5, 0.006, 1.0, { cast: false });
  const sofa = M('#4f6d7a', { roughness: 0.9 });
  box(scene, sofa, 2.6, 0.45, 0.9, 0.5, 0.25, SOFA_Z, L); box(scene, sofa, 2.6, 0.7, 0.25, 0.5, 0.75, SOFA_Z + 0.35); box(scene, sofa, 0.25, 0.65, 0.9, -0.8, 0.4, SOFA_Z); box(scene, sofa, 0.25, 0.65, 0.9, 1.8, 0.4, SOFA_Z);
  for (const x of [-0.1, 1.1]) box(scene, M('#5f7f8c'), 1.15, 0.12, 0.8, x, 0.53, SOFA_Z - 0.03);
  box(scene, M('#6b4a30', { roughness: 0.5 }), 1.2, 0.05, 0.6, 0.5, 0.42, 1.2, L); for (const [dx, dz] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) box(scene, M('#6b4a30'), 0.05, 0.4, 0.05, 0.5 + dx, 0.2, 1.2 + dz);
  box(scene, M('#3b2a1e'), 2.0, 0.5, 0.45, 0.5, 0.25, -3.65, L);
  W.tvMat = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#4a6fa5', emissiveIntensity: 0, roughness: 0.2 });
  box(scene, W.tvMat, 1.6, 0.9, 0.06, 0.5, 1.05, -3.7);
  W.tvLight = new THREE.PointLight('#8fb3ff', 0, 7, 1.5); W.tvLight.position.set(0.5, 1.1, -3.2); scene.add(W.tvLight);
  box(scene, M('#6b4a30'), 0.5, 0.55, 0.5, 2.3, 0.275, SOFA_Z + 0.1, L);
  W.lamp = tableLamp(scene, 2.3, 0.55, SOFA_Z + 0.1);
  // ventana (exterior)
  curtains(scene, 4.85, 1.55, -0.3, -PI / 2, 1.8, 1.4, '#7a4b6b');
  W.skyMat = new THREE.MeshBasicMaterial({ color: '#0c1430', fog: false });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), W.skyMat); sky.rotation.y = -PI / 2; sky.position.set(6.5, 1.6, -0.3); scene.add(sky);
  for (let i = 0; i < 3; i++) box(scene, M('#1e2a1e'), 0.5, 2 + i, 0.6, 6.2, 0.5 + i * 0.4, -1.4 + i * 1.1);
  // puerta de la calle
  W.door = new THREE.Group(); W.door.position.set(-4.95, 0, DOOR[0]); scene.add(W.door);
  box(W.door, M('#6b3e22', { roughness: 0.55 }), 0.06, 2.13, 1.0, 0, 1.07, 0.5);
  box(W.door, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.1, 0.07, 0.07, 0.05, 1.0, 0.85);
  W.outside = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: '#05070d' })); W.outside.rotation.y = PI / 2; W.outside.position.set(-6.2, 1.4, (DOOR[0] + DOOR[1]) / 2); scene.add(W.outside);
  // calendario y cuadros
  W.calTex = [calendarTex(12, false), calendarTex(12, true), calendarTex(13, true), calendarTex(14, true), calendarTex(15, false)];
  W.cal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: W.calTex[0], roughness: 0.8 }));
  W.cal.position.set(-3.2, 1.7, -3.91); scene.add(W.cal);
  box(scene, M('#333'), 0.04, 0.04, 0.02, -3.2, 2.03, -3.91);
  frame(scene, 3.0, 1.75, -3.9, 0, 0.9, 0.65, (g, w, h) => { g.fillStyle = '#f2e4cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff7eb6'; g.fillRect(140, 60, 60, 60); g.fillStyle = '#2e86de'; g.fillRect(60, 60, 60, 60); g.fillStyle = '#5a3520'; g.fillRect(136, 40, 68, 26); g.fillStyle = '#3a2516'; g.fillRect(56, 40, 68, 22); g.fillStyle = '#d33'; g.beginPath(); g.arc(128, 150, 18, 0, PI * 2); g.fill(); });
  // silla (para pintar)
  W.chair = new THREE.Group(); W.chair.position.set(STAIN[0], 0, STAIN[1]); scene.add(W.chair);
  box(W.chair, M('#8c5f3a'), 0.46, 0.05, 0.46, 0, 0.46, 0); box(W.chair, M('#8c5f3a'), 0.46, 0.5, 0.05, 0, 0.73, -0.21);
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(W.chair, M('#6d4a2e'), 0.04, 0.46, 0.04, dx, 0.23, dz);
  // cubeta de pintura
  W.bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.26, 16), M('#e8e8e8', { roughness: 0.4 })); W.bucket.position.set(STAIN[0] + 0.55, 0.13, STAIN[1] + 0.35); scene.add(W.bucket);

  // escalera (pivota en su base)
  W.ladder = new THREE.Group(); W.ladder.position.set(LAD.x, 0, LAD.z); scene.add(W.ladder);
  const al = M('#b9bec4', { metalness: 0.6, roughness: 0.35 });
  for (const s of [-1, 1]) box(W.ladder, al, 0.06, LAD.len, 0.08, s * 0.24, LAD.len / 2, 0);
  for (let y = 0.3; y < LAD.len; y += 0.3) box(W.ladder, al, 0.48, 0.04, 0.07, 0, y, 0);

  // ------------------------------------------------ ático
  box(scene, texMat(plankTex(), 4, 3, { roughness: 0.95 }), 10.2, 0.02, 8.2, 0, AF + 0.01, 0, { cast: false });
  const roofIn = texMat(plankTex(), 4, 2, { roughness: 1, color: '#7a6248' });
  const slope = Math.hypot(4.3, 2.1), ang = Math.atan2(2.1, 4.3);
  for (const s of [-1, 1]) { const r = box(scene, roofIn, 10.4, 0.12, slope, 0, AF + 1.05, s * 2.15); r.rotation.x = s * ang; }
  const gable = new THREE.Shape(); gable.moveTo(-4.3, 0); gable.lineTo(4.3, 0); gable.lineTo(0, 2.1); gable.closePath();
  for (const x of [-5.1, 5.1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M('#5e4a36', { side: THREE.DoubleSide })); gm.rotation.y = PI / 2; gm.position.set(x, AF, 0); scene.add(gm); }
  // vigas
  const beam = M('#4f3b28');
  box(scene, beam, 10.2, 0.16, 0.16, 0, AF + 2.0, 0);
  for (let x = -4.5; x <= 4.5; x += 1.5) for (const s of [-1, 1]) { const r = box(scene, beam, 0.12, 0.14, slope, x, AF + 0.95, s * 2.15); r.rotation.x = s * ang; }
  for (const x of [-3, 3]) box(scene, beam, 0.16, 2.0, 0.16, x, AF + 1.0, 0);
  // trastos: cajas, baúl, silla vieja, telarañas
  const cardboard = M('#a98a5c', { roughness: 1 });
  for (const [x, z, s] of [[-4.0, -2.0, 0.6], [-3.5, -2.6, 0.45], [-4.2, -1.3, 0.5], [3.6, 1.6, 0.6], [4.1, 1.0, 0.45], [3.3, 2.2, 0.4], [-3.8, 1.8, 0.55]]) box(scene, cardboard, s * 1.2, s, s, x, AF + s / 2, z).rotation.y = rnd() * 0.6;
  box(scene, M('#5a3b22'), 1.0, 0.55, 0.55, 3.2, AF + 0.28, -1.9);
  box(scene, M('#7a5232'), 1.04, 0.08, 0.6, 3.2, AF + 0.58, -1.9);
  W.atticBulb = new THREE.PointLight('#ffcf8a', 0, 6, 1.6); W.atticBulb.position.set(0.5, AF + 1.7, 0); scene.add(W.atticBulb);
  box(scene, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf70', emissiveIntensity: 0.3 }), 0.1, 0.14, 0.1, 0.5, AF + 1.8, 0, { cast: false });
  const web = new THREE.MeshBasicMaterial({ color: '#d8d8d8', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
  for (const [x, z, r] of [[-4.9, -2.5, 0.8], [4.9, 2.0, 0.6], [0, -3.4, 0.7]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 7), web); m.position.set(x, AF + 0.4 + r, z); m.rotation.y = x === 0 ? 0 : PI / 2; scene.add(m); }
  // mancha bajo el cuerpo, en el suelo del ático
  W.atticStain = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: stainTex(9), transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
  W.atticStain.rotation.x = -PI / 2; W.atticStain.position.set(STAIN[0], AF + 0.025, STAIN[1]); scene.add(W.atticStain);

  // linterna y luces de la policía
  W.flash = new THREE.SpotLight('#fff6dd', 0, 12, 0.42, 0.45, 1.2); W.flash.castShadow = true; W.flash.shadow.mapSize.set(1024, 1024); scene.add(W.flash, W.flash.target);
  W.police = [new THREE.PointLight('#ff2a2a', 0, 14, 1.2), new THREE.PointLight('#2a5aff', 0, 14, 1.2)];
  W.police[0].position.set(-6.0, 1.6, 2.0); W.police[1].position.set(5.8, 1.6, -0.6); scene.add(...W.police);
  W.key = new THREE.PointLight('#ffd2b0', 0, 5, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'novio', height: 2.0, skin: '#f1c9a5', shirt: '#2e86de', pants: '#3b3b4f', shoes: '#e9e9ef', hair: '#3a2516', hairStyle: 'curly' },
  { name: 'novia', height: 1.9, skin: '#f0c8a0', shirt: '#ff7eb6', pants: '#5b4a7a', shoes: '#f5f5f5', hair: '#5a3520', hairStyle: 'long' },
  { name: 'cuerpo', height: 1.9, skin: '#151515', shirt: '#121212', pants: '#0e0e0e', shoes: '#0c0c0c', hair: '#0a0a0a', hairStyle: 'long' },
  { name: 'poli1', height: 2.2, skin: '#d9a07a', shirt: '#1f3a6e', pants: '#14213d', shoes: '#111', hair: '#1c1c1c', hairStyle: 'curly' },
  { name: 'poli2', height: 2.1, skin: '#b9825c', shirt: '#1f3a6e', pants: '#14213d', shoes: '#111', hair: '#2b1a12', hairStyle: 'bun' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function lie(c, x, y, z, fx, fz) { c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2; c.root.position.y = y + 0.5 * c.dims.f; }
function sofa(C) { seat(C.novio, -0.1, 0.59, SOFA_Z, -0.1, -5); seat(C.novia, 1.1, 0.59, SOFA_Z, 1.1, -5); }
/** En la escalera: s = distancia recorrida por la escalera (los pies). */
function climb(c, s, t) {
  const y = s * Math.cos(LAD.lean), z = LAD.z + s * Math.sin(LAD.lean) + 0.27;
  c.place(LAD.x, y, z, LAD.x, -5);
  const w = Math.sin(t * 7); c.brazos(-2.5 + w * 0.3, -2.5 - w * 0.3); c.piernas(-0.35 + w * 0.3, -0.35 - w * 0.3);
}
function holdLadder(c) { c.place(LAD.x, 0, LAD.z + 0.65, LAD.x, -5); c.brazos(-1.35, -1.35); c.lookUp(0.45); }
const KNOCKED = () => [LAD.x, 0, LAD.z + 0.35]; // pies del novio tras el golpe (cabeza hacia +z)
function knocked(C) { const k = C.novio; lie(k, LAD.x, 0, LAD.z + 0.35, LAD.x, -5); k.expression = 'sleepy'; k.brazos(-0.3, 0.25); k.piernas(0.1, -0.1); return k; }
const BODY_FEET = [0.05, STAIN[1]];
function body(C) { const b = C.cuerpo; lie(b, BODY_FEET[0], AF, BODY_FEET[1], -5, STAIN[1]); b.expression = 'sleepy'; b.brazos(-0.2, 0.15); b.blinkPeriod = 99; return b; }
const HEAD_K = [LAD.x, 0.42, LAD.z + 0.35 + 1.77]; // cara del novio tendido

const SHOTS = [
  // ---------------- la mancha
  { t: 0.0, word: 'Una pareja', subject: [0.5, 1.3, SOFA_Z], desc: 'La pareja en el sofá viendo la tele, de noche',
    setup({ C, P }) { only(C, ['novio', 'novia']); sofa(C); C.novio.expression = 'smile'; C.novia.expression = 'smile'; C.novia.turnHead(-0.3); P.tv = true; },
    cam: { from: { pos: [2.8, 2.2, -2.6], look: [0.4, 1.0, SOFA_Z] }, to: { pos: [2.5, 2.1, -2.3], look: [0.4, 1.0, SOFA_Z] }, ease: easeInOut } },
  { t: at('descubrió'), word: 'descubrió', subject: 'novia', desc: 'Los dos levantan la mirada hacia el techo',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); sofa(C); const e = easeInOut(clamp(u / 0.5)); for (const n of ['novio', 'novia']) { C[n].lookUp(0.22 * e); C[n].expression = 'neutral'; } C.novio.turnHead(0.2); P.tv = true; P.stain = 0.3; },
    cam: { from: { pos: [0.5, 1.95, -0.9], look: [0.5, 1.4, SOFA_Z] }, to: { pos: [0.5, 1.95, -0.6], look: [0.5, 1.4, SOFA_Z] }, ease: easeInOut } },
  { t: at('mancha'), word: 'mancha', subject: [STAIN[0], H, STAIN[1]], desc: 'Una manchita negra en el techo',
    setup({ C, P }) { only(C, []); P.tv = true; P.stain = 0.3; },
    cam: { from: { pos: [STAIN[0] + 0.3, 1.5, STAIN[1] + 1.0], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.2, 1.8, STAIN[1] + 0.7], look: [STAIN[0], H, STAIN[1]] }, ease: easeInOut } },
  { t: at('techo'), word: 'techo', subject: [0.6, 2.0, 0.5], desc: 'Contrapicado: el techo, la mancha y la pareja abajo',
    setup({ C, P }) { only(C, ['novio', 'novia']); sofa(C); for (const n of ['novio', 'novia']) C[n].lookUp(0.5); P.tv = true; P.stain = 0.32; },
    cam: { from: { pos: [3.2, 0.5, 3.3], look: [0.6, 2.4, -0.6] }, to: { pos: [3.1, 0.55, 3.1], look: [0.6, 2.4, -0.6] }, ease: easeInOut } },
  { t: at('Al'), word: 'ignoraron', subject: 'novio', desc: 'Él hace un gesto: «no es nada», y siguen viendo la tele',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); sofa(C); C.novio.brazos(-0.4, -1.1 + Math.sin(t * 9) * 0.25); C.novio.expression = 'smile'; C.novia.expression = 'neutral'; C.novia.turnHead(-0.3); P.tv = true; P.stain = 0.33; },
    cam: { from: { pos: [-1.4, 1.5, 0.3], look: [0.5, 1.3, SOFA_Z] }, to: { pos: [-1.3, 1.45, 0.5], look: [0.5, 1.3, SOFA_Z] }, ease: easeInOut } },
  { t: at('días'), word: 'con los días', subject: [STAIN[0], H, STAIN[1]], desc: 'Paso del tiempo: la mancha crece día tras día',
    setup({ C, P, u, T }) { only(C, []); P.stain = lerp(0.35, 0.9, u); P.day = Math.sin(T * 9) > 0 ? 1 : 0; },
    cam: { from: { pos: [STAIN[0] + 0.7, 1.2, STAIN[1] + 1.6], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.6, 1.3, STAIN[1] + 1.4], look: [STAIN[0], H, STAIN[1]] }, ease: linear } },
  { t: at('crecer'), word: 'crecer', subject: 'novia', desc: 'De pie bajo la mancha, preocupados',
    setup({ C, P }) { only(C, ['novio', 'novia']); C.novio.place(0.35, 0, 0.3, 1.0, -0.5); C.novia.place(1.65, 0, 0.25, 1.0, -0.5); for (const n of ['novio', 'novia']) { C[n].lookUp(0.6); C[n].expression = 'scared'; } P.stain = 0.9; },
    cam: { from: { pos: [1.0, 2.3, -2.1], look: [1.0, 1.7, 0.3] }, to: { pos: [1.0, 2.3, -1.9], look: [1.0, 1.7, 0.3] }, ease: easeInOut } },
  { t: at('novio'), word: 'El novio', subject: 'novio', desc: 'Él se sube a una silla y la pinta con un rodillo',
    setup({ C, P, t, u }) { only(C, ['novio']); const k = C.novio; k.place(STAIN[0], 0.48, STAIN[1] + 0.05, STAIN[0], STAIN[1] - 3); k.brazos(-0.2, -2.95 + Math.sin(t * 6) * 0.15); k.lookUp(0.6); k.expression = 'determined'; P.stain = 0.9; P.paint = clamp(u * 0.6); P.roller = true; P.chair = true; P.key = [STAIN[0] + 0.6, 1.7, STAIN[1] - 1.3, 2.0]; },
    cam: { from: { pos: [2.8, 1.6, -2.7], look: [STAIN[0], 2.1, STAIN[1]] }, to: { pos: [2.6, 1.65, -2.5], look: [STAIN[0], 2.15, STAIN[1]] }, ease: easeInOut } },
  { t: at('pintura'), word: 'pintura', subject: [STAIN[0], H, STAIN[1]], desc: 'El rodillo cubre la mancha de blanco',
    setup({ C, P, t, u }) { only(C, ['novio']); const k = C.novio; k.place(STAIN[0], 0.48, STAIN[1] + 0.05, STAIN[0], STAIN[1] - 3); k.brazos(-0.2, -2.95 + Math.sin(t * 6) * 0.18); k.lookUp(0.6); P.stain = 0.9; P.paint = lerp(0.6, 1, u); P.roller = true; P.chair = true; P.key = [STAIN[0] + 0.6, 1.7, STAIN[1] - 1.3, 2.0]; },
    cam: { from: { pos: [STAIN[0] + 1.0, 1.9, STAIN[1] - 1.5], look: [STAIN[0], H - 0.2, STAIN[1]] }, to: { pos: [STAIN[0] + 0.9, 2.0, STAIN[1] - 1.35], look: [STAIN[0], H - 0.2, STAIN[1]] }, ease: easeInOut } },
  { t: at('aunque'), word: 'aunque', subject: 'novio', desc: 'Baja satisfecho: el techo queda limpio',
    setup({ C, P }) { only(C, ['novio', 'novia']); C.novio.place(STAIN[0] + 0.6, 0, STAIN[1] + 0.9, 1.0, 3); C.novio.expression = 'smile'; C.novio.brazos(-0.2, -0.7); C.novia.place(STAIN[0] - 0.6, 0, STAIN[1] + 1.0, 1.0, 3); C.novia.expression = 'smile'; P.stain = 0.9; P.paint = 1; P.roller = true; P.chair = true; P.key = [STAIN[0] + 0.6, 1.7, STAIN[1] - 1.3, 2.0]; },
    cam: { from: { pos: [STAIN[0], 1.4, 3.3], look: [STAIN[0], 1.6, STAIN[1] + 0.9] }, to: { pos: [STAIN[0], 1.45, 3.1], look: [STAIN[0], 1.6, STAIN[1] + 0.9] }, ease: easeInOut } },
  { t: at('poco'), word: 'poco después', subject: [STAIN[0], H, STAIN[1]], desc: 'El techo blanco… en silencio',
    setup({ C, P }) { only(C, []); P.stain = 0.9; P.paint = 1; P.chair = true; },
    cam: { from: { pos: [STAIN[0] + 0.3, 1.5, STAIN[1] + 1.0], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.25, 1.6, STAIN[1] + 0.9], look: [STAIN[0], H, STAIN[1]] }, ease: easeInOut } },
  { t: at('mancha', 2), word: 'reapareció', subject: [STAIN[0], H, STAIN[1]], desc: 'La mancha vuelve a brotar a través de la pintura',
    setup({ C, P, u }) { only(C, []); P.stain = 0.9; P.paint = 1; P.reapp = easeOut(clamp(u / 0.7)); P.reappSize = 0.9; P.chair = true; },
    cam: { from: { pos: [STAIN[0] + 0.25, 1.6, STAIN[1] + 0.9], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.12, 2.0, STAIN[1] + 0.5], look: [STAIN[0], H, STAIN[1]] }, ease: easeIn } },
  { t: at('exactamente'), word: 'exactamente', subject: 'novio', desc: 'Los dos, aterrados, miran hacia arriba',
    setup({ C, P }) { only(C, ['novio', 'novia']); C.novio.place(0.35, 0, 0.3, 1.0, -0.5); C.novia.place(1.65, 0, 0.25, 1.0, -0.5); for (const n of ['novio', 'novia']) { C[n].lookUp(0.6); C[n].expression = 'scared'; C[n].brazos(-0.4, -0.4); } P.stain = 0.9; P.paint = 1; P.reapp = 1; P.reappSize = 0.9; P.chair = true; },
    cam: { from: { pos: [1.0, 1.0, -2.3], look: [1.0, 1.85, 0.3] }, to: { pos: [1.0, 1.0, -2.1], look: [1.0, 1.9, 0.3] }, ease: easeInOut } },
  { t: at('mismo'), word: 'mismo lugar', subject: [STAIN[0], H, STAIN[1]], desc: 'Plano general: la mancha, en el mismo sitio',
    setup({ C, P }) { only(C, ['novio', 'novia']); C.novio.place(0.35, 0, 0.3, 1.0, -0.5); C.novia.place(1.65, 0, 0.25, 1.0, -0.5); for (const n of ['novio', 'novia']) { C[n].lookUp(0.6); C[n].expression = 'scared'; } P.stain = 0.9; P.paint = 1; P.reapp = 1; P.reappSize = 0.9; P.chair = true; },
    cam: { from: { pos: [4.2, 2.4, 3.3], look: [STAIN[0], 2.0, STAIN[1]] }, to: { pos: [4.0, 2.5, 3.1], look: [STAIN[0], 2.1, STAIN[1]] }, ease: easeInOut } },

  // ---------------- el ático
  { t: at('Su'), word: 'Su novia', subject: 'novia', desc: 'Ella mira hacia la trampilla del ático, desconfiada',
    setup({ C, P }) { only(C, ['novia']); const n = C.novia; n.place(-0.4, 0, 0.9, LAD.x, -0.3); n.lookUp(0.45); n.expression = 'determined'; n.brazos(-0.3, -0.3); P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [0.6, 1.5, -1.4], look: [-0.4, 1.6, 0.9] }, to: { pos: [0.55, 1.5, -1.2], look: [-0.4, 1.6, 0.9] }, ease: easeInOut } },
  { t: at('ático'), word: 'ático', subject: [LAD.x, H, -0.3], desc: 'La trampilla cerrada en el techo',
    setup({ C, P }) { only(C, []); P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [-0.7, 1.2, 1.4], look: [LAD.x, H, -0.3] }, to: { pos: [-0.9, 1.6, 1.0], look: [LAD.x, H, -0.3] }, ease: easeIn } },
  { t: at('Buscó'), word: 'escalera', subject: 'novia', desc: 'Ella coloca la escalera bajo la trampilla',
    setup({ C, P }) { only(C, ['novia', 'novio']); const n = C.novia; n.place(LAD.x + 0.7, 0, LAD.z + 0.3, LAD.x, LAD.z); n.brazos(-1.5, -1.5); n.expression = 'determined'; holdLadder(C.novio); C.novio.place(LAD.x - 0.9, 0, LAD.z + 0.9, LAD.x, LAD.z); C.novio.lookUp(0.1); P.ladder = 'up'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [1.4, 1.5, -1.6], look: [LAD.x + 0.4, 1.4, LAD.z + 0.3] }, to: { pos: [1.3, 1.5, -1.4], look: [LAD.x + 0.4, 1.4, LAD.z + 0.3] }, ease: easeInOut } },
  { t: at('subió'), word: 'subió', subject: 'novia', desc: 'Ella sube; él sostiene la escalera abajo',
    setup({ C, P, u, t }) { only(C, ['novia', 'novio']); climb(C.novia, lerp(0.4, 1.6, u), t); C.novia.expression = 'determined'; holdLadder(C.novio); C.novio.expression = 'neutral'; P.ladder = 'up'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [0.4, 0.55, 2.7], look: [LAD.x, 1.9, LAD.z] }, to: { pos: [0.3, 0.6, 2.5], look: [LAD.x, 2.0, LAD.z] }, ease: easeInOut } },
  { t: at('investigar'), word: 'investigar', subject: 'novia', desc: 'Desde el ático oscuro: su cabeza asoma por la trampilla',
    setup({ C, P, u, t }) { only(C, ['novia']); climb(C.novia, lerp(1.9, 2.45, easeOut(u)), t * 0.4); C.novia.brazos(-2.2, -1.6); C.novia.turnHead(Math.sin(t * 2) * 0.4); C.novia.expression = 'scared'; P.ladder = 'up'; P.hatch = true; P.attic = true; P.flash = [LAD.x + 0.3, AF + 0.9, -0.5, 1.0, AF, -1.5]; P.key = [LAD.x + 0.4, AF + 0.6, -1.0, 0.9]; },
    cam: { from: { pos: [0.4, AF + 1.0, -2.2], look: [LAD.x, AF + 0.4, -0.2] }, to: { pos: [0.3, AF + 0.95, -2.0], look: [LAD.x, AF + 0.45, -0.2] }, ease: easeInOut } },
  { t: at('sostenía'), word: 'sostenía', subject: 'novio', desc: 'Él la sostiene, mirando hacia arriba',
    setup({ C, P }) { only(C, ['novio', 'novia']); holdLadder(C.novio); C.novio.expression = 'neutral'; climb(C.novia, 2.6, 0); C.novia.piernas(-0.2, 0.1); P.ladder = 'up'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [0.4, 1.1, -0.5], look: [LAD.x, 1.65, LAD.z + 0.65] }, to: { pos: [0.35, 1.1, -0.35], look: [LAD.x, 1.65, LAD.z + 0.65] }, ease: easeInOut } },

  // ---------------- la caída
  { t: at('pronto'), word: 'De pronto', subject: [LAD.x, 2.0, LAD.z], desc: 'La escalera se tambalea; las piernas de ella desaparecen arriba',
    shake: () => 0.004,
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); holdLadder(C.novio); C.novio.expression = 'scared'; climb(C.novia, lerp(2.6, 3.4, u), t); P.ladder = 'up'; P.wobble = Math.sin(t * 18) * 0.06; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [0.9, 1.2, 2.9], look: [LAD.x, 2.0, LAD.z] }, to: { pos: [0.8, 1.2, 2.7], look: [LAD.x, 2.1, LAD.z] }, ease: easeInOut } },
  { t: at('tambaleó'), word: 'tambaleó', subject: [LAD.x, 1.8, LAD.z], desc: 'Contrapicado: la escalera oscila cada vez más',
    shake: () => 0.008,
    setup({ C, P, u, t }) { only(C, ['novio']); holdLadder(C.novio); C.novio.expression = 'scared'; C.novio.brazos(-1.35 + Math.sin(t * 18) * 0.2, -1.35 - Math.sin(t * 18) * 0.2); P.ladder = 'up'; P.wobble = Math.sin(t * 15) * (0.06 + u * 0.14); P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [-0.4, 0.35, -0.5], look: [LAD.x, 2.4, LAD.z + 0.4] }, to: { pos: [-0.45, 0.35, -0.4], look: [LAD.x, 2.4, LAD.z + 0.4] }, ease: easeInOut } },
  { t: at('cayó'), word: 'cayó', subject: 'novio', desc: 'La escalera cae sobre él',
    shake: (u) => (u > 0.55 ? 0.06 * Math.exp(-(u - 0.55) * 6) : 0),
    setup({ C, P, u }) { only(C, ['novio']); const k = C.novio; const e = clamp(u / 0.55); P.ladder = 'fall'; P.fallK = easeIn(e); P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1;
      if (e < 1) { holdLadder(k); k.brazos(-2.6, -2.6); k.lookUp(0.5); k.expression = 'scared'; } else knocked(C); },
    cam: { from: { pos: [0.6, 1.5, -0.6], look: [LAD.x, 1.1, LAD.z + 1.2] }, to: { pos: [0.55, 1.45, -0.5], look: [LAD.x, 0.8, LAD.z + 1.4] }, ease: easeInOut } },
  { t: at('joven'), word: 'golpe', subject: 'novio', desc: 'El golpe en la cabeza: queda tendido bajo la escalera',
    shake: (u) => 0.04 * Math.exp(-u * 5),
    setup({ C, P, u }) { only(C, ['novio']); knocked(C); P.ladder = 'down'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; P.flashW = Math.max(0, 1 - u * 6); P.key = [HEAD_K[0] + 0.6, 1.0, HEAD_K[2], 1.4]; },
    cam: { from: { pos: [HEAD_K[0] + 0.75, 1.0, HEAD_K[2] - 0.35], look: [HEAD_K[0], 0.25, HEAD_K[2]] }, to: { pos: [HEAD_K[0] + 0.6, 0.85, HEAD_K[2] - 0.25], look: [HEAD_K[0], 0.25, HEAD_K[2]] }, ease: easeInOut } },
  { t: at('inconsciente'), word: 'inconsciente', subject: 'novio', desc: 'Cenital: inconsciente; todo se oscurece',
    setup({ C, P, u }) { only(C, ['novio']); knocked(C); P.ladder = 'down'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; P.dark = easeIn(clamp(u)); },
    cam: { from: { pos: [LAD.x + 0.4, 2.2, LAD.z + 1.0], look: [LAD.x, 0.1, LAD.z + 1.2] }, to: { pos: [LAD.x + 0.4, 2.6, LAD.z + 1.0], look: [LAD.x, 0.1, LAD.z + 1.2] }, ease: easeInOut } },

  // ---------------- tres días después
  { t: at('Cuando'), word: 'despertó', subject: 'novio', desc: 'Abre los ojos: es de día',
    setup({ C, P, u }) { only(C, ['novio']); const k = knocked(C); k.expression = u > 0.45 ? 'scared' : 'sleepy'; P.ladder = 'down'; P.hatch = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 1; P.dark = 1 - easeOut(clamp(u / 0.5)); P.key = [HEAD_K[0] + 0.6, 1.0, HEAD_K[2], 1.2]; },
    cam: { from: { pos: [HEAD_K[0] + 0.25, 0.95, HEAD_K[2] - 0.45], look: [HEAD_K[0], 0.3, HEAD_K[2]] }, to: { pos: [HEAD_K[0] + 0.2, 0.85, HEAD_K[2] - 0.4], look: [HEAD_K[0], 0.3, HEAD_K[2]] }, ease: easeInOut } },
  { t: at('habían'), word: 'tres días', subject: [-3.2, 1.7, -3.91], desc: 'El calendario: tres días tachados',
    setup({ C, P, u }) { only(C, []); P.day = 1; P.cal = Math.min(4, Math.floor(u * 5)); P.key = [-3.2, 1.9, -3.0, 1.4]; },
    cam: { from: { pos: [-3.1, 1.75, -2.6], look: [-3.2, 1.7, -3.91] }, to: { pos: [-3.15, 1.72, -2.9], look: [-3.2, 1.7, -3.91] }, ease: easeInOut } },
  { t: at('Desesperado'), word: 'Desesperado', subject: 'novio', desc: 'Se levanta de golpe y pone la escalera',
    setup({ C, P, t }) { only(C, ['novio']); const k = C.novio; k.place(LAD.x + 0.45, 0, LAD.z + 0.7, LAD.x, -2); k.brazos(-1.5 + Math.sin(t * 14) * 0.1, -1.5); k.lookUp(0.4); k.expression = 'scared'; P.ladder = 'up'; P.hatch = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 1; P.cal = 4; },
    cam: { from: { pos: [-3.4, 1.5, -0.7], look: [LAD.x + 0.4, 1.5, LAD.z + 0.7] }, to: { pos: [-3.3, 1.5, -0.5], look: [LAD.x + 0.4, 1.5, LAD.z + 0.7] }, ease: easeInOut } },
  { t: at('subió', 2), word: 'subió', subject: 'novio', desc: 'Sube a toda prisa',
    setup({ C, P, u, t }) { only(C, ['novio']); climb(C.novio, lerp(0.3, 1.9, u), t * 1.4); C.novio.expression = 'scared'; P.ladder = 'up'; P.hatch = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 1; P.cal = 4; },
    cam: { from: { pos: [0.4, 0.5, 2.7], look: [LAD.x, 2.0, LAD.z] }, to: { pos: [0.3, 0.55, 2.5], look: [LAD.x, 2.1, LAD.z] }, ease: easeInOut } },
  { t: at('ático', 2), word: 'buscar a su novia', subject: 'novio', desc: 'Asoma al ático con una linterna',
    setup({ C, P, u, t }) { only(C, ['novio']); climb(C.novio, lerp(1.9, 2.4, easeOut(u)), t * 0.4); C.novio.brazos(-0.4, -1.6); C.novio.turnHead(Math.sin(t * 3) * 0.4); C.novio.expression = 'scared'; P.ladder = 'up'; P.hatch = true; P.attic = true; P.torch = true; P.flash = [LAD.x + 0.3, AF + 0.9, -0.6, -3.5, AF, -2.5]; P.key = [LAD.x + 0.4, AF + 0.6, -1.0, 0.9]; },
    cam: { from: { pos: [0.4, AF + 1.0, -2.2], look: [LAD.x, AF + 0.4, -0.2] }, to: { pos: [0.3, AF + 0.95, -2.0], look: [LAD.x, AF + 0.45, -0.2] }, ease: easeInOut } },
  { t: at('Allí'), word: 'Allí', subject: [-1, AF + 0.3, -1.5], desc: 'Su punto de vista: la linterna barre el ático',
    setup({ C, P, u }) { only(C, ['cuerpo']); body(C); P.attic = true; const a = lerp(-2.4, -0.15, easeInOut(u)); const tx = LAD.x + Math.sin(a) * 3, tz = -0.3 + Math.cos(a + PI) * 2.2 * -1; P.flash = [LAD.x, AF + 0.95, -0.25, LAD.x + Math.cos(a) * -3 + 0, AF + 0.1, -0.3 - Math.sin(-a) * 0 - 1.6 + u * 1.1]; P.flash[3] = lerp(-4.2, STAIN[0] + 0.3, easeInOut(u)); P.flash[5] = lerp(-2.6, STAIN[1], easeInOut(u)); },
    cam: { from: { pos: [LAD.x, AF + 0.95, -0.2], look: [-4.2, AF + 0.3, -2.6] }, to: { pos: [LAD.x, AF + 0.95, -0.2], look: [STAIN[0] + 0.3, AF + 0.2, STAIN[1]] }, ease: easeInOut } },
  { t: at('aterrador'), word: 'aterrador', subject: 'novio', desc: 'Su cara, iluminada desde abajo por la linterna',
    shake: () => 0.003,
    setup({ C, P }) { only(C, ['novio']); climb(C.novio, 2.4, 0); C.novio.brazos(-0.4, -1.4); C.novio.turnHead(-0.5); C.novio.expression = 'scared'; C.novio.blinkPeriod = 99; P.ladder = 'up'; P.hatch = true; P.attic = true; P.torch = true; P.flash = [LAD.x + 0.3, AF + 0.6, -0.5, 1.0, AF, -0.5]; P.key = [LAD.x + 0.2, AF + 0.2, -0.9, 2.2]; },
    cam: { from: { pos: [LAD.x + 0.25, AF + 0.75, -1.35], look: [LAD.x, AF + 0.65, -0.05] }, to: { pos: [LAD.x + 0.2, AF + 0.72, -1.15], look: [LAD.x, AF + 0.65, -0.05] }, ease: easeIn } },
  { t: at('cuerpo'), word: 'cuerpo', subject: [STAIN[0], AF + 0.2, STAIN[1]], desc: 'El cuerpo de ella, tendido en el suelo del ático',
    setup({ C, P }) { only(C, ['cuerpo']); body(C); P.attic = true; P.flash = [LAD.x, AF + 1.0, -0.3, STAIN[0], AF, STAIN[1]]; },
    cam: { from: { pos: [-0.9, AF + 1.3, -1.7], look: [STAIN[0], AF + 0.1, STAIN[1]] }, to: { pos: [-0.7, AF + 1.2, -1.6], look: [STAIN[0], AF + 0.1, STAIN[1]] }, ease: easeInOut } },
  { t: at('completamente'), word: 'negro', subject: 'cuerpo', desc: 'Completamente negro',
    setup({ C, P }) { only(C, ['cuerpo']); body(C); P.attic = true; P.flash = [LAD.x, AF + 1.0, -0.3, STAIN[0] + 0.7, AF, STAIN[1]]; P.key = [2.4, AF + 0.6, -0.5, 0.8]; },
    cam: { from: { pos: [2.5, AF + 0.75, -1.1], look: [1.65, AF + 0.2, STAIN[1]] }, to: { pos: [2.35, AF + 0.65, -1.0], look: [1.65, AF + 0.2, STAIN[1]] }, ease: easeInOut } },
  { t: at('tendido'), word: 'tendido', subject: [STAIN[0], AF, STAIN[1]], desc: 'Cenital: tendida justo sobre la mancha',
    setup({ C, P }) { only(C, ['cuerpo']); body(C); P.attic = true; P.flash = [LAD.x, AF + 1.0, -0.3, STAIN[0], AF, STAIN[1]]; P.key = [STAIN[0], AF + 1.4, STAIN[1] + 0.4, 1.0]; },
    cam: { fov: 68, from: { pos: [STAIN[0] + 0.2, AF + 1.7, 0.9], look: [STAIN[0], AF, STAIN[1]] }, to: { pos: [STAIN[0] + 0.2, AF + 1.6, 0.8], look: [STAIN[0], AF, STAIN[1]] }, ease: easeInOut } },
  { t: at('misteriosa'), word: 'misteriosa mancha', subject: [STAIN[0], H, STAIN[1]], desc: 'Abajo, en la sala: la mancha del techo, justo debajo de ella',
    setup({ C, P }) { only(C, []); P.paint = 1; P.reapp = 1; P.reappSize = 1.05; P.day = 1; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [STAIN[0] + 0.5, 0.9, STAIN[1] + 1.4], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.3, 1.3, STAIN[1] + 0.9], look: [STAIN[0], H, STAIN[1]] }, ease: easeIn } },

  // ---------------- la policía
  { t: at('Temblando'), word: 'Temblando', subject: 'novio', desc: 'Temblando, llama por teléfono',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['novio']); const k = C.novio; k.place(-0.3, 0, 1.2, 0.6, -1.5); k.brazos(-0.2 + Math.sin(t * 30) * 0.03, -2.65 + Math.sin(t * 31) * 0.04); k.expression = 'cry'; P.phone = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 1; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [0.7, 1.55, -0.6], look: [-0.3, 1.6, 1.2] }, to: { pos: [0.6, 1.55, -0.4], look: [-0.3, 1.6, 1.2] }, ease: easeInOut } },
  { t: at('policía'), word: 'policía', subject: 'novio', desc: 'Primer plano: «¡policía!»',
    setup({ C, P, t }) { only(C, ['novio']); const k = C.novio; k.place(-0.3, 0, 1.2, 0.6, -1.5); k.brazos(-0.2, -2.65 + Math.sin(t * 31) * 0.04); k.expression = 'scared'; P.phone = true; P.day = 1; P.ladder = 'up'; P.hatch = true; P.key = [0.3, 1.9, 0.4, 1.2]; },
    cam: { from: { pos: [0.05, 1.75, 0.45], look: [-0.3, 1.75, 1.2] }, to: { pos: [0.0, 1.75, 0.55], look: [-0.3, 1.75, 1.2] }, ease: easeInOut } },
  { t: at('Sin'), word: 'Sin embargo', subject: [-4.9, 1.3, 2.1], desc: 'Luces rojas y azules; la puerta se abre',
    setup({ C, P, u }) { only(C, ['poli1']); C.poli1.place(-5.5, 0, 2.1, 0, 2.1); P.door = easeOut(clamp(u / 0.6)); P.police = true; P.day = 0.3; P.caps = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [-2.4, 1.5, 0.4], look: [-4.9, 1.3, 2.1] }, to: { pos: [-2.6, 1.45, 0.6], look: [-4.9, 1.3, 2.1] }, ease: easeInOut } },
  { t: at('agentes'), word: 'agentes', subject: 'poli1', desc: 'Entran dos agentes',
    setup({ C, P, u, t }) { only(C, ['poli1', 'poli2', 'novio']); const e = easeOut(u); C.poli1.place(lerp(-5.4, -3.4, e), 0, 2.0, 0, 1.4); C.poli1.pose('walk', t * 0.6, 1 - e); C.poli1.expression = 'determined'; C.poli2.place(lerp(-6.2, -4.2, e), 0, 2.4, 0, 2); C.poli2.pose('walk', t * 0.6 + 1, 1 - e); C.poli2.expression = 'neutral'; C.novio.place(-0.6, 0, 1.0, -4, 2); C.novio.expression = 'scared'; P.door = 1; P.police = true; P.day = 0.3; P.caps = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [-2.2, 1.7, -1.6], look: [-3.8, 1.5, 2.1] }, to: { pos: [-2.3, 1.65, -1.4], look: [-3.8, 1.5, 2.1] }, ease: easeInOut } },
  { t: at('apenas'), word: 'apenas', subject: 'poli1', desc: 'Miran la mancha del techo unos segundos',
    setup({ C, P }) { only(C, ['poli1', 'poli2']); C.poli1.place(0.3, 0, 0.6, 1.0, -0.5); C.poli2.place(1.7, 0, 0.7, 1.0, -0.5); for (const n of ['poli1', 'poli2']) { C[n].lookUp(0.55); C[n].expression = 'neutral'; } P.police = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 0.3; P.caps = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [1.0, 0.85, -2.6], look: [1.0, 2.0, 0.6] }, to: { pos: [1.0, 0.9, -2.4], look: [1.0, 2.05, 0.6] }, ease: easeInOut } },
  { t: at('escena'), word: 'escena', subject: 'poli1', desc: 'Un agente asoma al ático y alumbra el cuerpo',
    setup({ C, P }) { only(C, ['poli1', 'cuerpo']); body(C); climb(C.poli1, 2.2, 0); C.poli1.brazos(-0.4, -1.5); C.poli1.turnHead(-0.4); C.poli1.expression = 'neutral'; P.ladder = 'up'; P.hatch = true; P.attic = true; P.caps = true; P.flash = [LAD.x + 0.3, AF + 0.9, -0.5, STAIN[0], AF, STAIN[1]]; P.key = [LAD.x + 0.6, AF + 0.6, -1.2, 1.2]; },
    cam: { from: { pos: [2.6, AF + 1.0, -1.6], look: [LAD.x, AF + 0.7, -0.1] }, to: { pos: [2.5, AF + 0.95, -1.5], look: [LAD.x, AF + 0.7, -0.1] }, ease: easeInOut } },
  { t: at('arrestarlo'), word: 'arrestarlo', subject: 'novio', desc: 'Lo arrestan: manos a la espalda',
    shake: (u) => (u < 0.2 ? 0.02 : 0),
    setup({ C, P }) { only(C, ['novio', 'poli1', 'poli2']); const k = C.novio; k.place(-0.2, 0, 1.0, 1.0, -1.2); k.brazos(0.55, 0.55); k.expression = 'scared'; C.poli1.place(-0.35, 0, 1.6, -0.2, 0); C.poli1.brazos(-1.2, -1.1); C.poli1.expression = 'angry'; C.poli2.place(0.9, 0, 1.5, -0.2, 1.0); C.poli2.expression = 'neutral'; P.police = true; P.day = 0.3; P.caps = true; P.cuffs = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [1.3, 1.55, -1.3], look: [-0.1, 1.5, 1.1] }, to: { pos: [1.2, 1.55, -1.1], look: [-0.1, 1.5, 1.1] }, ease: easeInOut } },
  { t: at('Él'), word: 'Él aseguró', subject: 'novio', desc: '«¡Estuve tres días inconsciente!»',
    setup({ C, P, t }) { only(C, ['novio', 'poli1']); const k = C.novio; k.place(-0.2, 0, 1.0, 1.0, -1.2); k.brazos(0.55, 0.55); k.expression = 'cry'; k.lookUp(0.05 + Math.sin(t * 8) * 0.04); C.poli1.place(-0.35, 0, 1.6, -0.2, 0); C.poli1.brazos(-1.2, -1.1); C.poli1.expression = 'angry'; P.police = true; P.day = 0.3; P.caps = true; P.cuffs = true; P.ladder = 'up'; P.hatch = true; P.key = [0.6, 1.9, 0.0, 1.2]; },
    cam: { from: { pos: [0.45, 1.75, -0.05], look: [-0.2, 1.75, 1.0] }, to: { pos: [0.4, 1.75, 0.08], look: [-0.2, 1.75, 1.0] }, ease: easeInOut } },
  { t: at('pasado', 2), word: 'pasado tres días', subject: 'novio', desc: 'Recuerdo: él tirado bajo la escalera', sepia: () => 0.6,
    setup({ C, P }) { only(C, ['novio']); knocked(C); P.ladder = 'down'; P.hatch = true; P.reapp = 1; P.reappSize = 0.9; P.paint = 1; },
    cam: { from: { pos: [-3.3, 1.4, 3.1], look: [LAD.x, 0.2, LAD.z + 1.3] }, to: { pos: [-3.2, 1.3, 2.9], look: [LAD.x, 0.2, LAD.z + 1.3] }, ease: easeInOut } },
  { t: at('no'), word: 'no sabía', subject: 'novio', desc: 'Niega con la cabeza, desesperado',
    setup({ C, P, t }) { only(C, ['novio', 'poli1']); const k = C.novio; k.place(-0.2, 0, 1.0, 1.0, -1.2); k.brazos(0.55, 0.55); k.expression = 'cry'; k.turnHead(Math.sin(t * 9) * 0.35); C.poli1.place(-0.35, 0, 1.6, -0.2, 0); C.poli1.brazos(-1.2, -1.1); C.poli1.expression = 'angry'; P.police = true; P.day = 0.3; P.caps = true; P.cuffs = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [1.3, 1.55, -1.3], look: [-0.1, 1.55, 1.1] }, to: { pos: [1.15, 1.6, -1.1], look: [-0.1, 1.6, 1.1] }, ease: easeInOut } },
  { t: at('Pero', 2), word: 'Pero', subject: 'poli2', desc: 'La agente lo mira, desconfiada',
    setup({ C, P }) { only(C, ['poli2']); const p = C.poli2; p.place(0.9, 0, 1.5, -0.2, 1.0); p.expression = 'angry'; p.lookDown(0.05); P.police = true; P.day = 0.3; P.caps = true; P.ladder = 'up'; P.hatch = true; P.key = [0.2, 1.9, 1.0, 1.2]; },
    cam: { from: { pos: [0.2, 1.75, 1.15], look: [0.9, 1.8, 1.5] }, to: { pos: [0.25, 1.75, 1.18], look: [0.9, 1.8, 1.5] }, ease: easeInOut } },
  { t: at('detalle'), word: 'detalle', subject: [STAIN[0], H, STAIN[1]], desc: 'Acercamiento a la mancha: la pintura alrededor',
    setup({ C, P }) { only(C, []); P.police = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 0.3; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [STAIN[0] + 0.6, 1.2, STAIN[1] + 1.4], look: [STAIN[0], H, STAIN[1]] }, to: { pos: [STAIN[0] + 0.15, 2.1, STAIN[1] + 0.4], look: [STAIN[0], H, STAIN[1]] }, ease: easeInOut } },
  { t: at('policías'), word: 'policías', subject: 'poli1', desc: 'El agente señala el techo',
    setup({ C, P }) { only(C, ['poli1', 'poli2', 'novio']); C.poli1.place(0.2, 0, 1.4, 1.0, -0.5); C.poli1.pose('pointUp'); C.poli1.lookUp(0.4); C.poli1.expression = 'determined'; C.poli2.place(1.6, 0, 1.6, 0.2, 1.4); C.poli2.expression = 'angry'; const k = C.novio; k.place(-0.9, 0, 1.6, 0.2, 1.4); k.brazos(0.55, 0.55); k.expression = 'scared'; P.police = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 0.3; P.caps = true; P.cuffs = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [2.6, 1.6, -1.6], look: [0.3, 1.8, 1.0] }, to: { pos: [2.5, 1.65, -1.4], look: [0.3, 1.85, 1.0] }, ease: easeInOut } },
  { t: at('inmediatamente'), word: 'inmediatamente', subject: 'poli1', desc: 'Primer plano del agente: lo sabe',
    setup({ C, P }) { only(C, ['poli1']); C.poli1.place(0.2, 0, 1.4, 0.2, -1); C.poli1.expression = 'determined'; P.police = true; P.day = 0.3; P.caps = true; P.ladder = 'up'; P.hatch = true; P.key = [0.6, 2.1, 0.4, 1.4]; },
    cam: { from: { pos: [0.3, 1.75, 0.6], look: [0.2, 1.97, 1.4] }, to: { pos: [0.28, 1.75, 0.7], look: [0.2, 1.97, 1.4] }, ease: easeInOut } },
  { t: at('Tú'), word: 'Tú', subject: [STAIN[0], H, STAIN[1]], desc: 'Final: lo sacan esposado; la cámara sube hasta la mancha',
    setup({ C, P, u }) { only(C, ['novio', 'poli1', 'poli2']); const e = easeIn(u); const k = C.novio; k.place(lerp(0.2, -1.4, e), 0, 1.2, -5, 2); k.brazos(0.55, 0.55); k.expression = 'cry'; C.poli1.place(lerp(0.2, -1.4, e) + 0.1, 0, 1.75, -5, 2); C.poli1.brazos(-1.2, -1.0); C.poli1.expression = 'angry'; C.poli2.place(lerp(1.4, -0.2, e), 0, 1.0, -5, 2); C.poli2.expression = 'neutral'; P.police = true; P.reapp = 1; P.reappSize = 1.05; P.paint = 1; P.day = 0.3; P.caps = true; P.cuffs = true; P.ladder = 'up'; P.hatch = true; },
    cam: { from: { pos: [2.6, 1.5, -1.8], look: [0.2, 1.4, 1.2] }, to: { pos: [2.0, 2.3, -1.5], look: [STAIN[0], H, STAIN[1]] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'mancha',
  title: 'La mancha',
  audio: 'audio/mancha.mp3',
  duration: 60.75,
  exposure: 1.1,
  ao: { intensity: 0.9, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    const k = C.novio;
    if (!k.roller) {
      const r = new THREE.Group();
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), M('#c0392b')); h.position.set(0, -2.6, 0); r.add(h);
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.2, 14), M('#f7f7f2', { roughness: 1 })); roll.rotation.z = PI / 2; roll.position.set(0, -3.45, 0); r.add(roll);
      k.hombroDer.add(r); k.roller = r;
      const ph = new THREE.Group(); box(ph, M('#111', { roughness: 0.3 }), 0.35, 0.65, 0.12, 0.05, -2.15, 0.4); box(ph, M('#4a90d9', { emissive: '#4a90d9', emissiveIntensity: 0.6 }), 0.28, 0.5, 0.02, 0.05, -2.15, 0.47, { cast: false });
      k.hombroDer.add(ph); k.phone = ph;
      const torch = new THREE.Group(); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 10), M('#2b2b2b', { metalness: 0.5 })); tb.rotation.x = PI / 2; tb.position.set(0, -2.05, 0.35); torch.add(tb);
      box(torch, M('#fff6dd', { emissive: '#fff6dd', emissiveIntensity: 2 }), 0.18, 0.18, 0.02, 0, -2.05, 0.71, { cast: false });
      k.hombroDer.add(torch); k.torch = torch;
      for (const p of ['poli1', 'poli2']) {
        const cap = new THREE.Group();
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.66, 0.42, 20), M('#14213d', { roughness: 0.6 })); top.position.y = 1.32; cap.add(top);
        box(cap, M('#0e1628', { roughness: 0.3 }), 1.0, 0.06, 0.45, 0, 1.12, 0.6);
        box(cap, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.24, 0.24, 0.04, 0, 1.36, 0.68, { cast: false });
        C[p].cuello.add(cap); C[p].cap = cap;
        box(C[p].torso, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.3, 0.35, 0.05, -0.5, 0.45, 0.52, { cast: false }); // placa
      }
      const cuffs = new THREE.Group();
      for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 16), M('#c8ccd0', { metalness: 0.9, roughness: 0.2 })); ring.rotation.x = PI / 2; ring.position.set(s * 0.6, 0.15, -0.95); cuffs.add(ring); }
      k.torso.add(cuffs); k.cuffs = cuffs;
    }
    for (const c of Object.values(C)) c.place(0, -50, 60);
    return { tv: false, stain: 0.9, paint: 0, reapp: 0, reappSize: 0.9, day: 0, roller: false, chair: false, ladder: 'none', wobble: 0, fallK: 0, hatch: false, attic: false, flash: null, torch: false, key: null, dark: 0, flashW: 0, cal: 0, phone: false, door: 0, police: false, caps: false, cuffs: false };
  },

  apply(W, { T, P, C, grade }) {
    const day = P.day || 0;
    // Luz: lámpara y luz de techo por la noche; luz de ventana de día; todo apagado en el ático
    const room = P.attic ? 0 : 1;
    W.roomLight.intensity = room * (P.police ? 2.5 : lerp(5, 2, day));
    W.lamp.light.intensity = room * (1 - day) * 3; W.lamp.shadeMat.emissiveIntensity = (1 - day) * 0.8;
    W.sun.intensity = room * day * 3.5;
    W.hemi.intensity = P.attic ? 0.12 : 0.4 + day * 0.4;
    W.skyMat.color.set(day > 0.5 ? '#bcd8f2' : day > 0 ? '#2a3550' : '#0c1430');
    W.tvMat.emissiveIntensity = P.tv ? 1.2 + Math.sin(T * 13) * 0.25 : 0;
    W.tvLight.intensity = P.tv ? 3 + Math.sin(T * 13) * 1.2 : 0;
    W.atticBulb.intensity = P.attic ? 0.6 : 0;

    // La mancha
    const s = P.stain || 0;
    W.stain.visible = s > 0; W.stain.scale.setScalar(Math.max(0.01, s));
    W.paint.visible = (P.paint || 0) > 0; W.paint.scale.set(Math.max(0.01, P.paint), 1, 1); W.paint.position.x = STAIN[0] - (1 - P.paint) * 0.6;
    W.stain2.visible = P.reapp > 0; W.stain2.scale.setScalar(P.reappSize); W.stain2.material.opacity = P.reapp;
    W.atticStain.visible = true;

    W.chair.visible = !!P.chair; W.bucket.visible = !!P.chair;
    W.lid.visible = !P.hatch;
    W.cal.material.map = W.calTex[P.cal || 0];

    // Escalera
    W.ladder.visible = P.ladder !== 'none';
    const lay = 1.38;
    W.ladder.rotation.set(P.ladder === 'down' ? lay : P.ladder === 'fall' ? lerp(LAD.lean, lay, P.fallK) : LAD.lean, 0, P.wobble || 0);

    // Accesorios
    const k = C.novio;
    if (k.roller) {
      k.roller.visible = !!P.roller; k.phone.visible = !!P.phone; k.torch.visible = !!P.torch; k.cuffs.visible = !!P.cuffs;
      for (const p of ['poli1', 'poli2']) C[p].cap.visible = !!P.caps;
    }
    // Puerta y policía
    W.door.rotation.y = -(P.door || 0) * 1.6;
    const blink = Math.sin(T * 10) > 0;
    W.police[0].intensity = P.police ? (blink ? 14 : 2) : 0;
    W.police[1].intensity = P.police ? (blink ? 2 : 14) : 0;

    // Linterna
    if (P.flash) { W.flash.intensity = 30; W.flash.position.set(P.flash[0], P.flash[1], P.flash[2]); W.flash.target.position.set(P.flash[3], P.flash[4], P.flash[5]); W.flash.target.updateMatrixWorld(); }
    else W.flash.intensity = 0;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);

    grade.vignette.value = P.attic ? 0.55 : 0.35;
    const fade = clamp((T - 60.3) / 0.4);
    const v = (1 - (P.dark || 0)) * (1 - fade);
    const w = P.flashW || 0;
    grade.tint.value.setRGB(v + w, v + w, v + w);
    grade.redFlash.value = P.police ? (blink ? 0.06 : 0) : 0;
  },
};
