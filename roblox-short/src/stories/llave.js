// Historia: "La puerta con llave" (72.0 s). Departamento: recámara (cama, burós, ropero, ventana con luna), sala con puerta de entrada,
// y la calle de noche con el edificio y un taxi. La novia cierra la puerta con llave dos veces cada noche... hasta la noche del regreso.
// Cara clásica de Roblox; el pelo nunca tapa los ojos. Sin gráficos 2D superpuestos.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, wall, frame, curtains, tableLamp } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
  [0, 1.43, 'Cuando comencé a vivir con mi novia,'], [1.69, 3.98, 'descubrí que tenía una costumbre bastante extraña.'], [4.44, 5.17, 'Todas las noches,'], [5.3, 5.96, 'antes de dormir,'],
  [6.21, 8.86, 'cerraba la puerta de nuestra habitación con llave dos veces.'], [9.32, 10.6, 'Cuando le pregunté por qué lo hacía,'], [10.86, 13.21, 'me explicó que había vivido sola durante muchos años'],
  [13.43, 15.79, 'y que todavía tenía miedo de dormir con la puerta abierta.'], [16.27, 17.22, 'Me dio mucha ternura,'], [17.48, 18.81, 'así que nunca volví a preguntarle.'],
  [19.31, 22.07, 'Pero un día ocurrió algo que cambió por completo lo que pensaba.'], [22.53, 23.84, 'Tuve que salir de viaje por trabajo,'], [24.08, 25.9, 'aunque terminé regresando antes de lo previsto.'],
  [26.33, 29.41, 'Quise darle una sorpresa y entré silenciosamente a nuestra habitación.'], [29.88, 30.83, 'Pero había algo extraño.'], [31.23, 32.83, 'La puerta no estaba cerrada con llave.'],
  [33.3, 36.38, 'Pensé que simplemente se le había olvidado y decidí no darle importancia.'], [36.81, 38.65, 'Como mi novia estaba profundamente dormida,'], [38.91, 40.39, 'me acosté a su lado sin despertarla.'],
  [40.85, 41.34, 'Sin embargo,'], [41.61, 43.95, 'a mitad de la noche sentí que alguien se movía junto a mí.'], [44.36, 45.59, 'Abrí ligeramente los ojos'], [45.81, 47.61, 'y descubrí que mi novia se había levantado.'],
  [48.04, 49.7, 'Caminaba lentamente de puntillas,'], [49.93, 51.56, 'intentando no hacer ningún ruido.'], [52, 52.87, 'Se acercó a la puerta,'], [53.14, 53.9, 'la cerró con llave'],
  [54.13, 56.14, 'y después regresó tranquilamente a la cama.'], [56.59, 58.33, 'En ese instante sentí un escalofrío por'], [58.46, 59.08, 'todo el cuerpo.'],
  [59.48, 62.02, 'Recordé que ella siempre cerraba la puerta antes de acostarse.'], [62.45, 63.12, 'Pero aquella noche'], [63.34, 65.2, 'había esperado hasta que yo estuviera dormido.'],
  [65.64, 68.53, 'Entonces comprendí algo que me dejó completamente aterrorizado.'], [69.01, 69.15, '¿Tú,'], [69.42, 70.49, 'que eres tan inteligente,'], [70.77, 71.78, 'sabes cuál era la verdad?'],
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
const END = 72.04;

