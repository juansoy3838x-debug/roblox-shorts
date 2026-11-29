// Historia 9: "El auto" (misterio, 60.2 s). Camino de tierra en el bosque, de noche; auto bajo un árbol enorme.
// El audio ya trae su música: no se añaden SFX sintéticos. Sin pantalla dividida. Se entrega solo el video limpio.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [0.08, 2.9, 'Una chica estaba en el auto con su novio a altas horas de la noche'], [3.11, 5.36, 'cuando unos golpes en la parte trasera los interrumpieron.'],
  [5.89, 6.3, 'Molesto,'], [6.54, 8.5, 'él decidió salir a enfrentar al responsable.'],
  [8.93, 9.24, 'Ella,'], [9.36, 9.85, 'asustada,'], [10.06, 10.96, 'le suplicó que no fuera.'],
  [11.41, 12.46, 'Él la besó en la frente'], [12.57, 14.34, 'y le pidió que cerrara bien las puertas.'],
  [14.8, 15.46, 'Minutos después,'], [15.72, 17.85, 'comenzaron a escucharse golpes irregulares afuera.'],
  [18.3, 18.6, 'Luego,'], [18.82, 20.38, 'un goteo constante sobre el techo,'], [20.61, 21.64, 'como si empezara a llover.'],
  [22.12, 23.18, 'Pasaron cinco minutos,'], [23.4, 23.86, 'diez,'], [24.1, 24.45, 'veinte…'], [24.55, 24.85, 'Su'], [24.99, 26.06, 'novio no regresaba.'],
  [26.49, 27.85, 'Afuera reinaba el silencio.'], [28.18, 29.66, 'Solo aquel goteo seguía cayendo.'],
  [30.12, 31.92, 'Con las manos temblando, llamó a la policía.'],
  [32.36, 34.52, 'Cuando finalmente aparecieron las luces de una patrulla,'], [34.8, 35.41, 'el goteo se'], [35.5, 36.16, 'detuvo de repente.'],
  [36.61, 38.68, 'Pero los agentes le hicieron una petición extraña:'], [39.11, 40.61, '—Sal del auto con los ojos cerrados.'], [41.06, 41.73, 'Ella obedeció.'],
  [42.19, 43.07, '—Camina con nosotros'], [43.16, 43.26, 'y,'], [43.37, 44.13, 'pase lo que pase,'], [44.26, 45.16, 'no mires atrás.'],
  [45.62, 46.93, 'La chica avanzó lentamente,'], [47.19, 48.6, 'pero una pregunta la atormentaba:'], [49.02, 50.73, '¿por qué nadie decía nada de su novio?'],
  [51.18, 52.25, 'Incapaz de resistirse,'], [52.49, 53.2, 'abrió los ojos'], [53.29, 54.18, 'y miró hacia atrás.'],
  [54.57, 55.6, 'Lo que vio la dejó'], [55.68, 56.71, 'completamente devastada.'],
  [57.15, 57.31, 'Tú,'], [57.52, 58.51, 'que eres tan inteligente,'], [58.77, 59.03, '¿sabes'], [59.1, 59.96, 'cuál era la respuesta?'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const WORDS = [];
CHUNKS.forEach(([t0, t1, text]) => {
  const words = text.split(' ');
  const weights = words.map((w) => syllables(w) + 0.35);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = t0;
  words.forEach((w, i) => { const d = ((t1 - t0) * weights[i]) / total; WORDS.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…!¡¿?—]/g, '') }); t += d; });
  WORDS[WORDS.length - 1].t1 = t1 + 0.18;
});
const at = (w, n = 1) => { const hits = WORDS.filter((x) => x.text.toLowerCase() === w.toLowerCase()); return +hits[n - 1].t0.toFixed(2); };
const captions = WORDS.map((w) => ({ ...w, color: '#ffffff' }));

// ---------------------------------------------------------------- escenario
// Auto en el origen mirando a +z. Cabina z -1.0..0.95, techo y = ROOF. Árbol a la izquierda con una rama sobre el techo.
const ROOF = 1.85;
const SEAT_Y = 0.68, SEAT_Z = -0.2;
const HANG = [0.0, 0.5];            // dónde cuelga (sobre el techo)
const BR_Y = 4.4;
const COP_POS = [1.6, 9.8];         // patrulla estacionada
const T_DRIP = at('goteo'), T_STOP = at('detuvo');
const T_WALK0 = at('Camina'), T_WALK1 = at('abrió');
const walkZ = (T) => lerp(0.9, 5.0, easeInOut(clamp((T - T_WALK0) / (T_WALK1 - T_WALK0))));

function dirtTex() {
  const rnd = mulberry32(7);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#4a3d2e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.15)' : 'rgba(255,230,190,0.07)'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  }, { repeat: true });
}
function grassTex() {
  const rnd = mulberry32(5);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2f4a2a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? '#273f23' : '#3a5a33'; g.fillRect(rnd() * w, rnd() * h, 2, 5); }
  }, { repeat: true });
}
function clockTex(text) {
  return canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5cf2ff'; g.font = 'bold 70px "Courier New", monospace'; g.textAlign = 'center'; g.fillText(text, w / 2, 72);
  });
}

function pine(scene, x, z, s) {
  box(scene, M('#3e2c1c'), 0.35 * s, 1.4 * s, 0.35 * s, x, 0.7 * s, z);
  const leaf = M('#1d3320', { flatShading: true });
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.3 - i * 0.32) * s, 1.5 * s, 7), leaf); c.position.set(x, (1.6 + i * 0.85) * s, z); c.castShadow = true; scene.add(c); }
}

