// Historia 7: "La montaña" (misterio, 60.5 s). Meseta con la tribu, acantilado, cueva al pie.
// El audio ya trae su música: no se añaden SFX sintéticos. Sin pantalla dividida.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

// ---------------------------------------------------------------- voz y subtítulos
// Fragmentos medidos en audio/montana.mp3 (silencedetect -32 dB / 70 ms).
const CHUNKS = [
  [0.07, 2.61, 'Mi novia me llevó a escalar una montaña donde vivía'], [2.68, 4.13, 'una tribu de solo 10 personas.'],
  [4.51, 5.12, 'Por accidente,'], [5.21, 6.89, 'pisé mal y caí por un acantilado.'],
  [7.3, 8.47, 'Desde los hombros hacia abajo,'], [8.57, 9.15, 'había perdido'], [9.26, 10.13, 'toda la sensibilidad.'],
  [10.54, 10.97, 'Además,'], [11.05, 12.26, 'debido al golpe en la cabeza,'], [12.45, 13.73, 'temporalmente no podía ver.'],
  [14.53, 16.26, 'Mi novia nunca me trató como una carga.'],
  [16.6, 17.57, 'No solo me masajeaba'], [17.65, 18.54, 'las piernas con frecuencia,'],
  [18.78, 20.92, 'también me preguntaba si podía ver algo y me daba la'], [21.02, 22.13, 'poca comida que teníamos.'],
  [22.46, 23.76, 'Pero había algo muy extraño.'],
  [24.14, 25.0, 'Cada vez que estábamos'], [25.09, 26.09, 'a punto de morir de hambre,'],
  [26.3, 28.3, 'siempre encontrábamos un faisán salvaje y'], [28.48, 30.51, 'así logramos sobrevivir medio mes más.'],
  [31.26, 31.73, 'Ese día,'], [31.89, 34.62, 'escuchamos a los rescatistas en la parte superior del acantilado.'],
  [35.02, 36.37, 'Mi novia me dijo que subiera primero,'], [36.6, 38.89, 'que les contara a los rescatistas lo que había ocurrido'],
  [39.11, 39.39, 'y que'], [39.46, 40.17, 'después regresaran'], [40.24, 41.26, 'juntos para rescatarme.'],
  [41.66, 42.89, 'Pero algo no tenía sentido.'],
  [43.26, 45.28, 'Esperé durante mucho tiempo dentro de la cueva,'], [45.54, 47.57, 'pero mi novia nunca regresó para rescatarme.'],
  [48.02, 48.59, 'Tal vez el'], [48.66, 50.08, 'impacto emocional fue demasiado fuerte,'],
  [50.34, 52.3, 'porque de repente me empezó a doler la cabeza'], [52.46, 52.53, 'y'], [52.61, 52.86, 'poco'], [52.93, 53.98, 'a poco recuperé la vista.'],
  [54.34, 55.23, 'Pero en cuanto pude'], [55.42, 55.71, 'ver,'], [55.8, 55.95, 'me'], [56.03, 57.09, 'quedé completamente destrozado.'],
  [57.53, 57.67, 'Tú,'], [57.9, 58.17, 'que eres'], [58.24, 58.95, 'tan inteligente,'], [59.21, 60.29, '¿sabes cuál era la verdad?'],
];
const syllables = (w) => Math.max(1, (w.replace('10', 'diez').toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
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
  novia: '#ffb3d9', montaña: '#8be38b', tribu: '#8be38b', 10: '#8be38b', acantilado: '#ff5a3c', sensibilidad: '#ff5a3c',
  ver: '#ffd23f', piernas: '#ffd23f', comida: '#ff9f43', hambre: '#ff9f43', faisán: '#ff9f43', extraño: '#c39bff',
  rescatistas: '#5fd0ff', cueva: '#c39bff', vista: '#ffd23f', destrozado: '#ff5a3c', verdad: '#ffd23f',
};
const captions = WORDS.map((w) => ({ ...w, color: KEY[w.text] || '#ffffff' }));

// ---------------------------------------------------------------- texturas
function rockTex(base = '#7d756c', seed = 3) {
  const rnd = mulberry32(seed);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const y = rnd() * h; g.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.07)'; g.fillRect(0, y, w, 3 + rnd() * 9); }
    for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.08)'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 40; y += rnd() * 30; g.lineTo(x, y); } g.stroke(); }
  }, { repeat: true });
}
function grassTex() {
  const rnd = mulberry32(5);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5d8f45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? '#517f3c' : '#6ea152'; g.fillRect(rnd() * w, rnd() * h, 2, 5); }
  }, { repeat: true });
}
function gravelTex() {
  const rnd = mulberry32(9);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6f675e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const s = 2 + rnd() * 6; g.fillStyle = ['#5b544c', '#857c71', '#4c463f', '#958b7f'][Math.floor(rnd() * 4)]; g.fillRect(rnd() * w, rnd() * h, s, s); }
  }, { repeat: true });
}
function leavesTex() {
  const rnd = mulberry32(12);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5b4a2a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 6); g.fillStyle = ['#7a6a30', '#4f6b2c', '#8a5a2a', '#a07a3a'][Math.floor(rnd() * 4)]; g.beginPath(); g.ellipse(0, 0, 9, 4, 0, 0, PI * 2); g.fill(); g.restore(); }
  }, { repeat: true });
}
function blanketTex() {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#8e3b2f'; g.fillRect(0, 0, w, h);
    const cols = ['#d9a441', '#2f3e5a', '#e8dcc4'];
    for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 3]; g.fillRect(0, i * 16 + 4, w, 4); }
    g.fillStyle = 'rgba(0,0,0,0.15)'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2, h);
  });
}

// ---------------------------------------------------------------- escenario
// Meseta (y = TOP) para z < 0 · cara del acantilado en z = 0 · barranco (y = 0) para z > 0
// Cueva al pie del acantilado: x -3.5..3.5, z -8..0, alto 3.5. El novio yace en su cama de hojas.
const TOP = 12;
const CAVE_H = 3.5;
const BX = -1.3, FEET_Z = -2.5;              // pies del novio en la cueva (cabeza hacia el fondo)
const FIRE = [1.4, -3.6];                     // fogata
const ROPE_X = 2.5;
const LAND = [2.0, 3.6];                      // donde queda tendido tras la caída (pies)
const VILLAGE_Z = -14;

/** Llamas: conos aditivos que titilan. */
const flameMats = {
  outer: new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  mid: new THREE.MeshBasicMaterial({ color: '#ff9a2a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  core: new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
};
const FLAME_GEO = new THREE.ConeGeometry(1, 1, 7, 1, true); FLAME_GEO.translate(0, 0.5, 0);
function fireSpot(parent, x, y, z, size, rnd) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (let i = 0; i < 5 + Math.floor(size * 4); i++) {
    const k = rnd();
    const mat = k < 0.4 ? flameMats.outer : k < 0.75 ? flameMats.mid : flameMats.core;
    const f = new THREE.Mesh(FLAME_GEO, mat);
    const r = mat === flameMats.core ? 0.5 : 1;
    f.userData = { w: (0.12 + rnd() * 0.12) * size * r, h: (0.5 + rnd() * 0.6) * size * r, f: 6 + rnd() * 8, p: rnd() * 10 };
    f.position.set((rnd() - 0.5) * size * 0.6, 0, (rnd() - 0.5) * size * 0.6);
    g.add(f);
  }
  return g;
}

function pine(scene, x, y, z, s) {
  box(scene, M('#5e4128'), 0.35 * s, 1.4 * s, 0.35 * s, x, y + 0.7 * s, z);
  const leaf = M('#2f5d34', { flatShading: true });
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry((1.3 - i * 0.32) * s, 1.5 * s, 7), leaf);
    c.position.set(x, y + (1.6 + i * 0.85) * s, z); c.castShadow = true; scene.add(c);
  }
}

