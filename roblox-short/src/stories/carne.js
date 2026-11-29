// Historia 6: "La carne asada" (misterio, 67.5 s). Casa con patio y parrilla, calle de vecinos, incendio nocturno.
// El audio ya trae sus efectos (pasos, puertas, latidos): no se añaden SFX sintéticos. Sin pantalla dividida.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, checkerTex, wallpaperTex, rugTex, wall, frame, curtains } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- voz y subtítulos
// Fragmentos medidos en audio/carne.mp3 (silencedetect -32 dB / 70 ms); los huecos con pasos, puertas y latidos se excluyen.
const CHUNKS = [
  [0.11, 1.21, 'Desde que era pequeño,'], [1.31, 1.78, 'me encantaba'], [1.86, 3.56, 'la carne asada que preparaba mi mamá.'],
  [3.94, 5.38, 'Pero había algo que nunca entendí.'],
  [5.78, 6.62, 'Cada vez que cocinaba,'], [6.81, 7.71, 'me pedía que invitara'], [7.82, 8.66, 'a todos los vecinos.'],
  [9.0, 11.89, '¿Para qué necesitábamos tanta gente, si yo podía comerme toda la carne?'],
  [12.35, 13.94, 'Un día se me ocurrió ponerlos a prueba.'],
  [14.76, 16.82, 'Salí de casa y fingí que había un incendio.'],
  [17.13, 17.58, '¡Ayuda!'], [17.8, 18.99, '¡Nuestra casa se está quemando!'],
  [19.18, 19.95, 'Los vecinos'], [20.22, 22.21, 'llegaron corriendo con cubetas de agua.'],
  [22.54, 24.86, 'Entonces pensé que había descubierto el secreto de mi mamá.'],
  [25.21, 27.61, 'Solo quería compartir su comida con verdaderos amigos.'],
  [27.94, 28.8, 'Pero esa misma noche'], [28.93, 30.12, 'ocurrió algo inesperado.'],
  [30.43, 33.13, 'Nuestra casa comenzó a incendiarse de verdad.'],
  [33.4, 34.0, '¡Auxilio!'], [34.19, 35.11, '¡Necesitamos ayuda!'],
  [36.21, 37.44, 'Corrí a buscar a los vecinos y'], [37.54, 38.95, 'todos regresaron para ayudarnos.'],
  [39.26, 40.51, 'Pero cuando entré a buscar a mi mamá,'], [40.74, 41.84, 'no estaba por ninguna parte.'],
  [42.59, 44.67, 'Revisé las habitaciones, la cocina y hasta el patio.'],
  [44.74, 45.03, 'Nada.'],
  [45.31, 45.68, 'De pronto,'], [46.06, 46.48, 'descubrí'], [46.69, 47.35, 'varios platos'], [47.42, 48.84, 'vacíos tirados en el suelo.'],
  [49.11, 49.66, 'Y junto a'], [49.93, 50.6, 'ellos había unas'], [50.82, 53.28, 'palabras que mi mamá no había terminado de escribir.'],
  [53.69, 54.87, 'Me quedé mirando aquel mensaje.'],
  [55.21, 55.67, 'Entonces'], [55.82, 56.18, 'recordé'], [56.3, 58.32, 'todas las veces que había invitado a los vecinos.'],
  [59.13, 60.33, 'Y finalmente comprendí por qué'], [60.44, 61.79, 'mi mamá siempre insistía tanto'], [61.9, 63.61, 'en compartir aquella carne asada.'],
  [64.46, 65.15, '¿Tú, que eres'], [65.22, 65.94, 'tan inteligente,'], [66.21, 67.25, 'sabes cuál era la verdad?'],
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
const KEY = { carne: '#ff9f43', asada: '#ff9f43', mamá: '#ffb3d9', vecinos: '#8be38b', incendio: '#ff5a3c', quemando: '#ff5a3c', incendiarse: '#ff5a3c', platos: '#ffd23f', vacíos: '#ffd23f', mensaje: '#ffd23f', verdad: '#ffd23f' };
const captions = WORDS.map((w) => ({ ...w, color: KEY[w.text] || '#ffffff' }));

// ---------------------------------------------------------------- texturas
function grassTex() {
  const rnd = mulberry32(5);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5aa04a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? '#4f9441' : '#69b257'; g.fillRect(rnd() * w, rnd() * h, 2, 5); }
  }, { repeat: true });
}
function asphaltTex() {
  const rnd = mulberry32(8);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  }, { repeat: true });
}
function pavingTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8f887c'; g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); }
  }, { repeat: true });
}
function steakTex() {
  return canvasTex(128, 96, (g, w, h) => {
    g.fillStyle = '#7a3b1c'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,190,140,0.25)'; g.fillRect(0, 0, w, 10);
    g.strokeStyle = '#2a120a'; g.lineWidth = 8;
    for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 30, 0); g.lineTo(i * 30 + 60, h); g.stroke(); }
  });
}
function noteTex() {
  // Lo que mamá no terminó de escribir
  return canvasTex(512, 400, (g, w, h) => {
    g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(80,120,200,0.45)'; g.lineWidth = 2;
    for (let y = 70; y < h; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,60,60,0.5)'; g.beginPath(); g.moveTo(52, 0); g.lineTo(52, h); g.stroke();
    g.fillStyle = '#1d1d2e'; g.font = 'bold 50px "Comic Sans MS", "Segoe Print", Arial'; g.textAlign = 'left';
    ['Hijo:', 'si algún día no hay', 'carne para los', 'vecin'].forEach((l, i) => g.fillText(l, 70 + (i === 3 ? 6 : 0), 58 + i * 62));
    // el trazo se escapa: no lo terminó
    g.strokeStyle = '#1d1d2e'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(232, 230); g.bezierCurveTo(270, 250, 300, 300, 380, 360); g.stroke();
    // manchas de salsa y huella
    g.fillStyle = 'rgba(120,30,20,0.55)'; g.beginPath(); g.arc(440, 80, 26, 0, PI * 2); g.fill(); g.beginPath(); g.arc(470, 115, 10, 0, PI * 2); g.fill();
  });
}

// ---------------------------------------------------------------- escenario
// Casa: x -6..6, z -5..3 (sala z -1..3, cuarto x -6..0 z -5..-1, cocina x 0..6 z -5..-1)
// Patio trasero z -5..-12 (parrilla y mesa) · Jardín delantero z 3..7.5 · Calle z 9..15 · Casas de los vecinos en z = 19
const H = 2.9;
const GRILL = [2.5, -7.3];
const TABLE = [-2, -8];
const FRONT_DOOR = [-0.6, 0.6];
const NOTE = [-3.9, 0.15];          // la nota y los platos en el comedor de la sala
const NB_DOORS = [[-9, 17.1], [0, 17.1], [9, 17.1]];

function makeHouse(scene, colliders, x, z, ry, w, d, h, wallCol, roofCol, rnd, lit) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const plaster = (len, hh) => texMat(wallpaperTex(wallCol, new THREE.Color(wallCol).multiplyScalar(0.92).getStyle(), 'stripes'), len / 2, hh / 2, { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [plaster(d, h), plaster(d, h), M(wallCol), M(wallCol), plaster(w, h), plaster(w, h)]);
  body.position.y = h / 2; body.castShadow = body.receiveShadow = true; body.userData.solid = 'casa'; colliders.push(body); g.add(body);
  const roofM = M(roofCol, { roughness: 0.7 });
  const slope = Math.hypot(w / 2 + 0.3, 1.1);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.16, d + 0.5), roofM);
    r.position.set(s * (w / 4 + 0.08), h + 0.55, 0); r.rotation.z = -s * Math.atan2(1.1, w / 2 + 0.3);
    r.castShadow = r.receiveShadow = true; g.add(r);
  }
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(0, 1.05); gable.closePath();
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M(wallCol)); gm.position.set(0, h, s * d / 2); if (s < 0) gm.rotation.y = PI; g.add(gm); }
  box(g, M('#8a5a44'), 0.45, 0.9, 0.45, w * 0.25, h + 0.9, -d * 0.2);
  box(g, M('#6b3e22', { roughness: 0.6 }), 0.9, 1.8, 0.08, 0, 0.9, d / 2 + 0.02);
  box(g, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.08, 0.08, 0.3, 0.9, d / 2 + 0.08);
  box(g, M('#9a958c'), 1.4, 0.12, 0.7, 0, 0.06, d / 2 + 0.35, { cast: false }); // escalón
  const glass = new THREE.MeshStandardMaterial({ color: '#9fd0ff', roughness: 0.1, metalness: 0.2, emissive: '#ffcf8a', emissiveIntensity: 0 });
  lit.push(glass);
  for (const wx of [-w * 0.3, w * 0.3]) {
    box(g, glass, 0.8, 0.8, 0.05, wx, h * 0.6, d / 2 + 0.02);
    box(g, M('#ffffff'), 0.88, 0.07, 0.1, wx, h * 0.6 - 0.43, d / 2 + 0.05);
    box(g, M('#ffffff'), 0.05, 0.8, 0.08, wx, h * 0.6, d / 2 + 0.04);
    box(g, M(roofCol), 0.3, 0.84, 0.04, wx - 0.57, h * 0.6, d / 2 + 0.04); box(g, M(roofCol), 0.3, 0.84, 0.04, wx + 0.57, h * 0.6, d / 2 + 0.04);
    box(g, M('#7a5232'), 0.8, 0.14, 0.2, wx, h * 0.6 - 0.53, d / 2 + 0.12);
    for (let i = 0; i < 4; i++) box(g, M(['#e74c3c', '#f1c40f', '#ff7eb6', '#ffffff'][(i + Math.floor(rnd() * 4)) % 4]), 0.1, 0.1, 0.1, wx - 0.26 + i * 0.17, h * 0.6 - 0.41, d / 2 + 0.14, { cast: false });
  }
  return g;
}