// ---------------------------------------------------------------- texturas
function skyTex(night) {
  const rnd = mulberry32(night ? 5 : 6);
  return canvasTex(512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (night) { gr.addColorStop(0, '#0b1233'); gr.addColorStop(1, '#2a3a74'); } else { gr.addColorStop(0, '#7fc3ff'); gr.addColorStop(1, '#d8f0ff'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (night) { g.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) g.fillRect(rnd() * w, rnd() * h * 0.6, 2, 2); g.fillStyle = '#fbf6dc'; g.beginPath(); g.arc(w * 0.72, h * 0.25, 34, 0, PI * 2); g.fill(); g.fillStyle = '#0b1233'; g.beginPath(); g.arc(w * 0.72 + 14, h * 0.25 - 8, 30, 0, PI * 2); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y] of [[90, 70], [330, 50], [430, 110]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 22, y + (k % 2) * 6, 22, 0, PI * 2); g.fill(); } }
    // edificios
    let x = 0; while (x < w) { const bw = 40 + rnd() * 50, bh = 90 + rnd() * 140; g.fillStyle = night ? '#141a35' : '#9fb0c4'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 12; yy < h - 10; yy += 20) for (let xx = x + 8; xx < x + bw - 10; xx += 16) { if (rnd() < (night ? 0.35 : 0.9)) { g.fillStyle = night ? '#ffd27a' : '#d9ecff'; g.fillRect(xx, yy, 8, 10); } }
      x += bw + 4; }
  });
}
function clockTex() { return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#121214'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3b3b'; g.font = 'bold 84px Courier New'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3:00', w / 2, h / 2 + 4); }); }
function heartPic(g, w, h) { g.fillStyle = '#ffe3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#e63950'; g.beginPath(); const cx = w / 2, cy = h / 2 + 10; g.moveTo(cx, cy + 50); g.bezierCurveTo(cx - 90, cy - 10, cx - 50, cy - 80, cx, cy - 35); g.bezierCurveTo(cx + 50, cy - 80, cx + 90, cy - 10, cx, cy + 50); g.fill(); }
function couplePic(g, w, h) { g.fillStyle = '#9fd3ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ed957'; g.fillRect(0, h * 0.7, w, h * 0.3); for (const [x, c] of [[w * 0.38, '#3a7bd5'], [w * 0.62, '#ff9fb8']]) { g.fillStyle = c; g.fillRect(x - 18, h * 0.42, 36, 50); g.fillStyle = '#f1d3bd'; g.fillRect(x - 15, h * 0.26, 30, 30); } g.fillStyle = '#e63950'; g.beginPath(); g.arc(w / 2, h * 0.2, 9, 0, PI * 2); g.fill(); }
function moonPic(g, w, h) { g.fillStyle = '#1d2747'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6dc'; g.beginPath(); g.arc(w * 0.6, h * 0.4, 40, 0, PI * 2); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 20; i++) g.fillRect((i * 53) % w, (i * 37) % (h * 0.8), 3, 3); }

// ---------------------------------------------------------------- departamento
// Recámara x -4..1, z -3..2 (puerta en x=1, z 0..1, bisagra en z=1, abre hacia la recámara). Sala x 1..8, z -3..3 (puerta de entrada en x=8).
// Calle (noche) en EX: edificio con fachada en z=-6.
const H = 2.8;
const BED = { x: -2.85, z: -0.5, top: 0.6, head: -3.88 };
const SIDE = { novia: -0.95, novio: -0.05 };   // carril de cada uno en la cama
const DOOR = { x: 1, z0: 0, z1: 1 };
const EX = 40;

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(42);

  W.bgDay = new THREE.Color('#bfe0ff'); W.bgNight = new THREE.Color('#0c1230'); scene.background = W.bgDay;
  W.hemi = new THREE.HemisphereLight('#fff6e8', '#b59a7a', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 1.3); W.sun.position.set(-1, 14, -12); W.sun.target.position.set(-1.5, 0, 0);
  W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096); Object.assign(W.sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);
  // luces de techo
  W.ceil = {};
  for (const [name, x, z] of [['bed', -1.6, -0.5], ['living', 4.5, 0]]) {
    const l = new THREE.PointLight('#ffe9c8', 0, 9, 1.2); l.position.set(x, 2.45, z); scene.add(l); W.ceil[name] = l;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.08, 18), new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#fff6dc', emissiveIntensity: 0 })); b.position.set(x, H - 0.05, z); scene.add(b); l.userData.bulb = b.material;
  }
  // luz de relleno suave (luna dentro del cuarto) que cada plano puede mover
  W.fill = new THREE.PointLight('#b9c8ff', 0, 7, 1.3); scene.add(W.fill);

  // pisos y techo
  box(scene, M('#55606e', { roughness: 1 }), 120, 0.2, 120, 0, -0.12, 0, { cast: false });
  box(scene, texMat(woodTex('#a8784e', 3), 3, 3), 5, 0.06, 5, -1.5, 0.0, -0.5, { cast: false });
  box(scene, texMat(woodTex('#b8865a', 4), 4, 4), 7, 0.06, 6, 4.5, 0.0, 0, { cast: false });
  box(scene, M('#fffaf2'), 12.4, 0.1, 6.4, 2, H + 0.05, 0, { cast: false });

  const wp = {
    bed: (w, h) => texMat(wallpaperTex('#d9d3f0', '#b9aee0', 'diamonds'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    liv: (w, h) => texMat(wallpaperTex('#f6ead6', '#e6cfa8', 'stripes'), w / 1.2, h / 1.2, { roughness: 0.9 }),
    out: () => M('#c9b79a', { roughness: 0.9 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  wall(scene, 'x', -3, -4, 1, opt(wp.bed, wp.out, [{ a: -2.9, b: -1.7, y0: 1.0, y1: 2.2 }]));
  wall(scene, 'x', -3, 1, 8, opt(wp.liv, wp.out, [{ a: 6.0, b: 7.4, y0: 1.0, y1: 2.2 }]));
  wall(scene, 'x', 2, -4, 1, opt(wp.out, wp.bed));
  wall(scene, 'x', 3, 1, 8, opt(wp.out, wp.liv, [{ a: 3.0, b: 4.4, y0: 1.0, y1: 2.2 }]));
  wall(scene, 'z', -4, -3, 2, opt(wp.bed, wp.out));
  wall(scene, 'z', 1, -3, 3, opt(wp.liv, wp.bed, [{ a: DOOR.z0, b: DOOR.z1, y0: 0, y1: 2.1 }]));
  wall(scene, 'z', 8, -3, 3, opt(wp.out, wp.liv, [{ a: -0.5, b: 0.5, y0: 0, y1: 2.15 }]));

  // ventanas: un plano con cielo (día/noche)
  W.skyDay = skyTex(false); W.skyNight = skyTex(true);
  W.wins = [];
  const win = (x, y, z, w, h, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: W.skyDay, toneMapped: true })); p.position.z = -0.12; g.add(p); W.wins.push(p);
    box(g, M('#ffffff'), 0.06, h, 0.08, 0, 0, 0); box(g, M('#ffffff'), w, 0.06, 0.08, 0, 0, 0);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.12, roughness: 0.05 })); g.add(glass); return g; };
  win(-2.3, 1.6, -3, 1.2, 1.2, 0); win(6.7, 1.6, -3, 1.4, 1.2, 0); win(3.7, 1.6, 3, 1.4, 1.2, PI);
  curtains(scene, -2.3, 1.62, -2.86, 0, 1.2, 1.5, '#7a6fc4'); curtains(scene, 6.7, 1.62, -2.86, 0, 1.4, 1.5, '#e8846b'); curtains(scene, 3.7, 1.62, 2.86, PI, 1.4, 1.5, '#e8846b');

  // ---------- recámara
  { const wood = M('#8a5a3a', { roughness: 0.6 });
    box(scene, wood, 2.2, 0.32, 1.9, BED.x, 0.2, BED.z); box(scene, wood, 0.12, 1.25, 2.0, -3.94, 0.62, BED.z); box(scene, M('#a0673c'), 0.14, 0.1, 2.05, -3.93, 1.27, BED.z);
    box(scene, wood, 0.08, 0.6, 1.9, -1.72, 0.3, BED.z);
    box(scene, M('#ffffff', { roughness: 0.9 }), 2.1, 0.22, 1.82, BED.x, 0.47, BED.z);
    for (const z of [SIDE.novia, SIDE.novio]) { const p = box(scene, M('#ffffff', { roughness: 1 }), 0.42, 0.14, 0.72, -3.62, 0.66, z); p.castShadow = false; }
    // cobija lisa y bultos de cada uno
    W.blanket = box(scene, M('#6f84d4', { roughness: 0.95 }), 1.66, 0.06, 1.9, -2.55, 0.6, BED.z, { cast: false });
    box(scene, M('#f2d36b', { roughness: 0.95 }), 0.3, 0.07, 1.92, -1.95, 0.61, BED.z, { cast: false });
    W.lumps = {};
    for (const [n, z] of Object.entries(SIDE)) { const g = new THREE.Group(); g.position.set(-2.55, 0.6, z); scene.add(g);
      const l = box(g, M('#6f84d4', { roughness: 0.95 }), 1.62, 0.36, 0.96, 0.08, 0.12, 0); const fold = box(g, M('#f2f2f6', { roughness: 0.95 }), 0.14, 0.38, 0.98, -0.72, 0.12, 0);
      g.visible = false; W.lumps[n] = g; }
    // burós, lámparas, reloj
    for (const z of [-1.85, 0.85]) { box(scene, M('#a0673c'), 0.5, 0.52, 0.48, -3.6, 0.26, z); box(scene, M('#8a5a3a'), 0.44, 0.02, 0.42, -3.36, 0.36, z); }
    W.lamps = [tableLamp(scene, -3.65, 0.52, -1.9), tableLamp(scene, -3.68, 0.52, 0.95)];
    W.clock = new THREE.Group(); W.clock.position.set(-3.48, 0.6, 0.72); W.clock.rotation.y = PI / 2 - 0.35; scene.add(W.clock); box(W.clock, M('#2b2d31'), 0.26, 0.15, 0.1, 0, 0, 0);
    const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshBasicMaterial({ map: clockTex(), toneMapped: false })); cf.position.z = 0.052; W.clock.add(cf);
    // jarrón con flores (aparece cuando él las deja)
    W.vase = new THREE.Group(); W.vase.position.set(-3.6, 0.52, -1.68); scene.add(W.vase);
    W.vase.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.22, 14), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.7, roughness: 0.05 }))); W.vase.children[0].position.y = 0.11;
    W.vase.add(bouquet(1.2)); W.vase.children[1].position.y = 0.2;
    // ropero
    box(scene, M('#c99a6e', { roughness: 0.6 }), 1.6, 2.15, 0.6, -2.4, 1.075, 1.65); box(scene, M('#b5875c'), 0.02, 1.95, 0.02, -2.4, 1.1, 1.34);
    for (const sx of [-1, 1]) box(scene, M('#d9b44a', { metalness: 0.7, roughness: 0.3 }), 0.04, 0.22, 0.04, -2.4 + sx * 0.1, 1.15, 1.33);
    // tocador junto a la puerta
    box(scene, M('#ffffff', { roughness: 0.5 }), 0.5, 0.8, 1.0, 0.65, 0.4, -2.2); box(scene, M('#dfe7ef', { roughness: 0.05, metalness: 0.6 }), 0.04, 0.8, 0.6, 0.85, 1.35, -2.2);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12 + i * 0.02, 10), M(['#ff9fb8', '#b07cff', '#ffd23f', '#7ed957'][i])); b.position.set(0.6, 0.86 + i * 0.01, -2.5 + i * 0.12); scene.add(b); }
    // alfombra, cuadros, planta
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), new THREE.MeshStandardMaterial({ map: rugTex('#f1c6d6', '#b7708b', '#ffffff'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.rotation.z = PI / 2; rug.position.set(-0.85, 0.04, -0.5); scene.add(rug);
    frame(scene, -3.92, 1.85, -0.95, PI / 2, 0.55, 0.42, couplePic); frame(scene, -3.92, 1.85, -0.05, PI / 2, 0.42, 0.42, heartPic); frame(scene, -0.6, 1.7, 1.92, PI, 0.7, 0.5, moonPic);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 14), M('#d35400')); pot.position.set(0.6, 0.15, 1.6); scene.add(pot);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), M('#3f8f3a', { flatShading: true })); l.position.set(0.6 + Math.cos(i * 1.2) * 0.1, 0.42 + i * 0.09, 1.6 + Math.sin(i * 1.2) * 0.1); scene.add(l); }
  }

  // ---------- puerta de la recámara con bisagra (en z=1) y llave por dentro
  W.door = new THREE.Group(); W.door.position.set(DOOR.x, 0, DOOR.z1); scene.add(W.door);
  box(W.door, M('#f4efe6', { roughness: 0.5 }), 0.06, 2.08, 0.98, 0, 1.04, -0.5);
  for (const y of [0.55, 1.5]) for (const sx of [-1, 1]) box(W.door, M('#e6dfd2'), 0.02, 0.7, 0.7, sx * 0.035, y, -0.5);
  for (const sx of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), M('#d9b44a', { metalness: 0.8, roughness: 0.3 })); k.position.set(sx * 0.08, 1.0, -0.86); W.door.add(k); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14), M('#c9a43a', { metalness: 0.8, roughness: 0.3 })); r.rotation.z = PI / 2; r.position.set(sx * 0.035, 1.0, -0.86); W.door.add(r); }
  // cerradura (escudo) y llave
  box(W.door, M('#c9a43a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.16, 0.07, 0, 0.84, -0.86);
  W.key = new THREE.Group(); W.key.position.set(-0.045, 0.82, -0.86); W.door.add(W.key);
  { const gold = new THREE.MeshStandardMaterial({ color: '#ffd45c', metalness: 0.85, roughness: 0.25, emissive: '#5a4210', emissiveIntensity: 0.4 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), gold); shaft.rotation.z = PI / 2; shaft.position.x = -0.03; W.key.add(shaft);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 18), gold); bow.rotation.y = PI / 2; bow.position.set(-0.075, 0.0, 0); W.key.add(bow);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 18), M('#c0c0c0', { metalness: 0.9, roughness: 0.2 })); ring.position.set(-0.1, -0.03, 0); ring.rotation.y = PI / 2; ring.rotation.x = 0.4; W.key.add(ring); }
  // pestillo que sale del canto de la puerta (se ve cuando la puerta está abierta)
  W.bolt = box(W.door, M('#c0c0c0', { metalness: 0.9, roughness: 0.2 }), 0.025, 0.05, 0.02, 0, 0.82, -0.99, { cast: false });

  // ---------- sala
  { const sofa = M('#4f7cac', { roughness: 0.9 });
    box(scene, sofa, 2.2, 0.45, 0.9, 4.6, 0.3, 2.45); box(scene, sofa, 2.2, 0.55, 0.22, 4.6, 0.78, 2.8); for (const sx of [-1, 1]) box(scene, sofa, 0.22, 0.65, 0.9, 4.6 + sx * 1.1, 0.42, 2.45);
    for (const [x, c] of [[4.0, '#ffd23f'], [5.2, '#ff9fb8']]) { const c1 = box(scene, M(c, { roughness: 1 }), 0.45, 0.4, 0.14, x, 0.75, 2.62); c1.rotation.x = -0.2; }
    box(scene, M('#8a5a3a'), 1.8, 0.45, 0.45, 4.6, 0.23, -2.75); box(scene, M('#111'), 1.4, 0.8, 0.06, 4.6, 1.0, -2.85); box(scene, M('#1d2633', { roughness: 0.2 }), 1.3, 0.7, 0.02, 4.6, 1.0, -2.81);
    box(scene, M('#a0673c'), 1.0, 0.06, 0.6, 4.6, 0.42, 0.8); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(scene, M('#8a5a3a'), 0.05, 0.4, 0.05, 4.6 + sx * 0.44, 0.2, 0.8 + sz * 0.25);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshStandardMaterial({ map: rugTex('#e8c27a', '#a8743a', '#fff3d6'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(4.6, 0.04, 0.6); scene.add(rug);
    // perchero y tapete de la entrada
    box(scene, M('#5a3b22'), 0.06, 1.8, 0.06, 7.6, 0.9, 1.3); for (const a of [0, 1.6, 3.2]) box(scene, M('#5a3b22'), 0.3, 0.04, 0.04, 7.6 + Math.cos(a) * 0.1, 1.75, 1.3 + Math.sin(a) * 0.1);
    box(scene, M('#e63950', { roughness: 0.9 }), 0.12, 0.6, 0.35, 7.68, 1.45, 1.3);
    box(scene, M('#7a5230', { roughness: 1 }), 0.7, 0.02, 1.0, 7.5, 0.035, 0);
    // puerta de entrada (cerrada)
    W.front = new THREE.Group(); W.front.position.set(8, 0, 0.5); scene.add(W.front); box(W.front, M('#7a4a2a', { roughness: 0.5 }), 0.06, 2.1, 0.98, 0, 1.05, -0.5); const fk = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), M('#d9b44a', { metalness: 0.8 })); fk.position.set(-0.07, 1.0, -0.88); W.front.add(fk);
    // cajas de la mudanza
    W.boxes = new THREE.Group(); scene.add(W.boxes);
    const card = M('#c99a5e', { roughness: 0.95 }), tape = M('#e9d3a5', { roughness: 0.6 });
    for (const [x, y, z, s] of [[2.0, 0.25, 2.4, 0.5], [2.6, 0.25, 2.45, 0.5], [2.3, 0.75, 2.4, 0.5], [6.6, 0.22, 2.4, 0.44], [6.2, 0.2, -2.3, 0.4]]) { box(W.boxes, card, s * 1.2, s, s, x, y, z); box(W.boxes, tape, s * 1.22, 0.02, 0.1, x, y + s / 2, z, { cast: false }); }
    frame(scene, 2.2, 1.7, -2.92, 0, 0.6, 0.45, couplePic); frame(scene, 7.92, 1.7, -1.8, -PI / 2, 0.5, 0.5, heartPic);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), M('#2b2d31')); pole.position.set(6.2, 0.75, 2.6); scene.add(pole); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.32, 16, 1, true), E('#fff1c4', 0.5)); shade.position.set(6.2, 1.6, 2.6); scene.add(shade);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 14), M('#d35400')); pot.position.set(1.5, 0.2, -2.5); scene.add(pot); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), M('#3f8f3a', { flatShading: true })); l.position.set(1.5 + Math.cos(i * 1.3) * 0.13, 0.55 + i * 0.11, -2.5 + Math.sin(i * 1.3) * 0.13); scene.add(l); }
  }

  // ---------- calle de noche (lejos del departamento)
  { const g = new THREE.Group(); g.position.x = EX; scene.add(g); W.street = g;
    box(g, M('#3a3d44', { roughness: 0.95 }), 40, 0.04, 8, 0, 0.0, 0.5, { cast: false });
    for (let x = -18; x < 20; x += 3) box(g, M('#f2d36b'), 1.4, 0.01, 0.12, x, 0.03, 0.5, { cast: false });
    box(g, M('#a7a39a', { roughness: 0.95 }), 40, 0.16, 2.6, 0, 0.08, -4.6);
    // edificio
    box(g, M('#c97b5a', { roughness: 0.9 }), 16, 9.5, 6, 0, 4.75, -9);
    for (let fl = 0; fl < 3; fl++) for (let i = -3; i <= 3; i++) { if (fl === 0 && i === 0) continue; const lit = (fl === 1 && i === 0) ? true : rnd() < 0.55;
      const m = new THREE.MeshStandardMaterial({ color: lit ? '#ffd27a' : '#1d2747', emissive: lit ? '#ffc96b' : '#000000', emissiveIntensity: lit ? 1.2 : 0, roughness: 0.4 });
      const wdw = box(g, m, 1.0, 1.3, 0.05, i * 2.1, 1.8 + fl * 3, -5.98, { cast: false }); if (fl === 1 && i === 0) W.ourWin = m;
      box(g, M('#efe6d6'), 1.16, 0.08, 0.14, i * 2.1, 1.12 + fl * 3, -5.94); }
    box(g, M('#5a3b22'), 1.4, 2.3, 0.08, 0, 1.15, -5.98); box(g, E('#ffe7b0', 1.2), 0.3, 0.2, 0.15, 0, 2.55, -5.9, { cast: false });
    box(g, M('#8a8f99'), 2.4, 0.12, 1.2, 0, 2.5, -5.4);
    // faroles
    for (const x of [-7, 7]) { box(g, M('#2b2d31', { metalness: 0.5 }), 0.12, 3.8, 0.12, x, 1.9, -3.5); box(g, E('#fff3c4', 1.8), 0.4, 0.22, 0.4, x, 3.85, -3.5, { cast: false });
      const l = new THREE.PointLight('#ffcf8a', 9, 13, 1.3); l.position.set(EX + x, 3.6, -3.2); scene.add(l); }
    // árboles
    for (const x of [-4, 4.2, 10]) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 8), M('#6b4a2b')); tr.position.set(x, 0.8, -4.4); g.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), M('#2f6b34', { flatShading: true })); c.position.set(x, 2.1, -4.4); g.add(c); }
    // taxi
    W.taxi = new THREE.Group(); W.taxi.position.set(-3.2, 0, -1.6); g.add(W.taxi);
    box(W.taxi, M('#ffd23f', { roughness: 0.4 }), 3.6, 0.7, 1.7, 0, 0.6, 0); box(W.taxi, M('#ffd23f', { roughness: 0.4 }), 2.0, 0.6, 1.6, -0.2, 1.2, 0);
    box(W.taxi, M('#20304a', { roughness: 0.1 }), 2.02, 0.45, 1.62, -0.2, 1.22, 0, { cast: false }); box(W.taxi, M('#ffd23f'), 0.08, 0.5, 1.64, -0.2, 1.2, 0);
    box(W.taxi, E('#ffffff', 1.2), 0.5, 0.18, 0.25, -0.2, 1.6, 0); box(W.taxi, M('#111'), 0.5, 0.02, 0.27, -0.2, 1.53, 0);
    for (const [x, z] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16), M('#1b1b1f')); w.rotation.x = PI / 2; w.position.set(x, 0.33, z); W.taxi.add(w); }
    for (const z of [-0.55, 0.55]) { box(W.taxi, E('#fff6c4', 2), 0.04, 0.14, 0.3, 1.81, 0.72, z, { cast: false }); box(W.taxi, E('#ff3b3b', 1.5), 0.04, 0.14, 0.3, -1.81, 0.72, z, { cast: false }); }
    // luna y estrellas
    const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f1dc', fog: false })); moon.position.set(-25, 30, -60); g.add(moon);
    const sp = []; for (let i = 0; i < 260; i++) { const a = rnd() * PI - PI / 2, e = 0.15 + rnd() * 1.2; sp.push(Math.sin(a) * 90, Math.sin(e) * 90, -Math.cos(a) * Math.cos(e) * 90); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 0.5, fog: false })); W.stars.position.set(EX, 0, 0); scene.add(W.stars);
  }

  // ---------- accesorios de mano
  W.bouquet = bouquet(1); scene.add(W.bouquet);
  return W;
}

