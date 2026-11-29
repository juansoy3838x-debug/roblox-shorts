// Historia 3: "El examen" (misterio, 53 s). Saqué 10, lo cambié por 100... y mi hermana vio que un cero era rojo y el otro verde.
// Pista visual: las vistas de papá (y la mía al falsificarlo) muestran los dos ceros del MISMO color (daltonismo).
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';

const PI = Math.PI;
const BOX = new THREE.BoxGeometry(1, 1, 1);
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- subtítulos palabra a palabra
// Fragmentos de voz (silencedetect -32 dB / 70 ms) alineados con el guion por sílabas.
const CHUNKS = [
  [0.08, 3.5, 'Saqué 10 en mi examen de matemáticas y tenía miedo de que mi papá se enojara,'],
  [3.85, 4.23, 'así que,'], [4.36, 5.29, 'sin que nadie me viera,'], [5.5, 6.61, 'cambié el 10 por un 100.'],
  [7.1, 8.78, 'Lo extraño fue que mi papá tomó el examen,'], [9.02, 9.81, 'le echó un vistazo'], [9.94, 11.27, 'y no le dio demasiada importancia.'],
  [11.72, 12.8, 'A mi lado estaba mi hermana,'], [12.94, 14.34, 'que tenía una enfermedad cardíaca.'],
  [14.8, 16.82, 'Ella señaló el número que había cambiado y susurró,'],
  [17.28, 18.73, '«Esos dos ceros son diferentes.'], [19.04, 19.68, 'Uno es rojo y'], [19.81, 20.54, 'el otro es verde.'], [20.96, 21.64, '¿Papá es tonto?»'],
  [22.19, 22.87, 'Yo no dije nada.'], [23.29, 24.9, 'Pensé que había hecho la modificación'], [24.99, 25.34, 'perfectamente.'],
  [25.74, 27.09, '¿Cómo podía mi hermana darse cuenta?'],
  [27.67, 29.26, 'Después de que mi papá me regañara un poco,'], [29.47, 31.32, 'bajé la cabeza y regresé a mi habitación.'],
  [31.8, 32.49, 'Un rato después,'], [32.69, 34.42, 'parecía que ya se le había pasado el enojo.'],
  [34.87, 35.78, 'Llegó frente a mi puerta'], [35.87, 38.76, 'y me dijo que mi hermana iría al hospital para hacerse unos'], [38.93, 40.35, 'estudios y que yo debía acompañarlos.'],
  [40.81, 42.62, 'Justo cuando estaba a punto de abrir la puerta,'], [42.78, 43.27, 'me detuve.'],
  [43.74, 45.37, 'De repente comprendí algo muy grave.'],
  [45.81, 46.96, 'Mi rostro comenzó a ponerse'], [47.07, 47.38, 'pálido'], [47.47, 47.87, 'poco'], [47.94, 48.04, 'a'], [48.23, 48.8, 'poco y entonces'], [48.91, 49.99, 'me derrumbé por completo.'],
  [50.47, 50.62, 'Tú,'], [50.82, 51.1, 'que eres'], [51.18, 51.88, 'tan inteligente,'], [52.2, 53.18, '¿sabes cuál era la verdad?'],
];
const spoken = (w) => w.replace('100', 'cien').replace('10', 'diez');
const syllables = (w) => Math.max(1, (spoken(w).toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const COLORS = { rojo: '#ff4a3d', verde: '#3ddc5a', '10': '#ff4a3d', '100': '#ffd23f' };
function wordCaptions() {
  const out = [];
  CHUNKS.forEach(([t0, t1, text], ci) => {
    const words = text.split(' ');
    const weights = words.map((w) => syllables(w) + 0.35);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = t0;
    words.forEach((w, i) => {
      const d = ((t1 - t0) * weights[i]) / total;
      const clean = w.replace(/[«».,:]/g, '');
      const final = ci >= CHUNKS.length - 4;
      out.push({ t0: t, t1: t + d, text: clean, color: final ? '#ffd23f' : COLORS[clean.toLowerCase()] || '#ffffff' });
      t += d;
    });
    out[out.length - 1].t1 = t1 + 0.18;
  });
  return out;
}

// ---------------------------------------------------------------- utilidades
function box(parent, mat, sx, sy, sz, x, y, z, opt = {}) {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = opt.cast !== false; m.receiveShadow = true;
  parent.add(m);
  if (opt.label) { m.userData.solid = opt.label; opt.colliders.push(m); }
  return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- el examen
// Hoja de 512x724 px. mode 'color' = lo que ve la hermana; 'cb' = lo que ven papá y el niño (rojo y verde iguales).
const PW = 0.5, PH = 0.707;
const RED = '#d4271d', GREEN = '#22a33a', CB = '#8a7c3c';
const ZERO_RED = [352, 128], ZERO_GREEN = [436, 128];
const px2local = (px, py) => [(px / 512 - 0.5) * PW, (0.5 - py / 724) * PH];

function drawExam(g, mode, p) {
  const red = mode === 'cb' ? CB : RED, green = mode === 'cb' ? CB : GREEN;
  g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, 512, 724);
  g.strokeStyle = '#bcd3ef'; g.lineWidth = 2;
  for (let y = 250; y < 724; y += 46) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  g.strokeStyle = '#f0b9b9'; g.beginPath(); g.moveTo(58, 230); g.lineTo(58, 724); g.stroke();
  g.fillStyle = '#1d1d1d'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = 'bold 30px Arial'; g.fillText('EXAMEN DE', 24, 50); g.fillText('MATEMÁTICAS', 24, 86);
  g.font = 'italic 24px Georgia, serif'; g.fillStyle = '#2a3b8f'; g.fillText('Nombre: Leo  · 4º B', 24, 128);
  // problemas (respuestas a lápiz azul, correcciones en rojo)
  const probs = [['7 × 8 =', '54', 0], ['12 + 9 =', '21', 1], ['45 ÷ 5 =', '8', 0], ['3 × 6 =', '16', 0], ['100 − 37 =', '73', 0], ['9 × 9 =', '18', 0], ['15 + 27 =', '32', 0], ['6 × 7 =', '36', 0], ['81 ÷ 9 =', '8', 0]];
  probs.forEach(([q, a, ok], i) => {
    const y = 240 + i * 46 + 34;
    g.fillStyle = '#1d1d1d'; g.font = '26px Arial'; g.fillText(`${i + 1}) ${q}`, 70, y);
    g.fillStyle = '#2a3b8f'; g.font = 'italic bold 28px Georgia, serif'; g.fillText(a, 255, y);
    g.strokeStyle = red; g.lineWidth = 5; g.lineCap = 'round';
    if (ok) { g.beginPath(); g.moveTo(330, y - 12); g.lineTo(344, y + 2); g.lineTo(372, y - 28); g.stroke(); }
    else { g.beginPath(); g.moveTo(332, y - 26); g.lineTo(360, y + 2); g.moveTo(360, y - 26); g.lineTo(332, y + 2); g.stroke(); }
  });
  // nota: "10" en rojo con un círculo rojo
  g.strokeStyle = red; g.lineWidth = 7;
  g.beginPath(); g.ellipse(326, 126, 82, 66, -0.08, 0, PI * 2); g.stroke();
  g.fillStyle = red; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 118px "Comic Sans MS", Arial';
  g.fillText('1', 290, 130); g.fillText('0', ZERO_RED[0], 130);
  // el cero añadido, en verde, trazado a mano (p = progreso del trazo)
  if (p > 0) {
    g.strokeStyle = green; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.ellipse(ZERO_GREEN[0], ZERO_GREEN[1], 25, 41, 0.05, -PI / 2, -PI / 2 + PI * 2.04 * clamp(p)); g.stroke();
  }
}
function makeExam(parent, basic = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 724;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = c.getContext('2d');
  let key = null;
  const draw = (mode, p) => {
    const k = mode + '|' + Math.round(clamp(p) * 40);
    if (k === key) return; key = k;
    drawExam(g, mode, p); tex.needsUpdate = true;
  };
  draw('color', 0);
  const group = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), basic ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), M('#eeeae0', { roughness: 0.95 }));
  back.rotation.y = PI; back.position.z = -0.002;
  front.castShadow = back.castShadow = true;
  group.add(front, back);
  parent.add(group);
  return { group, draw };
}