/** Llamas: conos aditivos que titilan. */
const flameMats = {
  outer: new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  mid: new THREE.MeshBasicMaterial({ color: '#ff9a2a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  core: new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
};
const FLAME_GEO = new THREE.ConeGeometry(1, 1, 7, 1, true); FLAME_GEO.translate(0, 0.5, 0);
function fireSpot(scene, x, y, z, size, rnd, list, onset) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const n = 5 + Math.floor(size * 4);
  for (let i = 0; i < n; i++) {
    const k = rnd();
    const mat = k < 0.4 ? flameMats.outer : k < 0.75 ? flameMats.mid : flameMats.core;
    const f = new THREE.Mesh(FLAME_GEO, mat);
    const r = mat === flameMats.core ? 0.5 : 1;
    f.userData = { dx: (rnd() - 0.5) * size * 0.9, dz: (rnd() - 0.5) * size * 0.5, w: (0.12 + rnd() * 0.12) * size * r, h: (0.5 + rnd() * 0.6) * size * r, f: 6 + rnd() * 8, p: rnd() * 10 };
    f.position.set(f.userData.dx, 0, f.userData.dz);
    g.add(f);
  }
  g.userData.onset = onset; list.push(g);
  return g;
}

function build(scene) {
  const colliders = [];
  const W = { colliders, flames: [], lit: [] };
  const rnd = mulberry32(61);
  const L = { label: 'mueble', colliders };

  // Cielo día/noche
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { night: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float night; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 lo = mix(vec3(1.0,0.86,0.66), vec3(0.09,0.08,0.16), night), hi = mix(vec3(0.38,0.62,0.95), vec3(0.01,0.015,0.05), night);
      gl_FragColor = vec4(mix(lo, hi, pow(h, 0.6)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  const sp = [];
  for (let i = 0; i < 700; i++) { const a = rnd() * PI * 2, e = 0.1 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })); scene.add(W.stars);
  W.moonBall = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16), new THREE.MeshBasicMaterial({ color: '#eef2ff', fog: false })); W.moonBall.position.set(80, 110, 240); scene.add(W.moonBall);
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  const cm = M('#ffffff', { roughness: 1 });
  for (let i = 0; i < 12; i++) { const c = new THREE.Group(); const a = rnd() * PI * 2, r = 70 + rnd() * 70; c.position.set(Math.cos(a) * r, 28 + rnd() * 12, Math.sin(a) * r); for (let k = 0; k < 4; k++) box(c, cm, 6 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false }); W.clouds.add(c); }
  scene.fog = new THREE.Fog('#f2dcc0', 40, 160);
  W.fog = scene.fog;

  W.hemi = new THREE.HemisphereLight('#fff1dc', '#6b8a5a', 1.2); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#ffe2b8', 3.0);
  W.sun.position.set(-16, 20, 14); W.sun.target.position.set(0, 0, 2);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03; W.sun.shadow.radius = 3;
  scene.add(W.sun, W.sun.target);

  // Suelos exteriores
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, texMat(pavingTex(), 18, 1.5, { roughness: 0.85 }), 60, 0.06, 1.6, 0, 0.03, 8.3, { cast: false });
  box(scene, texMat(pavingTex(), 18, 1.5, { roughness: 0.85 }), 60, 0.06, 1.6, 0, 0.03, 15.8, { cast: false });
  box(scene, texMat(asphaltTex(), 30, 3, { roughness: 0.9 }), 60, 0.04, 6, 0, 0.02, 12, { cast: false });
  for (let x = -28; x < 28; x += 3) box(scene, M('#f2e9c9', { roughness: 0.6 }), 1.4, 0.01, 0.15, x, 0.045, 12, { cast: false });
  box(scene, texMat(pavingTex(), 1, 3, { roughness: 0.85 }), 1.3, 0.05, 4.5, 0, 0.025, 5.3, { cast: false }); // caminito a la puerta
  // buzón y arbustos del frente
  box(scene, M('#6b4a30'), 0.1, 1.0, 0.1, 2.2, 0.5, 7.2); box(scene, M('#c0392b', { roughness: 0.4 }), 0.35, 0.3, 0.5, 2.2, 1.1, 7.2);
  for (const x of [-4.5, -2.8, 2.8, 4.5]) box(scene, M('#3f8a3a'), 1.2, 0.7, 0.7, x, 0.35, 3.6);

  // ------------------------------------------------ casa del niño
  const wp = {
    sala: (w, h) => texMat(wallpaperTex('#e9d9b8', '#cdb48a', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    cuarto: (w, h) => texMat(wallpaperTex('#bcd3ea', '#f3e9a6', 'stars'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    cocina: (w, h) => texMat(wallpaperTex('#eef0e4', '#cfd8b8', 'stripes'), w / 1.2, h / 1.2, { roughness: 0.9 }),
    out: () => M('#f0d7b2', { roughness: 0.92 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  const WIN = (a, b) => ({ a, b, y0: 1.0, y1: 2.05 });
  wall(scene, 'x', 3, -6, 6, opt(wp.out, wp.sala, [WIN(-4.0, -2.6), { a: FRONT_DOOR[0], b: FRONT_DOOR[1], y0: 0, y1: 2.15 }, WIN(2.6, 4.0)]));
  wall(scene, 'x', -5, -6, 6, opt(wp.cocina, wp.out, [{ a: 4.0, b: 5.0, y0: 0, y1: 2.15 }, WIN(1.4, 2.8), WIN(-3.6, -2.4)]));
  wall(scene, 'x', -1, -6, 0, opt(wp.sala, wp.cuarto, [{ a: -2.1, b: -1.1, y0: 0, y1: 2.15 }]));
  wall(scene, 'x', -1, 0, 6, opt(wp.sala, wp.cocina, [{ a: 1.0, b: 2.0, y0: 0, y1: 2.15 }]));
  wall(scene, 'z', 0, -5, -1, opt(wp.cocina, wp.cuarto));
  wall(scene, 'z', -6, -5, 3, opt(wp.sala, wp.out));
  wall(scene, 'z', 6, -5, 3, opt(wp.out, wp.sala));
  // suelos
  box(scene, texMat(woodTex('#a87c55', 4), 7.5, 2.5, { roughness: 0.6 }), 12, 0.1, 4, 0, -0.03, 1, { cast: false });
  box(scene, texMat(woodTex('#9b6b43', 3), 3.7, 2.5, { roughness: 0.6 }), 6, 0.1, 4, -3, -0.03, -3, { cast: false });
  box(scene, texMat(checkerTex(), 3, 2, { roughness: 0.45 }), 6, 0.1, 4, 3, -0.03, -3, { cast: false });
  // techo interior y tejado
  W.ceiling = box(scene, M('#efe9de', { roughness: 0.95 }), 12.4, 0.12, 8.4, 0, H + 0.06, -1);
  const roofM = M('#8e3b2f', { roughness: 0.7 });
  for (const s of [-1, 1]) { const r = box(scene, roofM, 13.2, 0.18, 5.0, 0, H + 0.95, -1 + s * 2.15); r.rotation.x = s * 0.42; }
  const gable = new THREE.Shape(); gable.moveTo(-4.3, 0); gable.lineTo(4.3, 0); gable.lineTo(0, 1.85); gable.closePath();
  for (const x of [-6.02, 6.02]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M('#f0d7b2')); gm.rotation.y = x < 0 ? -PI / 2 : PI / 2; gm.position.set(x, H, -1); scene.add(gm); }
  // vidrios de las ventanas (brillan con el fuego por dentro)
  W.winGlass = new THREE.MeshStandardMaterial({ color: '#a9c4e6', transparent: true, opacity: 0.18, roughness: 0.05, emissive: '#ff7a2a', emissiveIntensity: 0 });
  for (const [a, b, z] of [[-4.0, -2.6, 3], [2.6, 4.0, 3], [1.4, 2.8, -5], [-3.6, -2.4, -5]]) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 1.05), W.winGlass); gl.position.set((a + b) / 2, 1.525, z); scene.add(gl);
    box(scene, M('#f3efe6'), b - a, 0.05, 0.08, (a + b) / 2, 1.525, z); box(scene, M('#f3efe6'), 0.05, 1.05, 0.08, (a + b) / 2, 1.525, z);
  }
  // cortinas de la sala (arden primero)
  curtains(scene, -3.3, 1.65, 2.85, PI, 1.4, 1.6, '#b5523b');
  curtains(scene, 3.3, 1.65, 2.85, PI, 1.4, 1.6, '#b5523b');
  // puerta principal abierta hacia dentro
  W.frontDoor = new THREE.Group(); W.frontDoor.position.set(FRONT_DOOR[0], 0, 2.93); scene.add(W.frontDoor);
  box(W.frontDoor, M('#7a4422', { roughness: 0.55 }), 1.2, 2.13, 0.06, 0.6, 1.07, 0);
  W.frontDoor.rotation.y = 1.6;
  box(scene, M('#9a958c'), 1.8, 0.14, 0.9, 0, 0.07, 3.5, { cast: false }); // escalón
  // lámpara de techo de la sala
  W.roomLight = new THREE.PointLight('#ffe2b5', 0, 12, 1.2); W.roomLight.position.set(0, 2.6, 1); scene.add(W.roomLight);

  // sala: sofá, tele, alfombra, comedor con la nota
  box(scene, texMat(rugTex('#7d2e2e', '#3f2a22', '#d9b36c'), 1, 1, { roughness: 1 }), 3.4, 0.012, 2.2, 2.6, 0.006, 1.2, { cast: false });
  const sofa = M('#5a6f8f', { roughness: 0.9 });
  box(scene, sofa, 2.4, 0.45, 0.9, 3.0, 0.32, -0.45, L); box(scene, sofa, 2.4, 0.6, 0.25, 3.0, 0.75, -0.8); box(scene, sofa, 0.25, 0.65, 0.9, 1.75, 0.45, -0.45); box(scene, sofa, 0.25, 0.65, 0.9, 4.25, 0.45, -0.45);
  box(scene, M('#3b2a1e'), 1.6, 0.5, 0.45, 3.0, 0.25, 2.55, L); box(scene, M('#111', { roughness: 0.2 }), 1.4, 0.8, 0.06, 3.0, 0.95, 2.6);
  box(scene, M('#6b4a30', { roughness: 0.5 }), 0.8, 0.05, 0.6, 2.6, 0.42, 1.2); for (const [dx, dz] of [[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]]) box(scene, M('#6b4a30'), 0.05, 0.4, 0.05, 2.6 + dx, 0.2, 1.2 + dz);
  // mesa del comedor volcada y sillas caídas (desorden)
  const tw = M('#7a5232', { roughness: 0.5 });
  W.diningTable = new THREE.Group(); W.diningTable.position.set(-4.5, 0, 2.1); scene.add(W.diningTable);
  box(W.diningTable, tw, 1.4, 0.06, 0.9, 0, 0.76, 0, L);
  for (const [dx, dz] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) box(W.diningTable, tw, 0.06, 0.74, 0.06, dx, 0.37, dz);
  for (const [x, z, ry, fall] of [[-5.2, 0.9, 0.3, 1], [-5.3, 2.4, -0.8, 0]]) {
    const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch);
    if (fall) { ch.rotation.z = PI / 2; ch.position.y = 0.22; }
    box(ch, M('#8c5f3a'), 0.42, 0.05, 0.42, 0, 0.46, 0); box(ch, M('#8c5f3a'), 0.42, 0.5, 0.05, 0, 0.73, -0.19);
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(ch, M('#6d4a2e'), 0.04, 0.46, 0.04, dx, 0.23, dz);
  }
  frame(scene, -5.92, 1.7, 0.6, PI / 2, 0.7, 0.55, (g, w, h) => { g.fillStyle = '#f2e4cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b892'; g.fillRect(40, 70, 70, 70); g.fillRect(140, 100, 50, 50); g.fillStyle = '#2b1a12'; g.fillRect(36, 50, 78, 26); g.fillStyle = '#7d2d4a'; g.fillRect(40, 140, 70, 110); g.fillStyle = '#3a5f9a'; g.fillRect(140, 150, 50, 100); });
  // platos vacíos tirados + la nota sin terminar + lápiz
  W.mess = new THREE.Group(); scene.add(W.mess);
  const plateM = M('#f4f2ec', { roughness: 0.35 });
  const sauce = new THREE.MeshStandardMaterial({ color: '#6e1d12', roughness: 0.3, transparent: true, opacity: 0.85 });
  for (const [x, z, tilt, r] of [[-4.6, 0.5, 0, 0.17], [-4.0, 0.75, 0.12, 0.16], [-3.4, 0.3, 0, 0.16], [-4.85, -0.05, 0.25, 0.15], [-3.2, -0.25, 0, 0.15], [-4.3, -0.4, 0, 0.17]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.025, 28), plateM); p.position.set(x, 0.03 + tilt * 0.12, z); p.rotation.z = tilt; p.castShadow = true; W.mess.add(p);
    const s = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 16), sauce); s.rotation.x = -PI / 2; s.position.set(x + 0.02, 0.046 + tilt * 0.12, z - 0.02); s.rotation.y = tilt; W.mess.add(s);
  }
  for (const [x, z, r] of [[-3.75, 0.05, 0.12], [-4.5, 0.15, 0.08], [-3.0, 0.55, 0.07]]) { const s = new THREE.Mesh(new THREE.CircleGeometry(r, 16), sauce); s.rotation.x = -PI / 2; s.position.set(x, 0.022, z); W.mess.add(s); }
  const fork = M('#c8ccd0', { metalness: 0.9, roughness: 0.2 });
  box(W.mess, fork, 0.02, 0.01, 0.22, -3.55, 0.025, 0.45).rotation.y = 0.7;
  box(W.mess, fork, 0.02, 0.01, 0.2, -4.7, 0.025, -0.3).rotation.y = -0.4;
  W.note = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.9 }));
  W.note.rotation.x = -PI / 2; W.note.rotation.z = 0.12; W.note.position.set(NOTE[0], 0.03, NOTE[1]); W.mess.add(W.note);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), M('#f1c40f')); pencil.rotation.set(PI / 2, 0, 1.1); pencil.position.set(NOTE[0] + 0.3, 0.035, NOTE[1] + 0.12); W.mess.add(pencil);

  // cuarto de mamá: cama vacía y deshecha
  const mw = M('#5a3b2a', { roughness: 0.5 });
  box(scene, mw, 2.0, 0.32, 1.6, -4.6, 0.16, -3.6, { label: 'cama', colliders });
  box(scene, mw, 0.12, 1.1, 1.7, -5.65, 0.55, -3.6);
  box(scene, M('#f5f3ee'), 1.9, 0.18, 1.5, -4.6, 0.41, -3.6);
  const blanket = box(scene, M('#8e5a7a', { roughness: 0.95 }), 1.2, 0.12, 1.5, -4.0, 0.52, -3.4); blanket.rotation.z = 0.08; blanket.rotation.y = 0.3;
  box(scene, M('#ffffff'), 0.36, 0.14, 0.6, -5.3, 0.56, -3.6);
  box(scene, M('#6d4c35', { roughness: 0.6 }), 1.4, 2.0, 0.6, -1.3, 1.0, -4.6, L);
  box(scene, texMat(rugTex('#c9a0a6', '#7a4b6b', '#f3e1d3'), 1, 1, { roughness: 1 }), 1.6, 0.012, 1.4, -2.6, 0.006, -2.6, { cast: false });

  // cocina
  const cab = M('#f4f1ea', { roughness: 0.55 }), top = M('#3c3f44', { roughness: 0.25, metalness: 0.1 });
  box(scene, cab, 3.6, 0.86, 0.62, 2.1, 0.43, -4.62, L); box(scene, top, 3.7, 0.05, 0.66, 2.1, 0.885, -4.6);
  box(scene, cab, 0.62, 0.86, 2.4, 5.62, 0.43, -2.4, L); box(scene, top, 0.66, 0.05, 2.5, 5.6, 0.885, -2.4);
  box(scene, M('#2b2d31', { roughness: 0.3 }), 0.58, 0.03, 0.7, 5.6, 0.92, -2.0);
  box(scene, M('#eef1f3', { roughness: 0.3, metalness: 0.15 }), 0.8, 1.9, 0.7, 0.6, 0.95, -4.55, { label: 'refri', colliders });
  box(scene, M('#9aa0a6', { metalness: 0.8, roughness: 0.25 }), 0.7, 0.04, 0.42, 2.1, 0.9, -4.6);
  box(scene, M('#7a5232'), 1.0, 0.05, 0.7, 3.0, 0.76, -2.6, L); for (const [dx, dz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) box(scene, M('#7a5232'), 0.05, 0.74, 0.05, 3.0 + dx, 0.37, -2.6 + dz);

  // ------------------------------------------------ patio trasero
  box(scene, texMat(pavingTex(), 3, 2, { roughness: 0.85 }), 7, 0.05, 3.2, 0, 0.025, -6.6, { cast: false });
  const fenceM = M('#c8a27a', { roughness: 0.8 });
  for (let x = -7; x <= 7; x += 0.35) box(scene, fenceM, 0.22, 1.5, 0.06, x, 0.75, -12);
  for (let z = -12; z <= -5; z += 0.35) { box(scene, fenceM, 0.06, 1.5, 0.22, -7, 0.75, z); box(scene, fenceM, 0.06, 1.5, 0.22, 7, 0.75, z); }
  for (const y of [0.4, 1.2]) { box(scene, fenceM, 14, 0.1, 0.05, 0, y, -11.96); box(scene, fenceM, 0.05, 0.1, 7, -6.96, y, -8.5); box(scene, fenceM, 0.05, 0.1, 7, 6.96, y, -8.5); }
  // árbol del patio
  box(scene, M('#7a5232'), 0.5, 3.2, 0.5, -5.5, 1.6, -10.6); box(scene, M('#4e9a3c'), 3, 2.2, 3, -5.5, 3.9, -10.6); box(scene, M('#5fb04a'), 2, 1.5, 2, -5.2, 5.2, -10.8);
  // mesa de picnic
  const pw = M('#a0703f', { roughness: 0.7 });
  box(scene, pw, 3.0, 0.08, 1.0, TABLE[0], 0.76, TABLE[1], L);
  for (const dx of [-1.2, 1.2]) { box(scene, pw, 0.08, 0.76, 0.08, TABLE[0] + dx, 0.38, TABLE[1] - 0.3); box(scene, pw, 0.08, 0.76, 0.08, TABLE[0] + dx, 0.38, TABLE[1] + 0.3); }
  for (const dz of [-0.72, 0.72]) { box(scene, pw, 3.0, 0.06, 0.3, TABLE[0], 0.45, TABLE[1] + dz); for (const dx of [-1.2, 1.2]) box(scene, pw, 0.06, 0.42, 0.06, TABLE[0] + dx, 0.21, TABLE[1] + dz); }
  // mantel de cuadros
  box(scene, texMat(checkerTex('#ffffff', '#d33a2c'), 6, 2, { roughness: 0.9 }), 3.05, 0.01, 1.05, TABLE[0], 0.805, TABLE[1], { cast: false });
  // platos con carne, bandeja, vasos (comida en la mesa)
  W.food = new THREE.Group(); scene.add(W.food);
  const steakM = new THREE.MeshStandardMaterial({ map: steakTex(), roughness: 0.5 });
  W.platePos = [];
  for (const dx of [-1.05, 0, 1.05]) for (const dz of [-0.28, 0.28]) {
    const x = TABLE[0] + dx, z = TABLE[1] + dz;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.025, 24), plateM); p.position.set(x, 0.825, z); W.food.add(p);
    const s = box(W.food, steakM, 0.18, 0.04, 0.12, x, 0.855, z); s.rotation.y = rnd();
    W.platePos.push(s);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.13, 12), M(['#e74c3c', '#3498db', '#f1c40f'][Math.floor(rnd() * 3)], { roughness: 0.4 })); cup.position.set(x + 0.22, 0.875, z); W.food.add(cup);
  }
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 28), M('#c8ccd0', { metalness: 0.7, roughness: 0.3 })); tray.position.set(TABLE[0] - 0.5, 0.83, TABLE[1]); W.food.add(tray);
  for (let i = 0; i < 5; i++) { const s = box(W.food, steakM, 0.2, 0.045, 0.13, TABLE[0] - 0.5 + (rnd() - 0.5) * 0.25, 0.86 + i * 0.03, TABLE[1] + (rnd() - 0.5) * 0.2); s.rotation.y = rnd() * 3; }
  // parrilla de barril
  const grillM = M('#1f2124', { roughness: 0.45, metalness: 0.6 });
  box(scene, grillM, 1.3, 0.45, 0.7, GRILL[0], 0.78, GRILL[1], { label: 'parrilla', colliders });
  for (const dx of [-0.55, 0.55]) for (const dz of [-0.28, 0.28]) box(scene, grillM, 0.06, 0.6, 0.06, GRILL[0] + dx, 0.3, GRILL[1] + dz);
  box(scene, grillM, 1.3, 0.05, 0.08, GRILL[0], 1.12, GRILL[1] - 0.38); // tapa abierta
  box(scene, grillM, 1.3, 0.4, 0.05, GRILL[0], 1.32, GRILL[1] - 0.41);
  box(scene, M('#8a6a4a'), 0.6, 0.04, 0.5, GRILL[0] + 0.95, 0.95, GRILL[1]); // repisa lateral
  W.coalMat = new THREE.MeshStandardMaterial({ color: '#3a1a0a', emissive: '#ff5a10', emissiveIntensity: 1.6, roughness: 0.9 });
  for (let i = 0; i < 14; i++) box(scene, W.coalMat, 0.12, 0.08, 0.1, GRILL[0] - 0.5 + rnd() * 1.0, 0.98, GRILL[1] - 0.22 + rnd() * 0.44, { cast: false });
  const grate = M('#555', { metalness: 0.8, roughness: 0.4 });
  for (let i = 0; i < 9; i++) box(scene, grate, 0.02, 0.02, 0.66, GRILL[0] - 0.56 + i * 0.14, 1.02, GRILL[1], { cast: false });
  W.grillMeat = new THREE.Group(); scene.add(W.grillMeat);
  for (const [dx, dz] of [[-0.38, -0.12], [-0.05, 0.14], [0.3, -0.1], [-0.25, 0.18], [0.38, 0.17]]) { const s = box(W.grillMeat, steakM, 0.26, 0.05, 0.17, GRILL[0] + dx, 1.055, GRILL[1] + dz); s.rotation.y = rnd() * 0.6; }
  W.grillLight = new THREE.PointLight('#ff7a2a', 0, 3, 1.6); W.grillLight.position.set(GRILL[0], 1.25, GRILL[1]); scene.add(W.grillLight);
  // humo de la parrilla
  W.smokePuffs = [];
  const smokeM = new THREE.MeshStandardMaterial({ color: '#d8d4cf', transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), smokeM.clone()); s.userData = { p: i / 14, dx: (rnd() - 0.5) * 0.6, dz: (rnd() - 0.5) * 0.3 }; scene.add(s); W.smokePuffs.push(s); }
  // banderines del patio
  const flagCols = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
  for (let i = 0; i < 20; i++) { const x = -6 + i * 0.62, sag = -Math.sin((i / 19) * PI) * 0.5; const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 3), M(flagCols[i % 5], { roughness: 0.8, side: THREE.DoubleSide })); f.rotation.x = PI; f.position.set(x, 2.55 + sag, -6.0); scene.add(f); }

  // ------------------------------------------------ calle y casas de los vecinos
  const palette = [['#bfe3f2', '#2c3e50'], ['#f7c6c7', '#8e44ad'], ['#d9f2c4', '#27ae60'], ['#fff1b8', '#d35400'], ['#e6d3f5', '#34495e']];
  for (const [i, [x, z, ry]] of [[-9, 19, PI], [0, 19, PI], [9, 19, PI], [-14, -1, PI / 2], [14, -1, -PI / 2]].entries()) {
    const [wc, rc] = palette[i]; makeHouse(scene, colliders, x, z, ry, 4.6, 3.8, 3.3, wc, rc, rnd, W.lit);
  }
  for (const [x, z, s] of [[-18, 10, 1.2], [18, 10, 1], [-5, 21, 1.1], [5, 22, 1.3], [-16, -9, 1], [15, -12, 1.1]]) {
    box(scene, M('#7a5232'), 0.5 * s, 3 * s, 0.5 * s, x, 1.5 * s, z); box(scene, M('#4e9a3c'), 2.6 * s, 2.0 * s, 2.6 * s, x, 3.6 * s, z); box(scene, M('#5fb04a'), 1.8 * s, 1.4 * s, 1.8 * s, x + 0.3, 4.9 * s, z - 0.2);
  }
  // farolas
  W.streetLamps = [];
  for (const x of [-6, 6]) {
    box(scene, M('#2b2d31', { metalness: 0.5 }), 0.12, 4, 0.12, x, 2, 9.3);
    const bulbM = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf70', emissiveIntensity: 0 }); box(scene, bulbM, 0.4, 0.2, 0.4, x, 4.05, 9.3, { cast: false });
    const l = new THREE.PointLight('#ffcf8a', 0, 12, 1.4); l.position.set(x, 3.8, 9.3); scene.add(l); W.streetLamps.push([l, bulbM]);
  }

  // ------------------------------------------------ fuego (de noche)
  const fr = mulberry32(77);
  const T_F = at('Nuestra', 2);
  // dentro: cortinas y alrededores de las ventanas de la sala
  fireSpot(scene, -3.3, 0.9, 2.75, 1.0, fr, W.flames, at('ocurrió', 2));
  fireSpot(scene, -4.6, 0.0, 2.7, 0.9, fr, W.flames, T_F);
  fireSpot(scene, 3.3, 0.9, 2.75, 1.0, fr, W.flames, T_F + 0.6);
  fireSpot(scene, 4.8, 0.0, 2.6, 0.9, fr, W.flames, T_F + 1.0);
  fireSpot(scene, -5.6, 0.0, 1.8, 0.8, fr, W.flames, T_F + 1.2);
  // fuera: sale por las ventanas y por el tejado
  for (const x of [-3.3, 3.3]) fireSpot(scene, x, 1.85, 3.25, 1.1, fr, W.flames, T_F + 0.4);
  for (const x of [-4.5, -1.8, 1.2, 3.8]) fireSpot(scene, x, H + 1.1, 1.7, 1.4, fr, W.flames, T_F + 0.8);
  W.fireLights = [];
  for (const [x, y, z, i] of [[-3.3, 1.4, 2.2, 9], [3.3, 1.4, 2.2, 9], [0, 1.6, 0.5, 4], [0, 2.4, 5.2, 14], [0, 5.0, 1.5, 22]]) {
    const l = new THREE.PointLight('#ff7a2a', 0, 14, 1.5); l.position.set(x, y, z); l.userData.base = i; scene.add(l); W.fireLights.push(l);
  }
  W.fireLights[3].castShadow = true; W.fireLights[3].shadow.mapSize.set(1024, 1024);
  // columna de humo
  W.smokeCol = [];
  const darkSmoke = new THREE.MeshStandardMaterial({ color: '#2a2624', transparent: true, opacity: 0.55, depthWrite: false, roughness: 1 });
  for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), darkSmoke.clone()); s.userData = { p: i / 26, dx: (fr() - 0.5) * 7, dz: (fr() - 0.5) * 3 }; scene.add(s); W.smokeCol.push(s); }
  // salpicaduras de agua de las cubetas
  W.water = [];
  const waterM = new THREE.MeshStandardMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.75, roughness: 0.1, emissive: '#2a6a9a', emissiveIntensity: 0.4 });
  for (let i = 0; i < 36; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), waterM); d.visible = false; scene.add(d); W.water.push(d); }

  W.moon = new THREE.DirectionalLight('#9fb4ff', 0);
  W.moon.position.set(12, 22, 18); W.moon.target.position.set(0, 0, 2); scene.add(W.moon, W.moon.target);
  W.key = new THREE.PointLight('#ffd2b0', 0, 4, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'hijo', height: 1.2, skin: '#f1c9a5', shirt: '#4caf50', pants: '#3b5998', shoes: '#e9e9ef', hair: '#3a2516', hairStyle: 'curly' },
  { name: 'mama', height: 1.85, skin: '#e8b892', shirt: '#d9534f', pants: '#5b4a7a', shoes: '#efe2ef', hair: '#2b1a12', hairStyle: 'bun' },
  { name: 'beto', height: 2.35, skin: '#d9a07a', shirt: '#e67e22', pants: '#4b4b4b', shoes: '#2b2b2b', hair: '#6b6b6b', hairStyle: 'curly' },
  { name: 'rosa', height: 2.1, skin: '#f0c8a0', shirt: '#9b59b6', pants: '#34495e', shoes: '#f5f5f5', hair: '#c47a2c', hairStyle: 'long' },
  { name: 'pepe', height: 2.25, skin: '#b9825c', shirt: '#2980b9', pants: '#2c3e50', shoes: '#1a1a1a', hair: '#1c1c1c', hairStyle: 'curly' },
  { name: 'lupe', height: 2.05, skin: '#e8b892', shirt: '#16a085', pants: '#5d4037', shoes: '#efe2ef', hair: '#e8e8e8', hairStyle: 'bun' },
  { name: 'nina', height: 1.3, skin: '#f1c9a5', shirt: '#ff7eb6', pants: '#6c5ce7', shoes: '#ffffff', hair: '#e0b04a', hairStyle: 'long' },
];
const NB = ['beto', 'rosa', 'pepe', 'lupe', 'nina'];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
const chew = (c, t, k = 1) => { c.lookDown(0.12 + Math.max(0, Math.sin(t * 9 + c.height * 7)) * 0.12 * k); };
const FACE = (c) => c.height * 0.87; // altura de la cara de pie

