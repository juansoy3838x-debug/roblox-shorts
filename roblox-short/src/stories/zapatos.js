// Historia 14: "Los zapatos" (misterio, 99 s). Una casa de noche: el cuarto de mamá y del niño, el baño con luz bajo la puerta, el pasillo.
// Cara clásica de Roblox por defecto; el pelo no tapa los ojos. Sin gráficos superpuestos. Nada gráfico.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, checkerTex, subwayTex, wall, frame, curtains, tableLamp } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const E = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });

// ---------------------------------------------------------------- voz
const CHUNKS = [
[3.66,4.81,"¿Por qué dicen que nunca debes"],
[5.06,7.82,"dejar tus zapatos apuntando hacia la cama? Según una antigua leyenda,"],
[8.06,9.92,"durante la noche los espíritus utilizan la dirección de"],
[10.37,12.3,"los zapatos para encontrar a las personas que están durmiendo."],
[12.78,15.21,"De ahí viene esta inquietante superstición. Si colocas los zapatos"],
[15.46,16.63,"apuntando en diferentes direcciones,"],
[16.76,18.23,"los espíritus se confunden y ya no"],
[18.76,19.87,"saben dónde está la cama."],
[20.13,21.71,"Parece una simple creencia, hasta que alguien"],
[22.19,22.97,"decide ponerla a prueba."],
[23.11,24.57,"Lo que nadie espera es descubrir que podría ser verdad."],
[25.22,27.77,"Un niño encontró esta historia mientras revisaba su celular"],
[27.97,29.5,"y sintió curiosidad por comprobarla."],
[29.99,30.66,"Esa misma noche,"],
[30.84,34.39,"aprovechó que su mamá había ido al baño para cambiar de posición todos los zapatos"],
[34.59,36.73,"y dejarlos apuntando en distintas direcciones."],
[37.18,38.62,"Pensó que sería una broma inocente."],
[39,41,"No imaginaba lo que estaba a punto de ocurrir."],
[41.38,43.2,"Estaba convencido de que no pasaría nada"],
[43.39,44.82,"y quería reírse del resultado."],
[45.34,45.9,"Poco después,"],
[46.16,47.56,"su mamá regresó a la habitación."],
[48,49.12,"Pero algo no estaba bien."],
[49.58,51.11,"Comenzó a caminar de un lado a otro,"],
[51.31,52.88,"dando vueltas alrededor de la cama,"],
[53.04,54.17,"sin conseguir acostarse."],
[54.63,56.59,"El niño empezó a sentir muchísimo miedo."],
[56.99,60.64,"Parecía que su mamá ya no podía reconocer el lugar donde dormía todas las noches."],
[61.06,61.59,"Entonces"],
[61.81,62.62,"miró los zapatos."],
[63.05,64.31,"Todo estaba ocurriendo"],
[64.43,65.79,"exactamente como decía la leyenda."],
[66.25,66.75,"Asustado,"],
[67.02,68.16,"dejó de verlo como un juego"],
[68.38,70.47,"e intentó salir de la habitación sin hacer ruido."],
[70.92,73.45,"Lo único que quería era ponerse a salvo lo antes posible."],
[73.89,74.54,"Pero de repente,"],
[74.78,77.14,"su mamá comenzó a comportarse con normalidad otra vez."],
[77.57,78.79,"El niño respiró aliviado."],
[79.21,80.59,"Pensó que todo había terminado"],
[80.77,82.25,"y que ya no corría ningún peligro."],
[82.72,83.25,"Sin embargo,"],
[83.54,85.28,"cuando bajó la mirada y observó el suelo,"],
[85.61,87.32,"su tranquilidad se convirtió en terror."],
[87.8,91.08,"Había descubierto algo que cambiaba por completo lo que acababa de presenciar."],
[91.54,92.51,"Observa bien el final."],
[92.97,95.58,"¿Quién era realmente el extraño dentro de aquella habitación?"],
[96.06,96.23,"¿Tú,"],
[96.48,97.54,"que eres tan inteligente,"],
[97.74,98.8,"sabes cuál era la verdad?"],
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

// ---------------------------------------------------------------- escenario
// Cuarto: x -4..4, z -4..4 (H 3). Baño: x -7..-4, z -1..4 (puerta en x = -4, z 0.6..1.6). Pasillo: x 0.4..4, z 4..6.4 (puerta z = 4, x 1.6..2.7).
const H = 3.0;
const BED = { x: -0.9, z: -2.6, top: 0.62 };     // cama de mamá: x -1.95..0.15, z -3.92..-1.32
const KBED = { x: 3.3, z: -2.85, top: 0.55 };    // cama del niño: x 2.75..3.85, z -3.92..-1.82
const BATH = { x: -4, z: 1.1 };
const HALL = { x: 2.15, z: 4 };
const aim = (x, z) => Math.atan2(BED.x - x, BED.z - z);
const SHOES = [
  { kind: 'slipper', col: '#ff9fc4', x: -1.65, z: -0.72, s: 1.6, mess: 1.9 },
  { kind: 'heel', col: '#c0392b', x: -0.88, z: -0.62, s: 1.6, mess: 2.9 },
  { kind: 'boot', col: '#8a5a3a', x: -0.1, z: -0.72, s: 1.6, mess: -1.5 },
  { kind: 'sneaker', col: '#2e86de', x: 2.05, z: -1.05, s: 1.45, mess: 2.3 },
];
const TENIS = SHOES[3];

const LEAF = ['#3f8f3a', '#58b04a', '#7cc85c'];
function tree(scene, x, z, s = 1) {
  const rnd = mulberry32(Math.floor(Math.abs(x * 31 + z * 17) * 10) + 1);
  const leaf = LEAF.map((c) => M(c, { flatShading: true, roughness: 0.9 })), bark = M('#6b4528', { roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 2.7 * s, 9), bark); tr.position.set(x, 1.35 * s, z); tr.castShadow = true; scene.add(tr);
  [[0, 3.3, 0, 1.25], [0.75, 2.85, 0.35, 0.85], [-0.75, 2.95, -0.25, 0.9], [0.2, 4.05, -0.1, 0.85], [-0.35, 3.6, 0.6, 0.75], [0.5, 3.55, -0.65, 0.75]].forEach(([dx, dy, dz, r], i) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s * (0.9 + rnd() * 0.2), 1), leaf[(i + Math.floor(rnd() * 3)) % 3]); b.position.set(x + dx * s, dy * s, z + dz * s); b.rotation.set(rnd() * 3, rnd() * 3, 0); b.castShadow = true; scene.add(b);
  });
}
function bush(scene, x, z, s = 1, flowers = null) {
  const rnd = mulberry32(Math.floor(Math.abs(x * 13 + z * 7) * 10) + 2);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.32 + rnd() * 0.12) * s, 1), M(LEAF[i % 3], { flatShading: true })); b.position.set(x + (i - 1) * 0.3 * s, (0.3 + rnd() * 0.1) * s, z + (rnd() - 0.5) * 0.2 * s); b.castShadow = true; scene.add(b); }
  if (flowers) for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 6, 5), M(flowers)); f.position.set(x + (rnd() - 0.5) * 0.9 * s, (0.5 + rnd() * 0.15) * s, z + (rnd() - 0.2) * 0.35 * s); scene.add(f); }
}
function plant(scene, x, z, s = 1) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.14 * s, 0.32 * s, 14), M('#c8724a')); pot.position.set(x, 0.16 * s, z); pot.castShadow = true; scene.add(pot);
  const lm = M('#3f9a4a', { flatShading: true });
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.6 * s, 5), lm); l.position.set(x + Math.cos(i) * 0.06 * s, 0.55 * s, z + Math.sin(i) * 0.06 * s); l.rotation.set(Math.sin(i * 2) * 0.5, 0, Math.cos(i * 2) * 0.5); l.castShadow = true; scene.add(l); }
}
/** Un zapato con la punta hacia +z (medidas de un zapato real; luego se escala). */
function makeShoe(kind, col) {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.55 });
  if (kind === 'sneaker') {
    box(g, M('#f6f6f2', { roughness: 0.7 }), 0.12, 0.035, 0.3, 0, 0.0175, 0); box(g, m, 0.11, 0.085, 0.19, 0, 0.075, -0.045); box(g, m, 0.105, 0.05, 0.11, 0, 0.055, 0.085);
    for (let i = 0; i < 3; i++) box(g, M('#ffffff'), 0.07, 0.01, 0.015, 0, 0.12, -0.02 + i * 0.035, { cast: false });
    box(g, M('#f6f6f2'), 0.112, 0.03, 0.04, 0, 0.05, 0.125, { cast: false });
  } else if (kind === 'slipper') {
    box(g, M('#ffffff', { roughness: 0.9 }), 0.12, 0.03, 0.28, 0, 0.015, 0); box(g, M(col, { roughness: 1 }), 0.122, 0.07, 0.15, 0, 0.06, 0.055);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M('#ffffff', { roughness: 1 })); p.position.set(0, 0.1, 0.09); g.add(p);
  } else if (kind === 'heel') {
    box(g, m, 0.09, 0.02, 0.16, 0, 0.01, 0.055); box(g, m, 0.09, 0.05, 0.1, 0, 0.04, 0.08); box(g, m, 0.09, 0.02, 0.1, 0, 0.085, -0.085);
    box(g, M('#2b1a12'), 0.035, 0.085, 0.035, 0, 0.0425, -0.115); box(g, m, 0.02, 0.05, 0.08, 0.04, 0.11, -0.08); box(g, m, 0.02, 0.05, 0.08, -0.04, 0.11, -0.08);
  } else {
    box(g, M('#3a2a1a', { roughness: 0.8 }), 0.12, 0.035, 0.3, 0, 0.0175, 0); box(g, m, 0.11, 0.08, 0.27, 0, 0.07, 0.005); box(g, m, 0.112, 0.24, 0.13, 0, 0.21, -0.075);
    box(g, M('#5a3a22'), 0.114, 0.03, 0.135, 0, 0.32, -0.075, { cast: false });
  }
  return g;
}