// Bolígrafo verde
function makePen(scene) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 12), M('#1f9e3a', { roughness: 0.4 }));
  body.position.y = 0.12;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 12), M('#d7d7d7', { metalness: 0.6, roughness: 0.3 }));
  tip.rotation.x = PI; tip.position.y = 0.0;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.03, 12), M('#eeeeee'));
  cap.position.y = 0.22;
  g.add(body, tip, cap);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  scene.add(g);
  return g;
}

// Franja de luz bajo la puerta del cuarto (con o sin la sombra de dos pies)
function stripTexture(feet) {
  return canvasTex(256, 64, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(255,214,150,0.95)'); grd.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    if (feet) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.93)'; g.fillRect(96, 0, 26, h * 0.8); g.fillRect(136, 0, 26, h * 0.8); }
  });
}

function drawingTexture() {
  return canvasTex(256, 200, (g, w, h) => {
    g.fillStyle = '#fffdf5'; g.fillRect(0, 0, w, h);
    // dibujo infantil: la familia de 3 tomada de la mano
    g.lineWidth = 5; g.lineCap = 'round';
    const kid = (x, s, col) => { g.strokeStyle = col; g.beginPath(); g.arc(x, 70 - s * 10, 14 * s, 0, PI * 2); g.moveTo(x, 84 - s * 6); g.lineTo(x, 120 + s * 10); g.moveTo(x - 18, 100); g.lineTo(x + 18, 100); g.moveTo(x, 120 + s * 10); g.lineTo(x - 12, 160); g.moveTo(x, 120 + s * 10); g.lineTo(x + 12, 160); g.stroke(); };
    kid(60, 1.4, '#2d5fbf'); kid(128, 1, '#e3608f'); kid(196, 1.1, '#e08a1e');
    g.fillStyle = '#e3608f'; g.font = 'bold 22px Comic Sans MS, Arial'; g.textAlign = 'center'; g.fillText('MI FAMILIA', 128, 190);
  });
}