/** La carne asada en el patio (de día). Vecinos en la mesa, mamá en la parrilla. */
const SEATS = { beto: [-3.05, -8.72], rosa: [-2.0, -8.72], pepe: [-0.95, -8.72], lupe: [-3.05, -7.28], hijo: [-0.95, -7.28] };
function asada(C, P, t, { creepy = false, eat = true, momScared = false } = {}) {
  only(C, ['hijo', 'mama', ...NB]);
  for (const n of ['beto', 'rosa', 'pepe', 'lupe']) {
    const [x, z] = SEATS[n]; const c = C[n]; seat(c, x, 0.48, z, x, TABLE[1]);
    c.brazos(-0.75 + Math.sin(t * 8 + x) * 0.2, -0.6); if (eat) chew(c, t); c.expression = creepy ? 'creepy' : 'smile';
  }
  const [hx, hz] = SEATS.hijo; seat(C.hijo, hx, 0.48, hz, hx, TABLE[1]); C.hijo.brazos(-0.5, -0.5);
  C.nina.place(-0.05, 0, -8.0, -2, -8.0); C.nina.brazos(-0.7, -0.4); if (eat) chew(C.nina, t); C.nina.expression = creepy ? 'creepy' : 'smile';
  const m = C.mama; m.place(GRILL[0], 0, GRILL[1] - 0.78, GRILL[0], GRILL[1]); m.brazos(-0.4, -0.95 + Math.sin(t * 5) * 0.25); m.lookDown(0.25);
  m.expression = momScared ? 'scared' : 'smile';
  P.spatula = true; P.food = true;
}