function phoneTex() {
  return canvasTex(256, 480, (g, w, h) => {
    g.fillStyle = '#0f1724'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1e2a40'; g.fillRect(0, 0, w, 64); g.fillStyle = '#ffffff'; g.font = 'bold 30px Arial'; g.fillText('Leyendas', 20, 44);
    g.fillStyle = '#ffd23f'; g.font = 'bold 22px Arial'; ['¿Por qué nunca', 'debes dejar tus', 'zapatos apuntando', 'hacia la cama?'].forEach((l, i) => g.fillText(l, 18, 110 + i * 30));
    // dibujo: zapato -> flecha -> cama
    g.fillStyle = '#2e86de'; g.fillRect(24, 290, 70, 26); g.fillRect(24, 266, 36, 30); g.fillStyle = '#ffffff'; g.fillRect(22, 314, 76, 8);
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(108, 300); g.lineTo(150, 300); g.stroke(); g.beginPath(); g.moveTo(140, 290); g.lineTo(152, 300); g.lineTo(140, 310); g.stroke();
    g.fillStyle = '#b07cff'; g.fillRect(162, 286, 76, 26); g.fillStyle = '#ffffff'; g.fillRect(166, 278, 22, 12); g.fillStyle = '#7a5232'; g.fillRect(160, 270, 6, 54); g.fillRect(234, 290, 6, 34);
    g.fillStyle = '#9aa6bd'; g.font = '18px Arial'; ['Según la leyenda, los', 'espíritus siguen la', 'dirección de los', 'zapatos...'].forEach((l, i) => g.fillText(l, 18, 368 + i * 24));
  });
}

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(41);
  const L = { label: 'mueble', colliders };

  // cielo nocturno, estrellas y luna
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); gl_FragColor = vec4(mix(vec3(0.13,0.16,0.3), vec3(0.02,0.03,0.09), pow(h, 0.6)), 1.); }',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  const sp = []; for (let i = 0; i < 700; i++) { const a = rnd() * PI * 2, e = 0.12 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })));
  { const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4f1dc', fog: false })); moon.position.set(-70, 48, -80); scene.add(moon); }
  scene.fog = new THREE.Fog('#121a30', 30, 140);

  W.hemi = new THREE.HemisphereLight('#a9b8e8', '#3a3550', 0.9); scene.add(W.hemi);
  W.moon = new THREE.DirectionalLight('#b8c8ff', 1.6); W.moon.position.set(16, 12, 4); W.moon.target.position.set(0, 0, 0);
  W.moon.castShadow = true; W.moon.shadow.mapSize.set(2048, 2048); Object.assign(W.moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); W.moon.shadow.bias = -0.0004; W.moon.shadow.normalBias = 0.03;
  scene.add(W.moon, W.moon.target);

  // ------------------------------------------------ exterior
  const grassTex = canvasTex(256, 256, (g, w, h) => { const r = mulberry32(5); g.fillStyle = '#4f8f45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? '#457f3c' : '#5ea152'; g.fillRect(r() * w, r() * h, 2, 5); } }, { repeat: true });
  box(scene, texMat(grassTex, 60, 60, { roughness: 1 }), 300, 1, 300, 0, -0.5, 0, { cast: false });
  const fenceM = M('#f2efe6', { roughness: 0.6 });
  for (let z = -7; z <= 9; z += 0.34) box(scene, fenceM, 0.06, 0.9, 0.12, 9.5, 0.45, z);
  for (const y of [0.3, 0.7]) box(scene, fenceM, 0.04, 0.07, 16, 9.48, y, 1);
  box(scene, M('#c9c2b6'), 3.5, 0.03, 1.2, 6.5, 0.015, 5.2, { cast: false });
  tree(scene, 8.0, -5.0, 1.2); tree(scene, 7.5, 8.5, 1.0); tree(scene, -10, 7, 1.2); tree(scene, 13, 2, 1.3); tree(scene, -4, -8.5, 1.1);
  bush(scene, 5.0, 0.0, 1.1, '#ff9fc4'); bush(scene, 5.0, 2.8, 1.0, '#ffd23f'); bush(scene, 5.0, -3.0, 1.1, '#b07cff');
  W.streetLamp = new THREE.PointLight('#ffcf8a', 7, 12, 1.4); W.streetLamp.position.set(10.5, 3.6, 4); scene.add(W.streetLamp);
  box(scene, M('#2b2d31', { metalness: 0.5 }), 0.12, 3.8, 0.12, 10.5, 1.9, 4); box(scene, E('#fff3c4', 1.6), 0.4, 0.2, 0.4, 10.5, 3.85, 4, { cast: false });

  // ------------------------------------------------ casa
  const wp = {
    room: (w, h) => texMat(wallpaperTex('#e9e1f5', '#cdbbe8', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    bath: (w, h) => texMat(subwayTex('#eaf4f6'), w / 1.2, h / 1.2, { roughness: 0.5 }),
    hall: (w, h) => texMat(wallpaperTex('#f3e7d0', '#e3d0ad', 'stripes'), w / 1.2, h / 1.2, { roughness: 0.9 }),
    out: () => M('#d8c3a0', { roughness: 0.9 }),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  const WIN = (a, b, y0 = 1.0, y1 = 2.2) => ({ a, b, y0, y1 });
  wall(scene, 'x', -4, -7, -4, opt(wp.out, wp.out));
  wall(scene, 'x', -4, -4, 4, opt(wp.room, wp.out));
  wall(scene, 'x', -1, -7, -4, opt(wp.bath, wp.out));
  wall(scene, 'x', 4, -7, -4, opt(wp.out, wp.bath));
  wall(scene, 'x', 4, -4, 0.4, opt(wp.out, wp.room, [WIN(-2.8, -1.2)]));
  wall(scene, 'x', 4, 0.4, 4, opt(wp.hall, wp.room, [{ a: 1.6, b: 2.7, y0: 0, y1: 2.2 }]));
  wall(scene, 'x', 6.4, 0.4, 4, opt(wp.out, wp.hall));
  wall(scene, 'z', -7, -4, 4, opt(wp.bath, wp.out));
  wall(scene, 'z', -4, -4, 4, opt(wp.room, wp.bath, [{ a: 0.6, b: 1.6, y0: 0, y1: 2.2 }]));
  wall(scene, 'z', 4, -4, 4, opt(wp.out, wp.room, [WIN(0.3, 1.9)]));
  wall(scene, 'z', 0.4, 4, 6.4, opt(wp.hall, wp.out));
  wall(scene, 'z', 4, 4, 6.4, opt(wp.out, wp.hall));
  box(scene, texMat(woodTex('#b98a5e', 4), 5, 5, { roughness: 0.6 }), 8, 0.1, 8, 0, -0.03, 0, { cast: false });
  box(scene, texMat(checkerTex('#f2f2ee', '#8fb3c9'), 6, 10, { roughness: 0.4 }), 3, 0.1, 5, -5.5, -0.03, 1.5, { cast: false });
  box(scene, texMat(woodTex('#a07850', 6), 3, 2, { roughness: 0.6 }), 3.6, 0.1, 2.4, 2.2, -0.03, 5.2, { cast: false });
  box(scene, M('#fbf7f0', { roughness: 0.95 }), 11.4, 0.12, 8.4, -1.5, H + 0.06, 0);
  box(scene, M('#fbf7f0', { roughness: 0.95 }), 3.8, 0.12, 2.6, 2.2, H + 0.06, 5.2);
  for (const s of [-1, 1]) { const r = box(scene, M('#5a6f94', { roughness: 0.6 }), 12.2, 0.2, 5.0, -1.5, H + 0.95, s * 2.15); r.rotation.x = s * 0.42; }
  box(scene, M('#5a6f94', { roughness: 0.6 }), 4.0, 0.2, 2.8, 2.2, H + 0.18, 5.2);
  const gable = new THREE.Shape(); gable.moveTo(-4.3, 0); gable.lineTo(4.3, 0); gable.lineTo(0, 1.85); gable.closePath();
  for (const x of [-7.02, 4.02]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), M('#d8c3a0')); gm.rotation.y = x < 0 ? -PI / 2 : PI / 2; gm.position.set(x, H, 0); scene.add(gm); }
  W.glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, roughness: 0.05, emissive: '#ffcf8a', emissiveIntensity: 0.5, depthWrite: false });
  { const g1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), W.glass); g1.position.set(4.0, 1.6, 1.1); g1.rotation.y = PI / 2; scene.add(g1);
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), W.glass); g2.position.set(-2.0, 1.6, 4.0); scene.add(g2);
    box(scene, M('#f3efe6'), 0.05, 1.2, 0.05, 4.0, 1.6, 1.1, { cast: false }); box(scene, M('#f3efe6'), 0.05, 0.05, 1.6, 4.0, 1.6, 1.1, { cast: false }); }
  curtains(scene, 3.82, 1.75, 1.1, -PI / 2, 1.6, 1.9, '#7b6fb0');
  curtains(scene, -2.0, 1.75, 3.82, PI, 1.6, 1.9, '#7b6fb0');

  // puertas (bisagra) y luz bajo la puerta del baño
  W.bathDoor = new THREE.Group(); W.bathDoor.position.set(-4.0, 0, 0.6); scene.add(W.bathDoor);
  box(W.bathDoor, M('#f4f1e8', { roughness: 0.6 }), 0.06, 2.12, 1.0, 0, 1.13, 0.5); box(W.bathDoor, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.14, 0.06, 0.1, 0, 1.0, 0.88);
  W.hallDoor = new THREE.Group(); W.hallDoor.position.set(1.6, 0, 4.0); scene.add(W.hallDoor);
  box(W.hallDoor, M('#8a5a3a', { roughness: 0.6 }), 1.1, 2.12, 0.06, 0.55, 1.13, 0); box(W.hallDoor, M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), 0.1, 0.06, 0.14, 0.98, 1.0, 0);
  W.strip = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffd590', emissiveIntensity: 0, transparent: true, opacity: 0.9, depthWrite: false });
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.96), W.strip); s.rotation.x = -PI / 2; s.position.set(-3.62, 0.026, BATH.z); s.renderOrder = 2; scene.add(s); }
  W.stripLight = new THREE.PointLight('#ffd590', 0, 1.8, 1.6); W.stripLight.position.set(-3.6, 0.1, BATH.z); scene.add(W.stripLight);
  W.feet = [0, 1].map(() => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.15), new THREE.MeshBasicMaterial({ color: '#050302', transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false })); f.rotation.x = -PI / 2; f.position.set(-3.77, 0.034, BATH.z); f.renderOrder = 3; f.visible = false; scene.add(f); return f; });

  // baño: inodoro, lavabo con espejo, toalla, tapete, luz
  { const wh = M('#fbfbf8', { roughness: 0.3 });
    box(scene, wh, 0.45, 0.42, 0.55, -6.6, 0.21, 2.6, L); box(scene, wh, 0.5, 0.06, 0.6, -6.6, 0.45, 2.6); box(scene, wh, 0.22, 0.55, 0.5, -6.85, 0.7, 2.6);
    box(scene, M('#e8e2d6'), 0.5, 0.85, 0.7, -6.7, 0.42, 0.9, L); box(scene, wh, 0.55, 0.08, 0.75, -6.7, 0.88, 0.9);
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), new THREE.MeshStandardMaterial({ color: '#cfe0ea', metalness: 0.9, roughness: 0.08 })); mirror.position.set(-6.92, 1.6, 0.9); mirror.rotation.y = PI / 2; scene.add(mirror);
    box(scene, M('#7ed9c8', { roughness: 1 }), 0.06, 0.7, 0.4, -4.12, 1.2, -0.4); box(scene, M('#ffb3c7', { roughness: 1 }), 0.9, 0.015, 0.6, -5.6, 0.008, 1.2, { cast: false });
    W.bathLight = new THREE.PointLight('#fff1d6', 0, 7, 1.3); W.bathLight.position.set(-5.5, 2.7, 1.5); scene.add(W.bathLight);
    box(scene, E('#ffffff', 1.2), 0.4, 0.05, 0.4, -5.5, 2.97, 1.5, { cast: false }); }
  // pasillo: lámpara tenue y cuadro
  W.hallLight = new THREE.PointLight('#ffcf8a', 0, 5, 1.5); W.hallLight.position.set(2.2, 2.6, 5.4); scene.add(W.hallLight);
  frame(scene, 3.9, 1.6, 5.3, -PI / 2, 0.6, 0.45, (g, w, h) => { g.fillStyle = '#9fc5e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#58b04a'; g.fillRect(0, h * 0.6, w, h); }, '#5a3b22');

  // ------------------------------------------------ cuarto
  // cama de mamá (matrimonial)
  const wood = M('#7a5232', { roughness: 0.5 });
  box(scene, wood, 2.1, 0.36, 2.6, BED.x, 0.18, BED.z, L);
  box(scene, wood, 2.2, 1.25, 0.12, BED.x, 0.62, -3.88);
  box(scene, M('#ffffff', { roughness: 0.9 }), 2.0, 0.2, 2.5, BED.x, 0.46, BED.z);
  box(scene, M('#b39ddb', { roughness: 0.95 }), 2.06, 0.06, 1.7, BED.x, 0.585, BED.z + 0.42, { cast: false });
  for (const dx of [-0.48, 0.48]) box(scene, M('#ffffff', { roughness: 0.9 }), 0.8, 0.14, 0.42, BED.x + dx, 0.62, -3.55);
  // mesitas, lámpara, reloj
  for (const x of [-2.4, 0.62]) { box(scene, M('#8a5a3a', { roughness: 0.5 }), 0.5, 0.55, 0.45, x, 0.275, -3.62, L); box(scene, M('#6b4528'), 0.4, 0.03, 0.02, x, 0.38, -3.39, { cast: false }); }
  { const lp = tableLamp(scene, -2.4, 0.55, -3.65); W.lamp = lp.light; W.lampShade = lp.shadeMat; }
  W.lamp2 = new THREE.PointLight('#ffc98a', 0, 5, 1.5); W.lamp2.position.set(0.62, 0.95, -3.62); scene.add(W.lamp2);
  { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.18, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#f2e3c4', emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.DoubleSide })); sh.position.set(0.62, 0.92, -3.66); scene.add(sh); W.lampShade2 = sh.material;
    box(scene, M('#8a6d4b'), 0.04, 0.3, 0.04, 0.62, 0.7, -3.66); }
  box(scene, M('#2b2d31'), 0.16, 0.1, 0.08, 0.5, 0.6, -3.5); box(scene, E('#ff4040', 1.2), 0.11, 0.05, 0.01, 0.5, 0.61, -3.455, { cast: false });
  // cama del niño
  box(scene, M('#2e86de', { roughness: 0.5 }), 1.12, 0.32, 2.12, KBED.x, 0.16, KBED.z, L);
  box(scene, M('#2e86de', { roughness: 0.5 }), 1.16, 0.95, 0.1, KBED.x, 0.475, -3.88);
  box(scene, M('#ffffff', { roughness: 0.9 }), 1.04, 0.18, 2.04, KBED.x, 0.41, KBED.z);
  box(scene, M('#ffd23f', { roughness: 0.95 }), 1.08, 0.05, 1.3, KBED.x, 0.525, KBED.z + 0.36, { cast: false });
  box(scene, M('#ffffff', { roughness: 0.9 }), 0.6, 0.12, 0.36, KBED.x, 0.56, -3.6);
  // bultos (cobija sobre quien duerme)
  W.mLump = box(scene, M('#b39ddb', { roughness: 0.95 }), 2.04, 0.52, 1.75, BED.x, BED.top + 0.24, -2.2, { cast: false }); W.mLump.visible = false;
  W.kLump = box(scene, M('#ffd23f', { roughness: 0.95 }), 1.06, 0.34, 1.35, KBED.x, KBED.top + 0.13, -2.55, { cast: false }); W.kLump.visible = false;
  // ropero, cómoda con espejo, juguetes, alfombra, cuadros, planta, lámpara de techo
  box(scene, M('#a0673c', { roughness: 0.6 }), 0.6, 2.3, 1.4, -3.65, 1.15, -2.9, L);
  box(scene, M('#7a4a2a'), 0.02, 2.2, 0.02, -3.34, 1.15, -2.9, { cast: false }); for (const dz of [-0.12, 0.12]) box(scene, M('#d9b44a', { metalness: 0.8 }), 0.04, 0.16, 0.04, -3.32, 1.2, -2.9 + dz, { cast: false });
  box(scene, M('#a0673c', { roughness: 0.6 }), 1.2, 0.9, 0.5, -0.3, 0.45, 3.68, L); for (let i = 0; i < 3; i++) box(scene, M('#d9b44a', { metalness: 0.8 }), 0.18, 0.04, 0.04, -0.3, 0.2 + i * 0.27, 3.42, { cast: false });
  { const mr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshStandardMaterial({ color: '#cfe0ea', metalness: 0.9, roughness: 0.1 })); mr.position.set(-0.3, 1.5, 3.9); mr.rotation.y = PI; scene.add(mr); box(scene, M('#7a4a2a'), 0.9, 1.0, 0.03, -0.3, 1.5, 3.915); }
  box(scene, M('#e63946'), 0.12, 0.2, 0.12, -0.6, 1.0, 3.7); box(scene, M('#ffffff'), 0.2, 0.06, 0.15, -0.1, 0.93, 3.7);
  box(scene, M('#ff9f43', { roughness: 0.6 }), 0.8, 0.45, 0.5, 3.55, 0.225, 2.9, L); box(scene, M('#e63946'), 0.25, 0.25, 0.25, 3.4, 0.58, 2.85); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), M('#7ed957')); b.position.set(3.72, 0.6, 2.95); scene.add(b); }
  box(scene, texMat(rugTex('#8e7cc3', '#4b3f72', '#ffd23f'), 1, 1, { roughness: 1 }), 2.8, 0.012, 1.9, -0.6, 0.026, 0.9, { cast: false });
  frame(scene, -0.9, 2.15, -3.83, 0, 0.9, 0.6, (g, w, h) => { g.fillStyle = '#ffd9b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9f43'; g.beginPath(); g.arc(w * 0.7, h * 0.35, 30, 0, PI * 2); g.fill(); g.fillStyle = '#58b04a'; g.fillRect(0, h * 0.65, w, h); }, '#d9b44a');
  frame(scene, 3.92, 1.75, -2.85, -PI / 2, 0.55, 0.75, (g, w, h) => { g.fillStyle = '#0b1a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) g.fillRect((i * 53) % w, (i * 97) % h, 5, 5); g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w / 2 + 30, 200); g.lineTo(w / 2 - 30, 200); g.closePath(); g.fill(); }, '#ffffff');
  frame(scene, -3.92, 1.7, -0.6, PI / 2, 0.5, 0.5, (g, w, h) => { g.fillStyle = '#e3f1dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, PI * 2); g.fill(); }, '#5a3b22');
  plant(scene, -3.45, 3.45, 1.2); plant(scene, 1.15, -3.6, 0.9);
  box(scene, M('#f4f1e8'), 0.6, 0.06, 0.6, 0, H - 0.03, 0, { cast: false }); W.ceilShade = E('#fff7e6', 0); box(scene, W.ceilShade, 0.45, 0.12, 0.45, 0, H - 0.1, 0, { cast: false });
  W.ceil = new THREE.PointLight('#fff2dc', 0, 12, 1.2); W.ceil.position.set(0, 2.6, 0); scene.add(W.ceil);

  // zapatos (pares) en el suelo
  W.shoes = SHOES.map((s) => { const g = new THREE.Group(); g.position.set(s.x, 0.022, s.z); g.scale.setScalar(s.s); scene.add(g);
    for (const sx of [-1, 1]) { const sh = makeShoe(s.kind, s.col); sh.position.x = sx * 0.075; sh.rotation.y = sx * 0.05; g.add(sh); } return g; });

  // teléfono (pantalla en +z)
  W.phone = new THREE.Group(); scene.add(W.phone);
  box(W.phone, M('#1b1b1f', { roughness: 0.3 }), 0.17, 0.32, 0.02, 0, 0, 0);
  W.phoneScreen = new THREE.MeshBasicMaterial({ map: phoneTex(), toneMapped: false });
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.29), W.phoneScreen); s.position.z = 0.011; W.phone.add(s); }
  W.phoneLight = new THREE.PointLight('#9cc8ff', 0, 1.6, 1.5); W.phoneLight.position.set(0, 0, 0.25); W.phone.add(W.phoneLight);

  W.ghostLight = new THREE.PointLight('#bcd4ff', 0, 3.5, 1.5); scene.add(W.ghostLight);
  W.key = new THREE.PointLight('#ffe2c8', 0, 5, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'yo', height: 1.55, skin: '#f1d3bd', shirt: '#5dade2', pants: '#2e86de', shoes: '#f1d3bd', hair: '#3b2a1e', hairStyle: 'curly' },
  { name: 'mama', height: 2.05, skin: '#f0c8a4', shirt: '#b39ddb', pants: '#9b85c9', shoes: '#f0c8a4', hair: '#4a2c1a', hairStyle: 'long' },
  { name: 'espiritu', height: 2.0, skin: '#e4ecff', shirt: '#dbe6ff', pants: '#c3d2f5', shoes: '#c3d2f5', ghost: true },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function lie(c, x, y, z, fx, fz) { c.place(x, 0, z, fx, fz); c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2; c.root.position.y = y + 0.5 * c.dims.f; }
function momSleep(C, P) { const m = C.mama; lie(m, BED.x, BED.top + 0.06, -3.72 + m.height, BED.x, 10); m.root.rotation.x = -PI / 2 + 0.13; m.brazos(0, 0); m.expression = 'sleepy'; P.mLump = true; return m; }
function kidLie(C, P) { const k = C.yo; lie(k, KBED.x, KBED.top + 0.04, -3.74 + k.height, KBED.x, 10); P.kLump = true; return k; }
function kidSitBed(C, P) { const k = C.yo; seat(k, KBED.x, KBED.top + 0.02, -3.35, KBED.x, 10); k.brazos(-0.6, -0.6); P.kLumpSit = true; return k; }
const MESS = [1, 1, 1, 1];
/** recorrido alrededor de la cama de mamá (s en 0..1, ida y vuelta) */
const LOOP = [[-2.55, -2.5], [-2.55, -0.1], [-0.9, 0.15], [0.85, -0.1], [0.95, -2.4]];
function loopAt(s) {
  const n = LOOP.length - 1; const f = ((s % 2) + 2) % 2; const q = f <= 1 ? f : 2 - f; const x = q * n; const i = Math.min(n - 1, Math.floor(x)); const k = x - i;
  const [ax, az] = LOOP[i], [bx, bz] = LOOP[i + 1]; const dir = f <= 1 ? 1 : -1;
  return { x: lerp(ax, bx, k), z: lerp(az, bz, k), fx: dir > 0 ? bx : ax, fz: dir > 0 ? bz : az };
}
function wander(c, s, t) { const p = loopAt(s); c.place(p.x, 0, p.z, p.fx + (p.fx === p.x && p.fz === p.z ? 0.01 : 0), p.fz); c.pose('walk', t * 0.45, 0.7); c.expression = 'neutral'; c.blinkPeriod = 99; }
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
/** cámara sobre la cara de alguien acostado (offset en el mundo) */
const overCam = (name, a, b = a, fov = 44) => ({
  fov, dyn(u, d) { const h = d.C[name].headWorld(new THREE.Vector3()); const e = easeInOut(u); return { pos: new THREE.Vector3(h.x + lerp(a[0], b[0], e), h.y + lerp(a[1], b[1], e), h.z + lerp(a[2], b[2], e)), look: h }; },
});
const LEG = () => 0.55; // sepia para la leyenda
const LEGEND = { legend: true };
const T_DIR = [-0.88, -0.47]; // dirección de los tenis cuando apuntan a la cama

const SHOTS = [
  // ---------------- la leyenda
  { t: 0.0, word: '(intro) casa de noche', subject: [3.5, 1.6, 1.1], ignore: [], desc: 'La casa de noche, con la ventana del cuarto encendida',
    setup({ C, P }) { only(C, []); P.lamp = 1; },
    cam: { fov: 54, from: { pos: [15.5, 2.6, 10.5], look: [2.0, 1.9, 0.5] }, to: { pos: [13.0, 2.3, 8.6], look: [2.0, 1.8, 0.6] }, ease: easeInOut } },
  { t: at('Por'), word: '¿Por qué dicen...?', subject: [-0.9, 0.2, -0.7], desc: 'Zapatos al pie de la cama, con la punta hacia ella',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); P.lamp = 1; P.key = [-0.9, 1.4, 0.6, 0.8]; },
    cam: { fov: 50, from: { pos: [-0.9, 1.75, 1.2], look: [-0.9, 0.35, -1.9] }, to: { pos: [-0.9, 1.6, 0.85], look: [-0.9, 0.35, -2.0] }, ease: easeInOut } },
  { t: at('dejar'), word: 'dejar tus zapatos apuntando hacia la cama', subject: [-0.9, 0.6, -2.6], desc: 'A ras del suelo: los zapatos apuntan a quien duerme',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); P.lamp = 1; P.key = [-0.4, 1.0, 0.4, 0.7]; },
    cam: { fov: 50, from: { pos: [-0.5, 0.95, 0.6], look: [-0.9, 0.55, -3.0] }, to: { pos: [-0.6, 1.05, 0.2], look: [-0.9, 0.6, -3.2] }, ease: easeInOut } },
  { t: at('Según'), word: 'Según una antigua leyenda', subject: [-0.9, 0.7, -2.6], sepia: LEG, desc: 'La leyenda (sepia): una noche cualquiera',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 56, from: { pos: [3.0, 2.55, 3.3], look: [-0.9, 0.6, -2.0] }, to: { pos: [2.7, 2.4, 3.0], look: [-0.9, 0.6, -2.0] }, ease: easeInOut } },
  { t: at('durante'), word: 'durante la noche los espíritus', subject: 'espiritu', sepia: LEG, desc: 'Un espíritu aparece junto a la ventana',
    setup({ C, P, u }) { only(C, ['espiritu']); const g = C.espiritu; g.place(3.1, 0, 1.1, -0.9, -0.6); g.brazos(-0.15, -0.15); g.expression = 'neutral'; P.ghostA = easeOut(clamp(u / 0.6)); P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 50, from: { pos: [0.0, 1.55, -0.6], look: [3.2, 1.35, 1.1] }, to: { pos: [0.3, 1.5, -0.4], look: [3.2, 1.35, 1.1] }, ease: easeInOut } },
  { t: at('utilizan'), word: 'utilizan la dirección de los zapatos', subject: 'espiritu', sepia: LEG, desc: 'El espíritu mira hacia dónde apuntan los zapatos',
    setup({ C, P }) { only(C, ['espiritu']); const g = C.espiritu; g.place(-0.9, 0, 0.45, -0.9, -3); g.lookDown(0.45); g.expression = 'neutral'; P.ghostA = 1; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 52, from: { pos: [1.0, 1.9, -1.7], look: [-0.9, 0.8, 0.0] }, to: { pos: [0.9, 1.85, -1.55], look: [-0.9, 0.8, 0.0] }, ease: easeInOut } },
  { t: at('encontrar'), word: 'para encontrar a las personas', subject: 'espiritu', sepia: LEG, desc: 'Sigue la dirección de los zapatos hacia la cama',
    setup({ C, P, u, t }) { only(C, ['espiritu', 'mama']); momSleep(C, P); const g = C.espiritu; const e = easeInOut(u); g.place(lerp(0.4, 0.95, e), 0, lerp(0.3, -1.9, e), 0.95, -2.5); g.pose('walk', t * 0.35, 0.35); g.expression = 'neutral'; P.ghostA = 1; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 54, from: { pos: [2.5, 2.2, 2.0], look: [-0.3, 0.8, -1.6] }, to: { pos: [2.3, 2.1, 1.7], look: [-0.3, 0.8, -1.8] }, ease: easeInOut } },
  { t: at('durmiendo'), word: 'que están durmiendo', subject: 'mama', sepia: LEG, ignore: ['espiritu'], desc: 'Llega junto a la cama de quien duerme',
    setup({ C, P }) { only(C, ['espiritu', 'mama']); momSleep(C, P); const g = C.espiritu; g.place(0.95, 0, -2.4, -0.9, -2.6); g.lookDown(0.3); g.expression = 'neutral'; P.ghostA = 1; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 50, from: { pos: [2.1, 2.3, -0.4], look: [-0.4, 0.8, -3.0] }, to: { pos: [1.95, 2.25, -0.55], look: [-0.4, 0.8, -3.0] }, ease: easeInOut } },
  { t: at('ahí'), word: 'De ahí viene esta inquietante superstición', subject: [-0.9, 0.4, -1.2], desc: 'El cuarto en silencio',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); P.lamp = 0.8; },
    cam: { fov: 54, from: { pos: [2.6, 2.1, 2.8], look: [-0.9, 0.4, -1.4] }, to: { pos: [1.7, 1.65, 1.6], look: [-0.9, 0.4, -1.4] }, ease: easeInOut } },
  { t: at('colocas'), word: 'Si colocas los zapatos', subject: [-0.9, 0.05, -0.7], desc: 'Los zapatos giran, cada par hacia otro lado',
    setup({ C, P, u }) { only(C, []); P.lamp = 0.8; P.mess = [0, 1, 2].map((i) => easeInOut(clamp((u - i * 0.25) / 0.35))).concat([0]); P.key = [-0.9, 1.6, 0.2, 0.8]; },
    cam: { fov: 48, from: { pos: [-0.9, 2.3, 0.35], look: [-0.88, 0.0, -0.72] }, to: { pos: [-0.9, 2.15, 0.25], look: [-0.88, 0.0, -0.72] }, ease: easeInOut } },
  { t: at('apuntando', 2), word: 'apuntando en diferentes direcciones', subject: [0.2, 0.05, -0.8], desc: 'Desde arriba: todos apuntan a lados distintos',
    setup({ C, P }) { only(C, []); P.lamp = 0.8; P.mess = MESS; P.key = [0.2, 1.8, 0.0, 0.8]; },
    cam: { fov: 56, from: { pos: [0.25, 2.8, 0.75], look: [0.2, 0.0, -0.8] }, to: { pos: [0.35, 2.75, 0.6], look: [0.25, 0.0, -0.8] }, ease: easeInOut } },
  { t: at('espíritus', 2), word: 'los espíritus se confunden', subject: 'espiritu', sepia: LEG, desc: 'El espíritu, confundido, mira a todos lados',
    setup({ C, P, t }) { only(C, ['espiritu', 'mama']); momSleep(C, P); const g = C.espiritu; g.place(-0.9, 0, 0.45, -0.9, 5); g.turnHead(Math.sin(t * 2.4) * 0.8); g.brazos(-0.5, -0.5); g.expression = 'neutral'; P.ghostA = 1; P.mess = MESS; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 50, from: { pos: [-0.6, 1.75, 2.9], look: [-0.9, 1.15, -0.2] }, to: { pos: [-0.65, 1.7, 2.6], look: [-0.9, 1.15, -0.3] }, ease: easeInOut } },
  { t: at('saben'), word: 'ya no saben dónde está la cama', subject: 'espiritu', sepia: LEG, ignore: ['mama'], desc: 'Se aleja sin encontrar la cama',
    setup({ C, P, u, t }) { only(C, ['espiritu', 'mama']); momSleep(C, P); const g = C.espiritu; g.place(lerp(-0.4, 1.9, u), 0, lerp(0.8, 2.7, u), 3, 4); g.pose('walk', t * 0.35, 0.4); g.expression = 'neutral'; P.ghostA = 1 - clamp((u - 0.7) / 0.3); P.mess = MESS; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: { fov: 56, from: { pos: [-2.9, 2.3, 2.7], look: [0.2, 0.8, -0.2] }, to: { pos: [-2.8, 2.25, 2.5], look: [0.5, 0.8, 0.3] }, ease: easeInOut } },
  { t: at('Parece'), word: 'Parece una simple creencia', subject: 'yo', desc: 'El niño, sentado en su cama, no se la cree',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; seat(k, KBED.x - 0.42, KBED.top, -2.7, -5, -2.7); k.brazos(-0.25, -0.25); k.turnHead(0.25); P.lamp = 1; P.key = [1.4, 1.8, -2.0, 0.8]; },
    cam: { fov: 50, from: { pos: [0.9, 1.45, -1.4], look: [2.9, 0.95, -2.7] }, to: { pos: [1.05, 1.4, -1.55], look: [2.9, 0.95, -2.7] }, ease: easeInOut } },
  { t: at('alguien'), word: 'hasta que alguien decide ponerla a prueba', subject: 'yo', desc: 'Mira los zapatos con una idea en la cabeza',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; seat(k, KBED.x - 0.42, KBED.top, -2.7, -0.9, -0.7); k.brazos(-0.3, -0.3); k.expression = 'determined'; P.lamp = 1; P.key = [1.6, 1.8, -1.6, 0.9]; },
    cam: faceCam('yo', { dist: 1.5, dist1: 1.2, side: 0.3, up: 0.08, fov: 46 }) },
  { t: at('nadie'), word: 'Lo que nadie espera...', subject: [-0.9, 0.6, -2.6], desc: 'La cama, en penumbra',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); P.lamp = 0.45; },
    cam: { fov: 52, from: { pos: [2.2, 1.5, 1.7], look: [-0.9, 0.6, -2.2] }, to: { pos: [1.3, 1.25, 0.6], look: [-0.9, 0.6, -2.4] }, ease: easeInOut } },
  // ---------------- el niño
  { t: at('niño'), word: 'Un niño encontró esta historia', subject: 'yo', desc: 'El niño acostado, mirando su celular',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.brazos(-1.15, -1.15); k.lookDown(0.25); P.phone = 'kid'; P.lamp = 0.7; },
    cam: { fov: 50, from: { pos: [1.9, 1.6, -1.7], look: [3.2, 1.0, -3.0] }, to: { pos: [2.05, 1.55, -1.9], look: [3.2, 1.0, -3.0] }, ease: easeInOut } },
  { t: at('revisaba'), word: 'mientras revisaba su celular', subject: [3.3, 1.15, -3.3], desc: 'En la pantalla: la leyenda de los zapatos',
    setup({ C, P }) { only(C, []); P.phone = 'insert'; P.lamp = 0.4; },
    cam: { fov: 34, from: { pos: [3.3, 1.12, -3.4], look: [3.3, 1.02, -2.9] }, to: { pos: [3.3, 1.1, -3.3], look: [3.3, 1.02, -2.9] }, ease: easeInOut } },
  { t: at('sintió'), word: 'y sintió curiosidad por comprobarla', subject: 'yo', desc: 'Sonríe con curiosidad',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.brazos(-1.15, -1.15); k.lookDown(0.15); k.expression = 'smile'; P.phone = 'kid'; P.lamp = 0.6; },
    cam: faceCam('yo', { dist: 1.3, dist1: 1.1, side: -0.35, up: 0.1, fov: 46 }) },
  { t: at('Esa'), word: 'Esa misma noche', subject: [4.0, 1.6, 1.1], ignore: [], desc: 'Afuera, la casa de noche',
    setup({ C, P }) { only(C, []); P.lamp = 1; },
    cam: { fov: 50, from: { pos: [9.2, 2.0, 5.2], look: [4.0, 1.7, 1.0] }, to: { pos: [8.6, 1.95, 4.6], look: [4.0, 1.7, 1.0] }, ease: easeInOut } },
  { t: at('aprovechó'), word: 'su mamá había ido al baño', subject: 'mama', desc: 'Mamá entra al baño y cierra la puerta',
    setup({ C, P, u, t }) { only(C, ['mama']); const m = C.mama; const e = clamp(u / 0.75); m.place(lerp(-2.0, -5.0, e), 0, BATH.z, -8, BATH.z); m.pose('walk', t * 0.5, e < 1 ? 1 : 0); P.bath = 1; P.bathDoor = u < 0.78 ? 1 : 1 - easeInOut(clamp((u - 0.78) / 0.2)); P.lamp = 1; },
    cam: { fov: 52, from: { pos: [1.2, 1.75, -0.6], look: [-3.8, 1.25, 1.1] }, to: { pos: [0.9, 1.7, -0.4], look: [-4.0, 1.2, 1.1] }, ease: easeInOut } },
  { t: at('cambiar'), word: 'para cambiar de posición todos los zapatos', subject: 'yo', desc: 'El niño gira los zapatos, uno por uno',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; const i = Math.min(2, Math.floor(u * 3)); const sx = SHOES[i].x; k.place(sx, 0, 0.12, sx, -0.7); k.pose('kneel'); k.brazos(-0.9, -0.9); k.expression = 'smile';
      P.mess = [0, 1, 2].map((j) => easeInOut(clamp((u - j / 3) / 0.28))).concat([clamp((u - 0.85) / 0.15)]); P.bath = 1; P.lamp = 1; P.key = [0.6, 1.6, 0.8, 0.8]; },
    cam: { fov: 54, from: { pos: [1.5, 1.25, -0.2], look: [-0.9, 0.25, -0.45] }, to: { pos: [1.4, 1.2, -0.3], look: [-0.9, 0.25, -0.45] }, ease: easeInOut } },
  { t: at('dejarlos'), word: 'dejarlos apuntando en distintas direcciones', subject: [0.2, 0.05, -0.8], desc: 'Todos los zapatos, desordenados',
    setup({ C, P }) { only(C, []); P.mess = MESS; P.bath = 1; P.lamp = 1; P.key = [0.2, 1.8, 0.0, 0.8]; },
    cam: { fov: 58, from: { pos: [0.6, 2.8, 0.9], look: [0.3, 0.0, -0.8] }, to: { pos: [0.3, 2.75, 0.7], look: [0.2, 0.0, -0.8] }, ease: easeInOut } },
  { t: at('Pensó'), word: 'Pensó que sería una broma inocente', subject: 'yo', desc: 'Se ríe de su propia broma',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(0.6, 0, 0.6, 0.6, 5); k.brazos(-0.2, -0.2); k.expression = 'smile'; P.mess = MESS; P.bath = 1; P.lamp = 1; P.key = [0.8, 1.7, 2.0, 0.9]; },
    cam: faceCam('yo', { dist: 1.5, dist1: 1.25, side: -0.3, up: 0.05, fov: 46 }) },
  { t: at('imaginaba'), word: 'No imaginaba lo que estaba a punto de ocurrir', subject: [-4.0, 0.6, 1.1], desc: 'La puerta del baño, con luz por debajo',
    setup({ C, P }) { only(C, []); P.mess = MESS; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 50, from: { pos: [0.2, 1.5, 0.0], look: [-4.0, 0.7, 1.1] }, to: { pos: [-1.5, 1.05, 0.55], look: [-4.0, 0.5, 1.1] }, ease: easeInOut } },
  { t: at('convencido'), word: 'Estaba convencido de que no pasaría nada', subject: 'yo', desc: 'De vuelta en su cama, aguantando la risa',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.expression = 'smile'; k.brazos(-0.5, -0.5); P.mess = MESS; P.bath = 1; P.lamp = 0.8; P.key = [2.4, 1.8, -1.6, 0.8]; },
    cam: { fov: 50, from: { pos: [1.9, 1.6, -1.2], look: [3.25, 1.0, -3.1] }, to: { pos: [2.05, 1.55, -1.45], look: [3.25, 1.0, -3.1] }, ease: easeInOut } },
  { t: at('reírse'), word: 'y quería reírse del resultado', subject: 'yo', desc: 'Se tapa la boca para no reírse',
    setup({ C, P, t }) { only(C, ['yo']); const k = kidSitBed(C, P); k.expression = 'smile'; k.brazos(-1.0, -2.3); k.lookDown(0.1 + Math.abs(Math.sin(t * 9)) * 0.08); P.mess = MESS; P.bath = 1; P.lamp = 0.8; P.key = [2.8, 1.8, -1.8, 0.8]; },
    cam: faceCam('yo', { dist: 1.2, dist1: 1.0, side: 0.25, up: 0.05, fov: 46 }) },
  // ---------------- mamá regresa
  { t: at('Poco'), word: 'Poco después', subject: [2.15, 1.1, 4.0], desc: 'La puerta del pasillo se abre despacio',
    setup({ C, P, u }) { only(C, []); P.hallDoor = 0.55 * easeInOut(u); P.hall = 1; P.mess = MESS; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 50, from: { pos: [0.6, 1.4, 0.4], look: [2.15, 1.1, 4.0] }, to: { pos: [0.75, 1.35, 0.75], look: [2.15, 1.1, 4.0] }, ease: easeInOut } },
  { t: at('regresó'), word: 'su mamá regresó a la habitación', subject: 'mama', desc: 'Mamá entra por la puerta del pasillo',
    setup({ C, P, u, t }) { only(C, ['mama']); const m = C.mama; m.place(lerp(2.15, 1.3, u), 0, lerp(4.8, 2.4, u), 0.6, -1); m.pose('walk', t * 0.45, 0.8); P.hallDoor = 0.55 + 0.4 * u; P.hall = 1; P.mess = MESS; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 52, from: { pos: [-1.6, 1.7, -0.6], look: [1.9, 1.35, 3.2] }, to: { pos: [-1.4, 1.65, -0.4], look: [1.6, 1.35, 2.6] }, ease: easeInOut } },
  { t: at('algo'), word: 'Pero algo no estaba bien', subject: 'mama', desc: 'Se detiene en medio del cuarto; al fondo, la luz del baño sigue encendida',
    setup({ C, P, u }) { only(C, ['mama']); const m = C.mama; m.place(-1.3, 0, 1.0, 1.8, -0.4); m.turnHead(lerp(0, 0.35, easeInOut(u))); m.expression = 'neutral'; m.blinkPeriod = 99; P.hallDoor = 0.95; P.hall = 1; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 52, from: { pos: [1.9, 1.65, -0.5], look: [-3.2, 0.9, 1.4] }, to: { pos: [1.75, 1.6, -0.4], look: [-3.2, 0.9, 1.4] }, ease: easeInOut } },
  { t: at('Comenzó'), word: 'Comenzó a caminar de un lado a otro', subject: 'mama', desc: 'Camina de un lado a otro frente a la cama',
    setup({ C, P, local, t }) { only(C, ['mama']); const m = C.mama; const x = -0.9 + Math.sin(local * 1.9) * 1.4; const vx = Math.cos(local * 1.9); m.place(x, 0, 0.05, x + vx, 0.05); m.pose('walk', t * 0.45, 0.7); m.expression = 'neutral'; m.blinkPeriod = 99; P.hallDoor = 0.95; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 54, from: { pos: [2.9, 1.95, 2.8], look: [-0.9, 0.9, -0.6] }, to: { pos: [2.7, 1.9, 2.6], look: [-0.9, 0.9, -0.6] }, ease: easeInOut } },
  { t: at('vueltas'), word: 'dando vueltas alrededor de la cama', subject: 'mama', desc: 'Desde arriba: da vueltas alrededor de la cama',
    setup({ C, P, u, t }) { only(C, ['mama']); wander(C.mama, u * 1.0, t); P.hallDoor = 0.95; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 62, from: { pos: [1.9, 2.85, 2.3], look: [-0.9, 0.2, -1.4] }, to: { pos: [1.7, 2.85, 2.1], look: [-0.9, 0.2, -1.5] }, ease: easeInOut } },
  { t: at('conseguir'), word: 'sin conseguir acostarse', subject: 'mama', desc: 'Llega a la orilla de la cama... y se da la vuelta',
    setup({ C, P, u }) { only(C, ['mama']); const m = C.mama; const a = lerp(PI * 1.5, PI * 0.6, easeInOut(clamp((u - 0.35) / 0.5))); m.place(0.95, 0, -2.35); m.root.rotation.y = a; m.expression = 'neutral'; m.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 52, from: { pos: [2.5, 2.0, 0.6], look: [0.6, 1.1, -2.4] }, to: { pos: [2.45, 1.95, 0.4], look: [0.6, 1.1, -2.4] }, ease: easeInOut } },
  { t: at('empezó'), word: 'El niño empezó a sentir muchísimo miedo', subject: 'yo', desc: 'El niño, tapado hasta la barbilla, tiene miedo',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.brazos(-1.2, -1.2); k.expression = 'scared'; k.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.hallDoor = 0.95; P.lamp = 0.8; P.key = [2.8, 1.8, -1.8, 0.9]; },
    cam: faceCam('yo', { dist: 1.3, dist1: 1.05, side: -0.25, up: 0.05, fov: 46 }) },
  { t: at('Parecía'), word: 'ya no podía reconocer el lugar', subject: 'mama', desc: 'La mirada vacía de mamá',
    setup({ C, P, t }) { only(C, ['mama']); const m = C.mama; m.place(-0.9, 0, 0.1, 3, 0.1); m.turnHead(Math.sin(t * 0.9) * 0.5); m.expression = 'neutral'; m.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; P.key = [0.6, 2.2, 0.6, 1.0]; },
    cam: faceCam('mama', { dist: 1.7, dist1: 1.4, side: 0.2, up: 0.0, fov: 46 }) },
  { t: at('dormía'), word: 'donde dormía todas las noches', subject: 'mama', desc: 'Mamá mira su cama como si no la conociera',
    setup({ C, P }) { only(C, ['mama']); const m = C.mama; m.place(-0.9, 0, 0.15, -0.9, -2.6); m.lookDown(0.15); m.expression = 'neutral'; m.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 52, from: { pos: [0.9, 2.3, 2.7], look: [-0.9, 0.7, -2.0] }, to: { pos: [0.8, 2.25, 2.5], look: [-0.9, 0.7, -2.1] }, ease: easeInOut } },
  { t: at('Entonces'), word: 'Entonces', subject: 'yo', desc: 'El niño baja la mirada',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.brazos(-1.2, -1.2); k.expression = 'scared'; k.blinkPeriod = 99; k.lookDown(0.4); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.hallDoor = 0.95; P.lamp = 0.8; P.key = [2.8, 1.8, -1.8, 0.9]; },
    cam: faceCam('yo', { dist: 1.15, dist1: 1.05, side: 0.25, up: 0.0, lookDy: -0.1, fov: 46 }) },
  { t: at('miró'), word: 'miró los zapatos', subject: [-0.6, 0.05, -0.7], desc: 'Los zapatos desordenados',
    setup({ C, P }) { only(C, []); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; P.key = [0.6, 1.4, 0.2, 0.8]; },
    cam: { fov: 40, from: { pos: [2.3, 1.25, -2.2], look: [-0.7, 0.05, -0.7] }, to: { pos: [2.1, 1.15, -2.0], look: [-0.7, 0.05, -0.7] }, ease: easeInOut } },
  { t: at('Todo'), word: 'Todo estaba ocurriendo', subject: 'espiritu', sepia: LEG, desc: 'Recuerdo de la leyenda: el espíritu confundido',
    setup({ C, P, t }) { only(C, ['espiritu']); const g = C.espiritu; g.place(-0.9, 0, 0.45, -0.9, 5); g.turnHead(Math.sin(t * 2.4) * 0.8); g.brazos(-0.5, -0.5); g.expression = 'neutral'; P.ghostA = 1; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.lamp = 0.5; Object.assign(P, LEGEND); },
    cam: faceCam('espiritu', { dist: 2.0, dist1: 1.7, side: 0.3, up: 0.0, fov: 48 }) },
  { t: at('exactamente'), word: 'exactamente como decía la leyenda', subject: 'mama', desc: 'Mamá sigue dando vueltas',
    setup({ C, P, u, t }) { only(C, ['mama']); wander(C.mama, 0.3 + u * 0.9, t); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 56, from: { pos: [3.1, 2.3, 3.3], look: [-0.9, 0.8, -1.4] }, to: { pos: [2.9, 2.2, 3.0], look: [-0.9, 0.8, -1.4] }, ease: easeInOut } },
  // ---------------- huir
  { t: at('Asustado'), word: 'Asustado', subject: 'yo', desc: 'Se sienta en la cama, asustado',
    setup({ C, P }) { only(C, ['yo']); const k = kidSitBed(C, P); k.expression = 'scared'; k.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; P.key = [3.0, 1.7, -1.6, 0.9]; },
    cam: faceCam('yo', { dist: 1.25, dist1: 1.05, side: -0.25, up: 0.05, fov: 46 }) },
  { t: at('dejó'), word: 'dejó de verlo como un juego', subject: 'yo', desc: 'Se baja de la cama con cuidado',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(lerp(2.6, 2.4, u), 0, -2.6, -5, lerp(-2.6, 1.0, u)); k.brazos(-0.3, -0.3); k.expression = 'scared'; k.turnHead(-0.6); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.4, 1.7, -1.6, 0.9]; },
    cam: { fov: 50, from: { pos: [0.6, 1.5, -0.9], look: [2.5, 1.0, -2.5] }, to: { pos: [0.7, 1.45, -1.1], look: [2.5, 1.0, -2.5] }, ease: easeInOut } },
  { t: at('intentó'), word: 'e intentó salir sin hacer ruido', subject: 'yo', desc: 'De puntitas hacia la puerta... y sin querer mueve sus tenis',
    setup({ C, P, u, t }) { only(C, ['yo']); const k = C.yo; k.place(lerp(2.3, 2.2, u), 0, lerp(-1.9, 1.0, u), 2.2, 4); k.pose('walk', t * 0.3, 0.4); k.expression = 'scared'; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = easeOut(clamp((u - 0.27) / 0.14)); P.bath = 1; P.lamp = 0.8; P.key = [1.2, 1.2, 0.0, 0.9]; },
    cam: { fov: 52, from: { pos: [0.9, 0.55, 0.3], look: [2.15, 0.35, -1.2] }, to: { pos: [0.95, 0.6, 0.6], look: [2.2, 0.5, -0.4] }, ease: easeInOut } },
  { t: at('único'), word: 'Lo único que quería era ponerse a salvo', subject: 'yo', desc: 'Llega a la puerta y mira hacia atrás',
    setup({ C, P, u }) { only(C, ['yo', 'mama']); const k = C.yo; k.place(2.15, 0, 3.35, 2.15, 6); k.brazos(-0.1, -1.2); k.turnHead(lerp(0.2, 1.0, easeInOut(clamp(u / 0.5)))); k.expression = 'scared'; wander(C.mama, 0.6 + u * 0.4, u * 4); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.0, 1.8, 2.6, 0.9]; },
    cam: { fov: 52, from: { pos: [2.35, 1.55, 5.7], look: [1.6, 1.15, 2.4] }, to: { pos: [2.3, 1.5, 5.4], look: [1.6, 1.15, 2.4] }, ease: easeInOut } },
  { t: at('repente'), word: 'Pero de repente', subject: 'mama', desc: 'Mamá se detiene de golpe',
    setup({ C, P }) { only(C, ['mama']); const m = C.mama; m.place(-0.4, 0, 0.2, 2.15, 3.35); m.expression = 'neutral'; m.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [0.6, 2.1, 1.4, 1.0]; },
    cam: faceCam('mama', { dist: 1.6, dist1: 1.3, side: 0.0, up: 0.0, fov: 46 }) },
  { t: at('comportarse'), word: 'comenzó a comportarse con normalidad', subject: 'mama', ignore: ['yo'], desc: 'Le sonríe como siempre',
    setup({ C, P, t }) { only(C, ['mama']); const m = C.mama; m.place(-0.4, 0, 0.2, 2.15, 3.35); m.brazos(-0.1, -2.6 + Math.sin(t * 6) * 0.25); m.expression = 'classic'; const k = C.yo; k.place(2.15, 0, 3.35, -0.4, 0.2); k.expression = 'scared'; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [0.8, 2.1, 1.4, 1.0]; },
    cam: { fov: 50, from: { pos: [2.5, 1.7, 2.3], look: [-0.4, 1.3, 0.2] }, to: { pos: [2.3, 1.65, 2.1], look: [-0.4, 1.3, 0.2] }, ease: easeInOut } },
  { t: at('otra'), word: 'otra vez', subject: 'mama', desc: 'Se acuesta en su cama, tranquila',
    setup({ C, P }) { only(C, ['mama']); const m = momSleep(C, P); m.expression = 'classic'; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; },
    cam: overCam('mama', [0.75, 1.0, 1.0], [0.6, 0.85, 0.8], 46) },
  { t: at('respiró'), word: 'El niño respiró aliviado', subject: 'yo', desc: 'El niño respira aliviado',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.expression = u < 0.35 ? 'scared' : 'classic'; k.lookUp(0.1 * Math.sin(u * PI)); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.2, 2.0, 1.8, 1.0]; },
    cam: faceCam('yo', { dist: 1.4, dist1: 1.2, side: 0.25, up: 0.05, fov: 46 }) },
  { t: at('terminado'), word: 'Pensó que todo había terminado', subject: 'mama', ignore: ['yo'], desc: 'Mamá duerme; el niño, junto a la puerta',
    setup({ C, P }) { only(C, ['mama', 'yo']); momSleep(C, P); C.mama.expression = 'classic'; const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; },
    cam: { fov: 56, from: { pos: [-3.2, 2.45, 3.0], look: [0.6, 0.7, -1.2] }, to: { pos: [-3.1, 2.4, 2.8], look: [0.6, 0.7, -1.2] }, ease: easeInOut } },
  { t: at('peligro'), word: 'ya no corría ningún peligro', subject: 'yo', desc: 'Hasta sonríe un poco',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.expression = 'smile'; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.2, 2.0, 1.8, 1.0]; },
    cam: faceCam('yo', { dist: 1.3, dist1: 1.15, side: -0.2, up: 0.05, fov: 46 }) },
  // ---------------- el suelo
  { t: at('embargo'), word: 'Sin embargo', subject: 'yo', desc: 'La sonrisa se le borra',
    setup({ C, P }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.expression = 'neutral'; k.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.2, 2.0, 1.8, 1.0]; },
    cam: faceCam('yo', { dist: 1.1, dist1: 1.0, side: -0.1, up: 0.03, fov: 44 }) },
  { t: at('bajó'), word: 'cuando bajó la mirada y observó el suelo', subject: [TENIS.x, 0.1, TENIS.z], ignore: ['yo'], desc: 'Baja la mirada al suelo...',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.lookDown(lerp(0, 0.5, easeInOut(clamp(u / 0.4)))); k.expression = 'neutral'; k.blinkPeriod = 99; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [2.4, 1.4, -0.4, 0.9]; },
    cam: { fov: 50, from: { pos: [1.3, 1.45, 2.2], look: [2.15, 1.2, 3.35] }, to: { pos: [2.85, 1.55, 0.6], look: [TENIS.x, 0.1, TENIS.z] }, ease: easeInOut } },
  { t: at('tranquilidad'), word: 'su tranquilidad...', subject: [-0.9, 0.7, -2.6], desc: 'Sus tenis apuntan directo a la cama de mamá',
    setup({ C, P }) { only(C, ['mama']); momSleep(C, P); C.mama.expression = 'classic'; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [2.4, 1.0, -0.4, 0.9]; },
    cam: { fov: 58, from: { pos: [TENIS.x - T_DIR[0] * 1.5, 0.75, TENIS.z - T_DIR[1] * 1.5], look: [-0.9, 0.35, -2.6] }, to: { pos: [TENIS.x - T_DIR[0] * 1.1, 0.65, TENIS.z - T_DIR[1] * 1.1], look: [-0.9, 0.4, -2.6] }, ease: easeInOut } },
  { t: at('terror'), word: 'se convirtió en terror', subject: 'yo', desc: 'Su cara de terror',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.expression = 'scared'; k.blinkPeriod = 99; P.pale = easeInOut(clamp(u / 0.6)); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.lamp = 0.8; P.key = [1.2, 2.0, 1.8, 1.0]; },
    shake: () => 0.002,
    cam: faceCam('yo', { dist: 1.05, dist1: 0.9, side: 0.1, up: 0.03, fov: 44 }) },
  { t: at('descubierto'), word: 'Había descubierto algo', subject: [-3.8, 0.05, 1.1], desc: 'Bajo la puerta del baño: la luz sigue encendida... y hay alguien ahí dentro',
    setup({ C, P }) { only(C, []); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.feet = true; P.lamp = 0.6; },
    cam: { fov: 48, from: { pos: [-0.9, 1.1, 2.6], look: [-3.8, 0.3, 1.1] }, to: { pos: [-1.8, 0.8, 2.0], look: [-3.8, 0.15, 1.1] }, ease: easeInOut } },
  { t: at('presenciar'), word: 'lo que acababa de presenciar', subject: 'yo', desc: 'Mira la puerta del baño y luego la cama',
    setup({ C, P, u }) { only(C, ['yo']); const k = C.yo; k.place(2.15, 0, 3.35, -0.9, -2.6); k.turnHead(lerp(0.75, -0.2, easeInOut(clamp((u - 0.2) / 0.6)))); k.expression = 'scared'; k.blinkPeriod = 99; P.pale = 1; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.feet = true; P.lamp = 0.8; P.key = [1.2, 2.0, 1.8, 1.0]; },
    cam: faceCam('yo', { dist: 1.3, dist1: 1.15, side: 0.0, up: 0.05, fov: 46 }) },
  // ---------------- el final
  { t: at('Observa'), word: 'Observa bien el final', subject: 'mama', desc: 'La "mamá" en la cama gira la cabeza y sonríe',
    setup({ C, P, u }) { only(C, ['mama']); const m = momSleep(C, P); m.expression = u < 0.3 ? 'sleepy' : 'classic'; m.turnHead(lerp(0, -0.55, easeInOut(clamp((u - 0.2) / 0.5)))); P.glow = clamp((u - 0.45) / 0.5); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.feet = true; P.lamp = 0.6; },
    cam: overCam('mama', [0.9, 1.2, 1.3], [0.45, 0.8, 0.7], 44) },
  { t: at('Quién'), word: '¿Quién era realmente el extraño?', subject: [-1.6, 0.3, -0.6], ignore: ['mama'], desc: 'El cuarto desde arriba: la cama, los zapatos y la luz del baño',
    setup({ C, P }) { only(C, ['mama']); const m = momSleep(C, P); m.expression = 'classic'; m.turnHead(-0.55); P.glow = 1; P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.feet = true; P.lamp = 0.6; },
    cam: { fov: 66, from: { pos: [0.9, 2.85, 2.7], look: [-1.5, 0.0, -0.7] }, to: { pos: [0.7, 2.85, 2.5], look: [-1.5, 0.0, -0.8] }, ease: easeInOut } },
  { t: at('Tú'), word: '¿sabes cuál era la verdad?', subject: [-3.8, 0.05, 1.1], desc: 'Final: la luz bajo la puerta del baño, con los pies de alguien',
    setup({ C, P }) { only(C, []); P.mess = MESS; P.hallDoor = 0.95; P.hall = 1; P.bump = 1; P.bath = 1; P.feet = true; P.lamp = 0.5; },
    cam: { fov: 46, from: { pos: [-1.9, 0.9, 1.9], look: [-3.85, 0.25, 1.1] }, to: { pos: [-2.3, 0.7, 1.65], look: [-3.85, 0.2, 1.1] }, ease: easeInOut } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'zapatos',
  title: 'Los zapatos',
  audio: 'audio/zapatos.mp3',
  duration: 99.05,
  exposure: 1.18,
  ao: { intensity: 0.85, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions,
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [],
  build,

  reset(W, C) {
    if (!C.yo.paleMats) {
      C.yo.paleMats = [...new Set([...(Array.isArray(C.yo.cabeza.material) ? C.yo.cabeza.material : [C.yo.cabeza.material]), C.yo.mFace])];
      C.espiritu.mats = []; C.espiritu.root.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!C.espiritu.mats.includes(m)) C.espiritu.mats.push(m); }); });
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); }
    return { lamp: 0, mess: [0, 0, 0, 0], bump: 0, bath: 0, bathDoor: 0, hallDoor: 0, hall: 0, feet: false, mLump: false, kLump: false, kLumpSit: false,
      phone: null, ghostA: 0, legend: false, pale: 0, glow: 0, key: null };
  },

  apply(W, { T, P, C, grade }) {
    const lamp = P.lamp || 0;
    W.lamp.intensity = 4.5 * lamp; W.lampShade.emissiveIntensity = 0.9 * lamp;
    W.lamp2.intensity = 2.5 * lamp; W.lampShade2.emissiveIntensity = 0.8 * lamp;
    W.glass.emissiveIntensity = 0.3 + 0.6 * lamp;
    W.ceil.intensity = 0; W.ceilShade.emissiveIntensity = 0;
    W.hemi.intensity = P.legend ? 0.75 : 0.9;
    // baño, pasillo y puertas
    W.bathLight.intensity = P.bath ? 6 : 0;
    W.bathDoor.rotation.y = -(P.bathDoor || 0) * 1.35;
    W.hallDoor.rotation.y = -(P.hallDoor || 0) * 1.35;
    W.hallLight.intensity = P.hall ? 2.2 : 0.6;
    const stripOn = P.bath && (P.bathDoor || 0) < 0.05;
    W.strip.emissiveIntensity = stripOn ? 0.75 : 0; W.strip.opacity = stripOn ? 0.85 : 0; W.stripLight.intensity = stripOn ? 0.7 : 0;
    W.feet.forEach((f, i) => { f.visible = !!P.feet && stripOn; f.position.z = BATH.z - 0.13 + i * 0.26 + Math.sin(T * 1.3 + i * 2) * 0.025; f.position.x = -3.7 + Math.max(0, Math.sin(T * 0.8 + i)) * 0.03; });
    // zapatos
    W.shoes.forEach((g, i) => { const s = SHOES[i]; const a = aim(s.x, s.z); let ry = a + s.mess * (P.mess[i] || 0);
      if (i === 3 && P.bump > 0) ry = lerp(a + s.mess * (P.mess[i] || 0), a, P.bump);
      g.rotation.y = ry; g.position.x = s.x + (i === 3 ? -0.08 * (P.bump || 0) : 0); });
    // bultos de cobija
    W.mLump.visible = !!P.mLump;
    W.kLump.visible = !!(P.kLump || P.kLumpSit);
    if (P.kLumpSit) { W.kLump.scale.set(1.06, 0.3, 1.1); W.kLump.position.set(KBED.x, KBED.top + 0.12, -2.45); } else { W.kLump.scale.set(1.06, 0.34, 1.35); W.kLump.position.set(KBED.x, KBED.top + 0.13, -2.55); }
    // teléfono
    W.phone.visible = !!P.phone; W.phoneLight.intensity = P.phone ? 0.6 : 0;
    if (P.phone) { if (P.phone === 'kid') { const h = C.yo.headWorld(new THREE.Vector3()); W.phone.position.set(h.x, h.y - 0.3, h.z + 0.42); } else W.phone.position.set(KBED.x, 1.02, -2.9); W.phone.rotation.set(-0.5, PI, 0, 'YXZ'); }
    // espíritu
    const ga = P.ghostA || 0; C.espiritu.mats.forEach((m) => { m.opacity = 0.55 * ga; });
    W.ghostLight.intensity = C.espiritu.root.visible ? 3.5 * ga : 0;
    if (C.espiritu.root.visible) { const h = C.espiritu.headWorld(new THREE.Vector3()); W.ghostLight.position.set(h.x, h.y - 0.4, h.z); }
    // palidez del niño, brillo de la "mamá"
    C.yo.paleMats.forEach((mt) => { mt.emissive = mt.emissive || new THREE.Color(); mt.emissive.set('#d2dcea'); mt.emissiveIntensity = 0.12 * (P.pale || 0); });
    const mf = C.mama.mFace; mf.emissive = mf.emissive || new THREE.Color(); mf.emissive.set('#cfe0ff'); mf.emissiveMap = mf.map; mf.emissiveIntensity = 0.45 * (P.glow || 0);

    W.key.intensity = P.key ? (P.key[3] ?? 2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
    grade.vignette.value = P.legend ? 0.5 : 0.4;
    const fade = clamp((T - 98.55) / 0.45);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