// ---------------------------------------------------------------- escenario
// Sala x -6..4, z -4..4 · cuarto del niño x 4..10, z -4..4 · puerta entre ambos en x = 4, z 0.8..2.2
const DOOR_Z0 = 0.8, DOOR_W = 1.4, DOOR_H = 2.2, KNOB = [4.1, 0.78, 2.0];

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(5);

  // Cielo (tarde -> atardecer) con uniform de "dusk"
  W.sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { dusk: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float dusk; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.);
      vec3 dayLo = vec3(0.78,0.88,1.0), dayHi = vec3(0.36,0.62,0.98), duLo = vec3(1.0,0.55,0.32), duHi = vec3(0.22,0.2,0.45);
      vec3 c = mix(mix(dayLo, dayHi, h), mix(duLo, duHi, pow(h, 0.6)), dusk); gl_FragColor = vec4(c, 1.); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.sky));
  scene.fog = new THREE.Fog('#cfe0f5', 40, 160);

  W.hemi = new THREE.HemisphereLight('#fff4e0', '#8a7a68', 1.35); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff0d6', 3.4);
  W.sun.position.set(-20, 26, -9); W.sun.castShadow = true;
  W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.02; W.sun.shadow.radius = 3;
  W.sun.target.position.set(2, 0, 0);
  scene.add(W.sun, W.sun.target);
  W.fillLiving = new THREE.PointLight('#ffe7c4', 6, 13, 1.1); W.fillLiving.position.set(-1, 2.7, 0.5); scene.add(W.fillLiving);
  W.fillRoom = new THREE.PointLight('#ffe7c4', 5, 10, 1.1); W.fillRoom.position.set(7, 2.7, 0); scene.add(W.fillRoom);

  // Exterior: césped, valla, árboles
  box(scene, M('#6fae4f'), 300, 1, 300, 0, -0.5, 0, { cast: false });
  for (const [x, z] of [[-12, -6], [-11, 6], [14, -7], [15, 5], [-14, 0]]) {
    box(scene, M('#7a5232'), 0.5, 3, 0.5, x, 1.5, z);
    box(scene, M('#4e9a3c'), 2.6, 2.2, 2.6, x, 3.8, z);
  }

  const H = 3.0, T = 0.2;
  const wallLiving = M('#efe0c4', { roughness: 0.95 });
  const wallRoom = M('#bcd6ee', { roughness: 0.95 });
  const L = { label: 'pared', colliders };
  // sala: pared izquierda (x = -6) con ventana z -1.2..1.2, y 1..2.3
  box(scene, wallLiving, T, H, 2.8, -6, H / 2, -2.6, L);
  box(scene, wallLiving, T, H, 2.8, -6, H / 2, 2.6, L);
  box(scene, wallLiving, T, 1.0, 2.4, -6, 0.5, 0, L);
  box(scene, wallLiving, T, 0.7, 2.4, -6, 2.65, 0, L);
  // fondo (z = 4) y frente (z = -4) de toda la casa; ventana en el frente de la sala x -4..-2
  box(scene, wallLiving, 10.2, H, T, -1, H / 2, 4, L);
  box(scene, wallRoom, 6.2, H, T, 7, H / 2, 4, L);
  box(scene, wallLiving, 2, H, T, -5, H / 2, -4, L);
  box(scene, wallLiving, 6, H, T, 1, H / 2, -4, L);
  box(scene, wallLiving, 2, 1.0, T, -3, 0.5, -4, L);
  box(scene, wallLiving, 2, 0.7, T, -3, 2.65, -4, L);
  box(scene, wallRoom, 6.2, H, T, 7, H / 2, -4, L);
  // pared intermedia (x = 4) con el hueco de la puerta
  box(scene, wallRoom, T, H, 4.8, 4, H / 2, -1.6, L);
  box(scene, wallRoom, T, H, 1.8, 4, H / 2, 3.1, L);
  box(scene, wallRoom, T, H - DOOR_H, DOOR_W, 4, DOOR_H + (H - DOOR_H) / 2, DOOR_Z0 + DOOR_W / 2, L);
  // cuarto: pared derecha (x = 10) con ventana z -1..1
  box(scene, wallRoom, T, H, 3.2, 10, H / 2, -2.4, L);
  box(scene, wallRoom, T, H, 3.2, 10, H / 2, 2.4, L);
  box(scene, wallRoom, T, 1.0, 1.6, 10, 0.5, 0, L);
  box(scene, wallRoom, T, 0.7, 1.6, 10, 2.65, 0, L);
  // suelos y techo (el techo no proyecta sombra: el sol entra por arriba como en Roblox)
  box(scene, M('#b07a4a', { roughness: 0.7 }), 10, 0.1, 8, -1, -0.04, 0, { cast: false });
  box(scene, M('#a9a3c9', { roughness: 0.95 }), 6, 0.1, 8, 7, -0.04, 0, { cast: false });
  const roof = box(scene, M('#f4efe6'), 16.4, 0.12, 8.4, 2, H + 0.06, 0, { cast: false });
  roof.castShadow = false;
  // marcos de ventana
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.15, roughness: 0.05 });
  const frame = M('#ffffff');
  for (const [x, z, ry, w] of [[-6, 0, PI / 2, 2.4], [-3, -4, 0, 2], [10, 0, PI / 2, 1.6]]) {
    const gw = new THREE.Group(); gw.position.set(x, 1.65, z); gw.rotation.y = ry; scene.add(gw);
    gw.add(new THREE.Mesh(new THREE.PlaneGeometry(w, 1.3), glass));
    box(gw, frame, w, 0.06, 0.1, 0, 0, 0); box(gw, frame, 0.06, 1.3, 0.1, 0, 0, 0);
  }

  // Puerta del cuarto (bisagra en z = 0.8, se abre hacia el cuarto)
  W.door = new THREE.Group(); W.door.position.set(4, 0, DOOR_Z0); scene.add(W.door);
  box(W.door, M('#ffffff', { roughness: 0.6 }), 0.08, DOOR_H, DOOR_W, 0, DOOR_H / 2, DOOR_W / 2, { label: 'puerta', colliders });
  for (const s of [-1, 1]) {
    box(W.door, M('#c9a24a', { metalness: 0.8, roughness: 0.3 }), 0.06, 0.06, 0.06, 0.07 * s, KNOB[1], KNOB[2] - DOOR_Z0);
  }
  box(W.door, M('#2b2b2b'), 0.1, 0.5, 0.36, -0.01, 1.55, 0.7, { cast: false }).position.x = 0.05; // letrero "Leo"
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(170, 100, (g) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 170, 100); g.fillStyle = '#2b2b2b'; g.font = 'bold 54px Comic Sans MS, Arial'; g.textAlign = 'center'; g.fillText('LEO', 85, 70); }) }));
  sign.rotation.y = PI / 2; sign.position.set(0.11, 1.62, 0.7); W.door.add(sign);
  W.strip = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, 0.5).rotateX(-PI / 2).rotateY(PI / 2), new THREE.MeshBasicMaterial({ map: stripTexture(false), transparent: true, depthWrite: false, toneMapped: false, color: '#9a8a74' }));
  W.strip.position.set(4.35, 0.03, DOOR_Z0 + DOOR_W / 2); scene.add(W.strip);
  W.stripTex = [stripTexture(false), stripTexture(true)];
  W.leak = new THREE.PointLight('#ffd49a', 0, 2.6, 1.6); W.leak.position.set(4.3, 0.12, 1.5); scene.add(W.leak);

  // Sala: sofá contra el fondo, mesita, alfombra, tele, mesa auxiliar con pastillas
  const fabric = M('#5b7fa6', { roughness: 0.95 });
  box(scene, fabric, 3.4, 0.5, 1.1, -0.8, 0.25, 3.25, { label: 'sofá', colliders });
  box(scene, fabric, 3.4, 0.85, 0.3, -0.8, 0.85, 3.75);
  box(scene, fabric, 0.3, 0.75, 1.1, -2.65, 0.55, 3.25); box(scene, fabric, 0.3, 0.75, 1.1, 1.05, 0.55, 3.25);
  box(scene, M('#d9a96b', { roughness: 1 }), 4.4, 0.02, 3, -0.8, 0.01, 1.6, { cast: false });
  box(scene, M('#7a5232'), 0.7, 0.6, 0.7, 1.75, 0.3, 3.4, { label: 'mesita', colliders });
  box(scene, M('#ffffff'), 0.09, 0.14, 0.09, 1.65, 0.67, 3.35); box(scene, M('#f39c12'), 0.1, 0.05, 0.1, 1.65, 0.765, 3.35); // pastillas
  box(scene, M('#ffffff'), 0.09, 0.14, 0.09, 1.85, 0.67, 3.5); box(scene, M('#f39c12'), 0.1, 0.05, 0.1, 1.85, 0.765, 3.5);
  box(scene, M('#1b1c20'), 1.8, 1.0, 0.08, -0.8, 1.5, -3.86);
  box(scene, M('#7a5232'), 2.4, 0.5, 0.5, -0.8, 0.25, -3.6, { label: 'mueble', colliders });
  // cuadro familiar
  box(scene, M('#7a5232'), 0.9, 0.7, 0.04, -0.8, 2.15, 3.87);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), new THREE.MeshStandardMaterial({ map: drawingTexture() }));
  pic.position.set(-0.8, 2.15, 3.84); pic.rotation.y = PI; scene.add(pic);
  // plantas
  for (const [x, z] of [[-5.4, 3.4], [3.4, -3.4]]) { box(scene, M('#c0703a'), 0.4, 0.4, 0.4, x, 0.2, z); box(scene, M('#3f9a3a'), 0.55, 0.7, 0.55, x, 0.75, z); }

  // Cuarto del niño: escritorio con lámpara y silla, cama, estantería, pósters
  const wood = M('#d9b07c', { roughness: 0.7 });
  box(scene, wood, 1.6, 0.06, 0.9, 8.3, 0.58, -3.45, { label: 'escritorio', colliders });
  for (const [x, z] of [[7.55, -3.85], [9.05, -3.85], [7.55, -3.05], [9.05, -3.05]]) box(scene, wood, 0.06, 0.58, 0.06, x, 0.29, z);
  box(scene, M('#e74c3c'), 0.6, 0.42, 0.5, 8.3, 0.21, -2.55); // silla
  box(scene, M('#e74c3c'), 0.6, 0.6, 0.08, 8.3, 0.7, -2.27);
  box(scene, M('#333'), 0.16, 0.04, 0.16, 8.95, 0.63, -3.7);
  box(scene, M('#333'), 0.04, 0.4, 0.04, 8.95, 0.83, -3.7);
  box(scene, M('#ffd23f', { emissive: '#ffb300', emissiveIntensity: 0.6 }), 0.24, 0.12, 0.18, 8.88, 1.04, -3.6, { cast: false });
  W.lamp = new THREE.PointLight('#ffd08a', 0, 4.5, 1.5); W.lamp.position.set(8.85, 0.95, -3.45); scene.add(W.lamp);
  box(scene, M('#2d5fbf'), 0.25, 0.2, 0.35, 7.8, 0.71, -3.6); // mochila
  // cama
  box(scene, wood, 2.0, 0.4, 1.3, 8.6, 0.2, 3.25, { label: 'cama', colliders });
  box(scene, M('#f2f2f2'), 1.9, 0.12, 1.25, 8.6, 0.46, 3.25);
  box(scene, M('#3a7bd5'), 1.4, 0.06, 1.3, 8.35, 0.54, 3.25);
  box(scene, M('#ffffff'), 0.4, 0.14, 0.9, 9.35, 0.58, 3.25);
  box(scene, wood, 0.1, 0.9, 1.3, 9.62, 0.45, 3.25);
  // estantería con libros
  box(scene, wood, 0.4, 1.8, 1.2, 9.75, 0.9, -1.8, { label: 'estantería', colliders });
  for (let i = 0; i < 12; i++) box(scene, M(['#e74c3c', '#3a7bd5', '#f1c40f', '#9b59b6', '#2ecc71'][i % 5]), 0.28, 0.32, 0.08, 9.65, 0.5 + Math.floor(i / 6) * 0.6, -2.25 + (i % 6) * 0.16);
  // póster de cohete
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshStandardMaterial({ map: canvasTex(140, 180, (g) => { g.fillStyle = '#1b2a4a'; g.fillRect(0, 0, 140, 180); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 37) % 140, (i * 59) % 180, 2, 2); g.fillStyle = '#f39c12'; g.fillRect(55, 40, 30, 90); g.beginPath(); g.moveTo(55, 40); g.lineTo(70, 10); g.lineTo(85, 40); g.fill(); }) }));
  poster.position.set(7.0, 1.9, 3.88); poster.rotation.y = PI; scene.add(poster);

  // El examen y el bolígrafo
  W.exam = makeExam(scene);
  W.pen = makePen(scene);
  // "Recuerdo": dos copias del examen (color / como lo ve papá) lejos de la casa, para el plano dividido
  W.memColor = makeExam(scene, true); W.memColor.group.position.set(40, 1.5, 0); W.memColor.group.rotation.y = PI / 2; W.memColor.draw('color', 1);
  W.memCb = makeExam(scene, true); W.memCb.group.position.set(40, 1.5, 3); W.memCb.group.rotation.y = PI / 2; W.memCb.draw('cb', 1);
  box(scene, new THREE.MeshBasicMaterial({ color: '#111' }), 0.1, 6, 12, 39.8, 1.5, 1.5, { cast: false });
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'nino', height: 1.25, skin: '#f1c9a5', shirt: '#3a7bd5', pants: '#2b2f3a', hair: '#3a2516' },
  { name: 'hermana', height: 0.95, skin: '#f6dccb', shirt: '#f4b6cf', pants: '#e9e1f0', shoes: '#f4f4f4', hair: '#3a2516', hairStyle: 'long' },
  { name: 'papa', height: 1.95, skin: '#e3b48e', shirt: '#6c7a89', pants: '#2c3e50', hair: '#2b1d14' },
];

