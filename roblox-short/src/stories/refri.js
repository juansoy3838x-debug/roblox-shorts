// Historia 4: "El refrigerador" (terror, 39.6 s). Escenario de mayor detalle (src/props.js) + oclusión ambiental.
// Sin pantalla dividida: cada plano ocupa toda la pantalla.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, checkerTex, subwayTex, wallpaperTex, rugTex, wall, frame, curtains, tableLamp } from '../props.js';

const PI = Math.PI;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- subtítulos palabra a palabra
const CHUNKS = [
  [0.09, 1.97, 'Mi mamá tenía una regla muy extraña:'], [2.42, 4.24, 'nunca debía abrir el refrigerador después'], [4.32, 5.48, 'de las doce de la noche.'],
  [6.02, 8.22, 'Una madrugada escuché que alguien lloraba en la cocina.'],
  [8.69, 9.24, 'Me levanté'], [9.38, 11.48, 'y descubrí que el sonido venía del refrigerador.'],
  [11.96, 12.45, 'Asustado,'], [12.62, 13.59, 'fui a despertar a mi mamá.'],
  [14.0, 15.24, 'Pero cuando le conté lo que pasaba,'], [15.4, 15.93, 'se puso'], [16.0, 16.52, 'completamente'], [16.59, 16.93, 'pálida.'],
  [17.34, 18.66, 'Me agarró del brazo y susurró:'], [19.11, 19.35, '«Hijo,'], [19.73, 20.46, 'pase lo que pase,'], [20.72, 21.81, 'no abras esa puerta».'],
  [22.39, 22.99, 'En ese momento,'], [23.16, 23.57, 'escuchamos'], [23.65, 24.84, 'tres golpes desde la cocina.'],
  [25.26, 25.66, 'Después,'], [25.85, 27.67, 'una voz idéntica a la de mi mamá gritó:'],
  [28.05, 28.4, '«¡Hijo,'], [28.58, 29.1, 'ayúdame!'], [29.37, 31.11, '¡La mujer que está contigo no es tu madre!».'],
  [31.62, 32.73, 'Mi mamá comenzó a temblar.'], [33.13, 33.85, 'Entonces me dijo:'],
  [34.29, 34.56, '«Hijo,'], [34.95, 36.24, 'ahora sí tenemos un problema…'], [36.63, 38.09, 'porque yo también escuché mi voz».'],
  [38.6, 39.32, '¿Tú qué habrías hecho?'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
function wordCaptions() {
  const out = [];
  CHUNKS.forEach(([t0, t1, text], ci) => {
    const words = text.split(' ');
    const weights = words.map((w) => syllables(w) + 0.35);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = t0;
    // la voz del refrigerador en rojo; la pregunta final en amarillo
    const color = ci === CHUNKS.length - 1 ? '#ffd23f' : t0 >= 28 && t0 < 31.2 ? '#ff5a4f' : '#ffffff';
    words.forEach((w, i) => {
      const d = ((t1 - t0) * weights[i]) / total;
      out.push({ t0: t, t1: t + d, text: w.replace(/[«».,:…]/g, ''), color });
      t += d;
    });
    out[out.length - 1].t1 = t1 + 0.18;
  });
  return out;
}

// Tres golpes desde el refrigerador
const KNOCKS = [23.72, 24.18, 24.64];
function knockImpulse(T) { let s = 0; for (const k of KNOCKS) if (T >= k && T - k < 0.5) s += Math.exp(-(T - k) * 16); return s; }

// ---------------------------------------------------------------- texturas especiales
function noteTex() {
  return canvasTex(300, 340, (g, w, h) => {
    g.fillStyle = '#fff3a8'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, h - 30, w, 30);
    g.fillStyle = '#c0392b'; g.font = 'bold 44px "Comic Sans MS", Arial'; g.textAlign = 'center';
    g.fillText('¡REGLA!', w / 2, 60);
    g.fillStyle = '#222'; g.font = 'bold 30px "Comic Sans MS", Arial';
    ['NUNCA abras', 'el refri', 'después de', 'las 12:00'].forEach((l, i) => g.fillText(l, w / 2, 118 + i * 46));
    g.fillStyle = '#c0392b'; g.font = 'bold 34px "Comic Sans MS", Arial'; g.fillText('— Mamá', w / 2 + 40, 318);
  });
}
function drawingTex() {
  return canvasTex(200, 160, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(170, 30, 18, 0, PI * 2); g.fill();
    g.fillStyle = '#6ab04c'; g.fillRect(0, 130, w, 30);
    g.fillStyle = '#e17055'; g.fillRect(40, 70, 70, 60); g.fillStyle = '#d63031'; g.beginPath(); g.moveTo(30, 72); g.lineTo(75, 35); g.lineTo(120, 72); g.fill();
    g.strokeStyle = '#2d3436'; g.lineWidth = 4;
    for (const [x, s] of [[140, 1.3], [170, 0.9]]) { g.beginPath(); g.arc(x, 88 - s * 6, 9 * s, 0, PI * 2); g.moveTo(x, 98); g.lineTo(x, 122); g.moveTo(x - 10, 108); g.lineTo(x + 10, 108); g.stroke(); }
  });
}
function makeClockDisplay(scene, x, y, z) {
  const c = document.createElement('canvas'); c.width = 160; c.height = 64;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = c.getContext('2d');
  let last = null;
  const draw = (txt, on) => {
    const k = txt + on; if (k === last) return; last = k;
    g.fillStyle = '#041008'; g.fillRect(0, 0, 160, 64);
    if (on) { g.fillStyle = '#5dff8a'; g.shadowColor = '#5dff8a'; g.shadowBlur = 10; g.font = 'bold 46px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 80, 34); g.shadowBlur = 0; }
    tex.needsUpdate = true;
  };
  draw('11:59', true);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.056), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.set(x, y, z); scene.add(m);
  const glow = new THREE.PointLight('#5dff8a', 0.12, 0.8, 2); glow.position.set(x, y, z + 0.08); scene.add(glow);
  return { draw };
}

// ---------------------------------------------------------------- escenario
// Cocina x -7..0, z -2.6..5.4 · Pasillo x 0..12, z 0.4..2.4 · Cuarto del niño x 3..8, z -4.6..0.4 · Cuarto de mamá x 7..12, z 2.4..7.4
const H = 2.9;
const FR = { x: -6.1, z0: 0.98, z1: 1.82, h: 1.95 };     // frente del refrigerador (mira hacia +x, hacia el pasillo)
const KID_DOOR = [4.4, 5.4], MOM_DOOR = [8.6, 9.6];