const SEPIA = () => 0.5;
const MEMORY = () => 0.18; // recuerdo cálido de la infancia

const SHOTS = [
  // ---------------- la carne asada de mamá (recuerdo)
  { t: 0.0, word: 'Desde', subject: [GRILL[0], 1.06, GRILL[1]], desc: 'Primer plano: la carne chisporrotea en la parrilla, humo y brasas', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); },
    cam: { from: { pos: [GRILL[0] - 0.2, 1.5, GRILL[1] + 0.95], look: [GRILL[0], 1.04, GRILL[1]] }, to: { pos: [GRILL[0] - 0.05, 1.38, GRILL[1] + 0.72], look: [GRILL[0], 1.05, GRILL[1]] }, ease: easeInOut } },
  { t: at('encantaba'), word: 'encantaba', subject: 'hijo', desc: 'El niño en la mesa, feliz, esperando su carne', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); only(C, ['hijo', 'mama']); C.hijo.expression = 'smile'; C.hijo.turnHead(0.35); },
    cam: { from: { pos: [-0.75, 1.15, -8.35], look: [-0.95, 1.02, -7.28] }, to: { pos: [-0.85, 1.12, -8.2], look: [-0.95, 1.02, -7.28] }, ease: easeInOut } },
  { t: at('preparaba'), word: 'preparaba', subject: 'mama', desc: 'Mamá voltea la carne con la espátula, sonriendo', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); only(C, ['mama']); },
    cam: { from: { pos: [GRILL[0] + 0.6, 1.45, GRILL[1] + 1.4], look: [GRILL[0], 1.3, GRILL[1] - 0.6] }, to: { pos: [GRILL[0] + 0.4, 1.42, GRILL[1] + 1.2], look: [GRILL[0], 1.35, GRILL[1] - 0.7] }, ease: easeInOut } },
  { t: at('Pero'), word: 'Pero', subject: 'hijo', desc: 'El niño ladea la cabeza: algo no entiende', sepia: MEMORY,
    setup({ C, P, t, u }) { asada(C, P, t); only(C, ['hijo', 'mama']); C.hijo.expression = 'neutral'; C.hijo.turnHead(0.3); C.hijo.root.rotation.z = 0.08 * easeInOut(clamp(u / 0.4)); C.hijo.brazos(-0.3, -0.3); },
    cam: { from: { pos: [-1.3, 1.1, -8.15], look: [-0.95, 1.12, -7.28] }, to: { pos: [-1.25, 1.1, -8.05], look: [-0.95, 1.13, -7.28] }, ease: easeInOut } },
  { t: at('Cada'), word: 'Cada', subject: 'mama', desc: 'Mamá le señala la calle: «invita a los vecinos»', sepia: MEMORY,
    setup({ C, P, t, u }) { asada(C, P, t); only(C, ['hijo', 'mama']); const m = C.mama; m.brazos(-0.4, -PI / 2); m.turnHead(-0.4); m.lookDown(0); const k = C.hijo; k.place(1.2, 0, -6.4, GRILL[0], GRILL[1] - 0.78); k.lookUp(0.3); k.expression = 'neutral'; },
    cam: { from: { pos: [4.0, 1.6, -6.0], look: [2.3, 1.35, -8.0] }, to: { pos: [3.85, 1.58, -6.15], look: [2.3, 1.38, -8.0] }, ease: easeInOut } },
  { t: at('vecinos'), word: 'vecinos', subject: [TABLE[0], 1.0, TABLE[1]], desc: 'Plano general: el patio lleno de vecinos comiendo', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); },
    cam: { from: { pos: [1.6, 3.0, -5.45], look: [-1.0, 0.9, -8.6] }, to: { pos: [1.9, 3.3, -5.35], look: [-0.8, 0.9, -8.6] }, ease: easeInOut } },
  { t: at('Para'), word: 'Para', subject: 'hijo', desc: 'El niño frunce el ceño: todos se comen su carne', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); C.hijo.expression = 'angry'; C.hijo.brazos(-0.2, -0.2); C.hijo.turnHead(0.5); },
    cam: { from: { pos: [-0.3, 1.2, -8.3], look: [-1.0, 1.12, -7.3] }, to: { pos: [-0.35, 1.18, -8.2], look: [-1.0, 1.12, -7.3] }, ease: easeInOut } },
  { t: at('si'), word: 'si', subject: 'beto', desc: 'Los vecinos devoran la carne sin parar', sepia: MEMORY,
    setup({ C, P, t }) { asada(C, P, t); for (const n of ['beto', 'rosa', 'pepe']) chew(C[n], t * 1.6, 1.6); },
    cam: { from: { pos: [-1.4, 1.75, -6.6], look: [-2.3, 1.45, -8.7] }, to: { pos: [-1.7, 1.7, -6.75], look: [-2.3, 1.45, -8.7] }, ease: easeInOut } },

  // ---------------- la broma del incendio falso (de día)
  { t: at('Un'), word: 'Un', subject: 'hijo', desc: 'En el jardín delantero: el niño sonríe con picardía',
    setup({ C, P }) { only(C, ['hijo']); const k = C.hijo; k.place(0, 0, 4.6, 0, 9); k.expression = 'wink'; k.brazos(-0.3, -0.3); P.day = true; },
    cam: { from: { pos: [0.35, 1.05, 5.55], look: [0, 1.02, 4.6] }, to: { pos: [0.3, 1.04, 5.4], look: [0, 1.03, 4.6] }, ease: easeInOut } },
  { t: 13.95, word: '(pasos)', subject: 'hijo', desc: 'Sale corriendo de la casa hacia la calle',
    setup({ C, P, u, t }) { only(C, ['hijo']); const k = C.hijo; const e = easeInOut(clamp(u / 0.95)); k.place(0, 0, lerp(2.6, 8.2, e), 0, 12); k.pose('run', t * 0.9); k.expression = 'smile'; },
    cam: { follow: 'hijo', from: { pos: [2.2, 1.3, 2.4], look: [0, 0.8, 0] }, to: { pos: [2.4, 1.3, 2.6], look: [0, 0.8, 0] }, ease: linear } },
  { t: at('fingí'), word: 'fingí', subject: 'hijo', desc: 'En la acera toma aire para gritar',
    setup({ C, P }) { only(C, ['hijo']); const k = C.hijo; k.place(0, 0, 8.3, 0, 14); k.brazos(-2.2, -2.2); k.expression = 'wink'; },
    cam: { from: { pos: [2.6, 1.0, 9.6], look: [0, 1.0, 8.3] }, to: { pos: [2.3, 1.0, 9.4], look: [0, 1.0, 8.3] }, ease: easeInOut } },
  { t: at('Ayuda'), word: 'Ayuda', subject: 'hijo', desc: '«¡AYUDA!» contrapicado, brazos en alto',
    setup({ C, P, t }) { only(C, ['hijo']); const k = C.hijo; k.place(0, 0, 8.3, 0, 14); k.pose('armsUp'); k.brazos(-2.8 + Math.sin(t * 16) * 0.25, -2.8 - Math.sin(t * 16) * 0.25); k.expression = 'scared'; k.lookUp(0.15); },
    cam: { from: { pos: [0.2, 0.45, 9.55], look: [0, 1.15, 8.3] }, to: { pos: [0.15, 0.48, 9.35], look: [0, 1.15, 8.3] }, ease: easeInOut } },
  { t: at('Nuestra'), word: 'Nuestra', subject: [0, 1.5, 16], desc: 'Las puertas de los vecinos se abren: salen todos',
    setup({ C, P, u, t }) { only(C, ['hijo', ...NB]); C.hijo.place(0, 0, 8.3, 0, 14); C.hijo.pose('armsUp'); runFromDoors(C, u * 0.35, t, false); },
    cam: { from: { pos: [3.3, 1.5, 7.4], look: [-0.5, 1.6, 16] }, to: { pos: [3.2, 1.55, 7.7], look: [-0.5, 1.6, 16] }, ease: easeInOut } },
  { t: at('Los', 2), word: 'Los vecinos', subject: 'pepe', desc: 'Cruzan la calle corriendo con cubetas de agua',
    setup({ C, P, u, t }) { only(C, [...NB]); runFromDoors(C, 0.3 + u * 0.4, t, true); P.buckets = true; },
    cam: { from: { pos: [4.5, 1.0, 10.2], look: [0, 1.6, 14.2] }, to: { pos: [4.0, 1.0, 10.0], look: [0, 1.6, 13.4] }, ease: linear } },
  { t: at('cubetas'), word: 'cubetas', subject: 'beto', desc: 'Llegan jadeando con las cubetas… y no hay fuego',
    setup({ C, P, u, t }) { only(C, ['hijo', ...NB]); runFromDoors(C, 0.7 + u * 0.3, t, true); P.buckets = true; C.hijo.place(0, 0, 8.3, 0, 14); C.hijo.expression = 'smile'; },
    cam: { from: { pos: [-2.4, 1.6, 6.0], look: [0, 1.6, 10.2] }, to: { pos: [-2.2, 1.6, 6.2], look: [0, 1.6, 10.2] }, ease: easeInOut } },
  { t: at('Entonces'), word: 'Entonces', subject: 'hijo', desc: 'El niño sonríe satisfecho: los vecinos sí vinieron',
    setup({ C, P, t }) { only(C, ['hijo', ...NB]); runFromDoors(C, 1, t, true); P.buckets = true; for (const n of NB) { C[n].turnHead(0.5); C[n].expression = 'neutral'; } const k = C.hijo; k.place(0, 0, 8.3, 0, 4); k.expression = 'smile'; k.brazos(-0.3, -0.3); },
    cam: { from: { pos: [0.4, 1.05, 7.35], look: [0, 1.03, 8.3] }, to: { pos: [0.35, 1.05, 7.5], look: [0, 1.04, 8.3] }, ease: easeInOut } },
  { t: at('secreto'), word: 'secreto', subject: 'mama', desc: 'Mamá observa desde la puerta, sonriendo',
    setup({ C, P }) { only(C, ['mama']); const m = C.mama; m.place(0, 0, 3.75, 0, 9); m.brazos(-0.9, -0.9); m.expression = 'smile'; },
    cam: { from: { pos: [0.5, 1.55, 5.3], look: [0, 1.58, 3.75] }, to: { pos: [0.45, 1.56, 5.1], look: [0, 1.59, 3.75] }, ease: easeInOut } },
  { t: at('Solo'), word: 'Solo', subject: [0, 1.4, 7.5], desc: 'Todos ríen juntos en el jardín al atardecer',
    setup({ C, P, t }) { only(C, ['hijo', 'mama', ...NB]); const ring = [['beto', -2.2, 8.4], ['rosa', -1.1, 9.4], ['pepe', 1.2, 9.3], ['lupe', 2.3, 8.3], ['nina', 0.8, 7.0], ['mama', -1.2, 6.6], ['hijo', 0, 7.6]];
      for (const [n, x, z] of ring) { const c = C[n]; c.place(x, 0, z, 0, 8.1); c.expression = 'smile'; c.brazos(-0.3 + Math.sin(t * 6 + x) * 0.15, -0.3); c.root.position.y = Math.abs(Math.sin(t * 7 + x)) * 0.03; } P.buckets = true; },
    cam: { from: { pos: [0.6, 2.6, 3.4], look: [0, 1.2, 8.3] }, to: { pos: [0.6, 3.6, 3.0], look: [0, 1.1, 8.3] }, ease: easeInOut } },

  // ---------------- el incendio de verdad (noche)
  { t: at('Pero', 2), word: 'Pero (noche)', subject: [0, 1.5, 3], desc: 'Esa noche: la casa en silencio bajo la luna',
    setup({ C, P }) { only(C, []); P.night = true; },
    cam: { from: { pos: [3.5, 1.4, 13.5], look: [0, 1.8, 3] }, to: { pos: [3.0, 1.5, 12.2], look: [0, 1.8, 3] }, ease: easeInOut } },
  { t: at('ocurrió', 2), word: 'ocurrió', subject: [-3.3, 1.4, 2.75], desc: 'Dentro, en la sala oscura, la cortina empieza a arder',
    setup({ C, P }) { only(C, []); P.night = true; P.fire = 1; P.inside = 0.3; },
    cam: { from: { pos: [-1.2, 1.3, 0.6], look: [-3.3, 1.3, 2.7] }, to: { pos: [-1.6, 1.25, 1.0], look: [-3.3, 1.35, 2.7] }, ease: easeIn } },
  { t: at('Nuestra', 2), word: 'Nuestra (fuego)', subject: [0, 1.8, 3], desc: 'La casa se incendia de verdad: llamas por las ventanas y el tejado',
    shake: () => 0.004,
    setup({ C, P }) { only(C, []); P.night = true; P.fire = 1; },
    cam: { from: { pos: [-4.0, 1.6, 13.0], look: [0, 2.0, 3] }, to: { pos: [-3.0, 1.5, 11.5], look: [0, 2.0, 3] }, ease: easeInOut } },
  { t: at('Auxilio'), word: 'Auxilio', subject: 'hijo', desc: '«¡Auxilio!»: el niño grita con la casa en llamas detrás',
    setup({ C, P, t }) { only(C, ['hijo']); P.night = true; P.fire = 1; const k = C.hijo; k.place(0.3, 0, 6.6, 0.3, 14); k.brazos(-2.8 + Math.sin(t * 15) * 0.3, -2.8 - Math.sin(t * 15) * 0.3); k.expression = 'scared'; P.key = [0.6, 1.4, 8.0, 2.2]; },
    cam: { from: { pos: [0.7, 0.85, 8.4], look: [0.2, 1.4, 5.0] }, to: { pos: [0.6, 0.9, 8.1], look: [0.2, 1.4, 5.0] }, ease: easeInOut } },
  { t: 35.1, word: '(pasos)', subject: 'hijo', desc: 'Cruza la calle corriendo hacia las casas de los vecinos',
    setup({ C, P, u, t }) { only(C, ['hijo']); P.night = true; P.fire = 1; const k = C.hijo; const e = easeInOut(clamp(u / 0.95)); k.place(0, 0, lerp(7.0, 16.6, e), 0, 20); k.pose('run', t * 0.9); k.expression = 'scared'; },
    cam: { follow: 'hijo', from: { pos: [-2.4, 1.4, -2.8], look: [0, 0.8, 0.5] }, to: { pos: [-2.5, 1.5, -3.0], look: [0, 0.8, 0.5] }, ease: linear } },
  { t: at('Corrí'), word: 'Corrí', subject: 'hijo', desc: 'Golpea la puerta del vecino, iluminado por el fuego',
    setup({ C, P, t }) { only(C, ['hijo']); P.night = true; P.fire = 1; const k = C.hijo; k.place(0, 0, 16.65, 0, 20); const w = Math.sin(t * 16); k.brazos(-1.9 + w * 0.35, -1.9 - w * 0.35); k.expression = 'scared'; P.key = [1.4, 1.5, 15.6, 2.0]; },
    cam: { from: { pos: [1.9, 1.2, 16.75], look: [0, 1.05, 16.6] }, to: { pos: [1.7, 1.18, 16.7], look: [0, 1.05, 16.6] }, ease: easeInOut } },
  { t: at('todos', 2), word: 'todos', subject: 'pepe', desc: 'Los vecinos corren con cubetas y lanzan agua al fuego',
    shake: () => 0.003,
    setup({ C, P, u, t }) { only(C, [...NB]); P.night = true; P.fire = 1; P.buckets = true;
      const pos = [['beto', -2.4], ['rosa', -1.0], ['pepe', 0.6], ['lupe', 2.0], ['nina', 3.2]];
      pos.forEach(([n, x], i) => { const c = C[n]; const e = easeOut(clamp(u / 0.6 - i * 0.05)); c.place(x, 0, lerp(11.5, 5.4, e), x, 0); if (e < 1) c.pose('run', t * 0.9 + i); else c.pose('armsUp'); c.expression = 'scared'; });
      P.water = u > 0.55 ? (u - 0.55) / 0.45 : 0; },
    cam: { from: { pos: [5.5, 1.3, 9.5], look: [0, 1.6, 4.0] }, to: { pos: [5.0, 1.4, 9.0], look: [0, 1.6, 4.0] }, ease: easeInOut } },

  // ---------------- la búsqueda dentro de la casa
  { t: at('Pero', 3), word: 'Pero (entré)', subject: 'hijo', desc: 'Entra por la puerta a la sala llena de humo',
    setup({ C, P, u, t }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; const e = easeOut(clamp(u / 0.8)); k.place(0, 0, lerp(3.8, 1.9, e), 0, 0); k.pose('walk', t * 0.6, 1 - e); k.brazos(-1.2, -0.3); k.expression = 'scared'; P.key = [0.4, 1.4, 0.6, 1.8]; },
    cam: { from: { pos: [0.5, 1.15, -0.2], look: [0, 1.0, 2.6] }, to: { pos: [0.45, 1.12, 0.0], look: [0, 1.0, 2.3] }, ease: easeInOut } },
  { t: at('no'), word: 'no estaba', subject: 'hijo', desc: 'La sala: humo, fuego en las ventanas, nadie',
    setup({ C, P, t }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(0.4, 0, 1.3, -2, 0); k.turnHead(Math.sin(t * 2.2) * 0.6); k.brazos(-1.2, -0.3); k.expression = 'scared'; P.key = [1.4, 1.5, 0.2, 1.4]; P.hideMess = true; },
    cam: { from: { pos: [5.0, 2.3, -0.4], look: [0.5, 0.8, 1.6] }, to: { pos: [4.7, 2.2, -0.2], look: [0.5, 0.8, 1.6] }, ease: easeInOut } },
  { t: 42.09, word: 'Revisé', subject: 'hijo', desc: 'El cuarto de mamá: la cama vacía',
    setup({ C, P }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(-1.6, 0, -1.3, -4.4, -3.6); k.expression = 'scared'; k.brazos(-0.4, -0.4); P.key = [-2.6, 1.6, -2.4, 2.2]; },
    cam: { from: { pos: [-5.2, 1.4, -2.3], look: [-1.8, 0.85, -1.3] }, to: { pos: [-5.0, 1.35, -2.4], look: [-1.8, 0.85, -1.3] }, ease: easeInOut } },
  { t: at('cocina'), word: 'cocina', subject: 'hijo', desc: 'La cocina: vacía y llena de humo',
    setup({ C, P }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(1.5, 0, -1.4, 3, -3); k.expression = 'scared'; k.brazos(-0.4, -0.4); P.key = [3.0, 1.6, -2.2, 2.2]; },
    cam: { from: { pos: [4.6, 1.5, -3.9], look: [1.6, 0.8, -1.4] }, to: { pos: [4.45, 1.45, -3.8], look: [1.6, 0.8, -1.4] }, ease: easeInOut } },
  { t: at('hasta'), word: 'patio', subject: 'hijo', desc: 'El patio de noche: la parrilla fría, nadie',
    setup({ C, P }) { only(C, ['hijo']); P.night = true; P.fire = 1; const k = C.hijo; k.place(4.5, 0, -5.3, 2, -9); k.expression = 'scared'; P.coldGrill = true; P.key = [4.5, 1.5, -6.6, 2.4]; },
    cam: { from: { pos: [5.6, 1.3, -8.4], look: [4.3, 0.95, -5.4] }, to: { pos: [5.5, 1.28, -8.1], look: [4.3, 0.95, -5.4] }, ease: easeInOut } },
  { t: at('Nada'), word: 'Nada', subject: 'hijo', desc: 'Primer plano: el niño solo, desesperado',
    setup({ C, P }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(-1.0, 0, 0.9, 0, 3); k.expression = 'sad'; k.brazos(-0.1, -0.1); P.key = [-0.8, 1.3, 1.9, 2.0]; P.hideMess = true; },
    cam: { from: { pos: [-0.85, 1.05, 1.75], look: [-1.0, 1.03, 0.9] }, to: { pos: [-0.88, 1.04, 1.65], look: [-1.0, 1.03, 0.9] }, ease: easeInOut } },
  { t: 45.31, word: 'De pronto', subject: 'hijo', desc: 'Algo en el suelo llama su atención: baja la mirada',
    setup({ C, P, u }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(-2.6, 0, 0.3, -4, 0.3); k.lookDown(0.3 * easeInOut(clamp(u / 0.5))); k.expression = 'scared'; P.key = [-3.4, 1.3, 1.3, 2.0]; },
    cam: { from: { pos: [-3.5, 0.8, 0.75], look: [-2.6, 1.0, 0.3] }, to: { pos: [-3.4, 0.8, 0.7], look: [-2.6, 1.0, 0.3] }, ease: easeInOut } },
  { t: at('varios'), word: 'platos', subject: [-4.0, 0.05, 0.3], desc: 'Platos vacíos tirados en el suelo, salsa derramada',
    setup({ C, P }) { only(C, []); P.night = true; P.fire = 1; P.inside = 0.5; P.key = [-4.0, 0.8, 0.9, 1.6]; },
    cam: { from: { pos: [-2.4, 0.55, -0.9], look: [-4.0, 0.0, 0.3] }, to: { pos: [-2.6, 0.5, -0.8], look: [-4.0, 0.0, 0.3] }, ease: easeInOut } },
  { t: at('Y', 4), word: 'Y junto', subject: [NOTE[0], 0.03, NOTE[1]], desc: 'Junto a los platos, una hoja escrita',
    setup({ C, P }) { only(C, []); P.night = true; P.fire = 1; P.inside = 0.5; P.key = [NOTE[0], 0.9, NOTE[1] + 0.5, 1.4]; },
    cam: { from: { pos: [NOTE[0] + 0.6, 0.9, NOTE[1] + 0.9], look: [NOTE[0], 0.03, NOTE[1]] }, to: { pos: [NOTE[0] + 0.35, 0.75, NOTE[1] + 0.6], look: [NOTE[0], 0.03, NOTE[1]] }, ease: easeInOut } },
  { t: at('palabras'), word: 'palabras', subject: [NOTE[0], 0.03, NOTE[1]], desc: 'La nota: «Hijo: si algún día no hay carne para los vecin—»',
    setup({ C, P }) { only(C, []); P.night = true; P.fire = 1; P.inside = 0.3; P.key = [NOTE[0], 0.8, NOTE[1] + 0.2, 1.6]; },
    cam: { from: { pos: [NOTE[0] + 0.06, 0.78, NOTE[1] + 0.22], look: [NOTE[0], 0.03, NOTE[1] - 0.02] }, to: { pos: [NOTE[0] + 0.05, 0.66, NOTE[1] + 0.18], look: [NOTE[0], 0.03, NOTE[1] - 0.02] }, ease: easeInOut } },
  { t: at('Me', 4), word: 'Me quedé', subject: 'hijo', desc: 'De rodillas frente a la nota, la cara iluminada por el fuego',
    setup({ C, P }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(NOTE[0] + 0.55, 0, NOTE[1] + 0.35, NOTE[0], NOTE[1]); k.pose('kneel'); k.lookDown(0.5); k.expression = 'scared'; k.blinkPeriod = 99; P.key = [NOTE[0] - 0.4, 0.9, NOTE[1] - 0.3, 2.0]; },
    cam: { from: { pos: [NOTE[0] - 0.35, 0.75, NOTE[1] - 0.15], look: [NOTE[0] + 0.5, 0.6, NOTE[1] + 0.33] }, to: { pos: [NOTE[0] - 0.25, 0.72, NOTE[1] - 0.08], look: [NOTE[0] + 0.5, 0.6, NOTE[1] + 0.33] }, ease: easeInOut } },

  // ---------------- el recuerdo cambia de sentido (sepia)
  { t: at('Entonces', 2), word: 'Entonces recordé', subject: [TABLE[0], 1.3, TABLE[1]], desc: 'Recuerdo: los vecinos en la mesa… todos miran fijamente', sepia: SEPIA,
    setup({ C, P, t, u }) { asada(C, P, t, { eat: u < 0.4 }); if (u >= 0.4) for (const n of ['beto', 'rosa', 'pepe', 'nina']) { C[n].expression = 'neutral'; C[n].lookDown(0); } },
    cam: { from: { pos: [-1.6, 1.6, -5.9], look: [-2.0, 1.35, -8.6] }, to: { pos: [-1.65, 1.6, -6.2], look: [-2.0, 1.35, -8.6] }, ease: easeInOut } },
  { t: at('todas'), word: 'todas las veces', subject: 'beto', desc: 'Beto sonríe de forma inquietante con la boca llena', sepia: SEPIA,
    setup({ C, P, t }) { asada(C, P, t, { creepy: true, eat: false }); C.beto.lookDown(0.05); },
    cam: { from: { pos: [-3.0, 1.6, -7.55], look: [-3.05, 1.55, -8.72] }, to: { pos: [-3.02, 1.58, -7.7], look: [-3.05, 1.55, -8.72] }, ease: easeInOut } },
  { t: at('invitado'), word: 'invitado', subject: 'rosa', desc: 'Rosa y la niña: la misma sonrisa', sepia: SEPIA,
    setup({ C, P, t }) { asada(C, P, t, { creepy: true, eat: false }); C.rosa.lookDown(0.05); C.rosa.turnHead(0.25); },
    cam: { from: { pos: [-1.6, 1.5, -7.5], look: [-2.0, 1.45, -8.72] }, to: { pos: [-1.65, 1.48, -7.65], look: [-2.0, 1.45, -8.72] }, ease: easeInOut } },
  { t: 58.32, word: '(latidos)', subject: 'hijo', desc: 'Latidos: el niño abre los ojos, lo entiende',
    setup({ C, P, u, T }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(NOTE[0] + 0.55, 0, NOTE[1] + 0.35, NOTE[0] - 2, NOTE[1] - 1); k.pose('kneel'); k.lookDown(0.1); k.expression = 'scared'; k.blinkPeriod = 99; P.key = [NOTE[0] - 0.3, 0.9, NOTE[1] - 0.4, 2.2]; P.pulse = Math.max(0, Math.sin(T * 7.5)) ** 8; },
    cam: { from: { pos: [NOTE[0] - 0.15, 0.68, NOTE[1] - 0.25], look: [NOTE[0] + 0.55, 0.62, NOTE[1] + 0.35] }, to: { pos: [NOTE[0] + 0.1, 0.66, NOTE[1] - 0.02], look: [NOTE[0] + 0.55, 0.62, NOTE[1] + 0.35] }, ease: easeIn } },
  { t: at('mi', 5), word: 'insistía', subject: 'mama', desc: 'Recuerdo: mamá sirve más y más carne… con miedo en la cara', sepia: SEPIA,
    setup({ C, P, t }) { asada(C, P, t, { creepy: true, momScared: true }); const m = C.mama; m.place(0.35, 0, -8.0, TABLE[0], TABLE[1]); m.brazos(-1.3, -1.3 + Math.sin(t * 6) * 0.15); m.lookDown(0.2); m.turnHead(-0.25); P.spatula = false; },
    cam: { from: { pos: [-0.75, 1.75, -7.45], look: [0.35, 1.58, -8.0] }, to: { pos: [-0.62, 1.72, -7.55], look: [0.35, 1.58, -8.0] }, ease: easeInOut } },
  { t: at('en', 2), word: 'carne asada', subject: [GRILL[0], 1.06, GRILL[1]], desc: 'La parrilla: carne y más carne, sin parar', sepia: SEPIA,
    setup({ C, P, t }) { asada(C, P, t); only(C, []); },
    cam: { from: { pos: [GRILL[0] + 0.1, 1.85, GRILL[1] + 0.5], look: [GRILL[0], 1.04, GRILL[1]] }, to: { pos: [GRILL[0] + 0.05, 1.5, GRILL[1] + 0.35], look: [GRILL[0], 1.04, GRILL[1]] }, ease: easeIn } },
  { t: 63.61, word: '(silencio)', subject: 'hijo', desc: 'Silencio: el niño gira despacio hacia la puerta',
    setup({ C, P, u }) { only(C, ['hijo']); P.night = true; P.fire = 1; P.inside = 1; const k = C.hijo; k.place(-1.2, 0, 0.6, -3, -1); k.turnHead(0.9 * easeInOut(clamp(u / 0.7))); k.expression = 'scared'; k.blinkPeriod = 99; P.key = [-0.4, 1.3, 1.4, 2.0]; P.hideMess = true; },
    cam: { from: { pos: [-1.95, 1.05, -0.05], look: [-1.2, 1.03, 0.6] }, to: { pos: [-1.9, 1.04, 0.0], look: [-1.2, 1.03, 0.6] }, ease: easeInOut } },
  { t: at('Tú'), word: 'Tú', subject: 'pepe', ignore: ['beto', 'rosa', 'lupe', 'nina'], desc: 'Final: los vecinos en la puerta en llamas, sonriendo fijamente',
    setup({ C, P }) { only(C, [...NB]); P.night = true; P.fire = 1; P.inside = 0.6; P.buckets = true;
      for (const [n, x, z] of [['beto', -0.78, 2.4], ['pepe', 0, 2.65], ['rosa', 0.78, 2.4], ['lupe', -2.4, 2.6], ['nina', 0.05, 1.85]]) { const c = C[n]; c.place(x, 0, z, 0, -1); c.expression = 'creepy'; c.brazos(-0.1, -0.1); }
      P.key = [0, 1.9, 0.6, 3.5]; },
    cam: { from: { pos: [0.1, 1.3, -0.82], look: [0, 1.55, 2.4] }, to: { pos: [0.05, 1.4, -0.3], look: [0, 1.7, 2.4] }, ease: easeIn } },
];