/** Auto de bloques. Devuelve el grupo y sus partes móviles. */
function makeCar(scene, col, { police = false } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const paint = M(col, { roughness: 0.35, metalness: 0.3 });
  const dark = M('#151515', { roughness: 0.6 });
  box(g, dark, 2.1, 0.1, 4.9, 0, 0.4, 0, { cast: false });
  box(g, paint, 2.2, 0.7, 1.6, 0, 0.7, 1.7);       // cofre
  box(g, paint, 2.2, 0.7, 1.5, 0, 0.7, -1.75);     // cajuela
  box(g, paint, 2.2, 0.08, 1.98, 0, ROOF, -0.03);  // techo
  box(g, M('#8a8580', { roughness: 1 }), 2.0, 0.02, 1.9, 0, ROOF - 0.05, -0.03, { cast: false }); // forro del techo
  for (const x of [-1.04, 1.04]) for (const z of [0.93, -0.99]) box(g, paint, 0.1, ROOF - 1.05, 0.1, x, (ROOF + 1.05) / 2, z);
  for (const x of [-1.04, 1.04]) box(g, paint, 0.1, ROOF - 1.05, 0.1, x, (ROOF + 1.05) / 2, -0.15); // pilar B
  const glass = new THREE.MeshStandardMaterial({ color: '#9fb7d6', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  pane(2.0, ROOF - 1.05, 0, (ROOF + 1.05) / 2, 0.95, 0);   // parabrisas
  pane(2.0, ROOF - 1.05, 0, (ROOF + 1.05) / 2, -1.0, 0);   // vidrio trasero
  // puertas (giran sobre la bisagra delantera)
  const doors = [];
  for (const s of [-1, 1]) {
    const d = new THREE.Group(); d.position.set(s * 1.07, 0, 0.9); g.add(d);
    box(d, paint, 0.08, 0.7, 1.88, 0, 0.7, -0.95);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.86, ROOF - 1.07), glass); gl.rotation.y = PI / 2; gl.position.set(0, (ROOF + 1.05) / 2, -0.95); d.add(gl);
    box(d, M('#c8ccd0', { metalness: 0.8, roughness: 0.3 }), 0.04, 0.05, 0.2, s * 0.05, 0.92, -0.5); // manija
    const lock = box(d, M('#222'), 0.04, 0.1, 0.04, -s * 0.06, 1.1, -1.5, { cast: false }); // seguro
    d.userData.lock = lock; doors.push(d);
  }
  for (const [x, z] of [[-1.05, 1.6], [1.05, 1.6], [-1.05, -1.6], [1.05, -1.6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 18), M('#111')); w.rotation.z = PI / 2; w.position.set(x, 0.38, z); w.castShadow = true; g.add(w); box(g, M('#9aa0a6', { metalness: 0.8 }), 0.3, 0.3, 0.3, x * 1.02, 0.38, z, { cast: false }); }
  const head = new THREE.MeshStandardMaterial({ color: '#fffbe0', emissive: '#fff3b0', emissiveIntensity: 0.2 });
  for (const x of [-0.75, 0.75]) box(g, head, 0.4, 0.15, 0.05, x, 0.85, 2.51, { cast: false });
  const tail = new THREE.MeshStandardMaterial({ color: '#5a0a0a', emissive: '#ff2020', emissiveIntensity: 1.2 });
  for (const x of [-0.8, 0.8]) box(g, tail, 0.35, 0.14, 0.05, x, 0.85, -2.51, { cast: false });
  box(g, M('#c8ccd0', { metalness: 0.8 }), 2.2, 0.12, 0.12, 0, 0.42, 2.52); box(g, M('#c8ccd0', { metalness: 0.8 }), 2.2, 0.12, 0.12, 0, 0.42, -2.52);
  const out = { g, doors, tail, head };
  if (police) {
    box(g, M('#111'), 2.22, 0.3, 4.92, 0, 0.62, 0, { cast: false });
    out.red = new THREE.MeshStandardMaterial({ color: '#600', emissive: '#ff2020', emissiveIntensity: 0 });
    out.blue = new THREE.MeshStandardMaterial({ color: '#006', emissive: '#2050ff', emissiveIntensity: 0 });
    box(g, M('#222'), 1.3, 0.12, 0.35, 0, ROOF + 0.1, 0); box(g, out.red, 0.6, 0.14, 0.3, -0.33, ROOF + 0.2, 0, { cast: false }); box(g, out.blue, 0.6, 0.14, 0.3, 0.33, ROOF + 0.2, 0, { cast: false });
    out.lights = [new THREE.PointLight('#ff2a2a', 0, 18, 1.2), new THREE.PointLight('#2a5aff', 0, 18, 1.2)];
    out.lights[0].position.set(-0.6, ROOF + 0.6, 0); out.lights[1].position.set(0.6, ROOF + 0.6, 0); g.add(...out.lights);
    out.beam = new THREE.SpotLight('#fff6e0', 0, 30, 0.45, 0.5, 1.2); out.beam.position.set(0, 0.9, 2.6); out.beam.target.position.set(0, 0.5, 12); g.add(out.beam, out.beam.target);
  } else {
    // interior: asientos, tablero, volante, reloj
    const seatM = M('#3a3330', { roughness: 0.95 });
    for (const x of [-0.45, 0.45]) { box(g, seatM, 0.72, 0.16, 0.6, x, 0.6, SEAT_Z); const b = box(g, seatM, 0.72, 0.85, 0.16, x, 1.05, -0.55); b.rotation.x = -0.12; box(g, seatM, 0.4, 0.22, 0.12, x, 1.58, -0.6); }
    box(g, seatM, 1.9, 0.6, 0.5, 0, 0.75, -0.8);
    box(g, M('#1e1e22', { roughness: 0.7 }), 2.0, 0.32, 0.4, 0, 1.0, 0.75);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 20), M('#111')); wheel.position.set(-0.45, 1.18, 0.5); wheel.rotation.x = -0.35; g.add(wheel);
    out.clockTex = ['00:05', '00:10', '00:20', '00:24'].map(clockTex);
    out.clock = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.08), new THREE.MeshBasicMaterial({ map: out.clockTex[0], toneMapped: false })); out.clock.position.set(0, 1.12, 0.545); out.clock.rotation.x = -0.25; out.clock.rotation.y = PI; g.add(out.clock);
    out.clock.rotation.order = 'YXZ'; out.clock.rotation.set(-0.25, PI, 0); out.clock.position.z = 0.54;
    out.dome = new THREE.PointLight('#ffcf8a', 1.0, 3, 1.5); out.dome.position.set(0, ROOF - 0.15, -0.2); g.add(out.dome);
    out.dash = new THREE.PointLight('#5cf2ff', 0.25, 1.6, 1.5); out.dash.position.set(0, 1.3, 0.45); g.add(out.dash);
  }
  return out;
}

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(91);
  scene.background = new THREE.Color('#05070f');
  scene.fog = new THREE.Fog('#0b1020', 16, 70);
  // cielo con luna y estrellas
  const sp = [];
  for (let i = 0; i < 700; i++) { const a = rnd() * PI * 2, e = 0.15 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: '#eef2ff', fog: false })); moon.position.set(-120, 160, -260); scene.add(moon);

  W.hemi = new THREE.HemisphereLight('#8090c8', '#22222c', 0.85); scene.add(W.hemi);
  W.moon = new THREE.DirectionalLight('#9fb4ff', 2.0);
  W.moon.position.set(-8, 16, -10); W.moon.target.position.set(0, 0, 0); W.moon.castShadow = true; W.moon.shadow.mapSize.set(2048, 2048);
  Object.assign(W.moon.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); W.moon.shadow.bias = -0.0005;
  scene.add(W.moon, W.moon.target);

  box(scene, texMat(grassTex(), 40, 40, { roughness: 1 }), 200, 1, 200, 0, -0.5, 0, { cast: false });
  box(scene, texMat(dirtTex(), 3, 30, { roughness: 1 }), 5, 0.04, 120, 0.8, 0.02, 0, { cast: false });
  for (let i = 0; i < 70; i++) { const a = rnd() * PI * 2, r = 7 + rnd() * 35; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x - 0.8) < 4.5) continue; pine(scene, x, z, 1.4 + rnd() * 1.6); }

  // el árbol grande junto al auto
  const bark = M('#3b2a1c', { roughness: 1 });
  box(scene, bark, 0.9, 7.5, 0.9, 3.9, 3.75, HANG[1] - 1.2, { label: 'árbol', colliders });
  box(scene, bark, 4.6, 0.35, 0.35, 1.6, BR_Y, HANG[1]).rotation.z = -0.08; box(scene, bark, 0.35, 0.35, 1.4, 3.8, BR_Y + 0.15, HANG[1] - 0.6);
  box(scene, bark, 2.2, 0.28, 0.28, 3.0, 5.4, HANG[1] - 1.6).rotation.set(0.3, -0.4, -0.5);
  const leaf = M('#1b2d1c', { flatShading: true, roughness: 1 });
  for (const [x, y, z, s] of [[3.9, 7.6, -0.7, 3.6], [2.0, 6.8, 0.2, 2.6], [5.2, 6.9, 0.4, 2.4], [3.4, 8.8, -1.4, 2.4], [0.4, 6.4, 0.8, 1.8]]) box(scene, leaf, s, s * 0.7, s, x, y, z);

  W.car = makeCar(scene, '#2a5560');
  // farola solitaria junto al camino
  box(scene, M('#2b2d31', { metalness: 0.5 }), 0.14, 4.4, 0.14, -2.6, 2.2, 3.2); box(scene, M('#2b2d31', { metalness: 0.5 }), 0.9, 0.1, 0.12, -2.2, 4.35, 3.2);
  box(scene, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf70', emissiveIntensity: 2 }), 0.4, 0.12, 0.3, -1.85, 4.28, 3.2, { cast: false });
  W.lamp = new THREE.PointLight('#ffcf8a', 34, 22, 1.4); W.lamp.position.set(-1.85, 4.1, 3.2); W.lamp.castShadow = true; W.lamp.shadow.mapSize.set(2048, 2048); W.lamp.shadow.bias = -0.002; scene.add(W.lamp);
  W.cop = makeCar(scene, '#f2f2f2', { police: true });
  W.tailLight = new THREE.PointLight('#ff2020', 0.6, 5, 1.6); W.tailLight.position.set(0, 0.9, -3.0); scene.add(W.tailLight);

  // golpecitos en el techo: abolladuras que aparecen en el forro (vistas desde dentro)
  W.taps = [];
  const dentM = M('#5e5a55', { roughness: 1 });
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), dentM); d.scale.set(1, 0.35, 1); d.position.set(-0.35 + (i % 3) * 0.32, ROOF - 0.075, -0.45 + Math.floor(i / 3) * 0.5); d.userData.p = rnd(); scene.add(d); W.taps.push(d); }

  W.key = new THREE.PointLight('#ffd2b0', 0, 4, 1.5); scene.add(W.key);
  W.torch = new THREE.SpotLight('#fff6dd', 0, 14, 0.4, 0.5, 1.2); scene.add(W.torch, W.torch.target);
  return W;
}