function build(scene) {
  const colliders = [];
  const W = { colliders };
  const rnd = mulberry32(11);
  const L = { label: 'mueble', colliders };

  // Cielo nocturno con estrellas y luna (visible por las ventanas)
  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, -0.1, 1.0); vec3 c = mix(vec3(0.07,0.09,0.18), vec3(0.01,0.012,0.035), smoothstep(0.0, 0.6, h)); gl_FragColor = vec4(c, 1.); }',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), sky));
  const sp = [];
  for (let i = 0; i < 800; i++) { const a = rnd() * PI * 2, e = 0.05 + rnd() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8e0ff', size: 2, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: '#eef2ff', fog: false }));
  moon.position.set(-60, 90, -260); scene.add(moon);

  // Luces: hemisférica tenue, luna por las ventanas, rebotes fríos
  W.hemi = new THREE.HemisphereLight('#8fa3d9', '#2a2630', 0.45); scene.add(W.hemi);
  W.moon = new THREE.DirectionalLight('#b4c4ff', 2.6);
  W.moon.position.set(-2, 14, -18); W.moon.target.position.set(1, 0, 1);
  W.moon.castShadow = true; W.moon.shadow.mapSize.set(4096, 4096);
  Object.assign(W.moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  W.moon.shadow.bias = -0.0005; W.moon.shadow.normalBias = 0.03; W.moon.shadow.radius = 4;
  scene.add(W.moon, W.moon.target);
  W.fills = [];
  for (const [x, y, z, i, d] of [[-3.5, 2.4, 1.4, 1.6, 9], [6, 2.4, 1.4, 1.0, 9], [5.5, 2.4, -2.2, 1.8, 7], [10, 2.4, 5, 1.4, 7]]) {
    const f = new THREE.PointLight('#7c90d6', i, d, 1.3); f.position.set(x, y, z); f.userData.base = i; scene.add(f); W.fills.push(f);
  }

  // Exterior
  box(scene, M('#1d2a1f'), 300, 1, 300, 0, -0.52, 0, { cast: false });
  for (const [x, z] of [[-4, -9], [6, -10], [15, 4], [-11, 2]]) {
    box(scene, M('#2b211b'), 0.5, 3.4, 0.5, x, 1.7, z); box(scene, M('#1f3a26'), 2.8, 2.4, 2.8, x, 4.2, z);
  }

  // Suelos
  const wood = woodTex('#9b6b43', 3), wood2 = woodTex('#a87c55', 4);
  box(scene, texMat(checkerTex(), 3.5, 4, { roughness: 0.45 }), 7, 0.1, 8, -3.5, -0.05, 1.4, { cast: false });
  box(scene, texMat(wood, 7.5, 1.25, { roughness: 0.55 }), 12, 0.1, 2, 6, -0.05, 1.4, { cast: false });
  box(scene, texMat(wood2, 3.2, 3.2, { roughness: 0.6 }), 5, 0.1, 5, 5.5, -0.05, -2.1, { cast: false });
  box(scene, texMat(wood, 3.2, 3.2, { roughness: 0.6 }), 5, 0.1, 5, 9.5, -0.05, 4.9, { cast: false });
  // techo (proyecta sombra: la luna solo entra por las ventanas)
  box(scene, M('#e9e5dc', { roughness: 0.95 }), 19.4, 0.12, 12.4, 2.5, H + 0.06, 1.4);

  // Paredes (papel tapiz distinto por estancia)
  const paint = (col) => () => M(col, { roughness: 0.92 });
  const wp = {
    kitchen: (w, h) => texMat(wallpaperTex('#e7dcc4', '#c9b48a', 'stripes'), w / 1.2, h / 1.2, { roughness: 0.9 }),
    hall: (w, h) => texMat(wallpaperTex('#7f9b8a', '#5f7a69', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    kid: (w, h) => texMat(wallpaperTex('#9fc1e6', '#f3e9a6', 'stars'), w / 1.1, h / 1.1, { roughness: 0.9 }),
    mom: (w, h) => texMat(wallpaperTex('#d8b8bd', '#b48a92', 'diamonds'), w / 1.0, h / 1.0, { roughness: 0.9 }),
    out: paint('#d9d2c3'),
  };
  const opt = (pos, neg, openings = []) => ({ H, matPos: pos, matNeg: neg, openings, colliders });
  // cocina
  wall(scene, 'z', -7, -2.6, 5.4, opt(wp.kitchen, wp.out));
  wall(scene, 'x', -2.6, -7, 0, opt(wp.kitchen, wp.out, [{ a: -4.7, b: -3.3, y0: 1.2, y1: 2.2 }]));
  wall(scene, 'x', 5.4, -7, 0, opt(wp.out, wp.kitchen));
  wall(scene, 'z', 0, -2.6, 0.4, opt(wp.out, wp.kitchen));
  wall(scene, 'z', 0, 2.4, 5.4, opt(wp.mom, wp.kitchen));
  // pasillo
  wall(scene, 'x', 0.4, 0, 3, opt(wp.hall, wp.out));
  wall(scene, 'x', 0.4, 3, 8, opt(wp.hall, wp.kid, [{ a: KID_DOOR[0], b: KID_DOOR[1], y0: 0, y1: 2.1 }]));
  wall(scene, 'x', 0.4, 8, 12, opt(wp.hall, wp.out));
  wall(scene, 'x', 2.4, 0, 7, opt(wp.out, wp.hall));
  wall(scene, 'x', 2.4, 7, 12, opt(wp.mom, wp.hall, [{ a: MOM_DOOR[0], b: MOM_DOOR[1], y0: 0, y1: 2.1 }]));
  wall(scene, 'z', 12, -4.6, 7.4, opt(wp.out, wp.hall));
  // cuarto del niño
  wall(scene, 'z', 3, -4.6, 0.4, opt(wp.kid, wp.out));
  wall(scene, 'z', 8, -4.6, 0.4, opt(wp.out, wp.kid));
  wall(scene, 'x', -4.6, 3, 8, opt(wp.kid, wp.out, [{ a: 4.6, b: 5.8, y0: 1.0, y1: 2.1 }]));
  // cuarto de mamá
  wall(scene, 'z', 7, 2.4, 7.4, opt(wp.mom, wp.out));
  wall(scene, 'x', 7.4, 7, 12, opt(wp.out, wp.mom, [{ a: 9.6, b: 10.8, y0: 1.0, y1: 2.1 }]));

  // Ventanas: vidrio, travesaños, cortinas
  const glass = new THREE.MeshStandardMaterial({ color: '#9fb4e6', transparent: true, opacity: 0.12, roughness: 0.05 });
  const mull = M('#f3efe6', { roughness: 0.5 });
  for (const [x, y, z, ry, w, h, col] of [[-4, 1.7, -2.6, 0, 1.4, 1.0, '#c45b4a'], [5.2, 1.55, -4.6, 0, 1.2, 1.1, '#3f6bb5'], [10.2, 1.55, 7.4, PI, 1.2, 1.1, '#7a4b6b']]) {
    const gw = new THREE.Group(); gw.position.set(x, y, z); gw.rotation.y = ry; scene.add(gw);
    gw.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass));
    box(gw, mull, w, 0.04, 0.06, 0, 0, 0); box(gw, mull, 0.04, h, 0.06, 0, 0, 0);
    curtains(scene, x, y + 0.1, z + (ry === 0 ? 0.12 : -0.12), ry, w, h + 0.5, col);
  }

  // ------------------------------------------------ cocina
  const cab = M('#f4f1ea', { roughness: 0.55 }), top = M('#3c3f44', { roughness: 0.25, metalness: 0.1 }), knob = M('#b8b8b8', { metalness: 0.9, roughness: 0.25 });
  const backsplash = (w, h) => texMat(subwayTex(), w / 0.6, h / 0.6, { roughness: 0.3 });
  // muebles bajos a lo largo de z = -2.6 (x -6.9..-0.4) y de x = -7 (z -2.6..0.6)
  box(scene, cab, 6.5, 0.86, 0.62, -3.65, 0.43, -2.24, L);
  box(scene, top, 6.6, 0.05, 0.66, -3.65, 0.885, -2.22);
  box(scene, cab, 0.62, 0.86, 2.6, -6.62, 0.43, -0.7, L);
  box(scene, top, 0.66, 0.05, 2.7, -6.6, 0.885, -0.68);
  box(scene, M('#222', { roughness: 0.9 }), 6.5, 0.08, 0.5, -3.65, 0.04, -2.2, { cast: false }); // zócalo de muebles
  for (let i = 0; i < 9; i++) { // puertas y tiradores
    const x = -6.6 + 0.3 + i * 0.7;
    box(scene, M('#e8e3d9', { roughness: 0.5 }), 0.64, 0.66, 0.02, x + 0.05, 0.47, -1.92);
    box(scene, knob, 0.14, 0.02, 0.03, x + 0.05, 0.74, -1.9);
  }
  for (let i = 0; i < 3; i++) { box(scene, M('#e8e3d9', { roughness: 0.5 }), 0.02, 0.66, 0.74, -6.3, 0.47, -1.9 + i * 0.8 + 0.4); box(scene, knob, 0.03, 0.02, 0.14, -6.28, 0.74, -1.9 + i * 0.8 + 0.4); }
  // salpicadero de azulejos y muebles altos
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.62), backsplash(6.5, 0.62)); bs.position.set(-3.65, 1.22, -2.52); scene.add(bs);
  for (const [x, w] of [[-6.1, 1.4], [-1.6, 2.4]]) {
    box(scene, cab, w, 0.75, 0.36, x, 2.15, -2.42, L);
    for (let k = 0; k < Math.round(w / 0.6); k++) box(scene, knob, 0.02, 0.12, 0.03, x - w / 2 + 0.55 + k * 0.6, 1.9, -2.23);
  }
  // fregadero bajo la ventana, grifo
  box(scene, M('#9aa0a6', { metalness: 0.8, roughness: 0.25 }), 0.8, 0.04, 0.45, -4.0, 0.9, -2.2);
  box(scene, M('#55595e', { metalness: 0.6, roughness: 0.3 }), 0.7, 0.02, 0.36, -4.0, 0.905, -2.2);
  const tap = M('#c8ccd0', { metalness: 0.95, roughness: 0.15 });
  box(scene, tap, 0.04, 0.32, 0.04, -4.0, 1.07, -2.43); box(scene, tap, 0.04, 0.04, 0.22, -4.0, 1.22, -2.33);
  // cocina (fogones)
  box(scene, M('#2b2d31', { roughness: 0.3 }), 0.7, 0.03, 0.58, -2.2, 0.92, -2.22);
  for (const [dx, dz] of [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.13], [0.17, 0.13]]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 18), M('#111')); b.rotation.x = PI / 2; b.position.set(-2.2 + dx, 0.94, -2.22 + dz); scene.add(b); }
  // microondas con reloj
  box(scene, M('#d9d9d9', { roughness: 0.4, metalness: 0.3 }), 0.56, 0.32, 0.4, -3.0, 1.07, -2.25, L);
  box(scene, M('#15171a', { roughness: 0.1 }), 0.36, 0.24, 0.01, -3.07, 1.07, -2.045);
  W.clock = makeClockDisplay(scene, -2.82, 1.12, -2.04);
  // cosas sobre la encimera
  box(scene, M('#c0392b', { roughness: 0.4 }), 0.16, 0.22, 0.16, -1.2, 1.02, -2.3); // tostadora... (bote rojo)
  box(scene, M('#a0784f'), 0.4, 0.04, 0.28, -5.2, 0.93, -2.25); // tabla de cortar
  for (const [x, c] of [[-0.8, '#e8d7a8'], [-0.62, '#d5e3c4'], [-0.45, '#e9c6c0']]) box(scene, M(c, { roughness: 0.4 }), 0.12, 0.18, 0.12, x, 1.0, -2.36); // botes
  // mesa con sillas y frutero
  const tw = M('#7a5232', { roughness: 0.5 });
  box(scene, tw, 1.4, 0.06, 0.9, -3.2, 0.76, 3.7, L);
  for (const [dx, dz] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) box(scene, tw, 0.06, 0.74, 0.06, -3.2 + dx, 0.37, 3.7 + dz);
  for (const [x, z, ry] of [[-3.6, 3.0, 0], [-2.8, 3.0, 0], [-3.6, 4.4, PI], [-2.8, 4.4, PI]]) {
    const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch);
    box(ch, M('#8c5f3a'), 0.42, 0.05, 0.42, 0, 0.46, 0); box(ch, M('#8c5f3a'), 0.42, 0.5, 0.05, 0, 0.73, -0.19);
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(ch, M('#6d4a2e'), 0.04, 0.46, 0.04, dx, 0.23, dz);
  }
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.08, 20), M('#e9e2d0')); bowl.position.set(-3.2, 0.83, 3.7); scene.add(bowl);
  for (const [dx, dz, c] of [[-0.06, 0, '#e74c3c'], [0.07, 0.03, '#f1c40f'], [0, -0.07, '#27ae60']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), M(c, { roughness: 0.5 })); f.position.set(-3.2 + dx, 0.89, 3.7 + dz); scene.add(f); }
  // lámpara de techo de la cocina y del pasillo (apagadas de noche)
  W.kitchenLight = new THREE.PointLight('#ffe2b5', 0, 12, 1.2); W.kitchenLight.position.set(-3.5, 2.6, 1.4); W.kitchenLight.castShadow = true; W.kitchenLight.shadow.mapSize.set(1024, 1024); scene.add(W.kitchenLight);
  W.kitchenBulb = new THREE.MeshStandardMaterial({ color: '#f4efe2', emissive: '#ffe2b5', emissiveIntensity: 0 });
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 0.22, 24, 1, true), W.kitchenBulb); lampShade.position.set(-3.5, 2.7, 1.4); scene.add(lampShade);
  box(scene, M('#333'), 0.02, 0.2, 0.02, -3.5, 2.86, 1.4);
  // reloj de pared de la cocina
  frame(scene, -1.5, 2.2, 5.31, PI, 0.5, 0.36, (g, w, h) => { g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3b22'; g.font = 'bold 34px Georgia'; g.textAlign = 'center'; g.fillText('Hogar', w / 2, h / 2 + 4); g.font = '22px Georgia'; g.fillText('dulce hogar', w / 2, h / 2 + 34); });

  // ------------------------------------------------ refrigerador
  const fridgeWhite = M('#eef1f3', { roughness: 0.3, metalness: 0.15 });
  const fz = (FR.z0 + FR.z1) / 2, fw = FR.z1 - FR.z0;
  box(scene, fridgeWhite, 0.66, FR.h, fw, FR.x - 0.38, FR.h / 2, fz, { label: 'refrigerador', colliders });
  box(scene, M('#1b1c1f'), 0.62, 0.08, fw - 0.06, FR.x - 0.38, 0.04, fz, { cast: false }); // rejilla inferior
  // puerta del congelador (fija)
  box(scene, fridgeWhite, 0.07, 0.58, fw, FR.x - 0.035, 1.64, fz);
  box(scene, knob, 0.04, 0.3, 0.035, FR.x + 0.015, 1.52, FR.z1 - 0.1);
  // puerta principal: grupo con bisagra en z0, se abre hacia +x
  W.door = new THREE.Group(); W.door.position.set(FR.x - 0.07, 0, FR.z0); scene.add(W.door);
  box(W.door, fridgeWhite, 0.07, 1.27, fw, 0.035, 0.67, fw / 2, { label: 'puerta-refri', colliders });
  box(W.door, knob, 0.04, 0.5, 0.035, 0.09, 1.0, fw - 0.1);
  box(W.door, knob, 0.03, 0.03, 0.035, 0.08, 1.24, fw - 0.1); box(W.door, knob, 0.03, 0.03, 0.035, 0.08, 0.76, fw - 0.1);
  // la nota de la regla, imanes y dibujos
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.34), new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.9 }));
  note.rotation.y = PI / 2; note.position.set(0.072, 1.08, 0.38); W.door.add(note);
  const drw = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.21), new THREE.MeshStandardMaterial({ map: drawingTex(), roughness: 0.9 }));
  drw.rotation.y = PI / 2; drw.rotation.x = 0.05; drw.position.set(0.072, 0.72, 0.28); W.door.add(drw);
  for (const [y, z, c] of [[1.24, 0.38, '#e74c3c'], [0.82, 0.28, '#3498db'], [1.3, 0.62, '#f1c40f'], [0.55, 0.6, '#9b59b6'], [1.68, 0.3, '#2ecc71']]) {
    const mg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 14), M(c, { roughness: 0.3 })); mg.rotation.z = PI / 2;
    if (y > 1.6) { mg.position.set(FR.x + 0.005, y, FR.z0 + z); scene.add(mg); } else { mg.position.set(0.082, y, z); W.door.add(mg); }
  }
  // dedos que agarran el borde de la puerta (desde DENTRO)
  W.fingers = new THREE.Group(); W.door.add(W.fingers);
  const skinM = new THREE.MeshStandardMaterial({ color: '#e8b892', roughness: 0.6, emissive: '#3a2a20', emissiveIntensity: 0.3 });
  for (let i = 0; i < 4; i++) box(W.fingers, skinM, 0.09, 0.034, 0.05, 0.03, 1.02 + i * 0.045, fw + 0.02);
  // rendijas de luz alrededor de la puerta + luz interior
  W.seamMat = new THREE.MeshBasicMaterial({ color: '#d6ecff', toneMapped: false, transparent: true, opacity: 0 });
  box(scene, W.seamMat, 0.015, 1.25, 0.012, FR.x - 0.01, 0.67, FR.z1 + 0.006, { cast: false });
  box(scene, W.seamMat, 0.015, 0.012, fw, FR.x - 0.01, 1.33, fz, { cast: false });
  box(scene, W.seamMat, 0.015, 0.012, fw, FR.x - 0.01, 0.045, fz, { cast: false });
  W.inner = new THREE.PointLight('#d6ecff', 0, 4, 1.6); W.inner.position.set(FR.x + 0.12, 0.9, FR.z1 + 0.05); scene.add(W.inner);
  W.innerSpill = new THREE.SpotLight('#cfe6ff', 0, 7, 0.7, 0.6, 1.4); W.innerSpill.position.set(FR.x - 0.2, 1.0, fz + 0.3); W.innerSpill.target.position.set(FR.x + 3, 0, FR.z1 + 1.2); scene.add(W.innerSpill, W.innerSpill.target);

  // ------------------------------------------------ pasillo
  box(scene, texMat(rugTex('#7d2e2e', '#3f2a22', '#d9b36c'), 1, 1, { roughness: 1 }), 6.5, 0.012, 1.0, 6.2, 0.006, 1.4, { cast: false });
  frame(scene, 2.2, 1.6, 0.48, 0, 0.5, 0.4, (g, w, h) => { g.fillStyle = '#9ec5e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5c8a3a'; g.fillRect(0, h * 0.6, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.7, h * 0.3, 20, 0, PI * 2); g.fill(); });
  frame(scene, 6.6, 1.6, 0.48, 0, 0.4, 0.5, (g, w, h) => { g.fillStyle = '#f2e4cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b892'; g.fillRect(70, 70, 116, 116); g.fillStyle = '#2b1a12'; g.fillRect(60, 50, 136, 40); g.fillStyle = '#111'; g.fillRect(100, 115, 12, 16); g.fillRect(145, 115, 12, 16); g.fillStyle = '#7d2d4a'; g.fillRect(70, 190, 116, 120); });
  frame(scene, 4.2, 1.6, 2.32, PI, 0.6, 0.42, (g, w, h) => { g.fillStyle = '#2c3e50'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1c40f'; for (let i = 0; i < 20; i++) g.fillRect((i * 53) % w, (i * 31) % h, 3, 3); g.fillStyle = '#ecf0f1'; g.beginPath(); g.arc(w * 0.3, h * 0.35, 22, 0, PI * 2); g.fill(); });
  // mueble con planta y lamparita de noche enchufada
  box(scene, M('#6b4a30', { roughness: 0.5 }), 0.9, 0.75, 0.35, 10.8, 0.375, 2.18, L);
  box(scene, M('#c0703a'), 0.22, 0.22, 0.22, 10.6, 0.86, 2.18); box(scene, M('#3f8a3a'), 0.36, 0.5, 0.36, 10.6, 1.2, 2.18);
  box(scene, M('#fff3c4', { emissive: '#ffcf70', emissiveIntensity: 2 }), 0.08, 0.1, 0.05, 1.2, 0.35, 0.5, { cast: false });
  W.nightLight = new THREE.PointLight('#ffc070', 1.4, 3.5, 1.6); W.nightLight.position.set(1.2, 0.35, 0.65); scene.add(W.nightLight);
  // lámparas de techo del pasillo
  for (const x of [3, 9]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, PI * 2, 0, PI / 2), M('#f4efe2')); s.rotation.x = PI; s.position.set(x, H - 0.02, 1.4); scene.add(s); }

  // ------------------------------------------------ cuarto del niño
  const kw = M('#5d88c9', { roughness: 0.6 });
  box(scene, kw, 1.9, 0.32, 1.1, 7.0, 0.16, -3.85, { label: 'cama', colliders });
  box(scene, kw, 0.1, 0.9, 1.1, 7.98, 0.45, -3.85);
  box(scene, M('#f5f3ee'), 1.85, 0.16, 1.05, 7.0, 0.4, -3.85);
  W.kidBlanket = box(scene, M('#e8a33b', { roughness: 0.95 }), 1.3, 0.12, 1.12, 6.7, 0.52, -3.85);
  box(scene, M('#ffffff'), 0.35, 0.12, 0.7, 7.68, 0.54, -3.85);
  box(scene, M('#7a5232'), 0.45, 0.5, 0.4, 7.7, 0.25, -2.95, L);
  W.kidLamp = tableLamp(scene, 7.7, 0.5, -2.95, '#bfe0ff'); W.kidLamp.light.castShadow = false;
  box(scene, texMat(rugTex('#3f6bb5', '#2d4f8a', '#f1c40f'), 1, 1, { roughness: 1 }), 2.2, 0.012, 1.5, 5.4, 0.006, -2.2, { cast: false });
  for (let i = 0; i < 6; i++) box(scene, M(['#e74c3c', '#f1c40f', '#2ecc71', '#3498db'][i % 4], { roughness: 0.5 }), 0.16, 0.16, 0.16, 4.3 + (i % 3) * 0.2, 0.08 + Math.floor(i / 3) * 0.16, -3.9 + (i % 2) * 0.05); // bloques de juguete
  box(scene, M('#b58955'), 1.0, 1.6, 0.4, 3.35, 0.8, -1.6, L); // estantería
  for (let i = 0; i < 8; i++) box(scene, M(['#c0392b', '#2980b9', '#27ae60', '#8e44ad'][i % 4]), 0.08, 0.26, 0.3, 3.3 + (i % 4) * 0.02, 0.5 + Math.floor(i / 4) * 0.55, -1.95 + (i % 4) * 0.18);
  frame(scene, 5.4, 1.8, -0.27, PI, 0.6, 0.8, (g, w, h) => { g.fillStyle = '#1b2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 37) % w, (i * 59) % h, 2, 2); g.fillStyle = '#e67e22'; g.fillRect(110, 110, 36, 140); g.beginPath(); g.moveTo(110, 110); g.lineTo(128, 60); g.lineTo(146, 110); g.fill(); });

  // ------------------------------------------------ cuarto de mamá
  const mw = M('#5a3b2a', { roughness: 0.5 });
  box(scene, mw, 2.1, 0.32, 1.7, 10.92, 0.16, 5.2, { label: 'cama', colliders });
  box(scene, mw, 0.12, 1.2, 1.8, 11.94, 0.6, 5.2);
  box(scene, M('#f5f3ee'), 2.0, 0.2, 1.62, 10.9, 0.42, 5.2);
  W.momBlanket = box(scene, M('#8e5a7a', { roughness: 0.95 }), 1.4, 0.12, 1.72, 10.45, 0.56, 5.2);
  box(scene, M('#ffffff'), 0.38, 0.14, 0.62, 11.6, 0.58, 4.8); box(scene, M('#ffffff'), 0.38, 0.14, 0.62, 11.6, 0.58, 5.6);
  for (const z of [3.95, 6.45]) box(scene, mw, 0.5, 0.55, 0.45, 11.65, 0.275, z, L);
  W.momLamp = tableLamp(scene, 11.65, 0.55, 3.95);
  tableLamp(scene, 11.65, 0.55, 6.45).light.castShadow = false;
  box(scene, M('#6d4c35', { roughness: 0.6 }), 0.6, 2.0, 1.4, 7.4, 1.0, 6.4, L); // armario
  box(scene, knob, 0.03, 0.2, 0.03, 7.72, 1.1, 6.3); box(scene, knob, 0.03, 0.2, 0.03, 7.72, 1.1, 6.5);
  box(scene, texMat(rugTex('#c9a0a6', '#7a4b6b', '#f3e1d3'), 1, 1, { roughness: 1 }), 1.6, 0.012, 2.4, 9.2, 0.006, 5.0, { cast: false });
  frame(scene, 7.12, 1.75, 4.3, PI / 2, 0.7, 0.5, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6b26b'); gr.addColorStop(1, '#8e7cc3'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3d2b4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(80, 100); g.lineTo(150, 150); g.lineTo(256, 80); g.lineTo(256, h); g.fill(); });

  W.key = new THREE.PointLight('#c9d4ff', 0, 4, 1.5); scene.add(W.key);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'hijo', height: 1.2, skin: '#f1c9a5', shirt: '#5b8bd6', pants: '#4a6fa5', shoes: '#e9e9ef', hair: '#3a2516', hairStyle: 'curly' },
  { name: 'mama', height: 1.85, skin: '#e8b892', shirt: '#b58db6', pants: '#9d7aa0', shoes: '#efe2ef', hair: '#2b1a12', hairStyle: 'bun' },
];

// ---------------------------------------------------------------- utilidades de puesta en escena
const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, 1), V3(1, 0, 0), V3(0, 1, 0)));
/** Acostado boca arriba con la cabeza hacia +x (cabecero en headX). */
function lie(c, headX, y, z) { c.root.quaternion.copy(LIE); c.root.position.set(headX - c.height, y + c.dims.f * 0.5, z); }
function seat(c, x, seatY, z, fx, fz) { c.place(x, seatY - c.dims.L, z, fx, fz); c.pose('sit'); }
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }

