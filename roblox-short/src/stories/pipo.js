// Historia 5: "Pipo, el niño pluma" (43 s). En este mundo, entre más pesado eres, más poder tienes.
// Escenario detallado (plaza empedrada, báscula gigante, lodo animado, lluvia) y sin pantalla dividida.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- voz y subtítulos
// Fragmentos medidos en audio/pipo.mp3 (silencedetect -32 dB / 70 ms) y alineados por sílabas.
const CHUNKS = [
  [0.1, 0.74, 'En este mundo,'], [0.86, 3.08, 'entre más pesado eres, más poder tienes.'], [3.41, 3.89, 'El alcalde'], [4.0, 5.04, 'pesa como un elefante.'],
  [5.5, 6.51, 'Mi abuela siempre me decía:'], [6.86, 7.12, '«Pipo,'], [7.34, 7.58, 'cuando'], [7.69, 8.33, 'todo se hunda,'], [8.52, 9.32, 'quítate las botas».'],
  [9.76, 10.28, 'Yo soy Pipo,'], [10.54, 11.99, 'el niño más liviano del pueblo.'], [12.37, 13.83, 'Tan liviano que el viento me arrastra,'], [14.04, 15.18, 'por eso uso botas de piedra.'],
  [15.52, 16.18, 'Todos se burlan:'], [16.5, 17.75, '«Pipo pesa menos que una pluma».'],
  [18.16, 18.67, 'Pero un día,'], [18.88, 19.12, 'llovió'], [19.25, 21.45, 'tanto que la plaza se convirtió en un pantano de lodo.'], [21.78, 23.05, 'Las casas empezaron a hundirse.'],
  [23.36, 24.2, 'Los adultos gritaron:'], [24.44, 25.99, '«¡Aplastemos el lodo con nuestro peso!».'], [26.32, 26.72, 'Saltaron'], [26.82, 27.45, 'todos juntos… y'], [27.77, 28.92, 'se hundieron hasta el cuello.'],
  [29.26, 31.11, 'Nadie podía llegar a la válvula del desagüe.'], [31.49, 32.76, 'Entonces recordé a mi abuela.'], [33.1, 34.14, 'Me quité las botas de piedra.'],
  [34.42, 35.85, 'Corrí sobre el lodo sin hundirme,'], [36.01, 36.92, 'como si fuera una hoja.'], [37.23, 38.04, 'Giré la válvula con'], [38.14, 38.91, 'todas mis fuerzas y'], [39.07, 40.4, 'el lodo se fue por el desagüe.'],
  [40.74, 41.39, 'Desde ese día,'], [41.62, 42.88, 'nadie presume lo que pesa.'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' ');
  const weights = words.map((w) => syllables(w) + 0.35);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = t0;
  words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.18;
});
/** Instante en que la voz dice la palabra `w` (n-ésima aparición, desde 1). */
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); return +hits[n - 1].t0.toFixed(2); };
const KEY = { pesado: '#ffd23f', Pipo: '#7fd8ff', liviano: '#7fd8ff', lodo: '#c8925a', abuela: '#ffb3d9', botas: '#c9c9c9' };
const captions = WORDS.map((w) => ({ ...w, color: KEY[w.text] || '#ffffff' }));

// ---------------------------------------------------------------- texturas
function cobbleTex() {
  const rnd = mulberry32(21);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n + 1; c++) {
      const x = c * s - (r % 2) * s / 2, y = r * s, k = 0.85 + rnd() * 0.3;
      const col = new THREE.Color('#b3aa9a').multiplyScalar(k);
      g.fillStyle = '#' + col.getHexString();
      g.beginPath(); g.roundRect(x + 4, y + 4, s - 8, s - 8, 14); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.roundRect(x + 8, y + 7, s - 22, 10, 5); g.fill();
    }
  }, { repeat: true });
}
function grassTex() {
  const rnd = mulberry32(5);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5aa04a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? '#4f9441' : '#69b257'; g.fillRect(rnd() * w, rnd() * h, 2, 5); }
  }, { repeat: true });
}
function mudTex() {
  const rnd = mulberry32(9);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7d5634'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 40;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rnd() > 0.5 ? 'rgba(122,86,52,0.55)' : 'rgba(58,37,20,0.55)';
      gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.strokeStyle = 'rgba(160,120,80,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.arc(x, y, 6 + rnd() * 10, 0, PI * 2); g.stroke(); }
  }, { repeat: true });
}
function swirlTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = k % 2 ? 'rgba(150,108,66,0.85)' : 'rgba(45,28,14,0.85)'; g.lineWidth = 16;
      g.beginPath();
      for (let a = 0; a < PI * 4; a += 0.05) { const r = 10 + a * 18; g.lineTo(Math.cos(a + k * PI / 3) * r, Math.sin(a + k * PI / 3) * r); }
      g.stroke();
    }
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, 'rgba(10,6,3,1)'); gr.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = gr; g.fillRect(-60, -60, 120, 120);
  });
}
function rockTex() {
  const rnd = mulberry32(3);
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#8d8f93'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(60,62,66,0.5)' : 'rgba(190,192,196,0.4)'; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 8, 2 + rnd() * 6); }
    g.strokeStyle = 'rgba(40,40,44,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 10); g.lineTo(45, 50); g.lineTo(38, 90); g.moveTo(90, 20); g.lineTo(80, 70); g.stroke();
  });
}
function dialTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f7f1df'; g.beginPath(); g.arc(256, 256, 250, 0, PI * 2); g.fill();
    g.strokeStyle = '#3a2d1e'; g.lineWidth = 16; g.stroke();
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 230, -PI * 0.15, PI * 0.25); g.fill();
    g.fillStyle = '#f7f1df'; g.beginPath(); g.arc(256, 256, 170, 0, PI * 2); g.fill();
    g.fillStyle = '#2b2b2b'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= 8; i++) { const a = -PI * 1.15 + (i / 8) * PI * 1.4; g.fillText(String(i * 100), 256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); }
    g.font = 'bold 44px Arial Black, Arial'; g.fillText('KG', 256, 360);
  });
}
function signTex(text, bg = '#ffd23f', fg = '#2b1d10') {
  return canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a4a1e'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = fg; g.font = '900 54px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = text.split('\n'); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 60));
  });
}

// ---------------------------------------------------------------- tiempos del lodo y la lluvia
const T_RAIN = at('llovió'), T_MUD0 = at('plaza'), T_MUD1 = at('casas') + 0.6;
const T_SINK0 = at('casas'), T_DRAIN0 = at('fue'), T_DRAIN1 = at('Desde') - 0.1;
const MUD_MAX = 0.55;
function mudLevel(T) {
  if (T < T_MUD0) return -0.2;
  if (T < T_DRAIN0) return lerp(-0.05, MUD_MAX, easeOut(clamp((T - T_MUD0) / (T_MUD1 - T_MUD0))));
  return lerp(MUD_MAX, -0.2, easeIn(clamp((T - T_DRAIN0) / (T_DRAIN1 - T_DRAIN0))));
}
const houseSink = (T) => (T < T_SINK0 ? 0 : T < T_DRAIN0 ? -0.45 * easeOut(clamp((T - T_SINK0) / 2.5)) : -0.45);