// ---------------------------------------------------------------- posiciones
const SOFA_Y = 0.5;
const DAD_SEAT = [-1.0, 3.2], KID = [-0.95, 1.45], SIS = [0.05, 1.6];
const CHAIR = [8.3, -2.6], DESK_PAPER = [8.3, 0.615, -3.4];
const BED_SEAT = [8.3, 2.4];
const DOOR_KID = [4.62, 1.66]; // delante del pomo (lado del cuarto)
const DOOR_DAD = [3.35, 1.5];  // delante de la puerta (lado de la sala)

function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function living(C) {
  // el estado de la sala: papá sentado con el examen, niño y hermana delante
  only(C, ['nino', 'hermana', 'papa']);
  seat(C.papa, DAD_SEAT[0], SOFA_Y, DAD_SEAT[1], DAD_SEAT[0], -10);
  C.papa.pose('hold');
  C.nino.place(KID[0], 0, KID[1], DAD_SEAT[0], DAD_SEAT[1]);
  C.hermana.place(SIS[0], 0, SIS[1], DAD_SEAT[0] + 0.3, DAD_SEAT[1]);
}
function atDesk(C, P) {
  only(C, ['nino']);
  const n = C.nino;
  seat(n, CHAIR[0], 0.42, CHAIR[1], CHAIR[0], -10);
  n.brazos(-1.0, -1.0); n.lookDown(0.5);
  P.paper = { where: 'desk' };
}

// Cámaras calculadas a partir del examen (en el mundo): mira un punto (px, py) de la hoja desde su normal
const paperCam = (dist0, dist1, from, to = from, lift = 0.25) => (u, d) => {
  const g = d.world.exam.group;
  g.updateMatrixWorld(true);
  const e = easeInOut(u);
  const [lx, ly] = px2local(lerp(from[0], to[0], e), lerp(from[1], to[1], e));
  const p = g.localToWorld(new THREE.Vector3(lx, ly, 0));
  const q = g.getWorldQuaternion(new THREE.Quaternion());
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
  const down = new THREE.Vector3(0, -1, 0).applyQuaternion(q);
  const dist = lerp(dist0, dist1, e);
  return { pos: p.clone().addScaledVector(n, dist).addScaledVector(down, dist * lift), look: p };
};