const KID_BED = { headX: 7.86, y: 0.48, z: -3.85 };
const MOM_BED = { headX: 11.82, y: 0.52, z: 5.1 };
const MOM_SIT = [11.15, 5.05];        // sentada en la cama, mirando hacia el niño (-z)
const KID_BEDSIDE = [11.15, 4.12];    // junto a la cama de mamá
const DOORWAY = { mom: [9.4, 3.25], kid: [9.0, 3.1] }; // ya de pie junto a la puerta del cuarto

const SHOTS = [
  { t: 0.0, word: 'regla', subject: 'mama', desc: 'Recuerdo (cocina con luz): mamá señala la nota del refri', sepia: () => 0.22,
    setup({ C, P, u }) { only(C, ['mama', 'hijo']); const m = C.mama; m.place(-5.4, 0, 2.5, -3.0, 3.5); m.brazos(0, -PI * 0.88); m.turnHead(-0.3); m.expression = 'determined'; const k = C.hijo; k.place(-4.6, 0, 1.45, -5.4, 2.5); k.lookUp(0.3); k.expression = 'neutral'; P.lights = true; P.night = false; },
    cam: { from: { pos: [-3.0, 1.45, 3.75], look: [-5.3, 1.25, 2.0] }, to: { pos: [-3.3, 1.42, 3.55], look: [-5.35, 1.25, 2.0] }, ease: easeInOut } },
  { t: 2.42, word: 'refrigerador', subject: [FR.x, 1.08, 1.36], desc: 'La nota: «NUNCA abras el refri después de las 12:00»', sepia: () => 0.22,
    setup({ C, P }) { only(C, []); P.lights = true; P.night = false; },
    cam: { from: { pos: [-5.25, 1.12, 1.42], look: [FR.x, 1.08, 1.36] }, to: { pos: [-5.55, 1.09, 1.38], look: [FR.x, 1.08, 1.36] }, ease: easeInOut } },
  { t: 4.32, word: 'doce', subject: [-2.82, 1.12, -2.04], desc: 'El reloj del microondas pasa de 11:59 a 12:00 en la oscuridad',
    setup({ C, P, u }) { only(C, []); P.clock = u < 0.45 ? '11:59' : '12:00'; P.clockBlink = u >= 0.45; },
    cam: { from: { pos: [-2.62, 1.16, -1.55], look: [-2.86, 1.1, -2.04] }, to: { pos: [-2.72, 1.13, -1.72], look: [-2.84, 1.11, -2.04] }, ease: easeInOut } },
  { t: 6.02, word: 'lloraba', subject: 'hijo', desc: 'Madrugada: el niño abre los ojos en su cama',
    setup({ C, P, u }) { only(C, ['hijo']); const k = C.hijo; lie(k, KID_BED.headX, KID_BED.y, KID_BED.z); k.forceBlink = u < 0.3; k.expression = u < 0.3 ? 'sleepy' : 'scared'; k.turnHead(u > 0.55 ? -0.45 * easeInOut(clamp((u - 0.55) / 0.3)) : 0); P.clock = '3:12'; P.glow = 0.4; P.key = [7.1, 1.4, -3.1, 1.6]; },
    cam: { from: { pos: [7.0, 1.35, -2.75], look: [7.65, 0.6, -3.85] }, to: { pos: [7.25, 1.2, -3.0], look: [7.68, 0.62, -3.85] }, ease: easeInOut } },
  { t: 8.69, word: 'levanté', subject: 'hijo', desc: 'Se levanta junto a la cama y mira a la puerta',
    setup({ C, P, u }) { only(C, ['hijo']); const k = C.hijo; k.place(6.55, 0, -2.85, 4.9, 0.4); k.expression = 'scared'; k.brazos(-0.2, -0.2); P.clock = '3:12'; P.glow = 0.5; P.blanketOff = true; },
    cam: { from: { pos: [5.0, 1.0, -1.4], look: [6.55, 0.95, -2.85] }, to: { pos: [5.15, 0.98, -1.55], look: [6.55, 0.95, -2.85] }, ease: easeInOut } },
  { t: 9.38, word: 'sonido', subject: [FR.x, 1.0, 1.4], desc: 'En el pasillo, de espaldas: al fondo el refri brilla en la oscuridad',
    setup({ C, P, u, t }) { only(C, ['hijo']); const k = C.hijo; const e = easeOut(clamp(u / 0.7)); k.place(lerp(3.2, 1.6, e), 0, 1.4, -6, 1.4); k.pose('walk', t * 0.5, 1 - e); k.expression = 'scared'; P.clock = '3:12'; P.glow = 0.8; P.blanketOff = true; },
    cam: { from: { pos: [4.6, 1.05, 1.75], look: [-6.1, 0.95, 1.4] }, to: { pos: [3.6, 1.0, 1.65], look: [-6.1, 0.95, 1.4] }, ease: easeInOut } },
  { t: 10.6, word: 'refrigerador', subject: [FR.x, 1.0, 1.4], desc: 'El refrigerador: luz fría por las rendijas, tiembla un poco',
    shake: (u) => 0.0025,
    setup({ C, P }) { only(C, []); P.glow = 1; P.hum = true; P.blanketOff = true; },
    cam: { from: { pos: [-4.4, 1.15, 2.35], look: [FR.x, 0.95, 1.4] }, to: { pos: [-4.85, 1.1, 2.0], look: [FR.x, 0.95, 1.4] }, ease: easeInOut } },
  { t: 11.96, word: 'Asustado', subject: 'hijo', desc: 'Primer plano: el niño, asustado, iluminado por la luz fría',
    setup({ C, P, t }) { only(C, ['hijo']); const k = C.hijo; k.place(1.6, 0, 1.4, -6, 1.4); k.expression = 'scared'; k.brazos(-0.5, -0.5); k.root.position.z += Math.sin(t * 38) * 0.002; P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [0.85, 1.02, 1.15], look: [1.6, 1.04, 1.4] }, to: { pos: [0.95, 1.03, 1.2], look: [1.6, 1.04, 1.4] }, ease: easeInOut } },
  { t: 12.62, word: 'despertar', subject: 'hijo', desc: 'Corre por el pasillo hacia el cuarto de mamá',
    setup({ C, P, u, t }) { only(C, ['hijo']); const k = C.hijo; const e = easeInOut(clamp(u / 0.95)); k.place(lerp(1.6, 8.8, e), 0, lerp(1.4, 1.9, e), 12, 1.9); k.pose('run', t * 0.9); k.expression = 'scared'; P.glow = 1; P.blanketOff = true; },
    cam: { follow: 'hijo', from: { pos: [-1.9, 1.15, -0.55], look: [1.0, 0.75, 0.15] }, to: { pos: [-2.0, 1.2, -0.5], look: [1.0, 0.75, 0.15] }, ease: linear } },
  { t: 14.0, word: 'conté', subject: 'mama', desc: 'Junto a la cama de mamá: la sacude para despertarla',
    setup({ C, P, t, u }) { only(C, ['hijo', 'mama']); const m = C.mama; lie(m, MOM_BED.headX, MOM_BED.y, MOM_BED.z); m.forceBlink = u < 0.6; m.expression = u < 0.6 ? 'sleepy' : 'neutral'; const k = C.hijo; k.place(KID_BEDSIDE[0] - 0.2, 0, KID_BEDSIDE[1], 11.0, 6); const w = Math.sin(t * 14) * 0.18; k.brazos(-1.15 + w, -1.15 - w); k.expression = 'scared'; P.momLamp = true; P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [9.4, 1.55, 3.3], look: [11.2, 0.75, 4.8] }, to: { pos: [9.6, 1.45, 3.45], look: [11.25, 0.75, 4.85] }, ease: easeInOut } },
  { t: 15.4, word: 'pálida', subject: 'mama', desc: 'Mamá se incorpora: palidece al escucharlo',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; seat(m, MOM_SIT[0], 0.52, MOM_SIT[1], MOM_SIT[0], 0); m.brazos(-0.2, -0.2); m.expression = u < 0.25 ? 'neutral' : 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(KID_BEDSIDE[0], 0, KID_BEDSIDE[1], MOM_SIT[0], MOM_SIT[1]); P.momLamp = true; P.pale = easeIn(clamp((u - 0.2) / 0.7)); P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [11.6, 1.45, 3.75], look: [MOM_SIT[0], 1.42, MOM_SIT[1]] }, to: { pos: [11.48, 1.44, 4.05], look: [MOM_SIT[0], 1.43, MOM_SIT[1]] }, ease: easeInOut } },
  { t: 17.34, word: 'brazo', subject: 'mama', desc: 'Lo agarra del brazo y lo acerca',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; seat(m, MOM_SIT[0], 0.52, MOM_SIT[1], MOM_SIT[0], 0); m.brazos(-0.25, lerp(-0.2, -1.25, easeOut(clamp(u / 0.35)))); m.lookDown(0.25); m.expression = 'scared'; const k = C.hijo; k.place(KID_BEDSIDE[0], 0, lerp(KID_BEDSIDE[1], KID_BEDSIDE[1] + 0.12, easeOut(clamp((u - 0.3) / 0.3))), MOM_SIT[0], MOM_SIT[1]); k.lookUp(0.35); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [8.3, 1.65, 3.0], look: [11.1, 1.0, 4.65] }, to: { pos: [8.7, 1.6, 3.2], look: [11.1, 1.0, 4.65] }, ease: easeInOut } },
  { t: 19.11, word: 'puerta', subject: 'mama', desc: '«Pase lo que pase, no abras esa puerta» (susurro)',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; seat(m, MOM_SIT[0], 0.52, MOM_SIT[1], MOM_SIT[0], 0); m.brazos(-0.25, -1.25); m.lookDown(0.3); m.expression = 'determined'; m.blinkPeriod = 99; const k = C.hijo; k.place(KID_BEDSIDE[0], 0, KID_BEDSIDE[1] + 0.12, MOM_SIT[0], MOM_SIT[1]); P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [11.7, 1.4, 4.0], look: [MOM_SIT[0], 1.38, MOM_SIT[1]] }, to: { pos: [11.62, 1.4, 4.2], look: [MOM_SIT[0], 1.39, MOM_SIT[1]] }, ease: easeInOut } },
  { t: 22.39, word: 'escuchamos', subject: 'mama', desc: 'Los dos giran la cabeza hacia la puerta',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; seat(m, MOM_SIT[0], 0.52, MOM_SIT[1], MOM_SIT[0], 0); m.brazos(-0.25, -1.25); const e = easeOut(clamp(u / 0.3)); m.turnHead(-0.9 * e); m.expression = 'scared'; const k = C.hijo; k.place(KID_BEDSIDE[0], 0, KID_BEDSIDE[1] + 0.12, MOM_SIT[0], MOM_SIT[1]); k.turnHead(0.9 * e); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; },
    cam: { from: { pos: [9.2, 1.55, 3.3], look: [11.1, 1.1, 4.7] }, to: { pos: [9.45, 1.5, 3.45], look: [11.1, 1.1, 4.7] }, ease: easeInOut } },
  { t: 23.65, word: 'golpes', subject: [FR.x, 1.0, 1.4], desc: 'TRES GOLPES: la puerta del refri salta con cada uno',
    shake: (u, T) => 0.003 + 0.03 * knockImpulse(T),
    setup({ C, P }) { only(C, []); P.glow = 1.2; P.knocks = true; P.blanketOff = true; },
    cam: { from: { pos: [-4.25, 1.05, 1.45], look: [FR.x, 0.95, 1.4] }, to: { pos: [-4.55, 1.02, 1.42], look: [FR.x, 0.95, 1.4] }, ease: linear } },
  { t: 25.26, word: 'idéntica', subject: [FR.x, 1.0, 1.4], desc: 'Avance lento por el pasillo oscuro hacia la cocina',
    setup({ C, P }) { only(C, []); P.glow = 1.1; P.blanketOff = true; },
    cam: { from: { pos: [9.0, 1.45, 1.85], look: [-6.1, 0.95, 1.4] }, to: { pos: [5.8, 1.35, 1.55], look: [-6.1, 0.95, 1.4] }, ease: easeIn } },
  { t: 28.05, word: 'ayúdame', subject: [FR.x, 1.0, 1.4], desc: '«¡Hijo, ayúdame!»: el refri tiembla, la luz parpadea', shake: () => 0.016,
    setup({ C, P, T }) { only(C, []); P.glow = 1.6; P.rattle = true; P.redFlash = Math.sin(T * 9) > 0.92 ? 0.25 : 0; P.blanketOff = true; },
    cam: { from: { pos: [-4.9, 1.35, 2.5], look: [FR.x, 1.0, 1.4] }, to: { pos: [-5.15, 1.3, 2.25], look: [FR.x, 1.0, 1.4] }, ease: easeIn } },
  { t: 29.37, word: 'madre', subject: 'hijo', desc: 'El niño mira despacio a su mamá (contrapicado)',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; m.place(DOORWAY.mom[0], 0, DOORWAY.mom[1], 9.1, 0); m.expression = 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(DOORWAY.kid[0], 0, DOORWAY.kid[1], 9.1, 0); const e = easeInOut(clamp((u - 0.2) / 0.6)); k.lookUp(0.45 * e); k.turnHead(-0.55 * e); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; P.key = [9.1, 1.5, 2.0, 2.4]; },
    cam: { from: { pos: [9.05, 0.7, 1.55], look: [9.2, 1.25, 3.18] }, to: { pos: [9.08, 0.68, 1.7], look: [9.2, 1.3, 3.18] }, ease: easeInOut } },
  { t: 31.62, word: 'temblar', subject: 'mama', desc: 'Mamá empieza a temblar',
    setup({ C, P, t }) { only(C, ['hijo', 'mama']); const m = C.mama; m.place(DOORWAY.mom[0], 0, DOORWAY.mom[1], 9.1, 0); m.root.position.x += Math.sin(t * 47) * 0.006; m.root.position.z += Math.sin(t * 39) * 0.004; m.brazos(-0.3 + Math.sin(t * 41) * 0.08, -0.3 + Math.sin(t * 37) * 0.08); m.expression = 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(DOORWAY.kid[0], 0, DOORWAY.kid[1], 9.1, 0); k.lookUp(0.45); k.turnHead(-0.55); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; P.key = [9.3, 1.7, 2.1, 2.4]; },
    cam: { from: { pos: [9.35, 1.55, 1.65], look: [9.4, 1.5, 3.25] }, to: { pos: [9.37, 1.55, 1.85], look: [9.4, 1.5, 3.25] }, ease: easeInOut } },
  { t: 33.13, word: 'dijo', subject: 'mama', desc: 'Se arrodilla a su altura',
    setup({ C, P, u }) { only(C, ['hijo', 'mama']); const m = C.mama; m.place(9.55, 0, 3.2, 8.8, 3.3); m.pose('kneel', 0, easeOut(clamp(u / 0.4))); m.brazos(-0.6, -0.6); m.lookDown(0.1); m.expression = 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(9.0, 0, 2.95, 9.55, 3.2); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; P.key = [8.7, 1.4, 3.6, 2.4]; },
    cam: { from: { pos: [8.3, 1.2, 3.95], look: [9.3, 0.95, 3.1] }, to: { pos: [8.4, 1.18, 3.88], look: [9.3, 0.95, 3.1] }, ease: easeInOut } },
  { t: 34.29, word: 'problema', subject: 'mama', desc: '«Hijo, ahora sí tenemos un problema…»',
    setup({ C, P }) { only(C, ['hijo', 'mama']); const m = C.mama; m.place(9.55, 0, 3.2, 8.8, 3.3); m.pose('kneel'); m.brazos(-0.6, -0.6); m.lookDown(0.05); m.expression = 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(9.0, 0, 2.95, 9.55, 3.2); k.expression = 'scared'; P.momLamp = true; P.pale = 1; P.glow = 1; P.blanketOff = true; P.key = [8.7, 1.4, 3.6, 2.4]; },
    cam: { from: { pos: [8.6, 1.15, 3.75], look: [9.54, 1.08, 3.2] }, to: { pos: [8.7, 1.14, 3.7], look: [9.54, 1.08, 3.2] }, ease: easeInOut } },
  { t: 36.63, word: 'voz', subject: 'mama', desc: '«…porque yo también escuché mi voz»: acercamiento lento, la luz parpadea',
    setup({ C, P, T }) { only(C, ['hijo', 'mama']); const m = C.mama; m.place(9.55, 0, 3.2, 8.8, 3.3); m.pose('kneel'); m.brazos(-0.6, -0.6); m.expression = 'scared'; m.blinkPeriod = 99; const k = C.hijo; k.place(9.0, 0, 2.95, 9.55, 3.2); k.expression = 'scared'; P.momLamp = Math.sin(T * 17) * Math.sin(T * 5.3) > -0.55; P.pale = 1; P.glow = 1; P.blanketOff = true; P.key = [8.7, 1.4, 3.6, 2.0]; },
    cam: { from: { pos: [8.7, 1.14, 3.7], look: [9.54, 1.09, 3.2] }, to: { pos: [9.0, 1.12, 3.55], look: [9.54, 1.09, 3.2] }, ease: easeIn } },
  { t: 38.6, word: 'hecho', subject: [FR.x, 1.1, 1.8], desc: 'Final: la puerta del refri entreabierta y unos dedos que la sujetan desde dentro',
    setup({ C, P, u }) { only(C, []); P.open = lerp(0.12, 0.2, easeOut(u)); P.fingers = true; P.glow = 1.4; P.blanketOff = true; },
    cam: { from: { pos: [-4.5, 1.25, 2.95], look: [FR.x + 0.1, 1.05, 1.8] }, to: { pos: [-4.8, 1.2, 2.7], look: [FR.x + 0.1, 1.08, 1.8] }, ease: easeIn } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'refri',
  title: 'El refrigerador',
  audio: 'audio/refri.mp3',
  duration: 39.6,
  exposure: 1.55,
  ao: { intensity: 1.0, radius: 0.45 },
  cast,
  shots: SHOTS,
  captions: wordCaptions(),
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  sfx: [
    { t: 4.85, type: 'boom', gain: 0.35 },
    { t: 6.0, type: 'drone', d: 33.6, gain: 0.55 },
    { t: 15.6, type: 'boom', gain: 0.5 },
    { t: KNOCKS[0], type: 'knock', offs: [0, KNOCKS[1] - KNOCKS[0], KNOCKS[2] - KNOCKS[0]] },
    { t: 28.05, type: 'boom', gain: 0.6 },
    { t: 36.63, type: 'boom', gain: 0.85 },
    { t: 38.6, type: 'boom', gain: 0.5 },
  ],
  build,

  reset(W, C) {
    C.mama.place(11.2, 0, 5.2); C.hijo.place(6.5, 0, -2.8);
    return { lights: false, night: true, glow: 0, clock: '3:12', clockBlink: false, momLamp: false, pale: 0, open: 0, fingers: false, redFlash: 0 };
  },

  apply(W, { shot, u, T, P, C, grade }) {
    grade.vignette.value = 0.4;
    grade.redFlash.value = P.redFlash || 0;
    if (P.pale) grade.desat.value = 0.35 * P.pale;

    // Luz de la cocina (solo en el recuerdo del principio)
    const lit = !!P.lights;
    W.kitchenLight.intensity = lit ? 16 : 0;
    W.kitchenBulb.emissiveIntensity = lit ? 1.2 : 0;
    W.hemi.intensity = lit ? 1.3 : 0.45;
    W.fills.forEach((f) => (f.intensity = lit ? 0 : f.userData.base));
    W.moon.intensity = lit ? 0.6 : 2.6;

    // Reloj del microondas
    W.clock.draw(P.clock || '3:12', !P.clockBlink || Math.floor(T * 2.5) % 2 === 0);

    // Lámparas
    W.momLamp.light.intensity = P.momLamp ? 6 : 0;
    W.momLamp.shadeMat.emissiveIntensity = P.momLamp ? 1.4 : 0;
    W.kidBlanket.visible = !P.blanketOff;

    // Refrigerador: brillo por las rendijas, golpes, sacudidas, puerta entreabierta
    const pulse = 0.75 + 0.25 * Math.sin(T * 5.1) * Math.sin(T * 1.7 + 1);
    const g = (P.glow || 0) * pulse;
    W.seamMat.opacity = clamp(g * 0.85);
    W.inner.intensity = g * 1.4 + (P.open || 0) * 20;
    const imp = P.knocks ? knockImpulse(T) : 0;
    const rat = P.rattle ? (Math.sin(T * 61) * 0.5 + Math.sin(T * 37)) * 0.012 : 0;
    W.door.rotation.y = (P.open || 0) + 0.06 * imp + Math.abs(rat);
    W.innerSpill.intensity = (P.open || 0) * 60 + imp * 25 + Math.abs(rat) * 300;
    W.fingers.visible = !!P.fingers;
    // luz suave de relleno para que las caras se lean en la oscuridad
    W.key.intensity = P.key ? (P.key[3] ?? 2.2) : 0;
    if (P.key) W.key.position.set(P.key[0], P.key[1], P.key[2]);
  },
};