// ---------------------------------------------------------------- escenario
const SCALE = [-5, -4.5];       // báscula
const VALVE = [0, 1.0];         // válvula del desagüe (centro de la plaza)
const LAMP = [6, 3];            // farola
const PORCH = { x: -6.4, z: 6, y: 0.7 }; // porche de la abuela (alto: queda sobre el lodo)

function makeHouse(scene, colliders, x, z, ry, w, d, h, wallCol, roofCol, rnd) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const plaster = (len, hh) => texMat(wallpaperTex(wallCol, new THREE.Color(wallCol).multiplyScalar(0.92).getStyle(), 'stripes'), len / 2, hh / 2, { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [plaster(d, h), plaster(d, h), M(wallCol), M(wallCol), plaster(w, h), plaster(w, h)]);
  body.position.y = h / 2; body.castShadow = body.receiveShadow = true; body.userData.solid = 'casa'; colliders.push(body); g.add(body);
  // tejado a dos aguas
  const roofM = M(roofCol, { roughness: 0.7 });
  const slope = Math.hypot(w / 2 + 0.3, 1.1);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.16, d + 0.5), roofM);
    r.position.set(s * (w / 4 + 0.08), h + 0.55, 0); r.rotation.z = -s * Math.atan2(1.1, w / 2 + 0.3);
    r.castShadow = r.receiveShadow = true; g.add(r);
  }
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(0, 1.05); gable.closePath();
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M(wallCol)); gm.position.set(0, h, s * d / 2); if (s < 0) gm.rotation.y = PI; g.add(gm); }
  box(g, M('#8a5a44'), 0.45, 0.9, 0.45, w * 0.25, h + 0.9, -d * 0.2); // chimenea
  // puerta y ventanas en el frente (+z)
  box(g, M('#6b3e22', { roughness: 0.6 }), 0.8, 1.6, 0.08, 0, 0.8, d / 2 + 0.02);
  box(g, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.08, 0.08, 0.28, 0.82, d / 2 + 0.08);
  const glass = M('#9fd0ff', { roughness: 0.1, metalness: 0.2, emissive: '#2a4a6a', emissiveIntensity: 0.2 });
  for (const wx of [-w * 0.3, w * 0.3]) {
    box(g, glass, 0.7, 0.7, 0.05, wx, h * 0.62, d / 2 + 0.02);
    box(g, M('#ffffff'), 0.78, 0.07, 0.1, wx, h * 0.62 - 0.38, d / 2 + 0.05);
    box(g, M('#ffffff'), 0.05, 0.7, 0.08, wx, h * 0.62, d / 2 + 0.04);
    box(g, M(roofCol), 0.3, 0.74, 0.04, wx - 0.52, h * 0.62, d / 2 + 0.04); box(g, M(roofCol), 0.3, 0.74, 0.04, wx + 0.52, h * 0.62, d / 2 + 0.04); // contraventanas
    box(g, M('#7a5232'), 0.7, 0.14, 0.2, wx, h * 0.62 - 0.48, d / 2 + 0.12); // jardinera
    for (let i = 0; i < 4; i++) box(g, M(['#e74c3c', '#f1c40f', '#ff7eb6', '#ffffff'][(i + Math.floor(rnd() * 4)) % 4]), 0.1, 0.1, 0.1, wx - 0.24 + i * 0.16, h * 0.62 - 0.36, d / 2 + 0.14, { cast: false });
  }
  return g;
}

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(31);
  const L = { label: 'objeto', colliders };

  // Cielo (soleado <-> tormenta) y sol
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { storm: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float storm; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 lo = mix(vec3(0.82,0.91,1.0), vec3(0.45,0.48,0.52), storm), hi = mix(vec3(0.33,0.6,0.97), vec3(0.24,0.26,0.3), storm);
      gl_FragColor = vec4(mix(lo, hi, pow(h, 0.7)), 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  // nubes de bloques
  W.clouds = [];
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Group(); const a = rnd() * PI * 2, r = 60 + rnd() * 80;
    c.position.set(Math.cos(a) * r, 26 + rnd() * 14, Math.sin(a) * r);
    for (let k = 0; k < 4; k++) box(c, M('#ffffff', { roughness: 1 }), 6 + rnd() * 6, 2 + rnd() * 2, 4 + rnd() * 4, (k - 1.5) * 4, rnd() * 1.5, rnd() * 2, { cast: false });
    scene.add(c); W.clouds.push(c);
  }
  W.cloudMat = W.clouds[0].children[0].material;
  W.clouds.forEach((c) => c.children.forEach((m) => (m.material = W.cloudMat)));
  scene.fog = new THREE.Fog('#cfe3f7', 45, 170);

  W.hemi = new THREE.HemisphereLight('#fff6e6', '#6b8a5a', 1.25); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff1d8', 3.2);
  W.sun.position.set(-14, 24, 12); W.sun.target.position.set(0, 0, 0);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03; W.sun.shadow.radius = 3;
  scene.add(W.sun, W.sun.target);

  // Suelos: césped y plaza empedrada
  box(scene, texMat(grassTex(), 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, texMat(cobbleTex(), 11, 11, { roughness: 0.75 }), 22, 0.06, 22, 0, 0.0, 0, { cast: false });
  // bordillo
  for (const [x, z, w, d] of [[0, -11, 22.4, 0.3], [0, 11, 22.4, 0.3], [-11, 0, 0.3, 22.4], [11, 0, 0.3, 22.4]]) box(scene, M('#9a958c'), w, 0.14, d, x, 0.07, z, { cast: false });

  // Casas alrededor de la plaza (miran hacia el centro)
  const palette = [['#f6d6a8', '#c0392b'], ['#bfe3f2', '#2c3e50'], ['#f7c6c7', '#8e44ad'], ['#d9f2c4', '#27ae60'], ['#fff1b8', '#d35400'], ['#e6d3f5', '#34495e'], ['#ffd9b3', '#16a085']];
  W.houses = [];
  const spots = [[-4, -13.5, 0], [4, -13.5, 0], [13.5, -5, -PI / 2], [13.5, 4, -PI / 2], [4, 13.5, PI], [-13.5, -5, PI / 2], [-2, 13.5, PI]];
  spots.forEach(([x, z, ry], i) => {
    const [wc, rc] = palette[i % palette.length];
    // las casas miran a la plaza: su frente (+z local) apunta al centro
    const face = Math.atan2(-x, -z);
    W.houses.push(makeHouse(scene, colliders, x, z, face, 4.2, 3.6, 3.2 + (i % 3) * 0.5, wc, rc, rnd));
  });
  // árboles
  for (const [x, z, s] of [[-16, 2, 1.2], [16, 10, 1], [-15, -12, 1.1], [10, -16, 1.3], [-9, -16, 1], [16, -12, 1.1], [-17, 14, 1]]) {
    box(scene, M('#7a5232'), 0.5 * s, 3 * s, 0.5 * s, x, 1.5 * s, z);
    box(scene, M('#4e9a3c'), 2.6 * s, 2.0 * s, 2.6 * s, x, 3.6 * s, z);
    box(scene, M('#5fb04a'), 1.8 * s, 1.4 * s, 1.8 * s, x + 0.3, 4.9 * s, z - 0.2);
  }

  // Casa de la abuela con porche alto (frente hacia +x, hacia la plaza)
  const gh = makeHouse(scene, colliders, -10, 6, PI / 2, 4.4, 3.4, 3.4, '#ffe4ec', '#b03a5b', rnd);
  gh.position.y = PORCH.y;
  box(scene, M('#7a5232'), 1.2, PORCH.y, 0.6, -8.3, PORCH.y / 2, 6, { cast: false }); // cimiento bajo el porche
  box(scene, texMat(woodTex('#b58457', 2), 1.5, 2, { roughness: 0.7 }), 2.2, 0.12, 4.0, -7.2, PORCH.y - 0.06, 6, { label: 'porche', colliders });
  for (const z of [4.1, 7.9]) box(scene, M('#f3efe6'), 0.12, 2.3, 0.12, -6.2, PORCH.y + 1.15, z);
  box(scene, M('#b03a5b'), 2.6, 0.12, 4.4, -7.2, PORCH.y + 2.35, 6);
  for (let i = 0; i < 3; i++) box(scene, M('#9c7048'), 0.35, 0.12, 1.2, -5.95 + i * 0.35, (PORCH.y / 3) * (2 - i) + 0.06, 6, { cast: false }); // escalones
  // barandilla
  for (let z = 4.2; z <= 7.8; z += 0.3) if (Math.abs(z - 6) > 0.7) box(scene, M('#f3efe6'), 0.05, 0.6, 0.05, -6.2, PORCH.y + 0.3, z, { cast: false });
  box(scene, M('#f3efe6'), 0.08, 0.06, 1.5, -6.2, PORCH.y + 0.6, 4.85); box(scene, M('#f3efe6'), 0.08, 0.06, 1.5, -6.2, PORCH.y + 0.6, 7.15);
  // mecedora
  W.rocker = new THREE.Group(); W.rocker.position.set(-7.4, PORCH.y, 7.0); scene.add(W.rocker);
  const rw = M('#8b5a2b', { roughness: 0.6 });
  box(W.rocker, rw, 0.7, 0.06, 0.6, 0, 0.45, 0); box(W.rocker, rw, 0.7, 0.8, 0.06, 0, 0.85, -0.3);
  for (const x of [-0.32, 0.32]) { box(W.rocker, rw, 0.05, 0.42, 0.05, x, 0.24, 0.2); box(W.rocker, rw, 0.05, 0.42, 0.05, x, 0.24, -0.2); const arc = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.03, 6, 24, 0.7), rw); arc.rotation.y = PI / 2; arc.rotation.x = 0; arc.position.set(x, 1.2, 0); arc.rotation.z = -PI / 2 - 0.35; W.rocker.add(arc); }
  // ovillo de lana y agujas
  W.yarn = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), M('#e86fa0', { roughness: 1 })); W.yarn.position.set(-7.0, PORCH.y + 0.1, 7.35); scene.add(W.yarn);
  // las botas de piedra junto a la puerta
  const rock = new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95 });
  W.rockMat = rock;
  W.porchBoots = new THREE.Group(); W.porchBoots.position.set(-7.8, PORCH.y, 5.0); scene.add(W.porchBoots);
  for (const s of [-1, 1]) { box(W.porchBoots, rock, 0.24, 0.26, 0.34, s * 0.16, 0.13, 0); box(W.porchBoots, rock, 0.26, 0.08, 0.38, s * 0.16, 0.04, 0.02); }
  // botas que se hunden en el lodo (plano 22)
  W.mudBoots = W.porchBoots.clone(); scene.add(W.mudBoots);

  // Báscula gigante con esfera y aguja
  box(scene, M('#7f8c8d', { metalness: 0.6, roughness: 0.35 }), 2.4, 0.3, 2.4, SCALE[0], 0.15, SCALE[1], { label: 'báscula', colliders });
  box(scene, M('#2c3e50', { roughness: 0.5 }), 2.2, 0.04, 2.2, SCALE[0], 0.32, SCALE[1], { cast: false });
  box(scene, M('#95a5a6', { metalness: 0.7, roughness: 0.3 }), 0.25, 3.2, 0.25, SCALE[0], 1.6, SCALE[1] - 1.35, { label: 'báscula', colliders });
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 48), [M('#b8860b', { metalness: 0.8, roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.5 }), M('#b8860b')]);
  dial.rotation.x = PI / 2; dial.rotation.y = PI / 2; dial.position.set(SCALE[0], 3.1, SCALE[1] - 1.3); scene.add(dial);
  dial.rotation.set(PI / 2, 0, 0);
  // la cara texturizada del cilindro mira a +y local; con rotation.x = PI/2 mira a +z (hacia la plaza)
  W.needle = new THREE.Group(); W.needle.position.set(SCALE[0], 3.1, SCALE[1] - 1.2); scene.add(W.needle);
  box(W.needle, M('#c0392b', { roughness: 0.4 }), 0.05, 0.7, 0.03, 0, 0.32, 0, { cast: false });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), M('#222')); hub.rotation.x = PI / 2; W.needle.add(hub);
  W.scaleSign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.56), new THREE.MeshStandardMaterial({ map: signTex('BÁSCULA REAL'), roughness: 0.7 }));
  W.scaleSign.position.set(SCALE[0], 2.05, SCALE[1] - 1.2); scene.add(W.scaleSign);
  W.signNew = new THREE.MeshStandardMaterial({ map: signTex('TODOS PESAMOS\nIGUAL', '#7fd8ff', '#0e2a40'), roughness: 0.7 });
  W.signOld = W.scaleSign.material;

  // Fuente
  const stone = M('#c9c3b6', { roughness: 0.8 });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.6, 32), stone); basin.position.set(4, 0.3, -5); basin.castShadow = basin.receiveShadow = true; basin.userData.solid = 'fuente'; colliders.push(basin); scene.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.05, 32), M('#5dade2', { roughness: 0.1, metalness: 0.1 })); water.position.set(4, 0.56, -5); scene.add(water);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.4, 16), stone); col.position.set(4, 1.0, -5); col.castShadow = true; scene.add(col);
  const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.3, 0.25, 24), stone); bowl2.position.set(4, 1.7, -5); bowl2.castShadow = true; scene.add(bowl2);

  // Farola
  const iron = M('#2b2d31', { metalness: 0.6, roughness: 0.4 });
  box(scene, iron, 0.14, 3.6, 0.14, LAMP[0], 1.8, LAMP[1], { label: 'farola', colliders });
  box(scene, iron, 0.32, 0.2, 0.32, LAMP[0], 0.1, LAMP[1]);
  box(scene, M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.4 }), 0.36, 0.45, 0.36, LAMP[0], 3.75, LAMP[1], { cast: false });
  box(scene, iron, 0.5, 0.08, 0.5, LAMP[0], 4.0, LAMP[1]);

  // Válvula del desagüe: tubo y volante rojo (gira)
  box(scene, M('#5d6d7e', { metalness: 0.7, roughness: 0.35 }), 0.28, 1.1, 0.28, VALVE[0], 0.55, VALVE[1], { label: 'válvula', colliders });
  W.wheel = new THREE.Group(); W.wheel.position.set(VALVE[0], 1.15, VALVE[1]); scene.add(W.wheel);
  const red = M('#d63031', { roughness: 0.4, metalness: 0.3 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 32), red); rim.rotation.x = PI / 2; rim.castShadow = true; W.wheel.add(rim);
  for (let i = 0; i < 4; i++) { const sp = box(W.wheel, red, 0.68, 0.04, 0.04, 0, 0, 0); sp.rotation.y = (i * PI) / 4; }
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.19), new THREE.MeshStandardMaterial({ map: signTex('DESAGÜE', '#f1c40f', '#2b2b2b') }));
  plaque.position.set(VALVE[0], 0.85, VALVE[1] + 0.15); scene.add(plaque);

  // Lodo (sube y baja) y remolino del desagüe
  const mt = mudTex(); mt.repeat.set(8, 8);
  W.mudTex = mt;
  W.mud = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: mt, color: '#ffffff', roughness: 0.28, metalness: 0.05 }));
  W.mud.rotation.x = -PI / 2; W.mud.receiveShadow = true; scene.add(W.mud);
  W.swirl = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ map: swirlTex(), transparent: true, roughness: 0.3, depthWrite: false }));
  W.swirl.rotation.x = -PI / 2; W.swirl.position.set(VALVE[0], 0, VALVE[1]); scene.add(W.swirl);
  // ondas en el lodo (para las pisadas de Pipo)
  W.ripples = [];
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 32), new THREE.MeshBasicMaterial({ color: '#c49a6c', transparent: true, depthWrite: false })); r.rotation.x = -PI / 2; scene.add(r); W.ripples.push(r); }

  // Lluvia (segmentos deterministas)
  const N = 2600, pos = new Float32Array(N * 6);
  W.rainSeeds = Array.from({ length: N }, () => [rnd() * 40 - 20, rnd() * 18, rnd() * 40 - 20]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  W.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.55 }));
  W.rain.frustumCulled = false; scene.add(W.rain);
  // hojas que arrastra el viento (plano 8)
  W.leaves = [];
  for (let i = 0; i < 24; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshStandardMaterial({ color: i % 2 ? '#7fbf4a' : '#d9a441', side: THREE.DoubleSide })); scene.add(l); W.leaves.push([l, rnd(), rnd(), rnd()]); }

  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'pipo', height: 1.0, skin: '#f6d2b5', shirt: '#ffe066', pants: '#5b8bd6', shoes: '#ffffff', hair: '#a0622d', hairStyle: 'curly' },
  { name: 'abuela', height: 1.5, skin: '#eac2a0', shirt: '#b39ddb', pants: '#5e4b8b', shoes: '#4a3b2a', hair: '#e8e8e8', hairStyle: 'bun' },
  { name: 'alcalde', height: 2.6, skin: '#e3b48e', shirt: '#2c3e70', pants: '#1f2a44', hair: '#3b2a1e' },
  { name: 'aldeano1', height: 2.25, skin: '#c98e62', shirt: '#c0392b', pants: '#3b3b3b', hair: '#1b1b1b' },
  { name: 'aldeano2', height: 2.3, skin: '#f1c9a5', shirt: '#16a085', pants: '#2d3e50', hair: '#c8743a', hairStyle: 'long' },
  { name: 'aldeano3', height: 2.15, skin: '#8d5b3c', shirt: '#e67e22', pants: '#4a3b2a', hair: '#151515', hairStyle: 'bun' },
  { name: 'nino1', height: 1.35, skin: '#e8b892', shirt: '#e74c3c', pants: '#2c3e50', hair: '#2b1a12' },
  { name: 'nino2', height: 1.4, skin: '#c98e62', shirt: '#27ae60', pants: '#34495e', hair: '#1b1b1b', hairStyle: 'long' },
];
const ADULTS = ['alcalde', 'aldeano1', 'aldeano2', 'aldeano3'];
// dónde se hunden los adultos (rodean la válvula, a distancia)
const MUD_SPOTS = { alcalde: [2.6, -1.4], aldeano1: [3.0, 2.8], aldeano2: [-3.2, 2.9], aldeano3: [-2.4, -2.0] };
// camino de Pipo sobre el lodo: porche -> cabeza de aldeano2 -> válvula
const RUN = [[-6.0, 4.6], [-3.2, 2.9], [-0.55, 1.2]];