// ---------------------------------------------------------------- planos
const SHOTS = [
  { t: 0.0, word: 'Saqué', subject: null, desc: 'El examen en el escritorio: un 10 en rojo',
    setup({ C, P }) { atDesk(C, P); },
    cam: { dyn: paperCam(0.95, 0.55, [256, 300], [330, 170], 0.35) } },
  { t: 1.85, word: 'miedo', subject: 'nino', desc: 'Leo mira el examen, asustado',
    setup({ C, P, u }) { atDesk(C, P); C.nino.expression = 'scared'; C.nino.lookDown(lerp(0.5, 0.2, easeInOut(u))); },
    cam: { from: { pos: [7.35, 1.15, -3.45], look: [8.3, 0.95, -2.6] }, to: { pos: [7.5, 1.1, -3.3], look: [8.3, 0.98, -2.6] }, ease: easeInOut } },
  { t: 2.75, word: 'enojara', subject: 'papa', desc: 'Imagina a papá furioso (recuerdo en sepia)', sepia: () => 0.8,
    shake: (u) => 0.01 * (1 - u),
    setup({ C, P }) { only(C, ['papa']); const d = C.papa; d.place(-1.0, 0, 2.4, -1.0, -10); d.pose('point'); d.expression = 'angry'; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [-0.75, 1.15, 0.9], look: [-1.0, 1.75, 2.4] }, to: { pos: [-0.85, 1.25, 1.25], look: [-1.0, 1.78, 2.4] }, ease: easeOut } },
  { t: 3.85, word: 'nadie', subject: 'nino', desc: 'Mira a un lado y al otro: nadie lo ve',
    setup({ C, P, local }) { atDesk(C, P); const n = C.nino; n.lookDown(0.05); n.turnHead(Math.sin(local * 4.2) * 0.75); n.expression = 'determined'; },
    cam: { from: { pos: [8.2, 1.2, -3.6], look: [8.3, 1.0, -2.6] }, to: { pos: [8.2, 1.15, -3.5], look: [8.3, 1.0, -2.6] }, ease: easeInOut } },
  { t: 5.5, word: 'cambié', subject: null, desc: 'Inserto: el bolígrafo VERDE añade un cero',
    setup({ C, P, u }) { atDesk(C, P); P.paper = { where: 'desk', p: clamp((u - 0.15) / 0.65) }; P.pen = true; },
    cam: { dyn: paperCam(0.42, 0.36, [370, 140], [395, 132], 0.3) } },
  { t: 7.1, word: 'papá', subject: 'papa', desc: 'En la sala: Leo le da el examen a papá',
    setup({ C, P, u }) {
      living(C); const n = C.nino;
      n.pose('walk', u * 4, 0); n.brazos(0, lerp(-0.4, -1.3, clamp(u / 0.4)));
      C.papa.brazos(lerp(0, -PI * 0.42, clamp((u - 0.35) / 0.3)), lerp(0, -PI * 0.42, clamp((u - 0.35) / 0.3)));
      P.paper = u < 0.55 ? { where: 'kid' } : { where: 'dad' };
    },
    cam: { from: { pos: [2.9, 1.75, -0.4], look: [-0.7, 0.9, 2.4] }, to: { pos: [2.5, 1.6, 0.0], look: [-0.7, 0.95, 2.5] }, ease: easeInOut } },
  { t: 9.02, word: 'vistazo', subject: null, desc: 'Vista de papá: los dos ceros le parecen IGUALES',
    setup({ C, P }) { living(C); P.paper = { where: 'dad', mode: 'cb' }; C.papa.root.visible = false; },
    cam: { dyn: (u, d) => { const h = d.C.papa.headWorld(); const c = paperCam(0.6, 0.5, [300, 200], [330, 160], 0)(u, d); return { pos: h.lerp(c.pos, 0.4 + 0.2 * u), look: c.look }; } } },
  { t: 9.94, word: 'importancia', subject: 'papa', desc: 'Papá ni se inmuta y baja el examen',
    setup({ C, P, u }) { living(C); const d = C.papa; const k = easeInOut(clamp((u - 0.3) / 0.5)); d.brazos(lerp(-PI * 0.42, -0.5, k), lerp(-PI * 0.42, -0.5, k)); d.turnHead(lerp(0, -0.5, k)); d.expression = u < 0.3 ? 'neutral' : 'sleepy'; P.paper = { where: 'dad' }; },
    cam: { from: { pos: [0.05, 1.45, 1.75], look: [-1.0, 1.4, 3.2] }, to: { pos: [-0.1, 1.45, 1.95], look: [-1.0, 1.42, 3.2] }, ease: easeInOut } },
  { t: 11.72, word: 'hermana', subject: 'hermana', desc: 'Paneo: a mi lado, mi hermana',
    setup({ C, P }) { living(C); P.paper = { where: 'dad' }; C.hermana.expression = 'neutral'; },
    cam: { from: { pos: [0.9, 1.0, 2.55], look: [-0.95, 1.05, 1.45] }, to: { pos: [0.9, 0.9, 2.65], look: [0.05, 0.82, 1.6] }, ease: easeInOut } },
  { t: 12.94, word: 'cardíaca', subject: 'hermana', desc: 'Primer plano: ella, pálida, se toca el pecho',
    setup({ C, P, t }) { living(C); const s = C.hermana; s.expression = 'sad'; s.brazos(-0.1, -0.5 - Math.sin(t * 7) * 0.04); s.lookDown(0.12); P.paper = { where: 'dad' }; P.heart = true; },
    cam: { from: { pos: [0.55, 0.88, 2.45], look: [0.05, 0.8, 1.6] }, to: { pos: [0.45, 0.88, 2.3], look: [0.05, 0.82, 1.6] }, ease: easeInOut } },
  { t: 14.8, word: 'señaló', subject: 'hermana', desc: 'Señala el número del examen',
    setup({ C, P, u }) { living(C); const s = C.hermana; s.brazos(0, lerp(0, -PI * 0.58, easeOut(clamp(u / 0.3)))); s.expression = 'neutral'; P.paper = { where: 'dad' }; },
    cam: { from: { pos: [1.05, 1.3, 1.1], look: [-0.7, 1.0, 2.6] }, to: { pos: [0.95, 1.25, 1.3], look: [-0.7, 1.0, 2.6] }, ease: easeInOut } },
  { t: 16.0, word: 'susurró', subject: 'hermana', desc: 'Se acerca al oído de Leo y le susurra',
    setup({ C, P, u }) { living(C); const s = C.hermana; const k = easeInOut(clamp(u / 0.5)); s.place(lerp(SIS[0], -0.15, k), 0, lerp(SIS[1], 1.5, k), KID[0], KID[1]); s.lookUp(0.3); s.brazos(-0.2, -0.9); s.expression = 'wink'; P.paper = { where: 'dad' }; C.nino.turnHead(0.25 * k); },
    cam: { fov: 72, from: { pos: [0.35, 1.05, 2.75], look: [-0.4, 0.92, 1.5] }, to: { pos: [0.25, 1.02, 2.55], look: [-0.55, 0.95, 1.5] }, ease: easeInOut } },
  { t: 17.28, word: 'ceros', subject: null, desc: 'Los dos ceros, de cerca, en color', flash: (u) => Math.max(0, 0.5 - u * 3),
    setup({ C, P }) { living(C); P.paper = { where: 'dad' }; },
    cam: { dyn: paperCam(0.36, 0.3, [394, 128]) } },
  { t: 19.04, word: 'rojo', subject: null, desc: 'Uno es ROJO… el otro es VERDE',
    setup({ C, P }) { living(C); P.paper = { where: 'dad' }; },
    cam: { dyn: (u, d) => paperCam(0.2, 0.2, u < 0.4 ? ZERO_RED : [lerp(ZERO_RED[0], ZERO_GREEN[0], easeInOut(clamp((u - 0.4) / 0.25))), 128])(0, d) } },
  { t: 20.96, word: 'tonto', subject: 'hermana', desc: '«¿Papá es tonto?»: inocente, la cabeza ladeada',
    setup({ C, P }) { living(C); const s = C.hermana; s.place(-0.15, 0, 1.5, KID[0], KID[1]); s.lookUp(0.25); s.turnHead(0.25); s.expression = 'smile'; P.paper = { where: 'dad' }; },
    cam: { from: { pos: [-0.6, 0.92, 2.15], look: [-0.15, 0.85, 1.5] }, to: { pos: [-0.55, 0.9, 2.0], look: [-0.15, 0.85, 1.5] }, ease: easeInOut } },
  { t: 22.19, word: 'nada', subject: 'nino', desc: 'Leo no dice nada (sudando)',
    setup({ C, P, t }) { living(C); C.hermana.place(-0.15, 0, 1.5, KID[0], KID[1]); const n = C.nino; n.expression = 'strain'; n.root.position.x += Math.sin(t * 40) * 0.002; P.paper = { where: 'dad' }; },
    cam: { from: { pos: [-1.1, 1.12, 2.35], look: [-0.95, 1.1, 1.45] }, to: { pos: [-1.08, 1.12, 2.15], look: [-0.95, 1.1, 1.45] }, ease: easeInOut } },
  { t: 23.29, word: 'perfectamente', subject: null, desc: 'Recuerdo: cómo lo veía Leo al hacerlo: ¡perfecto!', sepia: () => 0.3,
    setup({ C, P }) { atDesk(C, P); P.paper = { where: 'desk', mode: 'cb', p: 1 }; P.pen = true; P.penAway = true; },
    cam: { dyn: paperCam(0.7, 0.45, [330, 150], [370, 135], 0.3) } },
  { t: 25.74, word: 'cuenta', subject: 'nino', desc: '¿Cómo se dio cuenta? Leo mira a su hermana',
    setup({ C, P, u }) { living(C); C.hermana.place(-0.15, 0, 1.5, KID[0], KID[1]); const n = C.nino; n.turnHead(lerp(0, 0.9, easeInOut(clamp(u / 0.4)))); n.lookDown(0.15); n.expression = 'sad'; P.paper = { where: 'dad' }; },
    cam: { from: { pos: [-1.3, 1.08, 2.5], look: [-0.9, 1.05, 1.45] }, to: { pos: [-1.25, 1.07, 2.3], look: [-0.9, 1.05, 1.45] }, ease: easeInOut } },
  { t: 27.67, word: 'regañara', subject: 'papa', desc: 'Papá se levanta y lo regaña (contrapicado)',
    setup({ C, P, t }) { living(C); only(C, ['nino', 'papa']); const d = C.papa; d.reset(); d.place(-1.0, 0, 2.55, KID[0], KID[1]); d.pose('point'); d.brazos(0, -PI / 2 + Math.sin(t * 9) * 0.12); d.expression = 'angry'; C.nino.pose('defeated'); C.nino.expression = 'sad'; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [0.5, 0.65, 0.85], look: [-1.0, 1.6, 2.55] }, to: { pos: [0.4, 0.7, 1.05], look: [-1.0, 1.65, 2.55] }, ease: easeInOut } },
  { t: 29.47, word: 'habitación', subject: 'nino', desc: 'Con la cabeza baja, se va a su cuarto',
    setup({ C, P, u, t }) {
      only(C, ['nino', 'papa']); C.papa.place(-1.0, 0, 2.55, KID[0], KID[1]); C.papa.brazos(0, 0); C.papa.expression = 'angry';
      const n = C.nino; const k = easeInOut(clamp(u / 0.95));
      n.place(lerp(KID[0], 3.7, k), 0, lerp(KID[1], 1.5, k), 10, 1.5); n.pose('walk', t * 0.7); n.pose('defeated'); n.pose('walk', t * 0.7); n.lookDown(0.45); n.expression = 'sad';
      P.paper = { where: 'hidden' }; P.door = 1.35;
    },
    cam: { follow: 'nino', from: { pos: [-1.7, 1.25, -1.6], look: [0.2, 0.7, 0.2] }, to: { pos: [-1.9, 1.3, -1.4], look: [0.4, 0.7, 0.2] }, ease: linear } },
  { t: 31.8, word: 'después', subject: 'nino', desc: 'Más tarde: atardece; Leo, sentado en su cama',
    setup({ C, P, u }) { only(C, ['nino']); seat(C.nino, BED_SEAT[0], 0.52, BED_SEAT[1], BED_SEAT[0], -10); C.nino.pose('defeated'); C.nino.pose('sit'); C.nino.expression = 'sad'; P.dusk = lerp(0.2, 0.75, u); P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [5.0, 2.1, -2.6], look: [8.0, 0.8, 2.0] }, to: { pos: [5.3, 1.9, -2.2], look: [8.2, 0.8, 2.2] }, ease: easeInOut } },
  { t: 32.69, word: 'enojo', subject: 'papa', desc: 'Papá cruza la sala hacia el cuarto, sonriendo',
    setup({ C, P, u, t }) {
      only(C, ['papa']); const d = C.papa; const k = easeInOut(clamp(u / 0.95));
      d.place(lerp(-1.0, DOOR_DAD[0], k), 0, lerp(2.4, DOOR_DAD[1], k), 10, DOOR_DAD[1]); d.pose('walk', t * 0.6, 1 - clamp((u - 0.85) / 0.15)); d.expression = 'smile';
      P.dusk = 0.8; P.paper = { where: 'hidden' };
    },
    cam: { from: { pos: [3.2, 1.75, -1.6], look: [-0.5, 1.6, 2.2] }, to: { pos: [3.4, 1.75, -1.2], look: [3.0, 1.75, 1.5] }, ease: easeInOut } },
  { t: 34.87, word: 'puerta', subject: [4.1, 0.4, 1.5], desc: 'Desde el cuarto: dos pies en la luz bajo la puerta',
    setup({ C, P }) { only(C, ['papa']); C.papa.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]); P.dusk = 0.85; P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [6.0, 0.55, 0.6], look: [4.0, 0.25, 1.5] }, to: { pos: [5.6, 0.45, 0.9], look: [4.0, 0.25, 1.5] }, ease: easeInOut } },
  { t: 35.87, word: 'hospital', subject: 'nino', desc: 'Leo escucha desde la cama y levanta la vista',
    setup({ C, P, u }) { only(C, ['nino']); seat(C.nino, BED_SEAT[0], 0.52, BED_SEAT[1], 4, 1.5); C.nino.brazos(0.1, 0.1); C.nino.lookUp(lerp(-0.3, 0.1, easeInOut(clamp(u / 0.3)))); C.nino.expression = u < 0.3 ? 'sad' : 'neutral'; P.dusk = 0.9; P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [5.6, 1.2, 0.4], look: [8.2, 0.85, 2.3] }, to: { pos: [6.0, 1.1, 0.8], look: [8.2, 0.85, 2.3] }, ease: easeInOut } },
  { t: 38.93, word: 'acompañarlos', subject: 'papa', desc: 'Papá, detrás de la puerta, con una sonrisa enorme',
    setup({ C, P }) { only(C, ['papa']); const d = C.papa; d.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]); d.expression = 'smile'; d.blinkPeriod = 99; P.dusk = 0.95; P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [3.85, 1.62, 0.05], look: [3.35, 1.78, 1.5] }, to: { pos: [3.85, 1.68, 0.35], look: [3.35, 1.78, 1.5] }, ease: easeInOut } },
  { t: 40.81, word: 'abrir', subject: 'nino', desc: 'Va hacia la puerta y estira la mano al pomo',
    setup({ C, P, u, t }) {
      only(C, ['nino', 'papa']); C.papa.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]);
      const n = C.nino; const k = easeInOut(clamp(u / 0.8));
      n.place(lerp(7.6, DOOR_KID[0], k), 0, lerp(2.1, DOOR_KID[1], k), 0, DOOR_KID[1]); n.root.rotation.y = -PI / 2;
      n.pose('walk', t * 0.7, 1 - clamp((u - 0.7) / 0.2)); n.brazos(n.hombroIzq.rotation.x, lerp(0, -1.1, clamp((u - 0.55) / 0.4))); n.expression = 'neutral';
      P.dusk = 1; P.feet = true; P.paper = { where: 'hidden' };
    },
    cam: { from: { pos: [8.4, 1.25, 0.2], look: [4.6, 0.9, 1.6] }, to: { pos: [7.2, 1.15, 0.45], look: [4.4, 0.85, 1.65] }, ease: easeInOut } },
  { t: 42.78, word: 'detuve', subject: [4.15, 0.78, 2.0], desc: 'La mano se queda a un centímetro del pomo', shake: (u) => 0.012 * Math.exp(-u * 5),
    setup({ C, P }) { only(C, ['nino', 'papa']); C.papa.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]); const n = C.nino; n.place(DOOR_KID[0], 0, DOOR_KID[1]); n.root.rotation.y = -PI / 2; n.brazos(0, -1.1); n.expression = 'scared'; P.dusk = 1; P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [4.4, 1.5, 2.45], look: [4.15, 0.78, 2.0] }, to: { pos: [4.35, 1.4, 2.35], look: [4.15, 0.78, 2.0] }, ease: easeOut } },
  { t: 43.74, word: 'comprendí', subject: null, desc: 'Lo comprende: arriba lo que ve su hermana, abajo lo que ven papá y él',
    flash: (u) => Math.max(0, 0.6 - u * 4),
    setup({ C, P }) { only(C, []); P.dusk = 1; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [40.8, 1.6, 0], look: [40, 1.6, 0] }, to: { pos: [40.8, 1.6, 0], look: [40, 1.6, 0] } },
    split: {
      top: { fov: 40, from: { pos: [40.62, 1.5 + px2local(0, 128)[1], -px2local(394, 0)[0] + 0.04], look: [40, 1.5 + px2local(0, 128)[1], -px2local(394, 0)[0]] }, to: { pos: [40.5, 1.5 + px2local(0, 128)[1], -px2local(394, 0)[0]], look: [40, 1.5 + px2local(0, 128)[1], -px2local(394, 0)[0]] } },
      bottom: { fov: 40, from: { pos: [40.62, 1.5 + px2local(0, 128)[1], 3 - px2local(394, 0)[0] - 0.04], look: [40, 1.5 + px2local(0, 128)[1], 3 - px2local(394, 0)[0]] }, to: { pos: [40.5, 1.5 + px2local(0, 128)[1], 3 - px2local(394, 0)[0]], look: [40, 1.5 + px2local(0, 128)[1], 3 - px2local(394, 0)[0]] } },
    } },
  { t: 45.81, word: 'pálido', subject: 'nino', desc: 'Su cara se pone pálida, poco a poco',
    setup({ C, P, u, t }) { only(C, ['nino']); const n = C.nino; n.place(DOOR_KID[0], 0, DOOR_KID[1]); n.root.rotation.y = -PI / 2; n.brazos(0, lerp(-1.1, -0.3, easeInOut(u))); n.expression = u < 0.45 ? 'scared' : 'cry'; n.blinkPeriod = 99; n.root.position.z += Math.sin(t * 35) * 0.0015 * u; P.dusk = 1; P.pale = easeIn(u); P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { fov: 50, from: { pos: [4.22, 1.08, 1.55], look: [4.62, 1.06, 1.68] }, to: { pos: [4.25, 1.07, 1.6], look: [4.62, 1.06, 1.68] }, ease: easeInOut } },
  { t: 48.23, word: 'derrumbé', subject: 'nino', desc: 'Se derrumba en el suelo', shake: (u) => (u > 0.25 && u < 0.5 ? 0.02 : 0.003),
    setup({ C, P, u }) { only(C, ['nino', 'papa']); C.papa.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]); const n = C.nino; n.place(DOOR_KID[0] + 0.1, 0, DOOR_KID[1]); n.root.rotation.y = -PI / 2; n.pose('kneel', 0, easeIn(clamp((u - 0.1) / 0.25))); n.brazos(0.1, 0.1); n.lookDown(0.55); n.expression = 'cry'; P.dusk = 1; P.pale = 1; P.feet = true; P.paper = { where: 'hidden' }; },
    cam: { from: { pos: [6.6, 2.5, -0.6], look: [4.7, 0.5, 1.6] }, to: { pos: [6.2, 2.3, -0.3], look: [4.7, 0.45, 1.6] }, ease: easeOut } },
  // Final: arriba papá sonriendo tras la puerta, abajo Leo derrumbado. ¿Cuál era la verdad?
  { t: 50.47, word: 'verdad', subject: 'papa', desc: 'Final dividido: papá sonriendo (arriba) y Leo en el suelo (abajo)',
    setup({ C, P }) {
      only(C, ['nino', 'papa']); const d = C.papa; d.place(DOOR_DAD[0], 0, DOOR_DAD[1], 10, DOOR_DAD[1]); d.expression = 'smile'; d.blinkPeriod = 99;
      const n = C.nino; n.place(DOOR_KID[0] + 0.1, 0, DOOR_KID[1]); n.root.rotation.y = -PI / 2; n.pose('kneel'); n.brazos(0.1, 0.1); n.lookDown(0.55); n.expression = 'cry';
      P.dusk = 1; P.pale = 1; P.feet = true; P.paper = { where: 'hidden' };
    },
    cam: { from: { pos: [3.85, 1.7, 0.6], look: [3.35, 1.8, 1.5] }, to: { pos: [3.85, 1.74, 0.75], look: [3.35, 1.8, 1.5] }, ease: easeInOut },
    split: {
      top: { fov: 46, from: { pos: [3.86, 1.72, 0.65], look: [3.35, 1.8, 1.5] }, to: { pos: [3.86, 1.76, 0.85], look: [3.35, 1.8, 1.5] } },
      bottom: { fov: 50, from: { pos: [6.0, 0.9, 0.2], look: [4.7, 0.45, 1.6] }, to: { pos: [5.7, 0.8, 0.5], look: [4.7, 0.45, 1.6] } },
    } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'examen',
  title: 'El examen',
  audio: 'audio/examen.mp3',
  duration: 53.42,
  exposure: 1.15,
  cast,
  shots: SHOTS,
  captions: wordCaptions(),
  captionStyle: { mode: 'word', size: 128, y: 0.3 },
  sfx: [
    { t: 17.28, type: 'boom', gain: 0.45 },
    { t: 34.95, type: 'knock' },
    { t: 42.78, type: 'boom' },
    { t: 43.74, type: 'drone', d: 6.6 },
    { t: 48.55, type: 'boom', gain: 0.7 },
  ],
  build,

  reset(W, C) {
    for (const c of Object.values(C)) {
      c.cabeza.material.forEach((m, i) => m.color.set(i === 4 ? '#ffffff' : c.skin));
    }
    return { paper: { where: 'desk' }, pen: false, dusk: 0, feet: false, pale: 0, door: 0, heart: false };
  },

  apply(W, { shot, u, T, P, C, grade }) {
    grade.vignette.value = 0.25;
    if (P.pale) { grade.desat.value = 0.55 * P.pale; grade.tint.value.setRGB(1 - 0.08 * P.pale, 1 - 0.03 * P.pale, 1 + 0.06 * P.pale); }
    // Cara pálida: la cabeza del niño pierde color
    if (P.pale) {
      const n = C.nino; const pale = new THREE.Color('#e8eef2');
      n.cabeza.material.forEach((m, i) => (i === 4 ? m.color.setRGB(1, 1, 1).lerp(new THREE.Color('#d6e4f0'), P.pale) : m.color.set(n.skin).lerp(pale, P.pale * 0.85)));
    }

    // Luz: tarde -> atardecer
    const d = P.dusk || 0;
    W.sky.uniforms.dusk.value = d;
    W.sun.color.set('#fff0d6').lerp(new THREE.Color('#ff9a5a'), d);
    W.sun.intensity = lerp(3.4, 1.4, d);
    W.sun.position.set(-20, lerp(26, 9, d), -9);
    W.hemi.intensity = lerp(1.35, 0.55, d);
    W.hemi.color.set('#fff4e0').lerp(new THREE.Color('#8f95c9'), d);
    W.fillRoom.intensity = lerp(5, 1.4, d);
    W.fillLiving.intensity = lerp(6, 5, d);
    W.lamp.intensity = d > 0.1 ? 3 : 0;

    // Puerta, franja de luz y pies
    W.door.rotation.y = P.door || 0;
    W.strip.visible = d > 0.5 && !(P.door > 0);
    W.strip.material.map = W.stripTex[P.feet ? 1 : 0];
    W.leak.intensity = W.strip.visible ? 0.5 : 0;

    // Examen
    const ex = W.exam, st = P.paper || { where: 'hidden' };
    ex.group.visible = st.where !== 'hidden';
    if (st.where === 'desk') {
      ex.group.position.set(...DESK_PAPER); ex.group.rotation.set(-PI / 2, 0, 0.06);
    } else if (st.where === 'kid' || st.where === 'dad') {
      const c = st.where === 'kid' ? C.nino : C.papa;
      c.root.updateMatrixWorld(true);
      const r = c.brazoDer.localToWorld(new THREE.Vector3(0, -1.0, 0.55));
      const l = c.brazoIzq.localToWorld(new THREE.Vector3(0, -1.0, 0.55));
      const p = st.where === 'kid' ? r : r.lerp(l, 0.5).add(new THREE.Vector3(0, 0.12, 0));
      ex.group.position.copy(p);
      ex.group.lookAt(st.where === 'kid' ? C.papa.headWorld() : c.headWorld());
    }
    // el cero verde existe desde que lo dibuja (plano 5)
    const p = st.p ?? (T >= 5.5 ? 1 : 0);
    ex.draw(st.mode || 'color', p);

    // Bolígrafo: su punta sigue el trazo del cero verde
    W.pen.visible = !!P.pen;
    if (P.pen) {
      ex.group.updateMatrixWorld(true);
      const a = -PI / 2 + PI * 2.04 * clamp(p);
      const [lx, ly] = px2local(ZERO_GREEN[0] + Math.cos(a) * 25, ZERO_GREEN[1] + Math.sin(a) * 41);
      const tip = ex.group.localToWorld(new THREE.Vector3(lx, ly, 0.01));
      if (P.penAway) tip.add(new THREE.Vector3(0.18, 0, 0.12));
      W.pen.position.copy(tip);
      W.pen.rotation.set(0.45, 0, -0.35);
    }
  },
};