/** Los vecinos salen de sus casas y cruzan la calle (k: 0 en sus puertas, 1 junto al niño). */
function runFromDoors(C, k, t, running) {
  const dest = { beto: [-1.6, 9.6], rosa: [-0.8, 10.6], pepe: [0.9, 10.5], lupe: [1.8, 9.6], nina: [0.1, 11.2] };
  const from = { beto: NB_DOORS[0], rosa: [-8.0, 17.2], pepe: NB_DOORS[1], lupe: NB_DOORS[2], nina: [1.0, 17.4] };
  NB.forEach((n, i) => {
    const c = C[n]; const e = easeInOut(clamp(k * 1.05 - i * 0.02));
    const [x0, z0] = from[n], [x1, z1] = dest[n];
    const x = lerp(x0, x1, e), z = lerp(z0 + 0.4, z1, e);
    c.place(x, 0, z, x1, z1 - 3);
    if (e < 0.98) { c.pose('run', t * 0.9 + i); c.brazos(-0.9, -0.5 + Math.sin(t * 13 + i) * 0.4); } else { c.faceTowards(0, 3); c.brazos(-0.6, -0.6); c.root.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.02; }
    c.expression = 'scared';
  });
}

// ---------------------------------------------------------------- historia
export default {
  id: 'carne',
  title: 'La carne asada',
  audio: 'audio/carne.mp3',
  duration: 67.5,
  exposure: 1.15,
  ao: { intensity: 0.9, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    // cubetas y espátula (accesorios en la mano derecha)
    if (!C.mama.spatula) {
      const g = new THREE.Group();
      box(g, M('#9aa0a6', { metalness: 0.8, roughness: 0.3 }), 0.12, 0.12, 1.4, 0, -2.0, 0.7);
      box(g, M('#9aa0a6', { metalness: 0.8, roughness: 0.3 }), 0.6, 0.06, 0.6, 0, -2.0, 1.55);
      C.mama.hombroDer.add(g); C.mama.spatula = g;
      const bucketM = M('#2f80ed', { roughness: 0.45 });
      for (const n of NB) {
        const b = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.95, 18, 1, true), bucketM); body.material.side = THREE.DoubleSide; body.position.set(0, -2.55, 0.15); body.castShadow = true; b.add(body);
        const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.48, 18), bucketM); bottom.rotation.x = -PI / 2; bottom.position.set(0, -3.02, 0.15); b.add(bottom);
        const water = new THREE.Mesh(new THREE.CircleGeometry(0.58, 18), M('#8fd3ff', { roughness: 0.1 })); water.rotation.x = -PI / 2; water.position.set(0, -2.2, 0.15); b.add(water);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 6, 18, PI), M('#555')); handle.position.set(0, -2.1, 0.15); b.add(handle);
        C[n].hombroDer.add(b); C[n].bucket = b;
      }
    }
    for (const c of Object.values(C)) c.place(0, 0, 60);
    return { night: false, fire: 0, inside: 0, buckets: false, spatula: false, food: false, water: 0, coldGrill: false, hideMess: false, pulse: 0 };
  },

  apply(W, { shot, u, T, P, C, grade }) {
    grade.vignette.value = P.night ? 0.42 : 0.22;
    const fade = clamp((T - 67.0) / 0.45);
    const n = P.night ? 1 : 0;

    // Día / noche
    W.sky.uniforms.night.value = n;
    W.stars.visible = W.moonBall.visible = !!n; W.clouds.visible = !n;
    W.sun.intensity = n ? 0 : 3.0;
    W.moon.intensity = n ? 0.9 : 0;
    W.hemi.intensity = n ? 0.32 : 1.2;
    W.hemi.color.set(n ? '#7f8fc9' : '#fff1dc');
    W.lit.forEach((m) => (m.emissiveIntensity = n ? 0.9 : 0));
    W.streetLamps.forEach(([l, b]) => { l.intensity = n ? 10 : 0; b.emissiveIntensity = n ? 1.5 : 0; });

    // Humo interior / niebla
    const inside = P.inside || 0;
    if (inside > 0) { W.fog.color.set('#3a2a22'); W.fog.near = lerp(12, 0.5, inside); W.fog.far = lerp(40, 9, inside); }
    else if (n) { W.fog.color.set('#141320'); W.fog.near = 25; W.fog.far = 120; }
    else { W.fog.color.set('#f2dcc0'); W.fog.near = 40; W.fog.far = 160; }

    // Fuego
    let fireAmt = 0;
    W.flames.forEach((g) => {
      const k = P.fire ? clamp((T - g.userData.onset) / 1.6) : 0;
      g.visible = k > 0.01; fireAmt = Math.max(fireAmt, k);
      if (g.visible) g.children.forEach((f) => { const d = f.userData; const fl = 0.75 + 0.35 * Math.sin(T * d.f + d.p) + 0.15 * Math.sin(T * d.f * 2.3 + d.p); f.scale.set(d.w * k, d.h * k * fl, d.w * k); f.rotation.y = T * 2 + d.p; });
    });
    const flick = 0.8 + 0.2 * Math.sin(T * 17) * Math.sin(T * 7.3 + 1);
    W.fireLights.forEach((l, i) => { l.intensity = l.userData.base * fireAmt * flick * (i === 0 ? 1 : clamp((T - at('Nuestra', 2)) / 1.5)); });
    W.winGlass.emissiveIntensity = fireAmt * 2.2 * flick;
    W.smokeCol.forEach((s) => {
      s.visible = fireAmt > 0.3 && !inside;
      if (s.visible) { const a = (T * 0.12 + s.userData.p) % 1; s.position.set(s.userData.dx * (0.4 + a), H + 1.5 + a * 9, 1 + s.userData.dz - a * 2); s.scale.setScalar(0.6 + a * 2.4); s.material.opacity = 0.55 * (1 - a); }
    });

    // Patio: comida, parrilla, humo
    W.food.visible = !!P.food;
    W.grillMeat.visible = !P.coldGrill;
    W.coalMat.emissiveIntensity = P.coldGrill ? 0 : 1.6 + Math.sin(T * 6) * 0.3;
    W.grillLight.intensity = P.coldGrill ? 0 : 2.5 + Math.sin(T * 9) * 0.6;
    W.smokePuffs.forEach((s) => {
      s.visible = !P.coldGrill && !n;
      if (s.visible) { const a = (T * 0.45 + s.userData.p) % 1; s.position.set(GRILL[0] + s.userData.dx * (0.5 + a), 1.1 + a * 2.2, GRILL[1] + s.userData.dz + a * 0.3); s.scale.setScalar(0.4 + a * 1.6); s.material.opacity = 0.16 * (1 - a); }
    });
    W.mess.visible = !P.hideMess && !!n;

    // Accesorios
    if (C.mama.spatula) C.mama.spatula.visible = !!P.spatula;
    for (const nb of NB) if (C[nb].bucket) C[nb].bucket.visible = !!P.buckets;

    // Agua lanzada al fuego
    W.water.forEach((d, i) => {
      d.visible = P.water > 0;
      if (d.visible) { const src = (i % 5) * 1.4 - 2.6; const a = ((P.water * 1.6 + (i / W.water.length)) % 1); d.position.set(src + (i % 3 - 1) * 0.15, 2.6 + Math.sin(a * PI) * 0.9 - a * 0.8, 5.1 - a * 1.9); }
    });

    // Latidos: destello rojo
    grade.redFlash.value = (P.pulse || 0) * 0.18;

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