// ---------------------------------------------------------------- reparto (más pequeños que el auto)
const cast = [
  { name: 'chica', height: 1.4, skin: '#f1c9a5', shirt: '#8e44ad', pants: '#2c3e50', shoes: '#f5f5f5', hair: '#e0b04a', hairStyle: 'long' },
  { name: 'novio', height: 1.5, skin: '#e8b892', shirt: '#c0392b', pants: '#34495e', shoes: '#222', hair: '#2b1a12', hairStyle: 'curly' },
  { name: 'sombra', height: 1.9, skin: '#141414', shirt: '#0c0c0c', pants: '#0a0a0a', shoes: '#070707', hair: '#060606', hairStyle: 'long' },
  { name: 'poli1', height: 1.75, skin: '#d9a07a', shirt: '#1f3a6e', pants: '#14213d', shoes: '#111', hair: '#1c1c1c', hairStyle: 'curly' },
  { name: 'poli2', height: 1.7, skin: '#b9825c', shirt: '#1f3a6e', pants: '#14213d', shoes: '#111', hair: '#2b1a12', hairStyle: 'bun' },
];
// alturas de cara: sentada (en el auto) y de pie
const HF = { chica: 1.38, novio: 1.43 };      // sentados
const HS = { chica: 1.24, novio: 1.33, poli1: 1.55, poli2: 1.5, sombra: 1.68 }; // de pie

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x) { c.place(x, SEAT_Y - c.dims.L, SEAT_Z, x, 5); c.pose('sit'); }
const HER = 0.45, HIM = -0.45;
function inCar(C, { him = true } = {}) { seat(C.chica, HER); C.chica.brazos(-0.75, -0.75); if (him) { seat(C.novio, HIM); C.novio.brazos(-1.15, -1.15); } }
/** La criatura agachada sobre el techo, con la chaqueta del novio. */
function creature(C, T, { look = 0, tap = true } = {}) {
  const s = C.sombra; s.place(0.1, ROOF + 0.05, -0.15, 1.5, 6); s.pose('kneel'); s.lookDown(0.05);
  s.brazos(-0.75 + (tap ? Math.max(0, Math.sin(T * 9)) * 0.25 : 0), -1.0); s.expression = 'creepy'; s.blinkPeriod = 99; s.turnHead(look);
}
/** Ella camina con los agentes hacia la patrulla. */
function escort(C, T, { eyes = 'sleepy', walking = true, ahead = false } = {}) {
  const z = walkZ(T), w = walking && T < T_WALK1;
  C.chica.place(1.5, 0, z, 1.5, 20); C.chica.expression = eyes; C.chica.blinkPeriod = 99; if (w) C.chica.pose('walk', T * 0.45, 0.5); C.chica.brazos(-0.2, -0.2);
  C.poli1.place(0.85, 0, z + 0.1, 0.85, 20); C.poli1.brazos(-0.4, -0.25); if (w) C.poli1.pose('walk', T * 0.45 + 1, 0.5); C.poli1.expression = 'neutral';
  C.poli2.place(2.15, 0, z - 0.1, 2.15, 20); C.poli2.brazos(-0.25, -0.4); if (w) C.poli2.pose('walk', T * 0.45 + 2, 0.5); C.poli2.expression = 'neutral';
  if (ahead) { C.poli1.place(0.4, 0, z + 1.5, 1.5, z); C.poli2.place(2.7, 0, z + 1.4, 1.5, z); C.poli1.brazos(0, 0); C.poli2.brazos(0, 0); }
}
const TWO = { fov: 50, from: { pos: [0.1, 1.45, 3.0], look: [0, 1.3, SEAT_Z] }, to: { pos: [0.08, 1.42, 2.7], look: [0, 1.3, SEAT_Z] }, ease: easeInOut }; // a través del parabrisas
const FACE_HER = { fov: 60, from: { pos: [0.52, 1.4, 0.74], look: [HER, HF.chica, SEAT_Z] }, to: { pos: [0.5, 1.4, 0.68], look: [HER, HF.chica, SEAT_Z] }, ease: easeInOut };
const FACE_HIM = { fov: 60, from: { pos: [-0.52, 1.45, 0.74], look: [HIM, HF.novio, SEAT_Z] }, to: { pos: [-0.5, 1.45, 0.68], look: [HIM, HF.novio, SEAT_Z] }, ease: easeInOut };
const UP_HER = { fov: 64, from: { pos: [0.62, 1.15, 0.62], look: [0.2, 1.75, -0.35] }, to: { pos: [0.6, 1.15, 0.58], look: [0.2, 1.77, -0.35] }, ease: easeInOut }; // ella y el techo
const BACKSEAT = { fov: 62, from: { pos: [-0.5, 1.42, 0.35], look: [HER, 1.3, SEAT_Z] }, to: { pos: [-0.48, 1.42, 0.3], look: [HER, 1.3, SEAT_Z] }, ease: easeInOut }; // desde el asiento vacío del conductor
const EMPTY = { fov: 62, from: { pos: [0.8, 1.45, 0.55], look: [HIM, 1.0, SEAT_Z] }, to: { pos: [0.78, 1.43, 0.5], look: [HIM, 1.0, SEAT_Z] }, ease: easeInOut };