function hut(scene, x, z, ry, rnd) {
  const g = new THREE.Group(); g.position.set(x, TOP, z); g.rotation.y = ry; scene.add(g);
  const wallM = M('#a07a4a', { roughness: 1 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 1.8, 12), wallM); body.position.y = 0.9; body.castShadow = body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.7, 12), M('#c9a75a', { roughness: 1, flatShading: true })); roof.position.y = 2.6; roof.castShadow = true; g.add(roof);
  box(g, M('#2a1c12'), 0.8, 1.3, 0.1, 0, 0.65, 1.45, { cast: false }); // puerta oscura
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; box(g, M('#6b4a2a'), 0.08, 2.0, 0.08, Math.cos(a) * 1.52, 1.0, Math.sin(a) * 1.52); }
  if (rnd() > 0.4) box(g, M('#d9d2c0'), 0.25, 0.25, 0.25, 0.7, 2.0, 1.25); // calavera de animal sobre la puerta
}

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(71);

  // Cielo día/noche
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { night: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float night; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 lo = mix(vec3(0.86,0.9,0.95), vec3(0.07,0.08,0.15), night), hi = mix(vec3(0.33,0.58,0.92), vec3(0.01,0.015,0.05), night);
      gl_FragColor = vec4(mix(lo, hi, pow(h, 0.6)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  const sp = [];
  for (let i = 0; i < 700; i++) { const a = rnd() * PI * 2, e = 0.1 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })); scene.add(W.stars);
  W.moonBall = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16), new THREE.MeshBasicMaterial({ color: '#eef2ff', fog: false })); W.moonBall.position.set(-90, 120, 230); scene.add(W.moonBall);
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  const cm = M('#ffffff', { roughness: 1 });
  for (let i = 0; i < 14; i++) { const c = new THREE.Group(); const a = rnd() * PI * 2, r = 80 + rnd() * 80; c.position.set(Math.cos(a) * r, 34 + rnd() * 14, Math.sin(a) * r); for (let k = 0; k < 4; k++) box(c, cm, 7 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false }); W.clouds.add(c); }
  scene.fog = new THREE.Fog('#cfdbe6', 50, 230);
  W.fog = scene.fog;

  W.hemi = new THREE.HemisphereLight('#eaf2ff', '#5b5348', 1.1); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.0);
  W.sun.position.set(18, 30, 22); W.sun.target.position.set(0, 4, -2);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 110 });
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03; W.sun.shadow.radius = 3;
  scene.add(W.sun, W.sun.target);
  W.moon = new THREE.DirectionalLight('#9fb4ff', 0);
  W.moon.position.set(-10, 30, 20); W.moon.target.position.set(0, 4, -2); scene.add(W.moon, W.moon.target);

  // ------------------------------------------------ macizo del acantilado (con la cueva hueca)
  const rock = rockTex();
  const rockM = (rx, ry) => texMat(rock, rx, ry, { roughness: 0.95 });
  const grassM = texMat(grassTex(), 20, 20, { roughness: 1 });
  const mass = (w, h, d, x, y, z, grassTop) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [rockM(d / 4, h / 4), rockM(d / 4, h / 4), grassTop ? grassM : rockM(w / 4, d / 4), rockM(w / 4, d / 4), rockM(w / 4, h / 4), rockM(w / 4, h / 4)]);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.userData.solid = 'roca'; colliders.push(m); scene.add(m);
    return m;
  };
  mass(46.5, TOP, 60, -26.75, TOP / 2, -30, true);          // izquierda
  mass(46.5, TOP, 60, 26.75, TOP / 2, -30, true);           // derecha
  mass(7, TOP - CAVE_H, 60, 0, (TOP + CAVE_H) / 2, -30, true); // sobre la cueva
  mass(7, CAVE_H, 52, 0, CAVE_H / 2, -34, false);           // fondo de la cueva (z < -8)
  // bultos de roca en la cara del acantilado y en la boca de la cueva
  const lump = M('#776f66', { roughness: 1, flatShading: true });
  for (let i = 0; i < 40; i++) {
    const x = (rnd() - 0.5) * 40; const y = rnd() * TOP;
    if (Math.abs(x) < 4.2 && y < CAVE_H + 0.8) continue;
    if (Math.abs(x - ROPE_X) < 0.9) continue;
    const s = 0.6 + rnd() * 1.4; const b = box(scene, lump, s * 1.6, s, s * 0.7, x, y, 0.1); b.rotation.set(rnd() * 0.4, rnd() * 0.6, rnd() * 0.5);
  }
  for (const [x, y, s] of [[-3.9, 0.6, 1.4], [3.9, 0.9, 1.6], [-3.7, 2.8, 1.0], [3.6, 3.0, 1.1], [-1.8, 3.65, 0.9], [1.4, 3.7, 1.0]]) { const b = box(scene, lump, s * 1.4, s, s * 0.8, x, y, 0.15); b.rotation.set(rnd() * 0.3, rnd() * 0.5, rnd() * 0.6); }
  // borde de la meseta (piedras sueltas)
  for (let i = 0; i < 26; i++) { const s = 0.2 + rnd() * 0.35; const b = box(scene, lump, s * 1.4, s, s, -12 + i * 1.0 + rnd() * 0.5, TOP + s / 2 - 0.05, -0.3 - rnd() * 0.4); b.rotation.y = rnd() * 2; }

  // ------------------------------------------------ interior de la cueva
  box(scene, texMat(gravelTex(), 2, 2, { roughness: 1 }), 7, 0.04, 8, 0, 0.02, -4, { cast: false });
  const caveLump = M('#5e5750', { roughness: 1, flatShading: true });
  for (let i = 0; i < 26; i++) {
    const side = i % 3; const s = 0.4 + rnd() * 0.7;
    let x, y, z;
    if (side === 0) { x = -3.35; y = rnd() * 3; z = -0.6 - rnd() * 7; } else if (side === 1) { x = 3.35; y = rnd() * 3; z = -0.6 - rnd() * 7; } else { x = (rnd() - 0.5) * 6; y = 3.4; z = -0.6 - rnd() * 7; }
    if (x > 0 && z < -2.2 && z > -4.6 && y > 0.8 && y < 2.2) continue; // deja libre la pared de las marcas
    const b = box(scene, caveLump, s, s * 0.8, s * 1.2, x, y, z); b.rotation.set(rnd(), rnd(), rnd());
  }
  // estalactitas
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1 + rnd() * 0.12, 0.4 + rnd() * 0.5, 6), caveLump); c.rotation.x = PI; c.position.set((rnd() - 0.5) * 6, CAVE_H - 0.25, -1.5 - rnd() * 6); scene.add(c); }
  // cama de hojas
  box(scene, texMat(leavesTex(), 1, 2, { roughness: 1 }), 1.3, 0.15, 2.7, BX, 0.075, FEET_Z - 1.15, { cast: false });
  // manta sobre las piernas
  W.blanket = new THREE.Group(); scene.add(W.blanket);
  const bm = new THREE.MeshStandardMaterial({ map: blanketTex(), roughness: 1 });
  box(W.blanket, bm, 0.95, 0.07, 1.15, BX, 0.58, FEET_Z - 0.48);
  for (const s of [-1, 1]) box(W.blanket, bm, 0.06, 0.42, 1.15, BX + s * 0.48, 0.38, FEET_Z - 0.48);
  // fogata
  box(scene, M('#3a2e26'), 0.7, 0.05, 0.7, FIRE[0], 0.03, FIRE[1], { cast: false });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; const b = box(scene, M('#7b746c', { flatShading: true }), 0.2, 0.16, 0.16, FIRE[0] + Math.cos(a) * 0.45, 0.08, FIRE[1] + Math.sin(a) * 0.45); b.rotation.y = a; }
  for (const a of [0.3, 1.9, 3.6]) { const l = box(scene, M('#4a3020'), 0.1, 0.1, 0.7, FIRE[0], 0.1, FIRE[1]); l.rotation.y = a; }
  W.emberMat = new THREE.MeshStandardMaterial({ color: '#3a1a0a', emissive: '#ff5a10', emissiveIntensity: 1.5, roughness: 0.9 });
  for (let i = 0; i < 10; i++) box(scene, W.emberMat, 0.1, 0.06, 0.08, FIRE[0] + (rnd() - 0.5) * 0.5, 0.1, FIRE[1] + (rnd() - 0.5) * 0.5, { cast: false });
  const fr = mulberry32(17);
  W.flames = fireSpot(scene, FIRE[0], 0.08, FIRE[1], 0.9, fr);
  W.fireLight = new THREE.PointLight('#ff8a3a', 0, 9, 1.4); W.fireLight.position.set(FIRE[0], 0.9, FIRE[1]); W.fireLight.castShadow = true; W.fireLight.shadow.mapSize.set(1024, 1024); scene.add(W.fireLight);
  // asador: el "faisán"
  W.spit = new THREE.Group(); scene.add(W.spit);
  const stick = M('#6b4a2a');
  for (const dz of [-0.55, 0.55]) { const s1 = box(W.spit, stick, 0.04, 0.8, 0.04, FIRE[0] - 0.12, 0.38, FIRE[1] + dz); s1.rotation.x = 0.25; const s2 = box(W.spit, stick, 0.04, 0.8, 0.04, FIRE[0] + 0.12, 0.38, FIRE[1] + dz); s2.rotation.x = 0.25; s2.rotation.z = 0.3; s1.rotation.z = -0.3; }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), stick); bar.rotation.x = PI / 2; bar.position.set(FIRE[0], 0.72, FIRE[1]); W.spit.add(bar);
  const roast = M('#7a3d1c', { roughness: 0.45 });
  W.roast = new THREE.Group(); W.roast.position.set(FIRE[0], 0.72, FIRE[1]); W.spit.add(W.roast);
  const meat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.55, 12), roast); meat.rotation.x = PI / 2; W.roast.add(meat);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), roast); knob.position.z = 0.28; W.roast.add(knob);
  const boneTip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8), M('#efe6d2')); boneTip.rotation.x = PI / 2; boneTip.position.z = -0.35; W.roast.add(boneTip);
  // piedra para sentarse junto al fuego
  box(scene, M('#6d665e', { flatShading: true }), 0.7, 0.4, 0.6, 2.55, 0.2, -3.1);
  // cuchillo de piedra (pista)
  W.knife = new THREE.Group(); W.knife.position.set(-2.2, 0.03, FEET_Z - 0.3); W.knife.rotation.y = 0.5; scene.add(W.knife);
  box(W.knife, M('#3d3b3a', { roughness: 0.4, flatShading: true }), 0.08, 0.025, 0.26, 0, 0.012, 0.16);
  box(W.knife, M('#6b4a2a'), 0.05, 0.04, 0.16, 0, 0.02, -0.04);
  box(W.knife, new THREE.MeshStandardMaterial({ color: '#5a1410', roughness: 0.3 }), 0.06, 0.006, 0.12, 0, 0.027, 0.2, { cast: false });
  // palitos de asar acumulados (uno por cada "faisán")
  W.sticks = new THREE.Group(); scene.add(W.sticks);
  for (let i = 0; i < 12; i++) { const s = box(W.sticks, stick, 0.03, 0.03, 0.75, 0.2 + (rnd() - 0.5) * 0.3, 0.03 + i * 0.012, -1.6 + (rnd() - 0.5) * 0.3); s.rotation.y = rnd() * 3; }
  // marcas de los días en la pared derecha (medio mes)
  W.marks = [];
  const markM = M('#d9d1c2', { roughness: 1 });
  for (let i = 0; i < 15; i++) {
    const g = Math.floor(i / 5), k = i % 5;
    const z0 = -2.5 - g * 0.5;
    const m = box(scene, markM, 0.02, 0.34, 0.03, 3.47, 1.45, k < 4 ? z0 - k * 0.08 : z0 - 0.12, { cast: false });
    if (k === 4) { m.scale.y = 0.46; m.rotation.x = 1.0; }
    W.marks.push(m);
  }
  // pared lisa para las marcas
  box(scene, rockM(0.6, 0.4), 0.05, 1.4, 2.0, 3.49, 1.45, -3.3, { cast: false });
  // cuerda de los rescatistas
  W.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, TOP + 0.4, 6), M('#e0b03a', { roughness: 0.7 }));
  W.rope.position.set(ROPE_X, (TOP + 0.4) / 2, 0.32); W.rope.castShadow = true; scene.add(W.rope);
  // polvo del impacto
  W.dust = [];
  const dustM = new THREE.MeshStandardMaterial({ color: '#b7aa98', transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 });
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), dustM.clone()); d.userData = { a: (i / 12) * PI * 2, s: 0.6 + rnd() * 0.8 }; d.visible = false; scene.add(d); W.dust.push(d); }

  // ------------------------------------------------ barranco (abajo) y lado opuesto
  box(scene, texMat(gravelTex(), 30, 18, { roughness: 1 }), 120, 1, 60, 0, -0.5, 30, { cast: false });
  const far = new THREE.Mesh(new THREE.BoxGeometry(120, 15, 40), [rockM(10, 4), rockM(10, 4), grassM, rockM(30, 10), rockM(30, 4), rockM(30, 4)]);
  far.position.set(0, 7.5, 48); far.receiveShadow = true; scene.add(far);
  for (let i = 0; i < 30; i++) { const s = 0.3 + rnd() * 1.0; const b = box(scene, lump, s * 1.5, s, s * 1.2, (rnd() - 0.5) * 40, s / 2 - 0.1, 2 + rnd() * 24); b.rotation.y = rnd() * 3; if (Math.abs(b.position.x - LAND[0]) < 2 && b.position.z < 7) b.position.x += 5; }
  for (let i = 0; i < 18; i++) pine(scene, (rnd() - 0.5) * 60, 0, 9 + rnd() * 16, 1.2 + rnd() * 1.2);
  for (let i = 0; i < 26; i++) pine(scene, (rnd() - 0.5) * 100, 15, 30 + rnd() * 30, 1.5 + rnd());
  // montañas lejanas
  const mtn = M('#6f7d8c', { flatShading: true, roughness: 1 }), snow = M('#f2f5f8', { flatShading: true, roughness: 0.9 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2 + rnd() * 0.2, r = 150 + rnd() * 60, h = 50 + rnd() * 45, w = 40 + rnd() * 30;
    const c = new THREE.Mesh(new THREE.ConeGeometry(w, h, 6), mtn); c.position.set(Math.cos(a) * r, h / 2 - 5, Math.sin(a) * r); scene.add(c);
    const s = new THREE.Mesh(new THREE.ConeGeometry(w * 0.3, h * 0.3, 6), snow); s.position.set(c.position.x, h - 5 - h * 0.15 + 0.5, c.position.z); scene.add(s);
  }

  // ------------------------------------------------ meseta: sendero, pinos y aldea de la tribu
  for (let i = 0; i < 14; i++) box(scene, M('#9a8a6a', { roughness: 1 }), 1.1, 0.03, 0.9, -8 + i * 1.1, TOP + 0.015, -2.6 + Math.sin(i) * 0.2, { cast: false });
  for (const [x, z, s] of [[-14, -4, 1.5], [-10, -7, 1.2], [9, -5, 1.4], [13, -9, 1.6], [-16, -16, 1.8], [15, -18, 1.5], [-7, -24, 1.7], [6, -26, 1.6], [0, -30, 2]]) pine(scene, x, TOP, z, s);
  for (const [x, z, ry] of [[-6, VILLAGE_Z - 2, 0.5], [-2.5, VILLAGE_Z - 4.5, 0.15], [2.5, VILLAGE_Z - 4.5, -0.15], [6, VILLAGE_Z - 2, -0.5], [-8.5, VILLAGE_Z + 2, 1.1], [8.5, VILLAGE_Z + 2, -1.1]]) hut(scene, x, z, ry, rnd);
  // tótem
  const tot = [['#8e3b2f', 0.9], ['#d9a441', 0.8], ['#2f5d74', 0.8], ['#8e3b2f', 0.7]];
  tot.forEach(([c, s], i) => box(scene, M(c), s, 0.8, s, 0, TOP + 0.4 + i * 0.8, VILLAGE_Z - 1.5));
  box(scene, M('#d9a441'), 2.2, 0.2, 0.3, 0, TOP + 2.6, VILLAGE_Z - 1.5);
  // fogata de la aldea (apagada de día)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; box(scene, M('#7b746c'), 0.25, 0.18, 0.2, Math.cos(a) * 0.6, TOP + 0.09, VILLAGE_Z + 1.5 + Math.sin(a) * 0.6); }

  W.key = new THREE.PointLight('#ffd2b0', 0, 5, 1.5); scene.add(W.key);
  W.caveFill = new THREE.PointLight('#cfe0ff', 0, 10, 1.2); W.caveFill.position.set(0, 2.2, -0.8); scene.add(W.caveFill);
  return W;
}