function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
/** Hundido en el lodo hasta el cuello. */
function sunk(c, x, z, T, fx = VALVE[0], fz = VALVE[1]) { c.place(x, mudLevel(T) - 4 * c.dims.f + 0.04, z, fx, fz); }
const floatY = (t) => 0.1 + 0.05 * Math.sin(t * 3.1);

// ---------------------------------------------------------------- planos (un corte por palabra detonante)
const SHOTS = [
  { t: 0, word: 'En', subject: [-5, 1.5, -4.5], desc: 'El pueblo al amanecer: la báscula gigante en la plaza',
    setup({ C, P, u, t }) { only(C, ['aldeano1', 'aldeano3']); C.aldeano1.place(-1, 0, 3, 10, 3); C.aldeano1.pose('walk', t * 0.7); C.aldeano3.place(3, 0, -2, -10, -2); C.aldeano3.pose('walk', t * 0.7); },
    cam: { from: { pos: [6, 12, 16], look: [-2, 6, -4] }, to: { pos: [4, 4.5, 11], look: [-3, 1.5, -3] }, ease: easeOut } },
  { t: at('pesado'), word: 'pesado', subject: [-5, 3.1, -5.7], desc: 'Un aldeano enorme sube a la báscula: la aguja se dispara',
    setup({ C, P, u }) { only(C, ['aldeano1']); C.aldeano1.place(SCALE[0], 0.32, SCALE[1] + 0.2, SCALE[0], 10); C.aldeano1.expression = 'smile'; C.aldeano1.lookUp(0.1); P.needle = easeOut(clamp(u / 0.5)) * 1.0; },
    cam: { from: { pos: [-4.0, 2.4, 0.2], look: [-5, 2.6, -5.5] }, to: { pos: [-4.5, 3.0, -2.4], look: [-5, 3.05, -5.7] }, ease: easeIn } },
  { t: at('alcalde'), word: 'alcalde', subject: 'alcalde', desc: 'El alcalde, gigante y presumido (contrapicado)',
    setup({ C, P, u }) { only(C, ['alcalde', 'aldeano3']); const a = C.alcalde; a.place(1.5, 0, -2, 1.5, 10); a.expression = 'smile'; a.brazos(0.35, 0.35); a.lookUp(0.15); a.root.position.y = -Math.abs(Math.sin(u * PI * 3)) * 0.04; C.aldeano3.place(4.5, 0, -0.5, 1.5, -2); C.aldeano3.expression = 'scared'; P.shakeStep = true; },
    shake: (u) => 0.03 * Math.max(0, Math.sin(u * PI * 3)) ** 8,
    cam: { from: { pos: [1.0, 0.35, 2.3], look: [1.5, 2.6, -2] }, to: { pos: [1.2, 0.4, 1.6], look: [1.5, 2.7, -2] }, ease: easeInOut } },
  { t: at('abuela'), word: 'abuela', subject: 'abuela', desc: 'La abuela teje en su mecedora en el porche',
    setup({ C, P, t }) { only(C, ['abuela']); const g = C.abuela; P.rock = Math.sin(t * 2.2) * 0.08; g.place(-7.4, PORCH.y + 0.45 - g.dims.L, 7.0, 10, 7.0); g.pose('sit'); g.brazos(-1.0 + Math.sin(t * 9) * 0.06, -1.0 - Math.sin(t * 9) * 0.06); g.lookDown(0.25); g.expression = 'smile'; },
    cam: { from: { pos: [-4.5, 1.9, 6.4], look: [-7.4, 1.5, 7.0] }, to: { pos: [-5.1, 1.85, 6.6], look: [-7.4, 1.55, 7.0] }, ease: easeInOut } },
  { t: at('cuando'), word: 'cuando', subject: 'abuela', ignore: ['porche', 'casa'], desc: 'Primer plano de la abuela: señala las botas con una sonrisa misteriosa',
    setup({ C, P, t, u }) { only(C, ['abuela']); const g = C.abuela; P.rock = Math.sin(t * 2.2) * 0.05; g.place(-7.4, PORCH.y + 0.45 - g.dims.L, 7.0, 10, 7.0); g.pose('sit'); g.brazos(-0.9, lerp(-0.9, -1.45, easeOut(clamp(u / 0.3)))); g.turnHead(-0.5 * easeInOut(clamp(u / 0.4))); g.expression = 'wink'; P.porchBoots = true; },
    cam: { from: { pos: [-6.0, 2.0, 6.15], look: [-7.4, 1.85, 7.0] }, to: { pos: [-6.2, 1.98, 6.35], look: [-7.4, 1.86, 7.0] }, ease: easeInOut } },
  { t: at('botas'), word: 'botas', subject: [-7.8, 0.85, 5.0], desc: 'Las botas de piedra junto a la puerta',
    setup({ C, P }) { only(C, []); P.porchBoots = true; },
    cam: { from: { pos: [-6.6, 1.35, 5.2], look: [-7.8, 0.85, 5.0] }, to: { pos: [-7.0, 1.12, 5.1], look: [-7.8, 0.85, 5.0] }, ease: easeInOut } },
  { t: at('niño'), word: 'niño', subject: 'pipo', desc: 'GIRO: Pipo, diminuto, flota sobre la plaza con cara apenada',
    setup({ C, P, t }) { only(C, ['pipo']); const p = C.pipo; p.place(0.5, floatY(t), 5.5, 0.5, 20); p.brazos(-0.5 + Math.sin(t * 3) * 0.1, -0.5 - Math.sin(t * 3) * 0.1); p.piernas(0.1, -0.1); p.expression = 'sad'; },
    cam: { orbit: { center: [0.5, 0.65, 5.5], radius: 2.1, height: 1.0, a0: -0.5, a1: 0.5 }, ease: easeInOut } },
  { t: at('liviano', 2), word: 'liviano', subject: 'pipo', desc: 'Una ráfaga de viento arrastra a Pipo por la calle',
    setup({ C, P, u, t }) { only(C, ['pipo']); const p = C.pipo; const e = easeIn(u); p.place(lerp(-2, 4.8, e), 0.35 + Math.sin(u * PI) * 0.6, 3.0, 20, 3.0); p.root.rotation.z = -0.5; p.pose('flail', t); p.piernas(Math.sin(t * 13) * 0.5, -Math.sin(t * 13) * 0.5); p.expression = 'scared'; P.wind = true; },
    cam: { follow: 'pipo', from: { pos: [0.4, 0.55, 2.6], look: [0, 0.5, 0] }, to: { pos: [0.6, 0.55, 2.6], look: [0.2, 0.5, 0] }, ease: linear } },
  { t: at('arrastra'), word: 'arrastra', subject: 'pipo', desc: 'Se agarra de la farola con las piernas en el aire',
    setup({ C, P, t }) { only(C, ['pipo']); const p = C.pipo; p.place(LAMP[0] + p.dims.reach - 0.02, 1.25, LAMP[1]); p.root.rotation.z = PI / 2 - 0.12 + Math.sin(t * 7) * 0.05; p.brazos(-PI * 0.97, -PI * 0.97); p.piernas(Math.sin(t * 15) * 0.35, -Math.sin(t * 15) * 0.35); p.expression = 'strain'; P.wind = true; },
    cam: { from: { pos: [7.2, 1.4, 5.2], look: [6.6, 1.25, 3.0] }, to: { pos: [7.0, 1.35, 4.8], look: [6.6, 1.25, 3.0] }, ease: easeInOut } },
  { t: at('botas', 2), word: 'botas', subject: 'pipo', desc: 'Se pone las botas de piedra y cae al suelo: ¡pum!',
    shake: (u) => (u > 0.35 && u < 0.5 ? 0.03 * (1 - (u - 0.35) / 0.15) : 0),
    setup({ C, P, u, t }) { only(C, ['pipo']); const p = C.pipo; const drop = easeIn(clamp((u - 0.1) / 0.28)); p.place(1.0, lerp(0.35, 0, drop), 5.0, 1.0, 20); P.pipoBoots = true; p.brazos(lerp(-0.8, 0.15, drop), lerp(-0.8, 0.15, drop)); p.expression = u < 0.45 ? 'scared' : 'smile'; },
    cam: { from: { pos: [1.0, 0.55, 6.6], look: [1.0, 0.25, 5.0] }, to: { pos: [1.0, 0.65, 6.9], look: [1.0, 0.4, 5.0] }, ease: easeInOut } },
  { t: at('burlan'), word: 'burlan', subject: 'nino1', desc: 'Los niños lo señalan y se ríen; Pipo baja la cabeza',
    setup({ C, P, t, u }) { only(C, ['pipo', 'nino1', 'nino2']); const p = C.pipo; p.place(1.0, 0, 5.0, 1.0, 2.0); P.pipoBoots = true; p.pose('defeated'); p.expression = 'sad'; for (const [n, x, ph] of [['nino1', 0.0, 0], ['nino2', 2.1, 1]]) { const c = C[n]; c.place(x, Math.abs(Math.sin(t * 9 + ph)) * 0.05, 3.0, 1.0, 5.0); c.pose('point'); c.brazos(Math.sin(t * 9 + ph) * 0.3, -PI / 2); c.expression = ph ? 'wink' : 'smile'; } },
    cam: { fov: 60, from: { pos: [4.6, 1.6, 6.4], look: [1.0, 0.8, 4.0] }, to: { pos: [4.3, 1.5, 6.6], look: [1.0, 0.8, 4.0] }, ease: easeInOut } },
  { t: at('llovió'), word: 'llovió', subject: null, desc: 'El cielo se oscurece y empieza a llover a cántaros',
    setup({ C, P, u }) { only(C, ['aldeano2']); C.aldeano2.place(-1, 0, 2, -1, 10); C.aldeano2.lookUp(0.45); C.aldeano2.expression = 'scared'; P.storm = 1; },
    cam: { from: { pos: [-0.8, 2.5, 5.5], look: [-1, 2.4, 2] }, to: { pos: [-0.8, 3.6, 5.6], look: [-1.2, 8, -6] }, ease: easeInOut } },
  { t: at('plaza'), word: 'plaza', subject: [0, 0.3, 0], desc: 'La plaza se inunda de lodo (vista aérea)',
    setup({ C, P }) { only(C, []); P.storm = 1; },
    cam: { from: { pos: [3, 9, 9], look: [0, 0, 0] }, to: { pos: [5, 16, 14], look: [0, 0, 0] }, ease: easeOut } },
  { t: at('pantano'), word: 'pantano', subject: [4, 0.5, -5], ignore: ['fuente'], desc: 'A ras del lodo: la fuente se hunde poco a poco',
    setup({ C, P }) { only(C, []); P.storm = 1; },
    cam: { from: { pos: [4.6, 0.75, -1.2], look: [4, 0.6, -5] }, to: { pos: [4.4, 0.7, -2.2], look: [4, 0.65, -5] }, ease: easeInOut } },
  { t: at('casas'), word: 'casas', subject: null, desc: 'Las casas se inclinan y se hunden; vecinos asustados',
    setup({ C, P }) { only(C, ['aldeano3']); sunk(C.aldeano3, 9.3, -2.0, 0); C.aldeano3.root.visible = false; P.storm = 1; P.tilt = true; },
    cam: { fov: 62, from: { pos: [3.0, 2.3, -0.3], look: [13.5, 1.6, -3.5] }, to: { pos: [3.4, 2.3, 0.3], look: [13.5, 1.6, 2.5] }, ease: easeInOut } },
  { t: at('Aplastemos'), word: 'Aplastemos', subject: 'alcalde', desc: '«¡Aplastemos el lodo!»: el alcalde con el puño en alto',
    setup({ C, P, t }) { only(C, ['alcalde', 'aldeano1', 'aldeano2', 'aldeano3']); const a = C.alcalde; a.place(0, mudLevel(t) * 0.4, 6.0, 0, 20); a.brazos(0, -PI * 0.88 + Math.sin(t * 8) * 0.08); a.expression = 'determined'; ['aldeano1', 'aldeano2', 'aldeano3'].forEach((n, i) => { C[n].place([-3.2, 3.2, 1.9][i], mudLevel(t) * 0.4, [7.6, 7.4, 4.8][i], 0, 6); C[n].expression = 'determined'; }); P.storm = 1; },
    cam: { from: { pos: [0.3, 1.0, 10.4], look: [0, 2.5, 6.0] }, to: { pos: [0.3, 1.05, 9.9], look: [0, 2.6, 6.0] }, ease: easeInOut } },
  { t: at('Saltaron'), word: 'Saltaron', subject: 'alcalde', desc: '¡Saltan todos a la vez! (en el aire)',
    setup({ C, P, u }) { only(C, ADULTS); ADULTS.forEach((n, i) => { const c = C[n]; const [x, z] = MUD_SPOTS[n]; c.place(x, Math.sin(clamp(u * 1.15) * PI) * 1.4 + 0.2, z, VALVE[0], VALVE[1] + 6); c.brazos(-PI * 0.9, -PI * 0.9); c.piernas(0.4, 0.4); c.expression = 'smile'; }); P.storm = 1; },
    cam: { from: { pos: [0.5, 1.2, 9.5], look: [0, 1.8, 1] }, to: { pos: [0.5, 2.8, 9.5], look: [0, 2.5, 1] }, ease: easeOut } },
  { t: at('hundieron'), word: 'hundieron', subject: null, desc: 'Se hunden hasta el cuello: solo asoman las cabezas',
    shake: (u) => 0.03 * Math.exp(-u * 5),
    setup({ C, P, T, u }) { only(C, ADULTS); ADULTS.forEach((n) => { const [x, z] = MUD_SPOTS[n]; const c = C[n]; sunk(c, x, z, T, VALVE[0], VALVE[1] + 6); c.root.position.y += (1 - easeOut(clamp(u / 0.25))) * 1.4; c.expression = 'scared'; c.brazos(-PI * 0.9, -PI * 0.9); }); P.storm = 1; },
    cam: { from: { pos: [0, 3.6, 8.4], look: [0, 0.9, 1] }, to: { pos: [0, 2.2, 7.6], look: [0, 0.6, 1] }, ease: easeIn } },
  { t: at('Nadie'), word: 'Nadie', subject: [0, 1.15, 1.0], desc: 'La válvula del desagüe, lejos de todos',
    setup({ C, P, T }) { only(C, ADULTS); ADULTS.forEach((n) => { const [x, z] = MUD_SPOTS[n]; sunk(C[n], x, z, T); C[n].expression = 'scared'; }); P.storm = 1; },
    cam: { from: { pos: [0.2, 1.5, 3.0], look: [0, 1.15, 1.0] }, to: { pos: [0.6, 3.5, 7.5], look: [0, 0.9, 1.0] }, ease: easeInOut } },
  { t: at('Entonces'), word: 'Entonces', subject: 'pipo', desc: 'Pipo en el porche de la abuela, con sus botas, preocupado',
    setup({ C, P }) { only(C, ['pipo']); const p = C.pipo; p.place(RUN[0][0], PORCH.y, RUN[0][1], 0, 1); P.pipoBoots = true; p.expression = 'sad'; p.lookDown(0.15); P.storm = 1; },
    cam: { from: { pos: [-4.9, 1.35, 3.6], look: [-6.0, 1.55, 4.6] }, to: { pos: [-5.15, 1.4, 3.85], look: [-6.0, 1.55, 4.6] }, ease: easeInOut } },
  { t: at('abuela', 2), word: 'abuela', subject: 'abuela', desc: 'Recuerdo (sepia): la abuela le guiña el ojo', sepia: () => 0.85,
    setup({ C, P, t }) { only(C, ['abuela']); const g = C.abuela; g.place(-7.4, PORCH.y + 0.45 - g.dims.L, 7.0, 10, 7.0); g.pose('sit'); g.brazos(-0.9, -0.9); g.expression = 'wink'; P.rock = Math.sin(t * 2.2) * 0.05; },
    cam: { from: { pos: [-6.3, 1.6, 7.0], look: [-7.4, 1.55, 7.0] }, to: { pos: [-6.5, 1.58, 7.0], look: [-7.4, 1.55, 7.0] }, ease: easeInOut } },
  { t: at('quité'), word: 'quité', subject: 'pipo', desc: 'Se quita las botas: se hunden en el lodo con burbujas',
    setup({ C, P, u, t }) { only(C, ['pipo']); const p = C.pipo; p.place(RUN[0][0], PORCH.y + floatY(t) * easeOut(clamp(u / 0.3)), RUN[0][1], 0, 1); p.expression = 'determined'; p.lookDown(lerp(0.4, 0, clamp((u - 0.5) / 0.3))); P.mudBoots = easeIn(clamp(u / 0.9)); P.storm = 1; },
    cam: { from: { pos: [-4.4, 1.6, 2.9], look: [-6.0, 1.1, 4.5] }, to: { pos: [-4.6, 1.35, 3.1], look: [-5.9, 0.75, 4.4] }, ease: easeInOut } },
  { t: at('Corrí'), word: 'Corrí', subject: 'pipo', desc: 'Corre sobre el lodo sin hundirse (tracking frontal)',
    setup({ C, P, u, t, T }) { only(C, ['pipo', 'aldeano2']); sunk(C.aldeano2, ...MUD_SPOTS.aldeano2, T); C.aldeano2.expression = 'scared'; const p = C.pipo; const e = clamp(u); const x = lerp(RUN[0][0], RUN[1][0] + 0.6, e), z = lerp(RUN[0][1], RUN[1][1] + 0.5, e); p.place(x, mudLevel(T) + 0.02 + Math.abs(Math.sin(t * 11)) * 0.06, z, RUN[1][0], RUN[1][1]); p.pose('run', t); p.expression = 'determined'; P.run = { x, z }; P.storm = 1; },
    cam: { dyn: (u, d) => { const r = d.C.pipo.root.position; return { pos: new THREE.Vector3(r.x + 1.3, r.y + 0.8, r.z + 1.5), look: new THREE.Vector3(r.x, r.y + 0.5, r.z) }; } } },
  { t: at('como', 2), word: 'como', subject: 'pipo', desc: 'Salta ligero sobre la cabeza de un aldeano',
    setup({ C, P, u, t, T }) { only(C, ['pipo', 'aldeano2', 'aldeano3']); sunk(C.aldeano2, ...MUD_SPOTS.aldeano2, T); sunk(C.aldeano3, ...MUD_SPOTS.aldeano3, T); C.aldeano2.expression = 'scared'; C.aldeano3.expression = 'scared'; const p = C.pipo; const x = lerp(RUN[1][0] + 0.6, RUN[2][0], u), z = lerp(RUN[1][1] + 0.5, RUN[2][1], u); p.place(x, mudLevel(T) + 0.02 + Math.sin(u * PI) * 1.1, z, VALVE[0], VALVE[1]); p.pose('fly'); p.expression = 'smile'; P.storm = 1; },
    cam: { dyn: (u, d) => { const r = d.C.pipo.root.position; return { pos: new THREE.Vector3(r.x + 1.2, r.y + 0.9, r.z + 2.4), look: new THREE.Vector3(r.x, r.y + 0.5, r.z) }; } } },
  { t: at('Giré'), word: 'Giré', subject: [0, 1.15, 1.0], desc: 'Agarra la válvula y hace fuerza',
    setup({ C, P, u, T, t }) { only(C, ['pipo']); const p = C.pipo; p.place(RUN[2][0], mudLevel(T) + 0.02, RUN[2][1], VALVE[0], VALVE[1]); p.brazos(-1.15, -1.15 + Math.sin(t * 20) * 0.04); p.expression = 'strain'; P.wheel = easeIn(u) * 1.5; P.storm = 1; },
    cam: { from: { pos: [0.75, 1.5, 2.1], look: [-0.15, 1.1, 1.05] }, to: { pos: [0.55, 1.4, 1.9], look: [-0.15, 1.1, 1.05] }, ease: easeInOut } },
  { t: at('fue'), word: 'fue', subject: [0, 0.3, 1.0], desc: 'La válvula gira y el lodo se va en remolino; los adultos quedan libres',
    setup({ C, P, u, T, t }) { only(C, ['pipo', ...ADULTS]); ADULTS.forEach((n) => { const [x, z] = MUD_SPOTS[n]; const c = C[n]; c.place(x, Math.min(0, mudLevel(T) - 4 * c.dims.f + 0.04), z, VALVE[0], VALVE[1]); c.expression = u > 0.6 ? 'smile' : 'scared'; }); const p = C.pipo; p.place(RUN[2][0], Math.max(0, mudLevel(T)) + 0.02, RUN[2][1], VALVE[0], VALVE[1]); p.brazos(-1.15, -1.15); p.expression = 'determined'; P.wheel = 1.5 + u * 6; P.swirl = 1; P.storm = 1 - easeIn(u); },
    cam: { from: { pos: [1.5, 7.5, 6.0], look: [0, 0, 1] }, to: { pos: [3.2, 11, 6.5], look: [0, 0, 1] }, ease: easeOut } },
  { t: at('Desde'), word: 'Desde', subject: 'pipo', desc: '¡Los adultos llevan a Pipo en hombros! La abuela aplaude',
    setup({ C, P, t }) { only(C, ['pipo', 'alcalde', 'aldeano1', 'aldeano2', 'abuela']); const a = C.alcalde; a.place(0.6, 0, 3.2, 0.6, 20); a.brazos(-1.6, -1.6); a.expression = 'smile'; const p = C.pipo; p.place(0.6, a.dims.H + 0.02 - p.dims.L + Math.abs(Math.sin(t * 6)) * 0.05, 3.15, 0.6, 20); p.pose('sit'); p.brazos(-PI * 0.9 + Math.sin(t * 8) * 0.15, -PI * 0.9 - Math.sin(t * 8) * 0.15); p.expression = 'smile'; C.aldeano1.place(-1.6, 0, 3.6, 0.6, 3.2); C.aldeano1.brazos(-PI * 0.9, -PI * 0.9); C.aldeano1.expression = 'smile'; C.aldeano2.place(2.7, 0, 3.6, 0.6, 3.2); C.aldeano2.brazos(-PI * 0.9, -PI * 0.9); C.aldeano2.expression = 'smile'; const g = C.abuela; g.place(-0.6, 0, 6.2, 0.6, 3.2); const w = Math.sin(t * 14) > 0 ? -1.35 : -1.1; g.brazos(w, w); g.expression = 'smile'; },
    cam: { from: { pos: [0.6, 0.9, 8.0], look: [0.6, 2.6, 3.2] }, to: { pos: [0.6, 1.1, 8.9], look: [0.6, 2.4, 3.2] }, ease: easeOut } },
  { t: at('nadie', 2), word: 'nadie', subject: [-5, 2.05, -5.7], desc: 'El cartel nuevo de la báscula: TODOS PESAMOS IGUAL; Pipo flota sonriente',
    setup({ C, P, t }) { only(C, ['pipo']); const p = C.pipo; p.place(-3.9, 0.32 + floatY(t), -4.0, -3.0, 10); p.brazos(-0.4, -PI * 0.7 + Math.sin(t * 6) * 0.25); p.expression = 'smile'; P.newSign = true; },
    cam: { from: { pos: [-2.3, 1.4, -0.6], look: [-3.9, 0.9, -4.0] }, to: { pos: [-4.7, 2.2, -1.9], look: [-5, 2.05, -5.7] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'pipo',
  title: 'Pipo, el niño pluma',
  audio: 'audio/pipo.mp3',
  duration: 43.1,
  exposure: 1.05,
  ao: { intensity: 0.9, radius: 0.5 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [{ t: at('pesado'), type: 'boom' }], // solo el impacto grave en la regla
  build,

  reset(W, C) {
    // botas de piedra de Pipo (accesorio de las piernas)
    const p = C.pipo;
    if (!p.boots) {
      p.boots = [];
      for (const leg of [p.piernaIzq, p.piernaDer]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 1.4), W.rockMat); b.position.set(0, -0.68, 0.08); b.castShadow = true; leg.add(b); p.boots.push(b);
      }
    }
    for (const c of Object.values(C)) c.place(0, 0, 40);
    return { storm: 0, needle: 0, porchBoots: false, pipoBoots: false, mudBoots: 0, rock: 0, wind: false, tilt: false, wheel: 0, swirl: 0, newSign: false };
  },

  apply(W, { shot, u, T, P, C, grade }) {
    grade.vignette.value = 0.22;
    // fundido a negro al final
    const fade = clamp((T - 42.6) / 0.5);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);

    // Tormenta
    const s = P.storm || 0;
    W.sky.uniforms.storm.value = s;
    W.cloudMat.color.set('#ffffff').lerp(new THREE.Color('#5d636b'), s);
    W.sun.intensity = lerp(3.2, 0.9, s);
    W.hemi.intensity = lerp(1.25, 0.95, s);
    W.hemi.color.set('#fff6e6').lerp(new THREE.Color('#b8c4d4'), s);
    W.clouds.forEach((c, i) => { c.position.x += 0; c.rotation.y = T * 0.002 * (i % 3 - 1); });

    // Lluvia
    W.rain.visible = s > 0.05;
    if (W.rain.visible) {
      const a = W.rain.geometry.attributes.position.array;
      W.rainSeeds.forEach(([x, y0, z], i) => {
        const y = 18 - ((y0 + T * 16) % 18);
        a[i * 6] = x; a[i * 6 + 1] = y; a[i * 6 + 2] = z; a[i * 6 + 3] = x + 0.04; a[i * 6 + 4] = y - 0.45; a[i * 6 + 5] = z;
      });
      W.rain.geometry.attributes.position.needsUpdate = true;
      W.rain.material.opacity = 0.5 * s;
    }

    // Lodo, remolino y casas que se hunden
    const m = mudLevel(T);
    W.mud.visible = m > -0.15; W.mud.position.y = m;
    W.mudTex.offset.set(Math.sin(T * 0.2) * 0.05, T * 0.01);
    W.swirl.visible = !!P.swirl && W.mud.visible; W.swirl.position.y = m + 0.01; W.swirl.rotation.z = -T * 2.5;
    const hs = houseSink(T);
    W.houses.forEach((h, i) => { h.position.y = hs * (0.7 + (i % 3) * 0.15); h.rotation.z = hs * 0.12 * (i % 2 ? 1 : -1); h.rotation.x = hs * 0.08; });

    // Báscula: aguja y cartel
    W.needle.rotation.z = lerp(PI * 0.65, -PI * 0.55, P.needle || 0) + (P.needle ? Math.sin(T * 30) * 0.03 * (1 - u) : 0);
    W.scaleSign.material = P.newSign ? W.signNew : W.signOld;

    // Porche, botas, mecedora
    W.rocker.rotation.x = P.rock || 0;
    W.porchBoots.visible = !!P.porchBoots;
    W.mudBoots.visible = P.mudBoots > 0;
    if (W.mudBoots.visible) W.mudBoots.position.set(-5.7, m + 0.1 - P.mudBoots * 0.45, 4.3);
    if (C.pipo.boots) C.pipo.boots.forEach((b) => (b.visible = !!P.pipoBoots));

    // Válvula
    W.wheel.rotation.y = -(P.wheel || 0);

    // Ondas en el lodo detrás de Pipo
    W.ripples.forEach((r, i) => {
      const age = ((T * 2.2 + i / W.ripples.length) % 1);
      r.visible = !!P.run && W.mud.visible;
      if (r.visible) { r.position.set(P.run.x + 0.5 * (i % 2 ? 1 : -1) * age * 0.2 + (i * 0.17), m + 0.012, P.run.z + i * 0.13); r.scale.setScalar(0.5 + age * 2.4); r.material.opacity = 0.7 * (1 - age); }
    });

    // Hojas en el viento
    W.leaves.forEach(([l, a, b, c]) => {
      l.visible = !!P.wind;
      if (l.visible) { const k = (T * 0.9 + a) % 1; l.position.set(lerp(-3, 9, k), 0.3 + b * 2 + Math.sin(T * 5 + c * 9) * 0.2, 1.5 + c * 3); l.rotation.set(T * 7 * a, T * 5 * b, T * 6 * c); }
    });
  },
};