const SHOTS = [
  // ---------------- en el auto
  { t: 0.0, word: 'Una chica', subject: [0, 1.2, 0], desc: 'Bosque de noche: el auto estacionado junto a un árbol y una farola',
    setup({ C }) { only(C, ['chica', 'novio']); inCar(C); },
    cam: { from: { pos: [7.5, 4.5, 9.5], look: [0, 1.3, 0] }, to: { pos: [5.5, 2.4, 7.0], look: [0, 1.2, 0] }, ease: easeInOut } },
  { t: at('auto'), word: 'auto', subject: [0, 1.35, SEAT_Z], desc: 'A través del parabrisas: la pareja charla y ríe',
    setup({ C, P, t }) { only(C, ['chica', 'novio']); inCar(C); C.chica.expression = 'smile'; C.novio.expression = 'smile'; C.chica.turnHead(-0.35); C.novio.turnHead(0.35 + Math.sin(t * 3) * 0.05); P.key = [0, 1.6, 0.6, 0.8]; },
    cam: TWO },
  { t: at('noche'), word: 'noche', subject: 'chica', desc: 'Ella ríe, iluminada por el tablero',
    setup({ C, P }) { only(C, ['chica', 'novio']); inCar(C); C.chica.expression = 'smile'; C.chica.turnHead(-0.3); P.key = [0.3, 1.45, 0.5, 0.7]; },
    cam: FACE_HER },
  { t: at('cuando'), word: 'golpes', subject: [0, 0.9, -2.4], desc: '¡Golpes! La parte trasera del auto se sacude',
    shake: (u, T) => 0.02 * Math.max(0, Math.sin(T * 9)) ** 6,
    setup({ C, P, T }) { only(C, []); P.rock = Math.max(0, Math.sin(T * 9)) ** 6; },
    cam: { from: { pos: [1.9, 1.0, -4.9], look: [0, 0.9, -2.3] }, to: { pos: [1.8, 1.0, -4.7], look: [0, 0.9, -2.3] }, ease: easeInOut } },
  { t: at('trasera'), word: 'trasera', subject: [0, 1.35, SEAT_Z], desc: 'Los dos se sobresaltan y miran hacia atrás',
    shake: (u, T) => 0.008 * Math.max(0, Math.sin(T * 9)) ** 6,
    setup({ C, P, T }) { only(C, ['chica', 'novio']); inCar(C); C.chica.expression = 'scared'; C.novio.expression = 'scared'; C.chica.turnHead(0.7); C.novio.turnHead(-0.7); P.rock = Math.max(0, Math.sin(T * 9)) ** 6; P.key = [0, 1.6, 0.6, 0.8]; },
    cam: TWO },
  { t: at('interrumpieron'), word: 'interrumpieron', subject: [0, 1.2, -4], desc: 'Por el vidrio trasero: solo oscuridad',
    setup({ C }) { only(C, ['chica', 'novio']); inCar(C); },
    cam: { fov: 60, from: { pos: [0.0, 1.4, -0.65], look: [0, 1.2, -5] }, to: { pos: [0.0, 1.4, -0.72], look: [0, 1.2, -5] }, ease: easeIn } },
  { t: at('Molesto'), word: 'Molesto', subject: 'novio', desc: 'Él, molesto',
    setup({ C, P }) { only(C, ['chica', 'novio']); inCar(C); C.novio.expression = 'angry'; C.novio.turnHead(0.25); P.key = [-0.3, 1.5, 0.5, 0.7]; },
    cam: FACE_HIM },
  { t: at('decidió'), word: 'decidió salir', subject: 'novio', desc: 'Abre la puerta y sale del auto',
    setup({ C, P, u, t }) { only(C, ['chica', 'novio']); seat(C.chica, HER); C.chica.expression = 'scared'; const k = C.novio; const e = easeOut(clamp(u / 0.8)); k.place(lerp(-1.45, -1.7, e), 0, lerp(0.2, -1.4, e), -1.7, -5); k.pose('walk', t * 0.6, 1 - e * 0.5); k.expression = 'angry'; P.door = 1; },
    cam: { from: { pos: [-4.0, 1.4, 2.6], look: [-1.2, 1.1, -0.3] }, to: { pos: [-3.8, 1.4, 2.4], look: [-1.3, 1.1, -0.6] }, ease: easeInOut } },
  { t: at('enfrentar'), word: 'enfrentar', subject: 'novio', desc: 'Camina hacia atrás del auto, bañado por la luz roja',
    setup({ C, P, u, t }) { only(C, ['chica', 'novio']); inCar(C, { him: false }); const k = C.novio; k.place(-1.7, 0, lerp(-1.6, -3.6, u), -1.7, -10); k.pose('walk', t * 0.6); k.expression = 'angry'; P.door = 1; },
    cam: { from: { pos: [-3.3, 1.5, 1.0], look: [-1.7, 1.1, -3.0] }, to: { pos: [-3.2, 1.5, 0.6], look: [-1.7, 1.1, -3.4] }, ease: easeInOut } },
  { t: at('Ella'), word: 'Ella, asustada', subject: 'chica', desc: 'Ella, aterrada, sola en el asiento',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.expression = 'scared'; C.chica.turnHead(-0.4); P.door = 1; P.key = [0.3, 1.45, 0.5, 0.7]; },
    cam: FACE_HER },
  { t: at('suplicó'), word: 'suplicó', subject: [-0.9, 1.3, -0.1], desc: '«¡No vayas!»: él vuelve a la puerta abierta',
    setup({ C, P }) { only(C, ['chica', 'novio']); inCar(C, { him: false }); C.chica.expression = 'cry'; C.chica.turnHead(-0.6); const k = C.novio; k.place(-1.5, 0, -0.1, 0.5, -0.1); k.expression = 'determined'; P.door = 1; P.key = [-0.8, 1.7, 1.0, 1.0]; },
    cam: { from: { pos: [-2.9, 1.45, 2.6], look: [-0.7, 1.3, -0.1] }, to: { pos: [-2.75, 1.45, 2.4], look: [-0.7, 1.3, -0.1] }, ease: easeInOut } },
  { t: at('besó'), word: 'besó', subject: 'chica', desc: 'Se inclina y la besa en la frente',
    setup({ C, P, u }) { only(C, ['chica', 'novio']); seat(C.chica, 0.05); C.chica.expression = 'sad'; C.chica.turnHead(-0.5); const k = C.novio; k.place(-1.42, 0, -0.18, 0.2, -0.18); k.root.rotation.order = 'YXZ'; k.root.rotation.x = 0.4 * easeOut(clamp(u / 0.4)); k.expression = 'smile'; k.brazos(-0.5, -0.5); P.door = 1; P.key = [-0.6, 1.7, 0.9, 1.1]; },
    cam: { from: { pos: [-2.4, 1.45, 1.35], look: [-0.6, 1.3, -0.15] }, to: { pos: [-2.3, 1.43, 1.25], look: [-0.6, 1.3, -0.15] }, ease: easeInOut } },
  { t: at('cerrara'), word: 'cerrara', subject: [0, 1.0, 0], desc: 'Clic: el auto se cierra y parpadean las luces',
    setup({ C, P, u }) { only(C, ['chica']); inCar(C, { him: false }); P.locked = u > 0.4; P.blinkCar = u > 0.4 && u < 0.75; },
    cam: { from: { pos: [3.6, 1.4, 4.0], look: [0, 0.9, 0.3] }, to: { pos: [3.4, 1.35, 3.7], look: [0, 0.9, 0.3] }, ease: easeInOut } },

  // ---------------- la espera
  { t: at('Minutos'), word: 'Minutos después', subject: 'chica', desc: 'Desde el asiento trasero: ella sola, el asiento del conductor vacío',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.expression = 'sad'; P.locked = true; },
    cam: BACKSEAT },
  { t: at('golpes', 2), word: 'golpes irregulares', subject: [0, 1.0, -6], desc: 'Por el vidrio trasero: dos sombras forcejean a lo lejos',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['novio', 'sombra']); const k = C.novio; k.place(-0.6, 0, -6.4, 0.3, -7.2); k.pose('flail', t * 1.3); k.expression = 'scared'; const s = C.sombra; s.place(0.4, 0, -7.1, -0.6, -6.4); s.brazos(-1.6 + Math.sin(t * 9) * 0.4, -1.6 - Math.sin(t * 9) * 0.4); s.expression = 'creepy'; P.locked = true; },
    cam: { fov: 50, from: { pos: [0.0, 1.4, -0.65], look: [0, 1.0, -6.5] }, to: { pos: [0.0, 1.4, -0.72], look: [0, 1.0, -6.5] }, ease: easeIn } },
  { t: at('irregulares'), word: 'afuera', subject: 'chica', desc: 'Ella se tapa la cara, temblando',
    shake: () => 0.003,
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.pose('cover'); C.chica.expression = 'cry'; P.locked = true; P.key = [0.3, 1.45, 0.5, 0.7]; },
    cam: FACE_HER },
  { t: at('Luego'), word: 'Luego', subject: 'chica', desc: 'Silencio. Ella levanta la mirada al techo',
    setup({ C, P, u }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.lookUp(0.4 * easeInOut(clamp(u / 0.6))); C.chica.expression = 'scared'; P.locked = true; P.key = [0.3, 1.3, 0.5, 0.7]; },
    cam: UP_HER },
  { t: at('goteo'), word: 'goteo', subject: [0, ROOF - 0.08, -0.2], desc: 'Tic… tic… algo golpea el techo por fuera',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); P.locked = true; P.taps = true; P.key = [0, 1.5, 0.3, 0.8]; },
    cam: { fov: 64, from: { pos: [0.25, 1.25, 0.55], look: [0.0, ROOF - 0.08, -0.2] }, to: { pos: [0.22, 1.3, 0.5], look: [0.0, ROOF - 0.08, -0.2] }, ease: easeInOut } },
  { t: at('techo'), word: 'techo', subject: 'chica', desc: 'Ella mira el techo, sin respirar',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.lookUp(0.45); C.chica.expression = 'scared'; C.chica.blinkPeriod = 99; P.locked = true; P.taps = true; P.key = [0.3, 1.3, 0.5, 0.7]; },
    cam: UP_HER },
  { t: at('como'), word: 'llover', subject: [0, 1.2, 6], desc: 'Por el parabrisas: la noche está seca, no llueve',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); P.locked = true; P.taps = true; },
    cam: { fov: 60, from: { pos: [0.0, 1.45, -0.3], look: [0.3, 1.0, 6] }, to: { pos: [0.0, 1.45, -0.25], look: [0.3, 1.0, 6] }, ease: easeInOut } },
  { t: at('Pasaron'), word: 'Pasaron cinco minutos', subject: [0, 1.12, 0.54], desc: 'El reloj del tablero: 5, 10, 20 minutos',
    setup({ C, P, T }) { only(C, []); P.clock = T < at('diez') ? 0 : T < at('veinte') ? 1 : 2; P.locked = true; P.taps = true; },
    cam: { fov: 50, from: { pos: [0.05, 1.3, 0.2], look: [0, 1.12, 0.54] }, to: { pos: [0.04, 1.25, 0.3], look: [0, 1.12, 0.54] }, ease: easeInOut } },
  { t: at('Su', 2), word: 'Su novio', subject: [HIM, 1.0, SEAT_Z], desc: 'El asiento del conductor, vacío',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.turnHead(-0.5); C.chica.expression = 'sad'; P.locked = true; P.taps = true; P.clock = 2; },
    cam: EMPTY },
  { t: at('Afuera', 2), word: 'silencio', subject: [0, 0.9, 0], desc: 'Afuera: silencio y niebla; el auto solo en el camino',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); P.locked = true; },
    cam: { from: { pos: [4.0, 0.55, 11.0], look: [0.0, 0.8, 0] }, to: { pos: [3.8, 0.55, 10.4], look: [0.0, 0.8, 0] }, ease: easeInOut } },
  { t: at('Solo'), word: 'goteo seguía', subject: [0, ROOF - 0.08, -0.2], desc: 'Los golpecitos en el techo no paran',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.lookUp(0.45); C.chica.expression = 'cry'; P.locked = true; P.taps = true; P.key = [0.3, 1.3, 0.5, 0.7]; },
    cam: UP_HER },
  { t: at('Con', 2), word: 'manos temblando', subject: 'chica', desc: 'Con las manos temblando, llama a la policía',
    shake: () => 0.003,
    setup({ C, P, t }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.brazos(-0.7, -2.55 + Math.sin(t * 30) * 0.04); C.chica.expression = 'cry'; P.phone = true; P.locked = true; P.taps = true; P.key = [0.3, 1.45, 0.5, 0.8]; },
    cam: FACE_HER },
  { t: at('policía'), word: 'policía', subject: 'chica', desc: 'Susurra al teléfono, llorando',
    setup({ C, P, t }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.brazos(-0.7, -2.55 + Math.sin(t * 30) * 0.04); C.chica.expression = 'cry'; P.phone = true; P.locked = true; P.taps = true; P.key = [0.3, 1.45, 0.5, 0.8]; },
    cam: { fov: 50, from: { pos: [0.5, 1.4, 0.62], look: [HER, HF.chica, SEAT_Z] }, to: { pos: [0.49, 1.4, 0.56], look: [HER, HF.chica, SEAT_Z] }, ease: easeInOut } },

  // ---------------- la patrulla
  { t: at('Cuando', 2), word: 'patrulla', subject: [0.8, 1.2, 9], desc: 'Por el parabrisas: llegan las luces de una patrulla',
    setup({ C, P, u }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.expression = 'scared'; P.cop = lerp(28, COP_POS[1], easeOut(clamp(u / 0.85))); P.locked = true; P.taps = true; },
    cam: { fov: 60, from: { pos: [-0.1, 1.45, -0.3], look: [0.6, 1.1, 9] }, to: { pos: [-0.1, 1.45, -0.25], look: [0.8, 1.1, 9] }, ease: easeInOut } },
  { t: at('goteo', 3), word: 'se detuvo', subject: 'chica', desc: 'Los golpecitos se detienen de golpe',
    setup({ C, P }) { only(C, ['chica']); inCar(C, { him: false }); C.chica.lookUp(0.4); C.chica.expression = 'scared'; C.chica.blinkPeriod = 99; P.cop = COP_POS[1]; P.locked = true; P.key = [0.3, 1.3, 0.5, 0.7]; },
    cam: UP_HER },
  { t: at('Pero'), word: 'agentes', subject: 'poli1', desc: 'Los agentes llegan a su ventanilla con linternas',
    setup({ C, P }) { only(C, ['chica', 'poli1', 'poli2']); inCar(C, { him: false }); C.chica.turnHead(0.5); C.chica.expression = 'scared'; C.poli1.place(1.75, 0, -0.3, 0, -0.3); C.poli1.brazos(-0.2, -1.3); C.poli1.lookDown(0.15); C.poli1.expression = 'neutral'; C.poli2.place(2.6, 0, -1.4, 0, -0.3); C.poli2.expression = 'neutral'; P.cop = COP_POS[1]; P.caps = true; P.torchs = true; P.locked = true; P.torch = [1.6, 1.5, 0.0, HER, 1.3, SEAT_Z]; },
    cam: { from: { pos: [3.0, 1.6, 2.4], look: [1.2, 1.3, -0.3] }, to: { pos: [2.9, 1.6, 2.2], look: [1.2, 1.3, -0.3] }, ease: easeInOut } },
  { t: at('extraña'), word: 'extraña', subject: 'poli1', desc: 'El agente, grave: una petición extraña',
    setup({ C, P }) { only(C, ['poli1']); C.poli1.place(1.75, 0, -0.3, 0, -0.3); C.poli1.brazos(-0.2, -1.3); C.poli1.lookDown(0.15); C.poli1.expression = 'determined'; P.cop = COP_POS[1]; P.caps = true; P.torchs = true; P.locked = true; P.key = [1.2, 1.7, 0.4, 1.0]; },
    cam: { from: { pos: [1.0, 1.45, 0.95], look: [1.75, HS.poli1, -0.3] }, to: { pos: [1.02, 1.45, 0.85], look: [1.75, HS.poli1, -0.3] }, ease: easeInOut } },
  { t: at('Sal'), word: 'Sal del auto', subject: 'chica', desc: 'Ella sale del auto con los ojos cerrados',
    setup({ C, P, u }) { only(C, ['chica', 'poli1', 'poli2']); const e = easeOut(clamp(u / 0.7)); C.chica.place(lerp(1.1, 1.55, e), 0, 0.2, 3, 2); C.chica.expression = 'sleepy'; C.chica.blinkPeriod = 99; C.chica.brazos(-0.5, -0.5); C.poli1.place(2.3, 0, -0.8, 1.5, 0.2); C.poli1.brazos(-0.7, -0.4); C.poli1.expression = 'neutral'; C.poli2.place(2.9, 0, 0.1, 1.5, 0.2); C.poli2.expression = 'neutral'; P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; },
    cam: { from: { pos: [3.7, 1.3, 2.7], look: [1.6, 1.0, 0.0] }, to: { pos: [3.5, 1.3, 2.5], look: [1.6, 1.0, 0.0] }, ease: easeInOut } },
  { t: at('obedeció'), word: 'obedeció', subject: 'chica', desc: 'Primer plano: ojos cerrados, temblando',
    shake: () => 0.002,
    setup({ C, P }) { only(C, ['chica']); C.chica.place(1.55, 0, 0.2, 3, 2); C.chica.expression = 'sleepy'; C.chica.blinkPeriod = 99; C.chica.brazos(-0.5, -0.5); P.cop = COP_POS[1]; P.door2 = 1; P.key = [2.2, 1.4, 1.2, 0.6]; },
    cam: { from: { pos: [2.15, 1.27, 0.85], look: [1.55, HS.chica, 0.2] }, to: { pos: [2.1, 1.27, 0.8], look: [1.55, HS.chica, 0.2] }, ease: easeInOut } },

  // ---------------- caminar sin mirar atrás
  { t: at('Camina'), word: 'Camina', subject: 'poli1', desc: 'El agente la guía: «camina con nosotros»',
    setup({ C, P, T }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T); C.poli1.turnHead(0.4); C.poli1.expression = 'determined'; P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; },
    cam: { from: { pos: [1.2, 1.55, 3.9], look: [1.2, 1.3, 1.0] }, to: { pos: [1.2, 1.55, 4.2], look: [1.2, 1.3, 1.3] }, ease: easeInOut } },
  { t: at('pase'), word: 'pase lo que pase', subject: 'chica', desc: 'Los tres caminan hacia la patrulla',
    setup({ C, P, T }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T); P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; },
    cam: { from: { pos: [1.4, 1.5, 7.6], look: [1.5, 1.1, 2.0] }, to: { pos: [1.4, 1.5, 7.4], look: [1.5, 1.1, 2.2] }, ease: linear } },
  { t: at('mires'), word: 'no mires atrás', subject: 'poli2', desc: 'La agente echa un vistazo atrás… y traga saliva',
    setup({ C, P, T }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T); C.poli2.turnHead(0.9); C.poli2.expression = 'scared'; P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; P.key = [2.7, 1.7, walkZ(T) + 0.9, 0.8]; },
    cam: { from: { pos: [2.85, 1.55, walkZ(at('mires')) + 1.2], look: [2.15, HS.poli2, walkZ(at('mires'))] }, to: { pos: [2.85, 1.55, walkZ(at('mires')) + 1.3], look: [2.15, HS.poli2, walkZ(at('mires')) + 0.1] }, ease: easeInOut } },
  { t: at('chica', 2), word: 'avanzó lentamente', subject: 'chica', desc: 'Travelling lateral: avanzan despacio',
    setup({ C, P, T }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T); P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; },
    cam: { follow: 'chica', from: { pos: [3.4, 0.9, 0.6], look: [0, 1.0, 0] }, to: { pos: [3.4, 0.9, 0.6], look: [0, 1.0, 0] }, ease: linear } },
  { t: at('pregunta'), word: 'pregunta', subject: 'chica', desc: 'Su cara, ojos cerrados: algo la atormenta',
    setup({ C, P, T }) { only(C, ['chica']); escort(C, T, { walking: false }); C.chica.lookDown(0.15); P.cop = COP_POS[1]; P.door2 = 1; P.key = [1.5, 1.5, walkZ(T) + 1.0, 0.4]; },
    cam: { follow: 'chica', from: { pos: [0.25, 1.28, 1.0], look: [0, HS.chica, 0] }, to: { pos: [0.22, 1.28, 0.92], look: [0, HS.chica, 0] }, ease: linear } },
  { t: at('por'), word: '¿por qué nadie…?', subject: 'novio', desc: 'Recuerdo: él le sonríe junto a la puerta antes de irse', sepia: () => 0.6,
    setup({ C, P }) { only(C, ['chica', 'novio']); inCar(C, { him: false }); const k = C.novio; k.place(-1.5, 0, -0.1, 0.5, -0.1); k.expression = 'smile'; P.door = 1; P.key = [-0.8, 1.6, 0.8, 1.0]; },
    cam: { from: { pos: [-0.3, 1.45, 0.75], look: [-1.5, HS.novio, -0.1] }, to: { pos: [-0.35, 1.45, 0.7], look: [-1.5, HS.novio, -0.1] }, ease: easeInOut } },
  { t: at('novio', 3), word: 'su novio', subject: 'chica', desc: 'Ella frunce el ceño, con los ojos aún cerrados',
    setup({ C, P, T }) { only(C, ['chica']); escort(C, T, { walking: false }); P.cop = COP_POS[1]; P.door2 = 1; P.key = [1.5, 1.5, walkZ(T) + 1.0, 0.4]; },
    cam: { follow: 'chica', from: { pos: [-0.25, 1.28, 1.0], look: [0, HS.chica, 0] }, to: { pos: [-0.2, 1.28, 0.92], look: [0, HS.chica, 0] }, ease: linear } },
  { t: at('Incapaz'), word: 'Incapaz', subject: 'chica', desc: 'Se detiene y aprieta los puños',
    shake: () => 0.002,
    setup({ C, P, T }) { only(C, ['chica']); escort(C, T, { walking: false }); C.chica.expression = 'strain'; C.chica.brazos(-0.1, -0.1); P.cop = COP_POS[1]; P.door2 = 1; P.key = [1.5, 1.5, walkZ(T) + 1.0, 0.4]; },
    cam: { follow: 'chica', from: { pos: [0.3, 1.2, 1.7], look: [0, 1.05, 0] }, to: { pos: [0.25, 1.22, 1.4], look: [0, 1.1, 0] }, ease: easeIn } },
  { t: at('abrió'), word: 'abrió los ojos', subject: 'chica', desc: 'Abre los ojos',
    setup({ C, P, T, u }) { only(C, ['chica']); escort(C, T, { walking: false, eyes: u > 0.35 ? 'scared' : 'sleepy' }); P.cop = COP_POS[1]; P.door2 = 1; P.key = [1.5, 1.4, 5.8, 0.5]; },
    cam: { follow: 'chica', from: { pos: [0.03, 1.25, 0.7], look: [0, HS.chica, 0] }, to: { pos: [0.03, 1.25, 0.62], look: [0, HS.chica, 0] }, ease: easeInOut } },
  { t: at('miró'), word: 'miró hacia atrás', subject: 'chica', desc: 'De perfil: se gira despacio hacia el auto',
    setup({ C, P, T, u }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T, { walking: false, eyes: 'scared', ahead: true }); const e = easeInOut(clamp(u / 0.9)); C.chica.root.rotation.y = lerp(0, PI * 0.9, e); P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; P.key = [2.6, 1.5, 5.0, 0.6]; },
    cam: { follow: 'chica', from: { pos: [1.8, 1.25, 0.2], look: [0, 1.15, 0] }, to: { pos: [1.7, 1.25, 0.2], look: [0, 1.15, 0] }, ease: easeInOut } },

  // ---------------- la revelación
  { t: at('Lo', 2), word: 'Lo que vio', subject: [0.1, 2.3, -0.15], desc: 'Revelación: una criatura agachada sobre el techo, con la chaqueta roja de su novio',
    setup({ C, P, T }) { only(C, ['chica', 'sombra', 'poli1', 'poli2']); escort(C, T, { walking: false, eyes: 'scared', ahead: true }); C.chica.root.rotation.y = PI * 0.92; creature(C, T, { tap: false }); P.creature = true; P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; P.reveal = true; P.key = [0.9, 2.9, 1.4, 2.4]; },
    cam: { fov: 30, from: { pos: [2.3, 2.0, 6.7], look: [0.4, 1.95, -0.1] }, to: { pos: [2.25, 1.95, 6.3], look: [0.4, 2.05, -0.1] }, ease: easeIn } },
  { t: at('completamente'), word: 'devastada', subject: 'chica', desc: 'Ella cae de rodillas, destrozada',
    setup({ C, P, T, u }) { only(C, ['chica', 'poli1', 'poli2']); escort(C, T, { walking: false, eyes: 'cry', ahead: true }); const c = C.chica; c.root.rotation.y = PI * 0.92; c.pose('kneel', 0, easeOut(clamp(u / 0.5))); c.brazos(-2.9, -2.9); c.lookDown(0); P.cop = COP_POS[1]; P.caps = true; P.door2 = 1; P.reveal = true; P.key = [1.2, 1.4, 3.6, 1.0]; },
    cam: { from: { pos: [1.25, 1.05, 3.4], look: [1.5, 0.85, walkZ(at('abrió'))] }, to: { pos: [1.3, 1.0, 3.6], look: [1.5, 0.8, walkZ(at('abrió'))] }, ease: easeInOut } },
  { t: at('Tú'), word: 'Tú', subject: 'sombra', desc: 'Final: la criatura gira la cabeza hacia nosotros y sonríe',
    setup({ C, P, T, u }) { only(C, ['sombra']); creature(C, T, { tap: false, look: -0.5 * easeInOut(clamp(u / 0.5)) }); P.creature = true; P.cop = COP_POS[1]; P.door2 = 1; P.reveal = true; P.key = [1.0, 2.9, 1.2, 1.4]; },
    cam: { from: { pos: [1.6, 2.6, 2.6], look: [0.1, 2.2, -0.15] }, to: { pos: [1.0, 2.45, 1.6], look: [0.1, 2.25, -0.15] }, ease: easeIn } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'auto',
  title: 'El auto',
  audio: 'audio/auto.mp3',
  duration: 60.2,
  exposure: 1.3,
  ao: { intensity: 0.9, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    if (!C.chica.phone) {
      const ph = new THREE.Group(); box(ph, M('#111', { roughness: 0.3 }), 0.35, 0.65, 0.12, 0.05, -2.15, 0.4); box(ph, M('#4a90d9', { emissive: '#4a90d9', emissiveIntensity: 0.8 }), 0.28, 0.5, 0.02, 0.05, -2.15, 0.47, { cast: false });
      C.chica.hombroDer.add(ph); C.chica.phone = ph;
      for (const p of ['poli1', 'poli2']) {
        const cap = new THREE.Group();
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.66, 0.42, 20), M('#14213d', { roughness: 0.6 })); top.position.y = 1.32; cap.add(top);
        box(cap, M('#0e1628', { roughness: 0.3 }), 1.0, 0.06, 0.45, 0, 1.12, 0.6);
        box(cap, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.24, 0.24, 0.04, 0, 1.36, 0.68, { cast: false });
        C[p].cuello.add(cap); C[p].cap = cap;
        box(C[p].torso, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.3, 0.35, 0.05, -0.5, 0.45, 0.52, { cast: false });
        const torch = new THREE.Group(); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 10), M('#2b2b2b', { metalness: 0.5 })); tb.rotation.x = PI / 2; tb.position.set(0, -2.05, 0.35); torch.add(tb);
        box(torch, M('#fff6dd', { emissive: '#fff6dd', emissiveIntensity: 2 }), 0.18, 0.18, 0.02, 0, -2.05, 0.71, { cast: false });
        C[p].hombroDer.add(torch); C[p].torch = torch;
      }
      // la chaqueta roja del novio, en la mano de la criatura
      const jk = new THREE.Group(); const jm = M('#c0392b', { roughness: 0.9 });
      const body = box(jk, jm, 1.5, 1.8, 0.25, 0, -2.9, 0.35); body.rotation.z = 0.15;
      for (const s of [-1, 1]) { const sl = box(jk, jm, 0.45, 1.5, 0.22, s * 0.85, -2.7, 0.35); sl.rotation.z = s * 0.35; }
      box(jk, M('#d9b44a', { metalness: 0.7 }), 0.08, 1.6, 0.04, 0.05, -2.9, 0.49, { cast: false }); // cierre
      C.sombra.hombroDer.add(jk); C.sombra.jacket = jk;
    }
    for (const c of Object.values(C)) c.place(0, -50, 60);
    return { key: null, rock: 0, door: 0, door2: 0, locked: false, blinkCar: false, taps: false, clock: 0, phone: false, cop: 60, caps: false, torchs: false, torch: null, creature: false, reveal: false };
  },

  apply(W, { T, P, C, grade }) {
    const car = W.car;
    car.g.rotation.x = -(P.rock || 0) * 0.02;
    car.doors[0].rotation.y = -(P.door || 0) * 1.0;
    car.doors[1].rotation.y = (P.door2 || 0) * 1.0;
    for (const d of car.doors) d.userData.lock.position.y = P.locked ? 1.04 : 1.1;
    car.clock.material.map = car.clockTex[P.clock || 0];
    const blinkOn = P.blinkCar && Math.sin(T * 20) > 0;
    car.head.emissiveIntensity = blinkOn ? 3 : 0.2; car.tail.emissiveIntensity = blinkOn ? 3 : 1.2;

    // patrulla
    W.cop.g.position.set(COP_POS[0], 0, P.cop); W.cop.g.rotation.y = PI;
    const on = P.cop < 40, blink = Math.sin(T * 10) > 0;
    W.cop.red.emissiveIntensity = on && blink ? 3 : 0.2; W.cop.blue.emissiveIntensity = on && !blink ? 3 : 0.2;
    W.cop.lights[0].intensity = on ? (blink ? 26 : 3) : 0; W.cop.lights[1].intensity = on ? (blink ? 3 : 26) : 0;
    W.cop.beam.intensity = on ? 14 : 0;

    // golpecitos en el techo (abolladuras que laten), hasta que llega la patrulla
    const tapping = P.taps && T < T_STOP;
    W.taps.forEach((d, i) => { const k = tapping ? Math.max(0, Math.sin(T * 7 + i * 1.7 + d.userData.p * 6)) ** 4 : 0; d.visible = k > 0.05; d.scale.set(1, 0.2 + k * 0.6, 1); });

    // accesorios
    C.chica.phone.visible = !!P.phone;
    for (const p of ['poli1', 'poli2']) { C[p].cap.visible = !!P.caps; C[p].torch.visible = !!P.torchs; }
    C.sombra.jacket.visible = !!P.creature;

    // linterna
    if (P.torch) { W.torch.intensity = 25; W.torch.position.set(P.torch[0], P.torch[1], P.torch[2]); W.torch.target.position.set(P.torch[3], P.torch[4], P.torch[5]); W.torch.target.updateMatrixWorld(); } else W.torch.intensity = 0;
    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);

    grade.vignette.value = P.reveal ? 0.5 : 0.42;
    grade.desat.value = P.reveal ? 0.15 : 0;
    const fade = clamp((T - 59.8) / 0.4);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