// ---------------------------------------------------------------- reparto
const TRIBE = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'];
const tribeLook = [
  ['#a86b45', '#8e3b2f', 2.2, '#1c1c1c', 'curly'], ['#c48a5c', '#d9a441', 1.9, '#2b1a12', 'long'], ['#8d5a3c', '#5a3b22', 2.3, '#1c1c1c', 'curly'],
  ['#b9825c', '#2f5d74', 2.0, '#3a2516', 'bun'], ['#a86b45', '#6b4a2a', 1.5, '#1c1c1c', 'curly'], ['#c48a5c', '#8e3b2f', 2.1, '#e8e8e8', 'long'],
  ['#8d5a3c', '#d9a441', 2.25, '#2b1a12', 'curly'], ['#b9825c', '#5a3b22', 1.85, '#1c1c1c', 'long'], ['#a86b45', '#2f5d74', 1.4, '#3a2516', 'bun'], ['#c48a5c', '#6b4a2a', 2.05, '#1c1c1c', 'curly'],
];
const cast = [
  { name: 'novio', height: 2.0, skin: '#f1c9a5', shirt: '#3d7cc9', pants: '#8a7a5a', shoes: '#4a3a2a', hair: '#3a2516', hairStyle: 'curly' },
  { name: 'novia', height: 1.9, skin: '#f0c8a0', shirt: '#e84393', pants: '#34495e', shoes: '#f5f5f5', hair: '#5a3520', hairStyle: 'long' },
  { name: 'resc1', height: 2.1, skin: '#d9a07a', shirt: '#ff7f27', pants: '#2c3e50', shoes: '#1a1a1a', hair: '#1c1c1c', hairStyle: 'curly' },
  { name: 'resc2', height: 2.0, skin: '#e8b892', shirt: '#ff7f27', pants: '#2c3e50', shoes: '#1a1a1a', hair: '#6b4a2a', hairStyle: 'curly' },
  ...TRIBE.map((name, i) => { const [skin, shirt, height, hair, hairStyle] = tribeLook[i]; return { name, height, skin, shirt, pants: '#4a3420', shoes: '#3a2a1a', hair, hairStyle }; }),
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
/** Tumbado boca arriba: pies en (x, z), cabeza hacia el lado opuesto a (fx, fz). */
function lie(c, x, y, z, fx, fz) {
  c.place(x, 0, z, fx, fz);
  c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2;
  c.root.position.y = y + 0.5 * c.dims.f;
}
const ROOT_Y = 0.15;
/** El novio en su cama de hojas (cabeza hacia el fondo de la cueva). */
function bed(C, { expr = 'neutral', bandage = true } = {}) {
  const k = C.novio; lie(k, BX, ROOT_Y, FEET_Z, BX, 5); k.expression = expr; k.brazos(0.05, 0.05);
  k.bandage.visible = bandage;
  return k;
}
// cara del novio tumbado (aprox.): cabeza en z = FEET_Z - 4.6 f
const HEAD = [BX, 0.58, FEET_Z - 1.77];
function kneelBy(c, x, z, fx, fz) { c.place(x, 0, z, fx, fz); c.pose('kneel'); }
function tribeRow(C, t, { creepy = false, z = VILLAGE_Z + 3.0 } = {}) {
  TRIBE.forEach((n, i) => {
    const c = C[n]; const x = -4.5 + i * 1.0 + (i % 2 ? 0.1 : -0.1);
    c.place(x, TOP, z + (i % 2) * 0.5, x * 0.3, z + 10);
    c.brazos(-0.05, -0.05); c.expression = creepy ? 'creepy' : i % 3 === 0 ? 'smile' : 'neutral'; c.blinkPeriod = 99;
    c.root.position.y += Math.abs(Math.sin(t * 2 + i)) * 0.005;
  });
}

const SHOTS = [
  // ---------------- la montaña y la tribu
  { t: 0.0, word: 'Mi novia', subject: 'novio', desc: 'La pareja sube por el sendero de la meseta, el barranco detrás',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); const x = lerp(-6.5, -3.8, u); C.novio.place(x, TOP, -2.5, x + 5, -2.5); C.novio.pose('walk', t * 0.7); C.novio.expression = 'smile';
      C.novia.place(x + 1.2, TOP, -2.6, x + 6, -2.6); C.novia.pose('walk', t * 0.7 + 1); C.novia.expression = 'smile'; },
    cam: { follow: 'novio', from: { pos: [1.6, 1.9, -4.6], look: [0.7, 1.3, 0] }, to: { pos: [1.8, 1.9, -4.4], look: [0.7, 1.3, 0] }, ease: linear } },
  { t: at('escalar'), word: 'escalar', subject: 'novia', desc: 'Ella voltea sonriendo y señala la cima',
    setup({ C }) { only(C, ['novia', 'novio']); const n = C.novia; n.place(-1.2, TOP, -2.6, 1.5, 0); n.expression = 'smile'; n.brazos(-0.1, -2.4); n.turnHead(-0.3); C.novio.place(-2.6, TOP, -2.5, 1, -2.5); C.novio.pose('walk', 0); },
    cam: { from: { pos: [0.6, TOP + 1.65, -0.9], look: [-1.2, TOP + 1.55, -2.6] }, to: { pos: [0.5, TOP + 1.62, -1.1], look: [-1.2, TOP + 1.55, -2.6] }, ease: easeInOut } },
  { t: at('montaña'), word: 'montaña', subject: [0, TOP + 1, -4], desc: 'Vista aérea: la meseta, el acantilado y el barranco',
    setup({ C, t }) { only(C, ['novio', 'novia', ...TRIBE]); tribeRow(C, t); C.novio.place(-3, TOP, -2.5, 2, -2.5); C.novia.place(-1.8, TOP, -2.6, 2, -2.6); },
    cam: { from: { pos: [24, 27, 30], look: [0, 8, -6] }, to: { pos: [20, 25, 26], look: [0, 8, -7] }, ease: easeInOut } },
  { t: at('tribu'), word: 'tribu', subject: [0, TOP + 1.2, VILLAGE_Z + 3], desc: 'La aldea: chozas, tótem y la tribu mirándolos',
    setup({ C, t }) { only(C, TRIBE); tribeRow(C, t); },
    cam: { from: { pos: [1.5, TOP + 2.3, -4.5], look: [0, TOP + 1.2, VILLAGE_Z + 2] }, to: { pos: [1.2, TOP + 2.0, -5.5], look: [0, TOP + 1.2, VILLAGE_Z + 2] }, ease: easeInOut } },
  { t: at('10'), word: '10', subject: (u) => TRIBE[Math.min(9, Math.round(lerp(1, 8, u)))], desc: 'Paneo por las caras: solo 10 personas, todos quietos',
    setup({ C, t }) { only(C, TRIBE); tribeRow(C, t); },
    cam: { from: { pos: [-3.6, TOP + 1.75, VILLAGE_Z + 6.0], look: [-3.6, TOP + 1.65, VILLAGE_Z + 3.0] }, to: { pos: [3.6, TOP + 1.75, VILLAGE_Z + 6.0], look: [3.6, TOP + 1.65, VILLAGE_Z + 3.0] }, ease: easeInOut } },

  // ---------------- la caída
  { t: at('Por'), word: 'Por', subject: 'novio', desc: 'Él camina por el borde mirando el paisaje',
    setup({ C, t, u }) { only(C, ['novio']); const k = C.novio; const x = lerp(0.6, 1.9, u); k.place(x, TOP, -0.75, x + 3, 1); k.pose('walk', t * 0.6); k.expression = 'smile'; k.turnHead(0.4); },
    cam: { from: { pos: [4.4, TOP + 1.5, -3.6], look: [1.4, TOP + 1.0, 0.0] }, to: { pos: [4.2, TOP + 1.45, -3.3], look: [1.6, TOP + 1.0, 0.0] }, ease: easeInOut } },
  { t: at('pisé'), word: 'pisé', subject: 'novio', desc: 'Pisa mal: la piedra cede y se inclina hacia el vacío',
    setup({ C, t, u }) { only(C, ['novio']); const k = C.novio; k.place(2.0, TOP, -0.35, 2.0, 5); k.root.rotation.order = 'YXZ'; k.root.rotation.x = 0.55 * easeIn(clamp(u / 0.9)); k.pose('flail', t); k.piernas(0.3 * u, -0.2); k.expression = 'scared'; },
    cam: { from: { pos: [4.4, TOP + 1.2, -2.4], look: [2.0, TOP + 0.9, 0.0] }, to: { pos: [4.2, TOP + 1.15, -2.2], look: [2.0, TOP + 0.8, 0.2] }, ease: easeInOut } },
  { t: at('caí'), word: 'caí', subject: 'novio', desc: 'Cae por el acantilado (vista desde el borde)',
    setup({ C, t, u }) { only(C, ['novio']); const k = C.novio; const e = easeIn(clamp(u / 0.95)); k.place(lerp(2.0, LAND[0], e), lerp(TOP - 0.2, 0.8, e), lerp(0.1, 1.9, e), 2.0, 5); k.root.rotation.order = 'YXZ'; k.root.rotation.x = 0.6 + u * 2.6; k.pose('flail', t * 1.4); k.piernas(Math.sin(t * 13) * 0.5, -Math.sin(t * 13) * 0.5); k.expression = 'scared'; },
    cam: { from: { pos: [2.9, TOP + 1.9, -0.45], look: [2.0, 0, 2.4] }, to: { pos: [2.9, TOP + 1.8, -0.4], look: [2.0, 0, 2.4] }, ease: linear } },
  { t: at('acantilado'), word: 'acantilado', subject: [LAND[0], 0.4, 2.6], desc: 'Golpe contra el suelo: polvo y temblor',
    shake: (u) => (u < 0.18 ? 0.003 : 0.09 * Math.exp(-(u - 0.18) * 5)),
    setup({ C, P, u }) { only(C, ['novio']); const k = C.novio; const e = clamp(u / 0.18);
      if (e < 1) { k.place(LAND[0], lerp(3.2, 0.2, easeIn(e)), lerp(1.7, 1.9, e), LAND[0], 9); k.root.rotation.order = 'YXZ'; k.root.rotation.x = -1.2 - e * 0.4; k.pose('flail', u * 40); }
      else { lie(k, LAND[0], 0, LAND[1], LAND[0], 9); k.expression = 'sleepy'; k.brazos(-0.25, 0.2); k.piernas(0.1, -0.15); }
      P.dust = u > 0.18 ? (u - 0.18) / 0.82 : 0; },
    cam: { from: { pos: [5.2, 0.6, 6.2], look: [LAND[0], 0.6, 2.7] }, to: { pos: [5.0, 0.55, 6.0], look: [LAND[0], 0.5, 2.7] }, ease: easeOut } },
  { t: at('Desde'), word: 'Desde', subject: [LAND[0], 0.3, LAND[1] - 1.2], desc: 'Cenital: tendido sobre las piedras, inmóvil',
    setup({ C }) { only(C, ['novio']); const k = C.novio; lie(k, LAND[0], 0, LAND[1], LAND[0], 9); k.expression = 'sleepy'; k.brazos(-0.25, 0.2); k.piernas(0.1, -0.15); },
    cam: { from: { pos: [LAND[0] + 0.3, 2.6, LAND[1] - 0.6], look: [LAND[0], 0.2, LAND[1] - 1.0] }, to: { pos: [LAND[0] + 0.25, 2.3, LAND[1] - 0.75], look: [LAND[0], 0.2, LAND[1] - 1.0] }, ease: easeInOut } },
  { t: at('perdido'), word: 'perdido', subject: [LAND[0], 0.25, LAND[1] - 0.4], desc: 'Sus piernas no responden',
    setup({ C }) { only(C, ['novio']); const k = C.novio; lie(k, LAND[0], 0, LAND[1], LAND[0], 9); k.expression = 'strain'; k.brazos(-0.25, 0.2); k.piernas(0.1, -0.15); },
    cam: { from: { pos: [LAND[0] + 1.3, 0.55, LAND[1] + 0.6], look: [LAND[0], 0.2, LAND[1] - 0.5] }, to: { pos: [LAND[0] + 1.2, 0.5, LAND[1] + 0.45], look: [LAND[0], 0.2, LAND[1] - 0.5] }, ease: easeInOut } },
  { t: at('toda'), word: 'sensibilidad', subject: 'novio', desc: 'Su cara: hace fuerza y no siente nada',
    shake: () => 0.002,
    setup({ C, t }) { only(C, ['novio']); const k = C.novio; lie(k, LAND[0], 0, LAND[1], LAND[0], 9); k.expression = 'strain'; k.brazos(-0.25, 0.2); k.turnHead(Math.sin(t * 9) * 0.08); },
    cam: { from: { pos: [LAND[0] + 0.7, 1.05, LAND[1] - 1.25], look: [LAND[0], 0.35, LAND[1] - 1.8] }, to: { pos: [LAND[0] + 0.6, 0.95, LAND[1] - 1.35], look: [LAND[0], 0.35, LAND[1] - 1.8] }, ease: easeInOut } },

  // ---------------- la cueva: ciego e inmóvil
  { t: at('Además'), word: 'Además', subject: 'novio', desc: 'En la cueva: él tendido con una venda en los ojos, ella al lado',
    setup({ C, P }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.4, -4.0, BX, -4.0); C.novia.expression = 'sad'; P.cave = true; P.blanket = true; P.fire = 1; },
    cam: { from: { pos: [2.6, 2.4, -0.7], look: [-0.8, 0.4, -3.8] }, to: { pos: [2.4, 2.25, -1.0], look: [-0.8, 0.4, -3.8] }, ease: easeInOut } },
  { t: at('golpe'), word: 'golpe', subject: 'novio', desc: 'Primer plano: la venda sobre los ojos',
    setup({ C, P }) { only(C, ['novio']); bed(C); P.cave = true; P.blanket = true; P.fire = 1; P.key = [BX + 0.6, 1.2, HEAD[2] + 0.5, 1.4]; },
    cam: { from: { pos: [BX + 0.55, 1.2, HEAD[2] + 0.85], look: [BX, 0.45, HEAD[2]] }, to: { pos: [BX + 0.45, 1.05, HEAD[2] + 0.7], look: [BX, 0.45, HEAD[2]] }, ease: easeInOut } },
  { t: at('temporalmente'), word: 'no podía ver', subject: [BX, 3.0, -3.6], desc: 'Su punto de vista: oscuridad casi total',
    setup({ C, P }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.4, -4.0, BX, -4.0); P.cave = true; P.blanket = true; P.fire = 1; P.pov = true; P.blind = 0.035; },
    cam: { from: { pos: [BX, 0.62, HEAD[2] + 0.05], look: [BX + 0.4, 3.0, -3.4] }, to: { pos: [BX, 0.62, HEAD[2] + 0.05], look: [BX + 0.5, 3.0, -3.3] }, ease: easeInOut } },
  { t: at('Mi', 2), word: 'Mi novia nunca', subject: 'novia', desc: 'Ella a su lado, cariñosa, le toma la mano',
    setup({ C, P }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.45, -3.95, BX, -3.95); C.novia.expression = 'smile'; C.novia.brazos(-0.6, -0.25); P.cave = true; P.blanket = true; P.fire = 1; P.key = [-1.6, 1.4, -3.5, 1.6]; },
    cam: { from: { pos: [-2.6, 1.25, -3.3], look: [-0.45, 1.1, -3.95] }, to: { pos: [-2.5, 1.22, -3.45], look: [-0.45, 1.1, -3.95] }, ease: easeInOut } },
  { t: at('carga'), word: 'carga', subject: 'novia', desc: 'Plano medio junto a la fogata: una escena tierna',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.45, -3.95, BX, -3.95); C.novia.expression = 'smile'; C.novia.brazos(-0.6 + Math.sin(t * 2) * 0.05, -0.25); P.cave = true; P.blanket = true; P.fire = 1; },
    cam: { from: { pos: [-3.0, 1.7, -1.5], look: [-0.8, 0.7, -3.9] }, to: { pos: [-2.9, 1.65, -1.75], look: [-0.8, 0.7, -3.9] }, ease: easeInOut } },
  { t: at('masajeaba'), word: 'masajeaba', subject: 'novia', desc: 'Ella le «masajea» las piernas bajo la manta',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C, { expr: 'smile' }); kneelBy(C.novia, -0.4, FEET_Z - 0.45, BX, FEET_Z - 0.45); const n = C.novia; n.brazos(-0.95 + Math.sin(t * 7) * 0.12, -0.95 - Math.sin(t * 7) * 0.12); n.lookDown(0.45); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 1; P.key = [-2.0, 1.4, -2.0, 1.4]; },
    cam: { from: { pos: [-2.75, 1.25, -1.6], look: [-0.6, 0.8, -2.95] }, to: { pos: [-2.65, 1.2, -1.8], look: [-0.6, 0.8, -2.95] }, ease: easeInOut } },
  { t: at('piernas'), word: 'piernas', subject: [BX + 0.3, 0.5, FEET_Z - 0.5], desc: 'Las manos bajo la manta… y un cuchillo de piedra al lado',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.4, FEET_Z - 0.45, BX, FEET_Z - 0.45); const n = C.novia; n.brazos(-0.95 + Math.sin(t * 7) * 0.12, -0.95 - Math.sin(t * 7) * 0.12); n.lookDown(0.45); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 1; P.knife = true; P.key = [-2.3, 0.9, -1.8, 1.3]; },
    cam: { from: { pos: [-2.75, 0.85, -1.75], look: [-1.1, 0.4, -2.85] }, to: { pos: [-2.65, 0.78, -1.9], look: [-1.1, 0.38, -2.85] }, ease: easeInOut } },
  { t: at('preguntaba'), word: 'preguntaba', subject: 'novio', desc: 'Ella agita la mano frente a su cara: «¿ves algo?»',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C); kneelBy(C.novia, -0.45, HEAD[2] + 0.15, BX, HEAD[2] + 0.15); const n = C.novia; n.brazos(-0.2, -1.25 + Math.sin(t * 10) * 0.18); n.lookDown(0.35); n.expression = 'neutral'; P.cave = true; P.blanket = true; P.fire = 1; P.key = [BX + 0.7, 1.3, HEAD[2] + 0.6, 1.5]; },
    cam: { from: { pos: [BX - 0.95, 1.2, HEAD[2] + 0.65], look: [BX + 0.15, 0.62, HEAD[2]] }, to: { pos: [BX - 0.9, 1.12, HEAD[2] + 0.55], look: [BX + 0.15, 0.62, HEAD[2]] }, ease: easeInOut } },
  { t: at('algo'), word: 'algo', subject: 'novia', desc: 'Él niega con la cabeza… y la sonrisa de ella cambia',
    setup({ C, P, t, u }) { only(C, ['novio', 'novia']); const k = bed(C); k.turnHead(Math.sin(t * 9) * 0.25 * (u < 0.5 ? 1 : 0)); kneelBy(C.novia, -0.45, HEAD[2] + 0.15, BX, HEAD[2] + 0.15); const n = C.novia; n.lookDown(0.2); n.expression = u > 0.45 ? 'creepy' : 'smile'; n.blinkPeriod = 99; P.cave = true; P.blanket = true; P.fire = 1; P.key = [-1.6, 1.3, -3.6, 1.6]; },
    cam: { from: { pos: [-2.3, 1.2, -4.0], look: [-0.45, 1.15, -4.12] }, to: { pos: [-2.0, 1.18, -4.05], look: [-0.45, 1.15, -4.12] }, ease: easeIn } },
  { t: at('daba'), word: 'comida', subject: 'novio', desc: 'Le da de comer en la boca un trozo de carne',
    setup({ C, P, t, u }) { only(C, ['novio', 'novia']); const k = bed(C, { expr: 'smile' }); k.lookUp(Math.max(0, Math.sin(t * 8)) * 0.06); kneelBy(C.novia, -0.5, HEAD[2] + 0.3, BX, HEAD[2]); const n = C.novia; n.brazos(-0.2, lerp(-0.6, -1.15, easeOut(clamp(u / 0.5)))); n.lookDown(0.35); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 1; P.bite = true; P.key = [-1.5, 1.3, -3.6, 1.6]; },
    cam: { from: { pos: [-2.4, 1.1, -3.3], look: [-1.0, 0.6, -4.2] }, to: { pos: [-2.3, 1.05, -3.45], look: [-1.0, 0.6, -4.2] }, ease: easeInOut } },
  { t: at('Pero'), word: 'extraño', subject: [-0.5, 0.6, -3.5], desc: 'Plano general de la cueva, inquietante',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C); C.novia.place(2.55, 0.4 - C.novia.dims.L, -3.1, FIRE[0], FIRE[1]); C.novia.pose('sit'); C.novia.brazos(-0.7, -0.7); C.novia.expression = 'neutral'; P.cave = true; P.blanket = true; P.fire = 1; },
    cam: { from: { pos: [2.9, 2.8, -7.4], look: [-0.4, 0.5, -2.4] }, to: { pos: [2.7, 2.6, -6.9], look: [-0.4, 0.5, -2.4] }, ease: easeInOut } },
  { t: at('Cada'), word: 'Cada vez', subject: 'novio', desc: 'Él, débil y hambriento',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'sad' }); P.cave = true; P.blanket = true; P.fire = 0.5; P.key = [BX + 0.6, 1.1, HEAD[2] + 0.6, 1.2]; },
    cam: { from: { pos: [BX + 0.3, 1.05, HEAD[2] + 0.5], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.25, 0.95, HEAD[2] + 0.45], look: [BX, 0.5, HEAD[2]] }, ease: easeInOut } },
  { t: at('morir'), word: 'hambre', subject: 'novia', desc: 'Ella, sentada junto al fuego, mira las llamas con hambre',
    setup({ C, P }) { only(C, ['novia']); const n = C.novia; n.place(2.55, 0.4 - n.dims.L, -3.1, FIRE[0], FIRE[1]); n.pose('sit'); n.brazos(-0.75, -0.75); n.lookDown(0.15); n.expression = 'sad'; P.cave = true; P.fire = 0.6; P.spit = true; P.key = [1.4, 1.0, -3.0, 1.0]; },
    cam: { from: { pos: [0.35, 1.05, -2.2], look: [2.5, 1.0, -3.0] }, to: { pos: [0.45, 1.0, -2.35], look: [2.5, 1.0, -3.0] }, ease: easeInOut } },
  { t: at('siempre'), word: 'siempre', subject: 'novia', desc: 'Ella vuelve a la cueva con algo de carne: a contraluz',
    setup({ C, P, u, t }) { only(C, ['novia', 'novio']); bed(C); const n = C.novia; const e = easeOut(clamp(u / 0.9)); n.place(1.0, 0, lerp(1.8, -1.4, e), 1.0, -5); n.pose('walk', t * 0.6, 1 - e * 0.8); n.brazos(-0.2, -0.9); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 0.6; P.carry = true; },
    cam: { from: { pos: [0.2, 1.0, -5.6], look: [1.0, 1.25, 0] }, to: { pos: [0.25, 1.0, -5.3], look: [1.0, 1.25, 0] }, ease: easeInOut } },
  { t: at('faisán'), word: 'faisán', subject: [FIRE[0], 0.72, FIRE[1]], desc: 'El «faisán» se asa sobre el fuego',
    setup({ C, P }) { only(C, []); P.cave = true; P.fire = 1; P.spit = true; P.roast = true; P.key = [FIRE[0] + 0.6, 1.0, FIRE[1] + 0.6, 0.8]; },
    cam: { from: { pos: [FIRE[0] + 1.15, 1.1, FIRE[1] + 0.85], look: [FIRE[0], 0.6, FIRE[1]] }, to: { pos: [FIRE[0] + 0.95, 1.0, FIRE[1] + 0.7], look: [FIRE[0], 0.68, FIRE[1]] }, ease: easeInOut } },
  { t: at('así'), word: 'sobrevivir', subject: 'novia', desc: 'Comen juntos: ella le da otro bocado, sonriendo',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); const k = bed(C, { expr: 'smile' }); k.lookUp(Math.max(0, Math.sin(t * 8)) * 0.06); kneelBy(C.novia, -0.5, HEAD[2] + 0.3, BX, HEAD[2]); C.novia.brazos(-0.6, -1.0 + Math.sin(t * 3) * 0.1); C.novia.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 1; P.spit = true; P.bite = true; P.sticks = 0.6; },
    cam: { from: { pos: [-3.0, 1.5, -2.6], look: [-0.9, 0.65, -4.0] }, to: { pos: [-2.9, 1.45, -2.8], look: [-0.9, 0.65, -4.0] }, ease: easeInOut } },
  { t: at('medio'), word: 'medio mes', subject: [3.47, 1.45, -3.3], desc: 'Las marcas en la pared: un día, otro… quince',
    setup({ C, P, u }) { only(C, []); P.cave = true; P.fire = 1; P.marks = Math.min(15, Math.floor(3 + u * 14)); P.key = [2.4, 1.6, -3.2, 1.6]; },
    cam: { from: { pos: [2.05, 1.5, -2.9], look: [3.47, 1.45, -3.35] }, to: { pos: [2.2, 1.48, -3.05], look: [3.47, 1.45, -3.35] }, ease: easeInOut } },

  // ---------------- los rescatistas
  { t: at('Ese'), word: 'Ese día', subject: 'novio', desc: 'Él gira la cabeza: se oyen voces arriba',
    setup({ C, P, u }) { only(C, ['novio']); const k = bed(C, { expr: u > 0.4 ? 'smile' : 'scared' }); k.turnHead(0.45 * easeInOut(clamp(u / 0.5))); P.cave = true; P.blanket = true; P.fire = 0.4; P.marks = 15; P.key = [BX + 0.6, 1.1, HEAD[2] + 0.6, 1.2]; },
    cam: { from: { pos: [BX + 0.45, 1.0, HEAD[2] + 0.55], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.4, 0.95, HEAD[2] + 0.5], look: [BX, 0.5, HEAD[2]] }, ease: easeInOut } },
  { t: at('rescatistas'), word: 'rescatistas', subject: [0, TOP + 1.2, -0.25], desc: 'Desde abajo: los rescatistas asomados al borde, la cuerda baja',
    setup({ C, P, t }) { only(C, ['resc1', 'resc2']); for (const [n, x, ph] of [['resc1', -1.2, 0], ['resc2', 1.4, 1.5]]) { const c = C[n]; c.place(x, TOP, -0.3, x, 5); c.lookDown(0.5); c.brazos(-0.4, -2.6 + Math.sin(t * 6 + ph) * 0.4); c.expression = 'neutral'; } P.helmets = true; P.rope = true; },
    cam: { fov: 30, from: { pos: [0.6, 1.1, 6.8], look: [0.1, TOP + 1.0, -0.3] }, to: { pos: [0.5, 1.1, 6.4], look: [0.1, TOP + 1.1, -0.3] }, ease: easeInOut } },
  { t: at('acantilado', 2), word: 'acantilado', subject: [0, 6, 0], desc: 'Plano general del acantilado: arriba los rescatistas, abajo la cueva',
    setup({ C, P }) { only(C, ['resc1', 'resc2']); C.resc1.place(-1.2, TOP, -0.55, -1.2, 5); C.resc2.place(1.4, TOP, -0.55, 1.4, 5); C.resc1.lookDown(0.5); C.resc2.lookDown(0.5); P.helmets = true; P.rope = true; },
    cam: { from: { pos: [12, 4.5, 17], look: [0, 6.5, 0] }, to: { pos: [10.5, 4.8, 16], look: [0, 6.5, 0] }, ease: easeInOut } },
  { t: at('Mi', 3), word: 'Mi novia me dijo', subject: 'novia', desc: 'Ella se inclina sobre él y le habla',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); bed(C, { expr: 'smile' }); kneelBy(C.novia, -0.45, HEAD[2] + 0.1, BX, HEAD[2] + 0.1); const n = C.novia; n.lookDown(0.4 + Math.sin(t * 9) * 0.04); n.brazos(-0.3, -0.9); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 0.4; P.marks = 15; P.rope = true; P.key = [-1.8, 1.4, -4.4, 1.6]; },
    cam: { from: { pos: [-2.65, 1.3, -4.9], look: [-0.5, 1.0, -4.1] }, to: { pos: [-2.55, 1.28, -4.75], look: [-0.5, 1.0, -4.1] }, ease: easeInOut } },
  { t: at('subiera'), word: 'subiera', subject: 'novia', desc: 'Contrapicado: se pone de pie y señala la salida',
    setup({ C, P }) { only(C, ['novio', 'novia']); bed(C); const n = C.novia; n.place(-0.2, 0, -3.4, 1.5, 0); n.pose('point'); n.expression = 'smile'; P.cave = true; P.blanket = true; P.fire = 0.4; P.marks = 15; P.key = [-1.2, 1.2, -4.4, 1.6]; },
    cam: { from: { pos: [1.0, 0.6, -1.5], look: [-0.2, 1.45, -3.4] }, to: { pos: [0.9, 0.62, -1.6], look: [-0.2, 1.5, -3.4] }, ease: easeInOut } },
  { t: at('contara'), word: 'contara', subject: 'novia', desc: 'Ella trepa por la cuerda hacia la cima',
    setup({ C, P, u, t }) { only(C, ['novia', 'resc1', 'resc2']); const n = C.novia; n.place(ROPE_X, lerp(0.6, 4.2, u), 0.6, ROPE_X, -5); const w = Math.sin(t * 7); n.brazos(-2.7 + w * 0.35, -2.7 - w * 0.35); n.piernas(-0.3 + w * 0.3, -0.3 - w * 0.3); n.expression = 'determined'; C.resc1.place(1.8, TOP, -0.55, 1.8, 5); C.resc2.place(3.2, TOP, -0.55, 3.2, 5); C.resc1.lookDown(0.5); C.resc2.lookDown(0.5); P.helmets = true; P.rope = true; },
    cam: { follow: 'novia', from: { pos: [2.6, 0.3, 5.0], look: [0, 1.4, 0] }, to: { pos: [2.4, 0.6, 4.6], look: [0, 1.6, 0] }, ease: linear } },
  { t: at('ocurrido'), word: 'ocurrido', subject: 'novio', desc: 'Él espera en la cueva, sonriendo con esperanza',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'smile' }); P.cave = true; P.blanket = true; P.fire = 0.4; P.marks = 15; P.rope = true; P.key = [BX + 0.6, 1.1, HEAD[2] + 0.6, 1.2]; },
    cam: { from: { pos: [BX + 0.75, 1.0, HEAD[2] + 0.3], look: [BX, 0.52, HEAD[2]] }, to: { pos: [BX + 0.65, 0.95, HEAD[2] + 0.35], look: [BX, 0.52, HEAD[2]] }, ease: easeInOut } },
  { t: at('y', 4), word: 'y que después', subject: 'novia', desc: 'Arriba, los rescatistas la suben al borde',
    setup({ C, P, u }) { only(C, ['novia', 'resc1', 'resc2']); const n = C.novia; const e = easeOut(clamp(u / 0.7)); n.place(ROPE_X, lerp(TOP - 1.3, TOP, e), lerp(0.55, -0.9, e), ROPE_X, -5); n.brazos(-2.6, -2.6); n.expression = 'determined';
      for (const [r, x] of [['resc1', ROPE_X - 0.75], ['resc2', ROPE_X + 0.75]]) { const c = C[r]; c.place(x, TOP, -1.35, ROPE_X, 0); c.brazos(-1.4, -1.4); c.lookDown(0.35); } P.helmets = true; P.rope = true; },
    cam: { from: { pos: [ROPE_X + 1.4, TOP + 1.3, 2.6], look: [ROPE_X, TOP + 0.6, -0.8] }, to: { pos: [ROPE_X + 1.3, TOP + 1.4, 2.3], look: [ROPE_X, TOP + 0.8, -0.9] }, ease: easeInOut } },
  { t: at('juntos'), word: 'rescatarme', subject: 'novio', desc: 'Él, solo en la cueva, espera que vuelvan',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'smile' }); P.cave = true; P.blanket = true; P.fire = 0.35; P.marks = 15; P.rope = true; },
    cam: { from: { pos: [1.9, 1.95, -1.2], look: [-1.1, 0.4, -3.8] }, to: { pos: [1.8, 1.85, -1.4], look: [-1.1, 0.4, -3.8] }, ease: easeInOut } },
  { t: at('Pero', 2), word: 'Pero algo', subject: 'novio', desc: 'La sonrisa se le borra poco a poco',
    setup({ C, P, u }) { only(C, ['novio']); bed(C, { expr: u > 0.45 ? 'neutral' : 'smile' }); P.cave = true; P.blanket = true; P.fire = 0.3; P.marks = 15; P.key = [BX + 0.6, 1.1, HEAD[2] + 0.6, 1.1]; },
    cam: { from: { pos: [BX + 0.4, 1.05, HEAD[2] + 0.55], look: [BX, 0.52, HEAD[2]] }, to: { pos: [BX + 0.3, 0.92, HEAD[2] + 0.45], look: [BX, 0.52, HEAD[2]] }, ease: easeIn } },

  // ---------------- la espera
  { t: at('Esperé'), word: 'Esperé', subject: [-0.5, 0.5, -2.5], desc: 'Paso del tiempo: la luz de la entrada se apaga, la fogata muere',
    setup({ C, P, u }) { only(C, ['novio']); bed(C); P.cave = true; P.blanket = true; P.night = clamp(u * 1.3); P.fire = lerp(0.3, 0.05, u); P.marks = 15; },
    cam: { from: { pos: [2.9, 2.6, -7.3], look: [-0.5, 0.5, -2.0] }, to: { pos: [2.8, 2.5, -7.0], look: [-0.5, 0.5, -2.0] }, ease: linear } },
  { t: at('cueva'), word: 'cueva', subject: 'novio', desc: 'De noche, solo, junto a las brasas',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'sad' }); P.cave = true; P.blanket = true; P.night = 1; P.fire = 0.05; P.marks = 15; P.key = [BX + 0.8, 0.9, HEAD[2] + 0.8, 0.9]; },
    cam: { from: { pos: [-0.2, 1.3, -3.3], look: [BX, 0.45, HEAD[2]] }, to: { pos: [-0.3, 1.2, -3.45], look: [BX, 0.45, HEAD[2]] }, ease: easeInOut } },
  { t: at('pero', 3), word: 'nunca regresó', subject: [0, TOP + 1.2, -0.25], desc: 'El borde del acantilado de noche: vacío, sin cuerda',
    setup({ C, P }) { only(C, []); P.night = 1; },
    cam: { fov: 30, from: { pos: [0.6, 1.1, 6.8], look: [0.1, TOP + 0.8, -0.3] }, to: { pos: [0.5, 1.1, 6.4], look: [0.1, TOP + 0.9, -0.3] }, ease: easeInOut } },
  { t: at('regresó'), word: 'regresó', subject: 'novio', desc: 'Llora en silencio bajo la venda',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'cry' }); P.cave = true; P.blanket = true; P.night = 1; P.fire = 0.05; P.marks = 15; P.key = [BX + 0.6, 1.1, HEAD[2] + 0.6, 1.0]; },
    cam: { from: { pos: [BX + 0.35, 1.1, HEAD[2] + 0.6], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.3, 1.0, HEAD[2] + 0.5], look: [BX, 0.5, HEAD[2]] }, ease: easeInOut } },

  // ---------------- recupera la vista
  { t: at('Tal'), word: 'Tal vez', subject: 'novio', desc: 'Lento acercamiento desde arriba',
    setup({ C, P }) { only(C, ['novio']); bed(C, { expr: 'cry' }); P.cave = true; P.blanket = true; P.night = 1; P.fire = 0.05; P.marks = 15; P.key = [BX + 0.3, 1.3, HEAD[2] + 0.4, 1.0]; },
    cam: { from: { pos: [BX + 0.15, 1.9, HEAD[2] + 0.55], look: [BX, 0.4, HEAD[2] - 0.05] }, to: { pos: [BX + 0.1, 1.15, HEAD[2] + 0.35], look: [BX, 0.4, HEAD[2] - 0.05] }, ease: easeInOut } },
  { t: at('repente'), word: 'de repente', subject: 'novio', desc: 'Un dolor agudo en la cabeza: temblor y destellos rojos',
    shake: () => 0.012,
    setup({ C, P, T }) { only(C, ['novio']); const k = bed(C, { expr: 'strain' }); k.turnHead(Math.sin(T * 14) * 0.12); P.cave = true; P.blanket = true; P.night = 1; P.fire = 0.05; P.marks = 15; P.pulse = Math.max(0, Math.sin(T * 7)) ** 6; P.key = [BX + 0.5, 1.1, HEAD[2] + 0.6, 1.1]; },
    cam: { from: { pos: [BX + 0.55, 0.95, HEAD[2] + 0.35], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.45, 0.9, HEAD[2] + 0.3], look: [BX, 0.5, HEAD[2]] }, ease: easeInOut } },
  { t: at('cabeza', 2), word: 'cabeza', subject: 'novio', desc: 'La venda se desliza y cae',
    setup({ C, P, u }) { only(C, ['novio']); const k = bed(C, { expr: 'sleepy' }); P.cave = true; P.blanket = true; P.night = 1; P.fire = 0.05; P.marks = 15; P.bandageOff = easeIn(clamp(u / 0.8)); P.key = [BX + 0.5, 1.1, HEAD[2] + 0.6, 1.1]; },
    cam: { from: { pos: [BX + 0.6, 0.85, HEAD[2] + 0.2], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.55, 0.82, HEAD[2] + 0.22], look: [BX, 0.5, HEAD[2]] }, ease: easeInOut } },
  { t: at('poco'), word: 'recuperé la vista', subject: [BX, 3.0, -3.6], desc: 'Su punto de vista: la oscuridad se aclara poco a poco',
    setup({ C, P, u }) { only(C, ['novio']); bed(C, { bandage: false }); P.cave = true; P.night = 0.6; P.fire = 0.05; P.marks = 15; P.pov = true; P.blind = lerp(0.03, 1, easeIn(clamp(u))); P.blur = 1 - u; P.bones = true; P.key = [BX + 0.4, 1.4, -3.2, 1.6]; },
    cam: { from: { pos: [BX, 0.62, HEAD[2] + 0.05], look: [BX + 0.3, 3.0, -3.4] }, to: { pos: [BX, 0.62, HEAD[2] + 0.05], look: [BX + 0.2, 3.0, -3.0] }, ease: easeInOut } },
  { t: at('Pero', 4), word: 'en cuanto pude ver', subject: [BX, 0.4, FEET_Z - 0.5], desc: 'Baja la mirada hacia su cuerpo…',
    setup({ C, P }) { only(C, ['novio']); bed(C, { bandage: false }); P.cave = true; P.night = 0.6; P.fire = 0.05; P.marks = 15; P.pov = true; P.bones = true; P.knife = true; P.sticks = 1; P.key = [BX + 0.4, 1.3, -2.8, 2.0]; },
    cam: { from: { pos: [BX, 0.66, HEAD[2] + 0.1], look: [BX, 3.4, -3.9] }, to: { pos: [BX, 0.7, HEAD[2] + 0.12], look: [BX, 0.25, FEET_Z - 0.2] }, ease: easeInOut } },
  { t: at('ver', 3), word: 'ver', subject: [BX, 0.35, FEET_Z - 0.4], desc: 'Revelación: sus piernas son solo huesos',
    shake: (u) => 0.03 * Math.exp(-u * 4),
    setup({ C, P }) { only(C, ['novio']); bed(C, { bandage: false, expr: 'scared' }); P.cave = true; P.night = 0.6; P.fire = 0.05; P.marks = 15; P.bones = true; P.knife = true; P.sticks = 1; P.key = [BX + 0.6, 1.0, -2.2, 2.2]; },
    cam: { from: { pos: [0.1, 0.85, -1.85], look: [BX, 0.3, FEET_Z - 0.5] }, to: { pos: [-0.1, 0.75, -2.0], look: [BX, 0.3, FEET_Z - 0.5] }, ease: easeOut } },
  { t: at('quedé'), word: 'destrozado', subject: 'novio', desc: 'Su cara: horror absoluto',
    shake: () => 0.006,
    setup({ C, P, T }) { only(C, ['novio']); const k = bed(C, { bandage: false, expr: 'scared' }); k.blinkPeriod = 99; k.lookDown(0.15); P.cave = true; P.night = 0.6; P.fire = 0.05; P.bones = true; P.pulse = Math.max(0, Math.sin(T * 7.5)) ** 8; P.key = [BX + 0.5, 1.2, HEAD[2] + 0.7, 1.6]; },
    cam: { from: { pos: [BX + 0.35, 1.15, HEAD[2] + 0.75], look: [BX, 0.5, HEAD[2]] }, to: { pos: [BX + 0.25, 0.95, HEAD[2] + 0.5], look: [BX, 0.5, HEAD[2]] }, ease: easeIn } },
  { t: at('destrozado'), word: 'completamente', subject: [BX, 0.3, -3.2], desc: 'Desde arriba: él, los huesos, los palitos del «faisán» y el cuchillo',
    setup({ C, P }) { only(C, ['novio']); bed(C, { bandage: false, expr: 'scared' }); P.cave = true; P.night = 0.6; P.fire = 0.05; P.marks = 15; P.bones = true; P.knife = true; P.sticks = 1; P.key = [-0.4, 2.0, -2.6, 2.4]; },
    cam: { from: { pos: [-0.5, 1.7, -1.6], look: [BX, 0.2, -3.2] }, to: { pos: [-0.4, 2.9, -1.4], look: [BX, 0.2, -3.3] }, ease: easeInOut } },

  // ---------------- final
  { t: at('Tú'), word: 'Tú', subject: 'novia', ignore: TRIBE, desc: 'Final: ella en el borde, de noche, con la tribu detrás… sonriendo',
    setup({ C, P, t }) { only(C, ['novia', ...TRIBE]); const n = C.novia; n.place(0.5, TOP, -0.7, 0.5, 5); n.lookDown(0.25); n.expression = 'creepy'; n.blinkPeriod = 99; n.brazos(-0.1, -0.1);
      tribeRow(C, t, { creepy: true, z: -4.2 }); TRIBE.forEach((m, i) => C[m].faceTowards(0.5, 2)); P.night = 1; P.key = [0.5, TOP + 1.6, 0.8, 3.0]; },
    cam: { from: { pos: [0.6, TOP + 1.25, 2.1], look: [0.5, TOP + 1.5, -0.7] }, to: { pos: [0.55, TOP + 1.45, 1.4], look: [0.5, TOP + 1.6, -0.7] }, ease: easeIn } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'montana',
  title: 'La montaña',
  audio: 'audio/montana.mp3',
  duration: 60.5,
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
    if (!k.bandage) {
      // venda sobre los ojos (hija del cuello)
      const b = new THREE.Group();
      box(b, M('#efe9dc', { roughness: 1 }), 1.32, 0.38, 1.32, 0, 0.72, 0);
      box(b, M('#9a2b22', { roughness: 0.6 }), 0.3, 0.2, 0.04, 0.32, 0.78, 0.67, { cast: false }); // mancha
      box(b, M('#efe9dc'), 0.22, 0.42, 0.1, 0.4, 0.5, -0.7);            // nudo
      k.cuello.add(b); k.bandage = b;
      // piernas de hueso (se muestran al final)
      k.boneLegs = [];
      const boneM = M('#ece3cf', { roughness: 0.6 }), shoeM = M('#4a3a2a'), wrapM = M('#c9b79a', { roughness: 1 }), redM = M('#6e1d14', { roughness: 0.4 });
      for (const hip of [k.caderaIzq, k.caderaDer]) {
        const g = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 1.6, 10), boneM); shaft.position.y = -0.95; shaft.castShadow = true; g.add(shaft);
        for (const y of [-0.18, -1.72]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), boneM); kn.scale.set(1.15, 0.8, 1.0); kn.position.y = y; g.add(kn); }
        box(g, wrapM, 1.02, 0.32, 1.02, 0, -0.16, 0);                // venda en el muslo
        box(g, redM, 0.6, 0.12, 0.04, 0, -0.26, 0.52, { cast: false });
        box(g, shoeM, 1.0, 0.3, 1.05, 0, -1.85, 0.05);              // zapato
        hip.add(g); g.visible = false; k.boneLegs.push(g);
      }
      // trozo de carne en la mano de ella
      const meat = new THREE.Group();
      const mm = M('#7a3d1c', { roughness: 0.45 });
      const piece = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.1, 10), mm); piece.rotation.x = PI / 2; piece.position.set(0, -2.15, 0.35); meat.add(piece);
      C.novia.hombroDer.add(meat); C.novia.meat = meat;
      // cascos de los rescatistas
      for (const r of ['resc1', 'resc2']) {
        const h = new THREE.Group();
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 10, 0, PI * 2, 0, PI / 2), M('#f5c518', { roughness: 0.35 })); dome.position.y = 1.15; h.add(dome);
        box(h, M('#f5c518', { roughness: 0.35 }), 1.7, 0.08, 1.7, 0, 1.15, 0.05);
        box(h, M('#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 1.2 }), 0.3, 0.2, 0.1, 0, 1.45, 0.75, { cast: false });
        C[r].cuello.add(h); C[r].helmet = h;
      }
    }
    k.bandage.visible = false;
    for (const c of Object.values(C)) c.place(0, -50, 60);
    return { cave: false, night: 0, fire: 0, blanket: false, knife: false, sticks: 0, marks: 0, rope: false, helmets: false, spit: false, roast: false, carry: false, bite: false, pov: false, blind: 1, blur: 0, bones: false, bandageOff: 0, pulse: 0, dust: 0, key: null };
  },

  apply(W, { u, T, P, C, grade }) {
    const n = P.night || 0;
    grade.vignette.value = P.cave ? 0.45 : 0.25 + n * 0.2;
    // Día / noche
    W.sky.uniforms.night.value = n;
    W.stars.visible = W.moonBall.visible = n > 0.5; W.clouds.visible = n < 0.5;
    W.sun.intensity = 3.0 * (1 - n);
    W.moon.intensity = 0.9 * n;
    W.hemi.intensity = (P.cave ? 0.55 : 1.1) * (1 - n) + 0.22 * n;
    W.hemi.color.set(n > 0.5 ? '#7f8fc9' : '#eaf2ff');
    W.caveFill.intensity = P.cave ? 3.0 * (1 - n) + 0.4 * n : 0;
    if (n > 0.5) { W.fog.color.set('#0d1020'); W.fog.near = 30; W.fog.far = 160; } else { W.fog.color.set('#cfdbe6'); W.fog.near = 50; W.fog.far = 230; }

    // Fogata
    const f = P.fire || 0;
    W.flames.visible = f > 0.08;
    W.flames.children.forEach((m) => { const d = m.userData; const fl = 0.75 + 0.35 * Math.sin(T * d.f + d.p) + 0.15 * Math.sin(T * d.f * 2.3 + d.p); m.scale.set(d.w * f, d.h * f * fl, d.w * f); m.rotation.y = T * 2 + d.p; });
    const flick = 0.8 + 0.2 * Math.sin(T * 17) * Math.sin(T * 7.3 + 1);
    W.fireLight.intensity = (0.6 + f * 6) * flick * (P.cave || f > 0 ? 1 : 0);
    W.emberMat.emissiveIntensity = 0.6 + f * 1.2 + Math.sin(T * 5) * 0.2;

    W.blanket.visible = !!P.blanket;
    W.knife.visible = !!P.knife;
    W.sticks.visible = (P.sticks || 0) > 0;
    W.sticks.children.forEach((s, i) => (s.visible = i < Math.round(P.sticks * 12)));
    W.marks.forEach((m, i) => (m.visible = i < (P.marks || 0)));
    W.rope.visible = !!P.rope;
    W.spit.visible = !!P.spit || !!P.roast;
    W.roast.visible = !!P.roast || !!P.spit;
    W.roast.rotation.z = T * 0.8;

    // Polvo del golpe
    W.dust.forEach((d) => {
      d.visible = P.dust > 0;
      if (d.visible) { const a = P.dust; const r = 0.3 + a * 1.6 * d.userData.s; d.position.set(LAND[0] + Math.cos(d.userData.a) * r, 0.15 + a * 0.6, LAND[1] - 1 + Math.sin(d.userData.a) * r); d.scale.setScalar(0.6 + a * 2.2); d.material.opacity = 0.5 * (1 - a); }
    });

    // Novio: venda, piernas de hueso, cabeza oculta en los planos subjetivos
    const k = C.novio;
    if (k.bandage) {
      if (P.bandageOff > 0) { k.bandage.position.set(0, P.bandageOff * 0.9, -P.bandageOff * 0.4); k.bandage.rotation.x = -P.bandageOff * 0.9; }
      else { k.bandage.position.set(0, 0, 0); k.bandage.rotation.x = 0; }
      k.bandage.visible = k.bandage.visible && P.bandageOff < 0.98;
      k.boneLegs.forEach((g) => (g.visible = !!P.bones));
      k.piernaIzq.visible = k.piernaDer.visible = !P.bones;
      k.cuello.visible = !P.pov;
      C.novia.meat.visible = !!P.carry || !!P.bite;
      for (const r of ['resc1', 'resc2']) C[r].helmet.visible = !!P.helmets;
    }

    // Ceguera (subjetivo): casi negro, luego se aclara
    const b = P.pov ? P.blind : 1;
    const fade = clamp((T - 60.0) / 0.45);
    grade.tint.value.setRGB(b * (1 - fade), b * (1 - fade), b * (1 - fade));
    grade.desat.value = P.pov ? 0.5 * (P.blur || 0) : P.bones ? 0.25 : 0;
    grade.grain.value = P.pov ? 0.25 : 0;
    grade.redFlash.value = (P.pulse || 0) * 0.2;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
  },
};