/** Ramo de flores (s = escala en metros). */
function bouquet(s = 1) {
  const g = new THREE.Group(); const rr = mulberry32(11);
  const paper = new THREE.Mesh(new THREE.ConeGeometry(0.1 * s, 0.32 * s, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#f6e3ff', roughness: 0.8, side: THREE.DoubleSide })); paper.rotation.x = PI; paper.position.y = 0.05 * s; g.add(paper);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; const f = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), M(['#e63950', '#ff9fb8', '#ffd23f', '#e63950', '#ffffff', '#ff6b8b', '#b07cff'][i], { roughness: 0.6 }));
    f.position.set(Math.cos(a) * 0.06 * s * (i ? 1 : 0), 0.24 * s + rr() * 0.04 * s, Math.sin(a) * 0.06 * s * (i ? 1 : 0)); g.add(f); }
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.025 * s, 0.09 * s, 4), M('#3f8f3a')); const a = i * 1.3; l.position.set(Math.cos(a) * 0.09 * s, 0.18 * s, Math.sin(a) * 0.09 * s); l.rotation.z = Math.cos(a) * 0.8; l.rotation.x = -Math.sin(a) * 0.8; g.add(l); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'novio', height: 1.85, skin: '#f1d3bd', shirt: '#3a7bd5', pants: '#2c3e50', shoes: '#ffffff', hair: '#2a1a10', hairStyle: 'curly' },
  { name: 'novia', height: 1.75, skin: '#f1d3bd', shirt: '#ff9fb8', pants: '#b07cff', shoes: '#ffffff', hair: '#6b3a1f', hairStyle: 'long' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
const NIGHT = { day: 0 };
const HT = 1; // signo de turnHead hacia la izquierda del personaje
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
/** cámara con desplazamiento fijo (en el mundo) respecto a la cabeza de alguien */
const overCam = (name, a, b = a, fov = 44, look = [0, 0, 0]) => ({
  fov, dyn(u, d) { const h = d.C[name].headWorld(new THREE.Vector3()); const e = easeInOut(u); return { pos: new THREE.Vector3(h.x + lerp(a[0], b[0], e), h.y + lerp(a[1], b[1], e), h.z + lerp(a[2], b[2], e)), look: h.clone().add(new THREE.Vector3(...look)) }; },
});
/** cámara junto a la llave */
const keyCam = (a, b = a, fov = 34) => ({
  fov, dyn(u, d) { const k = d.world.key.getWorldPosition(new THREE.Vector3()); const e = easeInOut(u); return { pos: new THREE.Vector3(k.x + lerp(a[0], b[0], e), k.y + lerp(a[1], b[1], e), k.z + lerp(a[2], b[2], e)), look: k.clone().add(new THREE.Vector3(0.05, 0, 0)) }; },
});

/**
 * En la cama: s = 0 acostado boca arriba, s = 1 sentado con las piernas estiradas. La cadera queda fija.
 * La cabeza va hacia la cabecera (x = BED.head) y los pies hacia la puerta (+x).
 */
function inBed(c, z, s = 0) {
  const f = c.dims.f; const hipX = BED.head + (c.height - c.dims.L) + 0.02; const hipY = BED.top + 0.5 * f - 0.08;
  c.place(hipX, 0, z, hipX + 10, z);
  c.root.rotation.order = 'YXZ'; const a = -PI / 2 * (1 - s); c.root.rotation.x = a;
  c.piernas(-PI / 2 * s, -PI / 2 * s); c.brazos(0, 0);
  c.root.position.set(hipX - 2 * f * Math.sin(a), hipY - 2 * f * Math.cos(a), z);
  return c;
}
function sleepN(C, P, name, o = {}) { const c = inBed(C[name], SIDE[name], o.s ?? 0); c.expression = o.expr ?? 'sleepy'; c.forceBlink = o.blink ?? true; if ((o.s ?? 0) < 0.3) P.lump[name] = true; return c; }
/** caminar de puntillas */
function tiptoe(c, t) { c.pose('walk', t * 0.35); c.piernas(c.caderaIzq.rotation.x * 0.45, c.caderaDer.rotation.x * 0.45); c.brazos(-0.35, -0.35); c.root.position.y += 0.035; }
/** frente a la puerta, mano en la llave (s = alcance 0..1) */
function atDoor(c, s = 1) { c.place(0.42, 0, 0.42, 5, 0.42); c.brazos(-0.1, lerp(-0.1, -1.05, s)); c.hombroDer.rotation.z = 0.25 * s; c.lookDown(0.2 * s); }

const SHOTS = [
  // ---------------- la costumbre
  { t: 0.0, word: 'Cuando comencé a vivir con mi novia', subject: [5.5, 1.2, 0.2], ignore: ['novio', 'novia'], desc: 'Día de mudanza: los dos entran cargando cajas, felices',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); P.day = 1; P.boxes = true; P.front = 1; P.ceil = 1;
      const a = C.novio, b = C.novia; const e = easeOut(u);
      a.place(lerp(7.4, 5.2, e), 0, -0.25, 0, -0.1); a.pose('walk', t * 0.7); a.brazos(-1.3, -1.3); a.expression = 'smile'; P.carry.novio = true;
      b.place(lerp(8.6, 6.4, e), 0, 0.55, 0, 0.4); b.pose('walk', t * 0.7 + 1); b.brazos(-1.3, -1.3); b.expression = 'smile'; P.carry.novia = true; b.turnHead(-0.4); },
    cam: { fov: 50, from: { pos: [2.4, 1.6, 1.9], look: [6.4, 1.2, 0.0] }, to: { pos: [2.6, 1.55, 1.6], look: [5.6, 1.15, 0.1] }, ease: easeInOut } },
  { t: K(1), word: 'descubrí que tenía una costumbre bastante extraña', subject: 'novia', ignore: ['novio', 'novia'], desc: 'De noche: ella camina a la puerta mientras él la mira desde la cama',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.lamp = 1; P.ceil = 0;
      const a = inBed(C.novio, SIDE.novio, 1); a.expression = 'classic'; a.brazos(-0.5, -0.5); a.turnHead(0.5); P.lump.novioSit = true;
      const b = C.novia; const e = easeInOut(clamp(u / 0.8)); b.place(lerp(-1.2, 0.42, e), 0, lerp(-1.4, 0.42, e), 5, 0.42); b.pose('walk', t * 0.55); b.expression = 'classic'; },
    cam: { fov: 50, from: { pos: [-3.0, 1.8, 0.75], look: [0.4, 1.0, 0.0] }, to: { pos: [-2.9, 1.75, 0.65], look: [0.6, 1.0, 0.3] }, ease: easeInOut } },
  { t: K(2), word: 'Todas las noches', subject: [EX, 4.8, -6], ignore: [], desc: 'El edificio de noche, con su ventana encendida',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT); P.lamp = 1; },
    cam: { fov: 46, from: { pos: [EX + 3.5, 2.2, 6.5], look: [EX, 4.3, -6] }, to: { pos: [EX + 2.8, 3.4, 5.0], look: [EX, 4.8, -6] }, ease: easeInOut } },
  { t: K(3), word: 'antes de dormir', subject: 'novia', ignore: ['novia'], desc: 'Ella bosteza y se estira junto a la cama',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.lamp = 1; const b = C.novia; b.place(-1.3, 0, -1.75, -1.3, 2); { const k = easeInOut(clamp(u / 0.5)); b.brazos(-PI * k, -PI * k); b.lookUp(0.25 * k); } b.expression = 'sleepy'; },
    cam: faceCam('novia', { dist: 1.9, dist1: 1.6, side: 0.4, up: 0.0, fov: 46 }) },
  { t: K(4), word: 'cerraba la puerta de nuestra habitación', subject: 'novia', ignore: ['novia'], desc: 'Llega a la puerta y toma la llave',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.lamp = 1; atDoor(C.novia, easeInOut(clamp(u / 0.6))); C.novia.expression = 'classic'; },
    cam: { fov: 46, from: { pos: [-1.4, 1.65, -2.55], look: [0.55, 1.05, 0.3] }, to: { pos: [-1.2, 1.6, -2.4], look: [0.6, 1.0, 0.3] }, ease: easeInOut } },
  { t: at('llave'), word: 'con llave dos veces', subject: [DOOR.x, 0.82, 0.14], ignore: ['novia'], desc: 'La llave da dos vueltas',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.lamp = 1; atDoor(C.novia, 1); P.keyTurn = easeInOut(clamp(u / 0.45)) + easeInOut(clamp((u - 0.5) / 0.45)); },
    cam: keyCam([-0.62, 0.14, -0.32], [-0.52, 0.12, -0.27], 34) },
  { t: K(5), word: 'Cuando le pregunté por qué lo hacía', subject: 'novio', ignore: ['novio', 'novia'], desc: 'Él, sentado en la cama, le pregunta con curiosidad',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.lamp = 1; P.keyTurn = 2;
      const a = inBed(C.novio, SIDE.novio, 1); a.expression = 'classic'; a.brazos(-0.5, -1.0 + Math.sin(t * 4) * 0.15); a.hombroDer.rotation.z = 0.3; a.turnHead(0.35); P.lump.novioSit = true;
      const b = C.novia; b.place(-0.2, 0, -0.9, -2.5, -0.1); b.expression = 'smile'; },
    cam: { fov: 50, from: { pos: [0.3, 1.8, 0.9], look: [-2.2, 1.2, -0.4] }, to: { pos: [0.1, 1.75, 0.8], look: [-2.3, 1.2, -0.4] }, ease: easeInOut } },
  { t: K(6), word: 'me explicó que había vivido', subject: 'novia', ignore: ['novia', 'novio'], desc: 'Ella, sentada en la orilla, le explica',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.lamp = 1; P.keyTurn = 2;
      const a = inBed(C.novio, SIDE.novio, 1); a.expression = 'classic'; a.brazos(-0.5, -0.5); a.turnHead(0.4); P.lump.novioSit = true;
      const b = C.novia; b.place(-1.6, 0.58 - b.dims.L, -0.95, 5, -0.95); b.pose('sit'); b.brazos(-0.6, -0.9 + Math.sin(t * 3) * 0.12); b.expression = 'smile'; },
    cam: faceCam('novia', { dist: 1.6, dist1: 1.35, side: -0.45, up: 0.0, fov: 46 }) },
  { t: at('sola'), word: 'sola durante muchos años', subject: 'novia', ignore: ['novia'], sepia: () => 0.45, desc: 'Recuerdo: ella sola en la cama, abrazada a su almohada',
    setup({ C, P }) { only(C, ['novia']); Object.assign(P, NIGHT); P.lamp = 0.8; P.keyTurn = 2; P.vaseOff = true;
      const b = inBed(C.novia, -0.5, 1); b.brazos(-1.2, -1.2); b.expression = 'sad'; b.lookDown(0.15); P.pillowHug = true; P.lump.soloSit = true; },
    cam: { fov: 46, from: { pos: [-0.6, 1.5, 0.9], look: [-2.75, 0.95, -0.5] }, to: { pos: [-0.9, 1.4, 0.6], look: [-2.75, 1.0, -0.5] }, ease: easeInOut } },
  { t: K(7), word: 'tenía miedo de dormir con la puerta abierta', subject: [DOOR.x, 1.1, 0.5], ignore: ['novia'], sepia: () => 0.45, desc: 'La puerta entreabierta hacia la sala oscura',
    setup({ C, P, u }) { only(C, []); Object.assign(P, NIGHT); P.lamp = 0.6; P.door = lerp(0.18, 0.3, easeInOut(u)); P.vaseOff = true; },
    cam: { fov: 44, from: { pos: [-2.0, 1.2, -0.5], look: [1.0, 1.1, 0.6] }, to: { pos: [-1.6, 1.2, -0.3], look: [1.0, 1.1, 0.6] }, ease: easeInOut } },
  { t: at('miedo'), word: 'miedo', subject: 'novia', ignore: ['novia'], sepia: () => 0.45, desc: 'Ella, tapada hasta el cuello, mira la puerta con miedo',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.lamp = 0.6; P.door = 0.3; P.vaseOff = true;
      const b = inBed(C.novia, -0.5); b.expression = 'scared'; b.turnHead(-0.0); b.lookDown(-0.0); P.lump.solo = true; },
    cam: overCam('novia', [1.25, 0.95, 0.45], [1.05, 0.8, 0.38], 44) },
  { t: K(8), word: 'Me dio mucha ternura', subject: [-2.3, 1.1, -0.9], ignore: ['novio', 'novia'], desc: 'Él la abraza, los dos sonríen',
    setup({ C, P }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.lamp = 1; P.keyTurn = 2;
      const b = C.novia; b.place(-1.6, 0.58 - b.dims.L, -0.95, 5, -0.95); b.pose('sit'); b.brazos(-0.4, -0.4); b.expression = 'smile'; b.turnHead(-HT * 0.45);
      const a = C.novio; a.place(-1.6, 0.58 - a.dims.L, -0.2, 5, -0.2); a.pose('sit'); a.brazos(-0.5, -0.3); a.hombroIzq.rotation.z = -1.0; a.turnHead(HT * 0.45); a.expression = 'smile'; },
    cam: { fov: 44, from: { pos: [0.7, 1.8, -0.6], look: [-1.6, 1.15, -0.58] }, to: { pos: [0.55, 1.75, -0.6], look: [-1.6, 1.2, -0.58] }, ease: easeInOut } },
  { t: K(9), word: 'así que nunca volví a preguntarle', subject: [BED.x, 0.9, BED.z], ignore: ['novio', 'novia'], desc: 'Acostados, ella apaga la lámpara',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.keyTurn = 2; P.lamp = u < 0.55 ? 1 : 0;
      const a = sleepN(C, P, 'novio', { expr: 'smile', blink: u > 0.55 }); a.turnHead(-0.4); const b = sleepN(C, P, 'novia', { expr: 'smile', blink: u > 0.6 }); b.turnHead(0.3); },
    cam: { fov: 48, from: { pos: [-1.6, 2.5, -0.5], look: [-3.4, 0.7, -0.5] }, to: { pos: [-1.9, 2.45, -0.5], look: [-3.45, 0.7, -0.5] }, ease: easeInOut } },
  { t: K(10), word: 'Pero un día ocurrió algo', subject: [DOOR.x, 0.9, 0.2], ignore: [], desc: 'La puerta cerrada con llave, en la oscuridad',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT); P.keyTurn = 2; P.fill = [-0.5, 1.6, 0.6, 1.0]; },
    cam: { fov: 42, from: { pos: [-1.6, 1.35, 0.5], look: [1.0, 1.0, 0.45] }, to: { pos: [0.2, 0.95, 0.25], look: [1.0, 0.85, 0.15] }, ease: easeIn } },
  // ---------------- el viaje
  { t: K(11), word: 'Tuve que salir de viaje por trabajo', subject: 'novio', ignore: ['novio', 'novia'], desc: 'De día, él se despide con su maleta; ella le dice adiós',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); P.day = 1; P.ceil = 1; P.front = 1;
      const a = C.novio; a.place(7.35, 0, 0.05, 3, 0.4); a.brazos(-0.1, -2.6 + Math.sin(t * 9) * 0.3); a.expression = 'smile'; P.suitcase = true;
      const b = C.novia; b.place(4.6, 0, 0.6, 7.3, 0.05); b.brazos(-0.1, -2.7 + Math.sin(t * 8 + 1) * 0.3); b.expression = 'smile'; },
    cam: { fov: 48, from: { pos: [2.3, 1.6, -1.6], look: [6.4, 1.25, 0.3] }, to: { pos: [2.6, 1.6, -1.4], look: [6.6, 1.25, 0.3] }, ease: easeInOut } },
  { t: K(12), word: 'aunque terminé regresando antes de lo previsto', subject: 'novio', ignore: ['novio'], desc: 'Noche: baja del taxi con su maleta frente al edificio',
    setup({ C, P, u, t }) { only(C, ['novio']); Object.assign(P, NIGHT); P.lamp = 1; P.suitcase = true; const a = C.novio; const e = easeInOut(clamp((u - 0.1) / 0.9));
      const z = lerp(-0.4, -4.3, e); a.place(EX + lerp(-1.6, -0.2, e), z < -3.3 ? 0.16 : 0, z, EX, -6); a.pose('walk', t * 0.6); a.brazos(-0.25, -0.15); a.expression = 'smile'; },
    cam: { fov: 46, from: { pos: [EX + 3.4, 1.5, 3.3], look: [EX - 1.2, 1.3, -2.2] }, to: { pos: [EX + 3.0, 1.6, 2.4], look: [EX - 0.3, 1.5, -4.0] }, ease: easeInOut } },
  { t: K(13), word: 'Quise darle una sorpresa', subject: 'novio', ignore: ['novio'], desc: 'En la sala oscura, sonríe con un ramo de flores',
    setup({ C, P, u, t }) { only(C, ['novio']); Object.assign(P, NIGHT); P.keyTurn = 0; const a = C.novio; const x = lerp(6.6, 3.4, easeInOut(u));
      a.place(x, 0, 0.5, 0, 0.5); tiptoe(a, t); a.brazos(-0.35, -1.1); a.expression = 'smile'; P.flowers = true; P.fill = [x - 1.3, 1.8, 1.2, 1.4]; },
    cam: faceCam('novio', { dist: 2.4, dist1: 2.0, side: 0.6, up: 0.05, fov: 46 }) },
  { t: at('entré'), word: 'entré silenciosamente a nuestra habitación', subject: [DOOR.x, 1.2, 0.5], ignore: ['novio', 'novia'], desc: 'La puerta se abre despacio; él asoma con el ramo',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.keyTurn = 0; sleepN(C, P, 'novia');
      P.door = lerp(0, 0.75, easeInOut(clamp(u / 0.6))); const a = C.novio; const e = easeInOut(clamp((u - 0.35) / 0.65)); a.place(lerp(1.75, 0.8, e), 0, 0.42, -3, 0.0); tiptoe(a, t); a.brazos(-0.3, -1.1); a.expression = 'smile'; P.flowers = true; P.fill = [0.0, 1.8, 0.2, 1.2]; },
    cam: { fov: 46, from: { pos: [-2.2, 1.45, -1.9], look: [1.0, 1.2, 0.5] }, to: { pos: [-2.0, 1.45, -1.7], look: [0.9, 1.2, 0.45] }, ease: easeInOut } },
  { t: K(14), word: 'Pero había algo extraño', subject: 'novio', ignore: ['novio'], desc: 'Se detiene y mira la cerradura, extrañado',
    setup({ C, P, u }) { only(C, ['novio']); Object.assign(P, NIGHT); P.keyTurn = 0; P.door = 0.75; const a = C.novio; a.place(0.6, 0, 0.3, 0.27, 0.55); a.lookDown(0.3); a.brazos(-0.3, -1.1); a.expression = 'classic'; P.flowers = true; P.fill = [-0.4, 1.8, -0.2, 1.3]; },
    cam: { fov: 44, from: { pos: [-1.0, 1.55, -0.55], look: [0.6, 1.45, 0.3] }, to: { pos: [-0.8, 1.55, -0.45], look: [0.6, 1.45, 0.3] }, ease: easeInOut } },
  { t: K(15), word: 'La puerta no estaba cerrada con llave', subject: [DOOR.x, 0.82, 0.5], ignore: [], desc: 'La llave en la cerradura, sin girar; el pestillo adentro',
    setup({ C, P, u }) { only(C, []); Object.assign(P, NIGHT); P.keyTurn = 0; P.door = lerp(0.62, 0.7, u); P.fill = [-0.3, 1.5, 0.2, 1.4]; },
    cam: keyCam([-0.4, 0.14, 0.58], [-0.33, 0.12, 0.48], 36) },
  { t: K(16), word: 'Pensé que simplemente se le había olvidado', subject: 'novio', ignore: ['novio'], desc: 'Se encoge de hombros y sonríe',
    setup({ C, P, u }) { only(C, ['novio']); Object.assign(P, NIGHT); P.keyTurn = 0; P.door = 0.7; const a = C.novio; a.place(0.3, 0, 0.35, -3, -0.5); const k = Math.sin(clamp(u / 0.6) * PI); a.brazos(-0.3 - k * 0.3, -1.1); a.hombroIzq.rotation.z = -0.5 * k; a.root.position.y += 0.03 * k; a.expression = u > 0.35 ? 'smile' : 'classic'; P.flowers = true; P.fill = [-1.0, 1.8, 0.1, 1.3]; },
    cam: faceCam('novio', { dist: 1.6, dist1: 1.4, side: 0.3, up: 0.05, fov: 46 }) },
  { t: at('decidí'), word: 'y decidí no darle importancia', subject: [-3.6, 0.8, -1.6], ignore: ['novio', 'novia'], desc: 'Deja las flores en el buró, junto a ella',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.keyTurn = 0; P.door = 0; sleepN(C, P, 'novia'); const a = C.novio; a.place(-3.0, 0, -2.45, -3.6, -1.75); a.brazos(-0.2, lerp(-1.1, -0.2, easeInOut(clamp((u - 0.4) / 0.4)))); a.lookDown(0.3); a.expression = 'smile'; P.flowers = u < 0.55; P.vase = u >= 0.55; P.fill = [-2.0, 1.9, -1.2, 1.2]; },
    cam: { fov: 44, from: { pos: [-1.6, 1.6, -0.55], look: [-3.3, 0.85, -2.0] }, to: { pos: [-1.8, 1.55, -0.65], look: [-3.3, 0.85, -2.0] }, ease: easeInOut } },
  // ---------------- la noche
  { t: K(17), word: 'Como mi novia estaba profundamente dormida', subject: 'novia', ignore: ['novia'], desc: 'Ella duerme profundamente bajo la luz de la luna',
    setup({ C, P }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; sleepN(C, P, 'novia'); P.fill = [-2.4, 1.9, -1.6, 1.0]; },
    cam: overCam('novia', [1.35, 1.05, -0.55], [1.1, 0.9, -0.45], 44) },
  { t: K(18), word: 'me acosté a su lado sin despertarla', subject: [BED.x, 0.8, BED.z], ignore: ['novio', 'novia'], desc: 'Se acuesta con cuidado a su lado',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; sleepN(C, P, 'novia'); const s = 1 - easeInOut(clamp(u / 0.6)); const a = inBed(C.novio, SIDE.novio, s); a.expression = 'smile'; a.turnHead(-0.4 * (1 - s)); a.forceBlink = u > 0.8; if (s < 0.3) P.lump.novio = true; else P.lump.novioSit = true; P.fill = [-1.4, 2.0, 0.6, 1.0]; },
    cam: { fov: 46, from: { pos: [-1.0, 2.35, -0.5], look: [-3.2, 0.75, -0.5] }, to: { pos: [-1.2, 2.4, -0.5], look: [-3.3, 0.75, -0.5] }, ease: easeInOut } },
  { t: K(19), word: 'Sin embargo', subject: [-3.48, 0.6, 0.72], ignore: [], desc: 'El reloj marca las 3:00',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT); P.vase = true; P.fill = [-2.8, 1.2, 0.6, 0.6]; },
    cam: { fov: 34, from: { pos: [-2.9, 0.78, 0.5], look: [-3.48, 0.6, 0.72] }, to: { pos: [-3.0, 0.74, 0.55], look: [-3.48, 0.6, 0.72] }, ease: linear } },
  { t: K(20), word: 'sentí que alguien se movía junto a mí', subject: [BED.x, 0.8, BED.z], ignore: ['novio', 'novia'], desc: 'Vista desde arriba: ella se incorpora en la cama',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; sleepN(C, P, 'novio'); const s = easeInOut(clamp((u - 0.3) / 0.6)); const b = sleepN(C, P, 'novia', { s, expr: 'classic', blink: false }); if (s >= 0.3) P.lump.noviaSit = true; P.lumpWiggle = u < 0.35 ? Math.sin(t * 9) * 0.04 : 0; P.fill = [-2.5, 2.4, -0.5, 1.0]; },
    cam: { fov: 50, from: { pos: [-1.5, 2.5, -0.5], look: [-3.1, 0.7, -0.5] }, to: { pos: [-1.6, 2.45, -0.5], look: [-3.15, 0.7, -0.5] }, ease: linear } },
  { t: K(21), word: 'Abrí ligeramente los ojos', subject: 'novio', ignore: ['novio'], desc: 'Primer plano: él abre los ojos poco a poco',
    setup({ C, P, u }) { only(C, ['novio']); Object.assign(P, NIGHT); P.vase = true; const a = sleepN(C, P, 'novio', { expr: u < 0.45 ? 'sleepy' : 'sleepy', blink: u < 0.4 }); a.turnHead(-0.15); P.lump.noviaSit = false; P.fill = [-2.6, 1.6, 0.4, 1.0]; },
    cam: overCam('novio', [1.0, 0.8, 0.35], [0.8, 0.62, 0.28], 42) },
  { t: K(22), word: 'mi novia se había levantado', subject: 'novia', ignore: ['novia', 'novio'], desc: 'Desde la almohada: ella está de pie junto a la cama',
    setup({ C, P }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; P.lump.novio = true; const b = C.novia; b.place(-2.3, 0, -1.85, 5, 1.2); b.turnHead(-HT * 0.7); b.expression = 'classic'; P.fill = [-1.0, 1.9, -1.9, 1.6]; },
    cam: { fov: 46, from: { pos: [-3.55, 1.12, 0.25], look: [-2.1, 1.2, -1.8] }, to: { pos: [-3.5, 1.12, 0.18], look: [-2.05, 1.2, -1.75] }, ease: easeInOut } },
  { t: K(23), word: 'Caminaba lentamente de puntillas', subject: [-1.0, 0.25, -0.8], ignore: ['novia'], desc: 'Sus pies avanzan de puntillas',
    setup({ C, P, u, t }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; P.lump.novio = true; const b = C.novia; const e = linear(u); b.place(lerp(-1.3, -0.1, e), 0, lerp(-1.75, -0.45, e), 1.0, 0.4); tiptoe(b, t); P.fill = [0.2, 1.0, -1.6, 1.6]; },
    cam: { fov: 44, dyn(u, d) { const r = d.C.novia.root.position; return { pos: new THREE.Vector3(r.x + 1.55, 0.42, r.z - 1.45), look: new THREE.Vector3(r.x, 0.32, r.z) }; } } },
  { t: K(24), word: 'intentando no hacer ningún ruido', subject: 'novia', ignore: ['novia'], desc: 'Voltea a la cama con cuidado mientras avanza',
    setup({ C, P, u, t }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; P.lump.novio = true; const b = C.novia; const e = linear(u); b.place(lerp(-0.1, 0.3, e), 0, lerp(-0.45, 0.3, e), 1.0, 0.42); tiptoe(b, t); b.turnHead(HT * lerp(0.3, 1.1, easeInOut(clamp(u / 0.5)))); b.expression = 'classic'; P.fill = [0.2, 1.9, -1.4, 1.5]; },
    cam: { fov: 44, from: { pos: [0.2, 1.55, -2.1], look: [-0.05, 1.35, -0.3] }, to: { pos: [0.35, 1.52, -1.9], look: [0.25, 1.35, 0.15] }, ease: easeInOut } },
  { t: K(25), word: 'Se acercó a la puerta', subject: 'novia', ignore: ['novia', 'novio'], desc: 'Desde la almohada de él: ella llega a la puerta',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; P.lump.novio = true; atDoor(C.novia, easeInOut(u)); C.novia.expression = 'classic'; P.fill = [-0.6, 1.9, 0.0, 1.3]; },
    cam: { fov: 40, from: { pos: [-3.3, 1.12, -0.1], look: [0.5, 1.15, 0.4] }, to: { pos: [-3.25, 1.1, -0.1], look: [0.55, 1.1, 0.4] }, ease: easeInOut } },
  { t: K(26), word: 'la cerró con llave', subject: [DOOR.x, 0.82, 0.14], ignore: ['novia'], desc: 'La llave gira otra vez',
    setup({ C, P, u }) { only(C, ['novia']); Object.assign(P, NIGHT); P.vase = true; atDoor(C.novia, 1); P.keyTurn = easeInOut(clamp(u / 0.45)) + easeInOut(clamp((u - 0.5) / 0.45)); P.fill = [0.0, 1.5, -0.4, 1.4]; },
    cam: keyCam([-0.62, 0.14, -0.32], [-0.52, 0.12, -0.27], 34) },
  { t: K(27), word: 'y después regresó tranquilamente a la cama', subject: 'novia', ignore: ['novia', 'novio'], desc: 'Ella vuelve a la cama, tranquila',
    setup({ C, P, u, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; sleepN(C, P, 'novio', { blink: false, expr: 'sleepy' }).turnHead(-0.3); const b = C.novia; const e = easeInOut(clamp(u / 0.85));
      b.place(lerp(0.3, -1.6, e), 0, lerp(0.2, -1.75, e), -3, -1.75); b.pose('walk', t * 0.4); b.expression = 'classic'; P.fill = [-0.6, 2.0, -1.0, 1.3]; },
    cam: { fov: 48, from: { pos: [-0.2, 2.2, 1.5], look: [-1.5, 0.9, -0.9] }, to: { pos: [-0.4, 2.2, 1.4], look: [-1.9, 0.9, -1.1] }, ease: easeInOut } },
  { t: K(28), word: 'En ese instante sentí un escalofrío', subject: 'novio', ignore: ['novio', 'novia'], shake: () => 0.004, desc: 'Él, con los ojos muy abiertos, asustado; ella ya acostada',
    setup({ C, P, t }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; sleepN(C, P, 'novia', { blink: true }); const a = sleepN(C, P, 'novio', { blink: false, expr: 'scared' }); a.turnHead(Math.sin(t * 40) * 0.02); P.lumpShiver = 0.012; P.fill = [-2.6, 1.6, 0.5, 1.1]; },
    cam: overCam('novio', [1.1, 0.85, 0.4], [0.9, 0.7, 0.32], 42) },
  { t: K(29), word: 'por todo el cuerpo', subject: [BED.x, 0.8, BED.z], ignore: ['novio', 'novia'], shake: () => 0.003, desc: 'Desde arriba: la cobija tiembla',
    setup({ C, P }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; sleepN(C, P, 'novia'); sleepN(C, P, 'novio', { blink: false, expr: 'scared' }); P.lumpShiver = 0.018; P.fill = [-2.5, 2.4, -0.5, 1.0]; },
    cam: { fov: 48, from: { pos: [-1.9, 2.6, -0.5], look: [-3.3, 0.7, -0.5] }, to: { pos: [-2.0, 2.55, -0.5], look: [-3.35, 0.7, -0.5] }, ease: easeInOut } },
  { t: K(30), word: 'Recordé que ella siempre cerraba la puerta antes de acostarse', subject: 'novia', ignore: ['novia', 'novio'], sepia: () => 0.45, desc: 'Recuerdo: ella cerrando con llave con la lámpara encendida y él despierto',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.lamp = 1; P.keyTurn = easeInOut(clamp((u - 0.35) / 0.25)) + easeInOut(clamp((u - 0.65) / 0.25)); atDoor(C.novia, easeInOut(clamp(u / 0.3))); C.novia.expression = 'classic';
      const a = inBed(C.novio, SIDE.novio, 1); a.expression = 'smile'; a.brazos(-0.5, -0.5); a.turnHead(0.45); P.lump.novioSit = true; },
    cam: { fov: 48, from: { pos: [-3.3, 1.55, 0.95], look: [0.4, 1.05, 0.4] }, to: { pos: [-3.2, 1.5, 0.85], look: [0.5, 1.0, 0.4] }, ease: easeInOut } },
  { t: K(31), word: 'Pero aquella noche', subject: [DOOR.x, 0.9, 0.2], ignore: [], desc: 'La puerta cerrada, la llave girada, en la oscuridad',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT); P.keyTurn = 2; P.vase = true; P.fill = [-0.3, 1.5, -0.2, 1.0]; },
    cam: keyCam([-0.75, 0.25, -0.5], [-0.55, 0.15, -0.35], 40) },
  { t: K(32), word: 'había esperado hasta que yo estuviera dormido', subject: 'novia', ignore: ['novia'], desc: 'Ella, acostada, con los ojos abiertos en la oscuridad',
    setup({ C, P, u }) { only(C, ['novia', 'novio']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; sleepN(C, P, 'novio'); const b = sleepN(C, P, 'novia', { blink: false, expr: 'classic' }); b.turnHead(lerp(0, 0.45, easeInOut(clamp((u - 0.45) / 0.45)))); P.fill = [-2.6, 1.8, -1.4, 1.0]; },
    cam: overCam('novia', [1.05, 0.85, -0.5], [0.85, 0.7, -0.42], 42) },
  { t: K(33), word: 'Entonces comprendí algo que me dejó aterrorizado', subject: 'novio', ignore: ['novio', 'novia'], desc: 'Él, aterrorizado, mira la puerta; la cámara se acerca',
    setup({ C, P, u }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; const b = sleepN(C, P, 'novia', { blink: true }); b.turnHead(0.45); const a = sleepN(C, P, 'novio', { blink: false, expr: 'scared' }); a.turnHead(lerp(0.0, 0.35, easeInOut(clamp(u / 0.5)))); a.lookUp(0.15); P.fill = [-2.4, 1.6, 0.6, 1.1]; },
    cam: overCam('novio', [1.5, 1.15, 0.6], [0.95, 0.72, 0.35], 42) },
  { t: K(34), word: '¿Tú, que eres tan inteligente, sabes cuál era la verdad?', subject: [BED.x, 0.8, BED.z], ignore: ['novio', 'novia'], desc: 'La recámara a oscuras con la puerta cerrada con llave; la cámara se aleja',
    setup({ C, P }) { only(C, ['novio', 'novia']); Object.assign(P, NIGHT); P.vase = true; P.keyTurn = 2; sleepN(C, P, 'novia', { blink: true }); sleepN(C, P, 'novio', { blink: false, expr: 'scared' }); P.fill = [-1.5, 2.2, -0.4, 0.9]; },
    cam: { fov: 52, from: { pos: [-0.6, 2.4, -1.6], look: [-3.0, 0.6, -0.4] }, to: { pos: [0.5, 2.6, -2.3], look: [-2.4, 0.6, -0.1] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'llave',
  title: 'La puerta con llave',
  audio: 'audio/llave.mp3',
  duration: END,
  exposure: 1.12,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    if (!C.novio.dressed) {
      C.novio.dressed = true;
      // ramo en la mano derecha, maleta en la izquierda, caja de mudanza al frente
      const bq = bouquet(1.5 / C.novio.dims.f); bq.position.set(0, -2.1, 0); bq.rotation.x = 1.1; C.novio.hombroDer.add(bq); C.novio.bq = bq;
      const sc = new THREE.Group(); C.novio.hombroIzq.add(sc); C.novio.suit = sc; sc.position.set(0, -2.0, 0);
      box(sc, M('#2b2d31', { roughness: 0.6 }), 0.12, 0.35, 0.12, 0, -0.18, 0); box(sc, M('#c0392b', { roughness: 0.5 }), 0.55, 1.5, 1.35, 0, -1.05, 0); box(sc, M('#a93226'), 0.57, 0.08, 1.37, 0, -0.7, 0);
      for (const c of [C.novio, C.novia]) { const g = new THREE.Group(); c.root.add(g); g.position.set(0, 3.05, 1.35); c.carry = g; box(g, M('#c99a5e', { roughness: 0.95 }), 2.0, 1.3, 1.3, 0, 0, 0); box(g, M('#e9d3a5'), 2.02, 0.06, 0.35, 0, 0.65, 0, { cast: false }); }
      // almohada abrazada (recuerdo)
      const pl = new THREE.Group(); C.novia.root.add(pl); pl.position.set(0, 2.9, 0.95); C.novia.pillow = pl; box(pl, M('#ffffff', { roughness: 1 }), 1.9, 1.2, 0.6, 0, 0, 0);
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); }
    return { day: 0, lamp: 0, ceil: 0, door: 0, front: 0, keyTurn: 0, boxes: false, flowers: false, vase: false, vaseOff: false, suitcase: false, carry: {}, lump: {}, lumpWiggle: 0, lumpShiver: 0, pillowHug: false, fill: null };
  },

  apply(W, { T, P, C, grade }) {
    const day = P.day ? 1 : 0;
    W.hemi.color.set(day ? '#fff6e8' : '#8a9ad8'); W.hemi.groundColor.set(day ? '#b59a7a' : '#2a2a40'); W.hemi.intensity = day ? 1.0 : 0.62;
    W.sun.color.set(day ? '#fff0d6' : '#aebfff'); W.sun.intensity = day ? 1.4 : 0.9;
    W.sun.position.set(day ? 2 : -3, 14, day ? -10 : -11);
    scene_bg(W, day);
    W.wins.forEach((p) => { p.material.map = day ? W.skyDay : W.skyNight; });
    W.stars.visible = !day;
    for (const l of Object.values(W.ceil)) { l.intensity = (P.ceil || 0) * 5; l.userData.bulb.emissiveIntensity = (P.ceil || 0) * 1.2; }
    W.lamps.forEach((lp) => { lp.light.intensity = (P.lamp || 0) * 2.4; lp.shadeMat.emissiveIntensity = (P.lamp || 0) * 1.1; });
    if (P.fill) { W.fill.position.set(P.fill[0], P.fill[1], P.fill[2]); W.fill.intensity = P.fill[3] * 2.2; } else W.fill.intensity = 0;
    // puertas, llave
    W.door.rotation.y = P.door * 1.45;
    W.key.rotation.x = (P.keyTurn || 0) * PI * 2;
    W.bolt.position.z = -0.99 - clamp(P.keyTurn / 2) * 0.05;
    W.front.rotation.y = P.front ? -1.3 : 0;
    W.boxes.visible = !!P.boxes;
    W.vase.visible = !!P.vase && !P.vaseOff;
    W.bouquet.visible = false;
    W.ourWin.emissiveIntensity = P.lamp ? 1.4 : 0.5;
    // cobijas: acostado = bulto completo; sentado = solo cubre las piernas
    const L = P.lump;
    for (const n of ['novia', 'novio']) { const g = W.lumps[n]; const full = L[n] || (n === 'novia' && L.solo), sit = L[n + 'Sit'] || (n === 'novia' && L.soloSit);
      g.visible = !!(full || sit); g.position.set(-2.55, 0.6, (n === 'novia' && (L.solo || L.soloSit)) ? -0.5 : SIDE[n]); g.scale.set(1, 1, 1);
      if (sit && !full) { g.scale.set(0.5, 0.85, 1); g.position.x = -2.15; } }
    W.lumps.novia.position.y += P.lumpWiggle || 0;
    if (P.lumpShiver) { W.lumps.novio.position.y += Math.sin(T * 60) * P.lumpShiver; W.lumps.novio.position.x += Math.sin(T * 47) * P.lumpShiver * 0.6; }
    // accesorios
    const a = C.novio, b = C.novia;
    a.bq.visible = !!P.flowers; a.suit.visible = !!P.suitcase; a.carry.visible = !!P.carry.novio; b.carry.visible = !!P.carry.novia; b.pillow.visible = !!P.pillowHug;
    grade.vignette.value = day ? 0.3 : 0.42;
    const fade = clamp((T - (END - 0.25)) / 0.22);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};

function scene_bg(W, day) { const s = W.sun.parent; if (s && s.isScene) s.background = day ? W.bgDay : W.bgNight; }
