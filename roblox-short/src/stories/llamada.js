// Historia 2: "La llamada de mi hermana desaparecida" (terror, 33 s).
// Planos y subtítulos sincronizados con las pausas detectadas en audio/llamada.mp3.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { getFaceTexture } from '../faces.js';

const PI = Math.PI;
const BOX = new THREE.BoxGeometry(1, 1, 1);
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// ---------------------------------------------------------------- tiempos (s)
// Frases según las pausas del audio (silencedetect -35 dB):
const LINES = [
  [0.00, 3.53, 'Mi hermana desapareció hace tres años y nunca supimos qué le pasó.'],
  [3.53, 7.23, 'Pero una noche, a las dos de la madrugada, recibí una llamada de su número.'],
  [7.23, 9.54, 'Cuando contesté, escuché su voz temblando.'],
  [9.54, 12.95, 'Me dijo: «Hermano, por favor, no abras la puerta».'],
  [12.95, 15.96, 'En ese momento, alguien comenzó a tocar desesperadamente.'],
  [15.96, 18.15, 'Me acerqué a la mirilla y casi me desmayo.'],
  [18.15, 19.20, '¡Era mi hermana!'],
  [19.20, 21.50, 'Estaba llorando y suplicando que la dejara entrar.'],
  [21.50, 24.24, 'Pero entonces escuché su voz otra vez en el teléfono.'],
  [24.24, 27.04, '«No le abras. Yo estoy escondida debajo de tu cama».'],
  [27.04, 29.60, 'Lentamente, volteé hacia mi habitación.'],
  [29.60, 31.64, 'Y escuché que alguien comenzaba a reírse.'],
  [31.64, 33.25, '¿Tú a quién le habrías creído?'],
];

// Subtítulos PALABRA A PALABRA. Fragmentos de voz medidos entre micro-pausas del audio
// (silencedetect -32 dB, 70 ms); dentro de cada fragmento el tiempo se reparte por sílabas.
const CHUNKS = [
  [0.08, 1.24, 'Mi hermana desapareció'], [1.34, 1.92, 'hace tres años'], [2.02, 3.29, 'y nunca supimos qué le pasó.'],
  [3.78, 4.37, 'Pero una noche,'], [4.57, 5.56, 'a las dos de la madrugada,'], [5.81, 7.00, 'recibí una llamada de su número.'],
  [7.46, 8.06, 'Cuando contesté,'], [8.32, 9.32, 'escuché su voz temblando.'],
  [9.76, 10.09, 'Me dijo:'], [10.51, 10.86, '«Hermano,'], [11.18, 11.57, 'por favor,'], [11.76, 12.62, 'no abras la puerta».'],
  [13.28, 13.85, 'En ese momento,'], [14.05, 15.74, 'alguien comenzó a tocar desesperadamente.'],
  [16.19, 17.11, 'Me acerqué a la mirilla'], [17.21, 17.97, 'y casi me desmayo.'],
  [18.34, 19.05, '¡Era mi hermana!'],
  [19.38, 21.31, 'Estaba llorando y suplicando que la dejara entrar.'],
  [21.72, 22.24, 'Pero entonces'], [22.41, 22.98, 'escuché su voz'], [23.05, 24.00, 'otra vez en el teléfono.'],
  [24.45, 24.98, '«No le abras.'], [25.22, 26.69, 'Yo estoy escondida debajo de tu cama».'],
  [27.39, 28.02, 'Lentamente,'], [28.25, 29.36, 'volteé hacia mi habitación.'],
  [29.82, 31.38, 'Y escuché que alguien comenzaba a reírse.'],
  [31.88, 32.03, '¿Tú'], [32.11, 33.02, 'a quién le habrías creído?'],
];
const syllables = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
function wordCaptions() {
  const out = [];
  CHUNKS.forEach(([t0, t1, text], ci) => {
    const words = text.split(' ');
    const weights = words.map((w) => syllables(w) + 0.35);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = t0;
    words.forEach((w, i) => {
      const d = ((t1 - t0) * weights[i]) / total;
      out.push({ t0: t, t1: t + d, text: w.replace(/[«».,:]/g, ''), color: ci >= CHUNKS.length - 2 ? '#ffd23f' : '#ffffff' });
      t += d;
    });
    out[out.length - 1].t1 = t1 + 0.18; // la última palabra del fragmento se queda un poco más
  });
  return out;
}

// Golpes en la puerta: ráfagas de 4 golpes
const BURSTS = [12.95, 13.85, 14.75, 19.35, 20.55];
const KNOCKS = BURSTS.flatMap((b) => [0, 0.17, 0.34, 0.6].map((o) => b + o));
function knockImpulse(T) {
  let s = 0;
  for (const k of KNOCKS) if (T >= k && T - k < 0.4) s += Math.exp(-(T - k) * 22);
  return s;
}
function lastKnockIndex(T) { let i = -1; KNOCKS.forEach((k, j) => { if (T >= k) i = j; }); return i; }

// ---------------------------------------------------------------- utilidades
function box(parent, mat, sx, sy, sz, x, y, z, opt = {}) {
  const m = new THREE.Mesh(opt.geo || BOX, mat);
  if (!opt.geo) m.scale.set(sx, sy, sz);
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

// Cartel de desaparecida con el retrato de la hermana
function posterTexture() {
  return canvasTex(512, 732, (g, w, h) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,90,40,0.12)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % h, 60, 3);
    g.fillStyle = '#b3121b'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'center';
    g.fillText('DESAPARECIDA', w / 2, 92);
    // retrato
    g.fillStyle = '#20242b'; g.fillRect(96, 128, 320, 340);
    g.fillStyle = '#2a1b12'; g.fillRect(120, 150, 272, 318);              // melena
    g.drawImage(getFaceTexture('#efcfb2', 'smile', false).image, 150, 196, 212, 212);
    g.fillStyle = '#2a1b12'; g.fillRect(140, 168, 232, 44);                // flequillo
    g.fillStyle = '#e9e6df'; g.fillRect(150, 408, 212, 60);                // blusa
    g.fillStyle = '#111'; g.font = 'bold 40px Arial'; g.fillText('Hace 3 años', w / 2, 540);
    g.font = '900 48px Arial Black, Arial'; g.fillText('¿LA HAS VISTO?', w / 2, 618);
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(200, 0, 112, 26);  // cinta
  });
}

// Reloj de pared (las 2:00 y segundero animado)
function makeClock(parent, x, y, z) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = c.getContext('2d');
  let last = null;
  const draw = (sec) => {
    if (sec === last) return; last = sec;
    g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(128, 128, 124, 0, PI * 2); g.fill();
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#222'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
    const hand = (a, len, wdt, col) => { g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); };
    hand((2 / 12) * PI * 2, 58, 12, '#111');   // hora: 2
    hand(0, 88, 8, '#111');                    // minutos: 00
    hand((sec / 60) * PI * 2, 96, 3, '#c0392b');
    g.fillStyle = '#111'; g.beginPath(); g.arc(128, 128, 8, 0, PI * 2); g.fill();
    tex.needsUpdate = true;
  };
  draw(0);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 40), [M('#3a2a1e'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), M('#3a2a1e')]);
  body.rotation.x = PI / 2; body.position.set(x, y, z);
  parent.add(body);
  return { body, draw };
}

// Teléfono con pantalla dibujada en canvas
function makePhone(scene) {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(new RoundedBoxGeometry(0.078, 0.158, 0.011, 2, 0.01), M('#111216', { roughness: 0.3, metalness: 0.4 }));
  shell.castShadow = true;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: tex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.148), screenMat);
  screen.position.z = 0.0058;
  const light = new THREE.PointLight('#a9dcff', 0, 1.6, 2);
  light.position.set(0, 0, 0.22);
  group.add(shell, screen, light);
  scene.add(group);
  const g = c.getContext('2d');
  let key = null;
  const draw = (state, T, t0) => {
    const secs = Math.max(0, Math.floor(T - t0));
    const pulse = Math.floor(T * 4) % 2;
    const bars = Math.floor(T * 12);
    const k = `${state}|${state === 'call' ? secs + '|' + bars : pulse}`;
    if (k === key) return; key = k;
    if (state === 'off') { g.fillStyle = '#050506'; g.fillRect(0, 0, 256, 512); tex.needsUpdate = true; return; }
    const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, '#1d2b45'); grd.addColorStop(1, '#0b0f18');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 512);
    g.fillStyle = '#cfd8e6'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('2:00', 128, 30);
    // avatar de contacto
    g.fillStyle = '#2a1b12'; g.beginPath(); g.arc(128, 128, 54, 0, PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(128, 132, 44, 0, PI * 2); g.clip();
    g.drawImage(getFaceTexture('#efcfb2', 'smile', false).image, 84, 88, 88, 88); g.restore();
    g.fillStyle = '#ffffff'; g.font = 'bold 40px Arial'; g.fillText('Hermana', 128, 232);
    if (state === 'incoming') {
      g.fillStyle = '#9fb3cc'; g.font = '22px Arial'; g.fillText('Llamada entrante...', 128, 268);
      g.fillStyle = pulse ? '#2ecc71' : '#27ae60'; g.beginPath(); g.arc(196, 430, pulse ? 34 : 30, 0, PI * 2); g.fill();
      g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(60, 430, 30, 0, PI * 2); g.fill();
    } else {
      g.fillStyle = '#9fb3cc'; g.font = '24px Arial';
      g.fillText(`00:${String(secs).padStart(2, '0')}`, 128, 270);
      for (let i = 0; i < 13; i++) { // onda de voz
        const hgt = 8 + Math.abs(Math.sin(bars * 0.9 + i * 1.7)) * 46;
        g.fillStyle = '#5dade2'; g.fillRect(40 + i * 14, 340 - hgt / 2, 8, hgt);
      }
      g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(128, 440, 32, 0, PI * 2); g.fill();
    }
    tex.needsUpdate = true;
  };
  draw('off', 0, 0);
  return { group, light, draw };
}

// Franja de luz bajo la puerta, con la sombra de dos pies
function underDoorTexture() {
  return canvasTex(256, 32, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(255,226,170,0.95)'); grd.addColorStop(1, 'rgba(255,226,170,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.92)'; g.fillRect(84, 0, 30, h); g.fillRect(142, 0, 30, h);
  });
}

// ---------------------------------------------------------------- escenario
function build(scene) {
  const colliders = [];
  const rnd = mulberry32(2);
  const W = { colliders };

  // Cielo nocturno, estrellas, luna
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, -0.1, 1.0); vec3 c = mix(vec3(0.05,0.07,0.14), vec3(0.008,0.01,0.03), smoothstep(0.0, 0.6, h)); gl_FragColor = vec4(c, 1.); }',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat));
  const starPos = [];
  for (let i = 0; i < 700; i++) {
    const a = rnd() * PI * 2, e = 0.08 + rnd() * 1.3;
    starPos.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#cfd8ff', size: 2, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16), new THREE.MeshBasicMaterial({ color: '#e6ecff', fog: false }));
  moon.position.set(60, 70, 230); scene.add(moon);
  scene.fog = new THREE.Fog('#1a2744', 18, 110);

  W.hemi = new THREE.HemisphereLight('#9db2f0', '#2c2c3c', 1.1); scene.add(W.hemi);
  W.moon = new THREE.DirectionalLight('#a9bdff', 3.2);
  W.moon.position.set(-26, 22, -18); W.moon.castShadow = true;
  W.moon.shadow.mapSize.set(4096, 4096);
  Object.assign(W.moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
  W.moon.shadow.bias = -0.0004; W.moon.shadow.normalBias = 0.02; W.moon.shadow.radius = 3;
  W.moon.target.position.set(3, 0, 0);
  scene.add(W.moon, W.moon.target);
  // rebote frío de la luna dentro de la casa (sin sombras)
  for (const [x, z, i, d] of [[-1, 0.5, 3.5, 11], [8, 0.5, 7, 9]]) {
    const fill = new THREE.PointLight('#7f9cff', i, d, 1.2); fill.position.set(x, 3.0, z); scene.add(fill);
  }

  // Exterior: césped, camino, calle, valla, árboles secos
  box(scene, M('#16241a'), 300, 1, 300, 0, -0.5, 0, { cast: false });
  box(scene, M('#2b2d33', { roughness: 0.95 }), 300, 0.05, 7, 0, 0.02, -15.5, { cast: false });
  for (let z = -6.6; z > -12; z -= 0.9) box(scene, M('#55524c'), 1.2, 0.05, 0.7, 1.5, 0.03, z, { cast: false });
  const fence = M('#2a2420');
  for (let x = -14; x <= 16; x += 0.7) if (Math.abs(x - 1.5) > 1.1) box(scene, fence, 0.12, 1.1, 0.08, x, 0.55, -11.6);
  box(scene, fence, 30, 0.1, 0.06, 1, 0.9, -11.6); box(scene, fence, 30, 0.1, 0.06, 1, 0.45, -11.6);
  const bark = M('#1c1714');
  for (const [x, z, s] of [[-9, -7, 1.2], [14, -8, 1.0], [-13, 6, 1.4], [17, 4, 1.1]]) {
    box(scene, bark, 0.4 * s, 5 * s, 0.4 * s, x, 2.5 * s, z);
    box(scene, bark, 0.2 * s, 2.2 * s, 0.2 * s, x + 0.7 * s, 4.4 * s, z).rotation.z = -0.6;
    box(scene, bark, 0.2 * s, 1.8 * s, 0.2 * s, x - 0.6 * s, 3.9 * s, z).rotation.z = 0.7;
  }
  // Farola con el cartel de desaparecida
  const metal = M('#222428', { metalness: 0.6, roughness: 0.4 });
  const pole = box(scene, metal, 0.16, 4.6, 0.16, -2.5, 2.3, -12.2, { label: 'farola', colliders });
  box(scene, metal, 0.9, 0.1, 0.12, -2.1, 4.55, -12.2);
  box(scene, new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb860', emissiveIntensity: 2 }), 0.4, 0.12, 0.3, -1.75, 4.45, -12.2, { cast: false });
  const streetLight = new THREE.PointLight('#ffbb70', 9, 11, 1.4); streetLight.position.set(-1.8, 4.2, -12.6); scene.add(streetLight);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshStandardMaterial({ map: posterTexture(), roughness: 0.9, side: THREE.DoubleSide }));
  poster.position.set(-2.5, 1.9, -12.29); poster.rotation.y = PI; scene.add(poster);
  W.poster = poster;

  // ------------------------------------------------ casa (sala x -5..5, z -4..4; cuarto x 5..11, z -3..4)
  const H = 3.4, T = 0.2;
  const wall = M('#5e6472', { roughness: 0.95 });
  const wallIn = wall;
  const L = { label: 'pared', colliders };
  // fachada (z = -4) con hueco de puerta x 0.7..2.3
  box(scene, wallIn, 5.8, H, T, -2.2, H / 2, -4, L);
  box(scene, wallIn, 2.8, H, T, 3.7, H / 2, -4, L);
  box(scene, wallIn, 1.6, H - 2.5, T, 1.5, 2.5 + (H - 2.5) / 2, -4, L);
  // pared izquierda (x = -5) con ventana z -1..1, y 1..2.4
  box(scene, wallIn, T, H, 3.1, -5, H / 2, -2.55, L);
  box(scene, wallIn, T, H, 3.1, -5, H / 2, 2.55, L);
  box(scene, wallIn, T, 1.0, 2, -5, 0.5, 0, L);
  box(scene, wallIn, T, 1.0, 2, -5, 2.9, 0, L);
  // pared del fondo de la sala (z = 4)
  box(scene, wallIn, 16.2, H, T, 3, H / 2, 4, L);
  // pared entre sala y cuarto (x = 5) con puerta abierta z 0.2..1.8
  box(scene, wallIn, T, H, 4.3, 5, H / 2, -1.95, L);
  box(scene, wallIn, T, H, 2.3, 5, H / 2, 2.95, L);
  box(scene, wallIn, T, H - 2.5, 1.6, 5, 2.95, 1.0, L);
  // cuarto: pared derecha (x = 11) y trasera (z = -3) con ventana x 7..9
  box(scene, wallIn, T, H, 7.2, 11, H / 2, 0.5, L);
  box(scene, wallIn, 2.0, H, T, 6, H / 2, -3, L);
  box(scene, wallIn, 2.0, H, T, 10, H / 2, -3, L);
  box(scene, wallIn, 2.0, 1.0, T, 8, 0.5, -3, L);
  box(scene, wallIn, 2.0, 1.0, T, 8, 2.9, -3, L);
  box(scene, wallIn, 0.2, H, 1.0, 5, H / 2, -3.5, L); // cierre esquina
  // suelos, techo, tejado
  box(scene, M('#4a3426', { roughness: 0.7 }), 10, 0.1, 8, 0, -0.04, 0, { cast: false });
  box(scene, M('#3d2c22', { roughness: 0.7 }), 6, 0.1, 7, 8, -0.04, 0.5, { cast: false });
  box(scene, M('#2a2d34'), 16.4, 0.12, 8.4, 3, H + 0.06, 0);
  box(scene, M('#1a1b20'), 17, 0.3, 9, 3, H + 0.27, 0);
  // ventanas (vidrio + marco)
  const glass = new THREE.MeshStandardMaterial({ color: '#2b3d66', transparent: true, opacity: 0.18, roughness: 0.1 });
  const frame = M('#d8d2c4');
  for (const [x, z, ry] of [[-5, 0, PI / 2], [8, -3, 0]]) {
    const gw = new THREE.Group(); gw.position.set(x, 1.7, z); gw.rotation.y = ry; scene.add(gw);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.4), glass); gw.add(pane);
    box(gw, frame, 2, 0.06, 0.1, 0, 0, 0); box(gw, frame, 0.06, 1.4, 0.1, 0, 0, 0);
  }
  // porche + luz
  box(scene, M('#4d4a45'), 4, 0.15, 2.6, 1.5, 0.075, -5.35, { cast: false });
  box(scene, M('#4d4a45'), 2, 0.08, 0.5, 1.5, 0.04, -6.9, { cast: false });
  box(scene, M('#222'), 0.22, 0.3, 0.14, 2.75, 2.75, -4.17);
  W.porchBulb = box(scene, new THREE.MeshStandardMaterial({ color: '#fff1c9', emissive: '#ffe0a0', emissiveIntensity: 3 }), 0.14, 0.14, 0.14, 2.75, 2.55, -4.22, { cast: false });
  W.porchLight = new THREE.PointLight('#ffe2b0', 7, 7, 1.4); W.porchLight.position.set(2.75, 2.45, -4.6); W.porchLight.castShadow = true;
  W.porchLight.shadow.mapSize.set(1024, 1024); scene.add(W.porchLight);

  // Puerta principal (bisagra en x = 0.7)
  W.door = new THREE.Group(); W.door.position.set(0.7, 0, -4); scene.add(W.door);
  const doorPanel = box(W.door, M('#5a3a22', { roughness: 0.6 }), 1.6, 2.5, 0.08, 0.8, 1.25, 0, { label: 'puerta', colliders });
  for (const [y, h] of [[1.85, 0.8], [0.75, 0.9]]) { box(W.door, M('#4a2f1b'), 1.2, h, 0.1, 0.8, y, 0); }
  for (const s of [-1, 1]) box(W.door, M('#c9a24a', { metalness: 0.8, roughness: 0.3 }), 0.08, 0.08, 0.08, 1.42, 1.05, 0.07 * s);
  const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12), M('#b8a060', { metalness: 0.8 }));
  peep.rotation.x = PI / 2; peep.position.set(0.8, 1.55, 0); W.door.add(peep);
  W.doorPanel = doorPanel;
  W.underDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), new THREE.MeshBasicMaterial({ map: underDoorTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  W.underDoor.rotation.x = -PI / 2; W.underDoor.position.set(1.5, 0.03, -3.7); scene.add(W.underDoor);
  W.leak = new THREE.PointLight('#ffd49a', 0, 3.2, 1.6); W.leak.position.set(1.5, 0.12, -3.6); scene.add(W.leak); // luz que se cuela bajo la puerta

  // Muebles de la sala
  const fabric = M('#4b3a4f', { roughness: 0.95 });
  box(scene, fabric, 3.0, 0.5, 1.1, -2, 0.25, 3.0, { label: 'sofá', colliders });
  box(scene, fabric, 3.0, 0.75, 0.25, -2, 0.85, 3.5);
  box(scene, fabric, 0.25, 0.75, 1.1, -3.4, 0.55, 3.0); box(scene, fabric, 0.25, 0.75, 1.1, -0.6, 0.55, 3.0);
  box(scene, M('#6d4c35', { roughness: 0.6 }), 1.4, 0.06, 0.8, -2, 0.45, 1.25, { label: 'mesa', colliders });
  for (const [x, z] of [[-2.6, 0.95], [-1.4, 0.95], [-2.6, 1.55], [-1.4, 1.55]]) box(scene, M('#4a3324'), 0.06, 0.42, 0.06, x, 0.21, z);
  box(scene, M('#3b2f3f', { roughness: 1 }), 4, 0.02, 2.8, -1.8, 0.01, 1.6, { cast: false });
  box(scene, M('#191a1e'), 1.6, 0.9, 0.08, -3.4, 1.45, -3.86);   // TV apagada
  box(scene, M('#3a2a1e'), 2.0, 0.55, 0.5, -3.4, 0.28, -3.6);
  W.clock = makeClock(scene, -0.9, 2.55, -3.87);
  // foto familiar en la pared
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshStandardMaterial({ map: W.poster.material.map }));
  photo.position.set(3.7, 1.7, -3.89); scene.add(photo);
  box(scene, M('#2a1d14'), 0.5, 0.68, 0.03, 3.7, 1.7, -3.9);

  // Cuarto: cama con hueco oscuro debajo
  const wood = M('#2f2219', { roughness: 0.7 });
  box(scene, wood, 2.4, 0.12, 1.8, 9.7, 0.5, 1.0, { label: 'cama', colliders });
  for (const [x, z] of [[8.55, 0.15], [8.55, 1.85], [10.85, 0.15], [10.85, 1.85]]) box(scene, wood, 0.1, 0.5, 0.1, x, 0.25, z);
  box(scene, wood, 0.12, 1.3, 1.9, 10.9, 0.65, 1.0);
  box(scene, M('#d9d4c8'), 2.3, 0.3, 1.75, 9.7, 0.71, 1.0);
  box(scene, M('#e8e4da'), 0.45, 0.16, 1.2, 10.5, 0.94, 1.0);
  box(scene, M('#3c4a66', { roughness: 1 }), 1.8, 0.08, 1.95, 9.3, 0.89, 1.0);
  box(scene, M('#3c4a66', { roughness: 1 }), 0.05, 0.42, 1.95, 8.4, 0.68, 1.0, { cast: false }); // colcha que cuelga
  const voidMat = new THREE.MeshBasicMaterial({ color: '#000000' });
  box(scene, voidMat, 2.2, 0.44, 1.6, 9.75, 0.22, 1.0, { cast: false });           // oscuridad bajo la cama
  box(scene, wood, 0.6, 0.6, 0.5, 10.6, 0.3, -2.4);                                    // mesita

  W.phone = makePhone(scene);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'hermano', height: 1.75, skin: '#e8c19d', shirt: '#36435c', pants: '#2b2b2f', hair: '#24170f' },
  { name: 'hermana', height: 1.65, skin: '#efcfb2', shirt: '#e9e6df', pants: '#6b6f76', hair: '#2a1b12', hairStyle: 'long' },
  { name: 'sombra', height: 1.65, skin: '#efcfb2', shirt: '#e9e6df', pants: '#6b6f76', hair: '#2a1b12', hairStyle: 'long', glowFace: 0.35 },
];

// ---------------------------------------------------------------- planos
const SEAT_Y = 0.5;
function seated(c, x, z) { c.place(x, SEAT_Y - c.dims.L, z, x, -10); c.pose('sit'); }
function phoneLook(c) { c.brazos(0.05, -1.25); c.lookDown(0.32); }
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
const DOOR_X = 1.5;

// Cámara de inserto: mira la pantalla del teléfono desde el lado de la cara
const phoneCam = (dist) => (u, d) => {
  const ph = d.world.phone.group;
  ph.updateMatrixWorld(true);
  const p = ph.getWorldPosition(new THREE.Vector3());
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(ph.getWorldQuaternion(new THREE.Quaternion()));
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(ph.getWorldQuaternion(new THREE.Quaternion()));
  return { pos: p.clone().addScaledVector(n, lerp(dist, dist * 0.8, easeInOut(u))).addScaledVector(up, -0.03), look: p.clone().addScaledVector(up, 0.012) };
};

const peephole = (z0, z1) => ({ fov: 96, from: { pos: [DOOR_X, 1.55, -4.17], look: [DOOR_X, 1.47, z0] }, to: { pos: [DOOR_X, 1.55, -4.17], look: [DOOR_X, 1.47, z1] }, ease: easeInOut });

const SHOTS = [
  { t: 0.0, word: 'Mi', subject: [-2.5, 1.9, -12.3], desc: 'Calle de noche: cartel en la farola',
    setup({ C }) { only(C, ['hermano']); seated(C.hermano, -2, 3.0); },
    cam: { from: { pos: [-3.7, 1.25, -17.8] , look: [-2.6, 1.8, -12.3] }, to: { pos: [-2.95, 1.7, -14.0], look: [-2.5, 1.85, -12.3] }, ease: easeOut } },
  { t: 1.65, word: 'tres', subject: [-2.5, 1.9, -12.3], desc: 'Primer plano del cartel DESAPARECIDA',
    setup({ C }) { only(C, []); },
    cam: { from: { pos: [-2.48, 1.92, -13.0], look: [-2.5, 1.9, -12.3] }, to: { pos: [-2.5, 1.9, -12.78], look: [-2.5, 1.9, -12.3] }, ease: easeInOut, roll: (u) => 0.03 * Math.sin(u * 3) } },
  { t: 3.53, word: 'Pero', subject: [1.5, 1.5, -4.2], desc: 'La casa de noche, luna',
    setup({ C }) { only(C, []); },
    cam: { from: { pos: [7, 2.4, -22], look: [3, 2.3, -2] }, to: { pos: [4.2, 1.9, -15], look: [2.5, 2.0, -3] }, ease: easeInOut } },
  { t: 5.05, word: 'dos', subject: [-0.9, 2.55, -3.87], desc: 'Reloj: las 2:00',
    setup({ C }) { only(C, []); },
    cam: { from: { pos: [-0.9, 2.5, -2.7], look: [-0.9, 2.55, -3.87] }, to: { pos: [-0.9, 2.53, -3.05], look: [-0.9, 2.55, -3.87] }, ease: easeInOut } },
  { t: 6.10, word: 'llamada', subject: [-2.05, 0.5, 1.25], desc: 'El teléfono vibra en la mesa: Hermana',
    setup({ C, P }) { only(C, ['hermano']); seated(C.hermano, -2, 3.0); C.hermano.forceBlink = true; C.hermano.lookDown(0.4); P.phone = { where: 'table', state: 'incoming', buzz: true }; },
    cam: { from: { pos: [-2.05, 1.05, 1.55], look: [-2.05, 0.48, 1.25] }, to: { pos: [-2.05, 0.82, 1.4], look: [-2.05, 0.48, 1.25] }, ease: easeInOut } },
  { t: 7.23, word: 'contesté', subject: 'hermano', desc: 'Despierta y contesta',
    setup({ C, P, u }) {
      only(C, ['hermano']); const h = C.hermano; seated(h, -2, 3.0);
      h.forceBlink = u < 0.25; h.lookDown(lerp(0.4, 0, clamp(u / 0.3)));
      h.expression = u < 0.3 ? 'neutral' : 'scared';
      if (u < 0.55) { h.brazos(0, lerp(0, -0.95, clamp((u - 0.3) / 0.25))); P.phone = { where: 'table', state: 'incoming', buzz: u < 0.3 }; } else { phoneLook(h); P.phone = { where: 'hand', state: 'call', t0: 7.9 }; }
    },
    cam: { from: { pos: [-2.0, 1.15, 0.2], look: [-2.0, 0.95, 3.0] }, to: { pos: [-2.0, 1.15, 0.55], look: [-2.0, 1.0, 3.0] }, ease: easeInOut } },
  { t: 8.40, word: 'voz', subject: 'hermano', desc: 'Primer plano: la luz del teléfono en su cara',
    setup({ C, P, t }) { only(C, ['hermano']); const h = C.hermano; seated(h, -2, 3.0); phoneLook(h); h.expression = 'scared'; h.root.position.x += Math.sin(t * 30) * 0.003; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { from: { pos: [-1.75, 1.2, 2.05], look: [-2.0, 1.3, 3.0] }, to: { pos: [-1.82, 1.25, 2.3], look: [-2.0, 1.33, 3.0] }, ease: easeInOut } },
  { t: 9.54, word: 'dijo', subject: null, desc: 'Inserto: pantalla «Hermana 00:02»',
    setup({ C, P }) { only(C, ['hermano']); const h = C.hermano; seated(h, -2, 3.0); phoneLook(h); h.expression = 'scared'; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { dyn: phoneCam(0.24) } },
  { t: 11.20, word: 'puerta', subject: [1.5, 1.3, -3.9], desc: 'Vista subjetiva: la puerta en la oscuridad',
    setup({ C, P }) { only(C, []); P.phone = { where: 'hidden' }; },
    cam: { from: { pos: [-0.4, 1.55, 2.4], look: [1.4, 1.35, -4] }, to: { pos: [0.8, 1.5, -1.0], look: [1.5, 1.3, -4] }, ease: easeIn } },
  { t: 12.95, word: 'tocar', subject: [1.5, 1.3, -3.9], desc: 'Golpes: la puerta tiembla, luz y pies bajo la puerta',
    shake: (u, T) => 0.004 + 0.035 * knockImpulse(T),
    setup({ C, P }) { only(C, ['hermana']); P.porch = true; P.sister = true; P.phone = { where: 'hidden' }; },
    cam: { from: { pos: [0.7, 0.85, -1.4], look: [1.5, 1.25, -4] }, to: { pos: [0.85, 0.8, -1.9], look: [1.5, 1.2, -4] }, ease: linear } },
  { t: 14.40, word: 'desesperadamente', subject: [1.5, 1.3, -3.9], desc: 'Él, de espaldas, frente a la puerta que retumba',
    shake: (u, T) => 0.015 * knockImpulse(T),
    setup({ C, P }) { only(C, ['hermano', 'hermana']); const h = C.hermano; h.place(-0.3, 0, 0.6, 1.5, -4); phoneLook(h); h.lookDown(0); h.expression = 'scared'; P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { from: { pos: [-1.5, 1.75, 2.2], look: [1.2, 1.35, -3.8] }, to: { pos: [-1.3, 1.7, 1.85], look: [1.2, 1.3, -3.8] }, ease: easeInOut } },
  { t: 15.96, word: 'mirilla', subject: 'hermano', desc: 'Camina despacio hacia la puerta',
    setup({ C, P, u, t }) {
      only(C, ['hermano', 'hermana']); const h = C.hermano;
      const k = easeInOut(clamp(u / 0.92));
      h.place(lerp(-0.3, DOOR_X, k), 0, lerp(0.6, -3.55, k), DOOR_X, -6);
      h.pose('walk', t * 0.55, 1 - clamp((u - 0.85) / 0.15)); h.brazos(h.hombroIzq.rotation.x, -1.25); h.expression = 'scared';
      P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 };
    },
    cam: { from: { pos: [2.9, 1.5, 1.4], look: [0.2, 1.2, -0.6] }, to: { pos: [3.3, 1.55, -1.6], look: [1.5, 1.4, -3.3] }, ease: easeInOut } },
  { t: 17.20, word: 'desmayo', subject: 'hermano', desc: 'Primer plano de perfil: el ojo en la mirilla',
    setup({ C, P, u }) { only(C, ['hermano', 'hermana']); const h = C.hermano; h.place(DOOR_X, 0, lerp(-3.5, -3.62, easeOut(u)), DOOR_X, -6); h.brazos(0, -1.25); h.expression = 'scared'; P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { from: { pos: [2.55, 1.6, -3.2], look: [1.5, 1.55, -3.8] }, to: { pos: [2.3, 1.58, -3.35], look: [1.5, 1.55, -3.85] }, ease: easeInOut } },
  { t: 18.15, word: 'hermana', subject: 'hermana', desc: 'Mirilla (ojo de pez): ¡es su hermana!', look: 'peep', shake: (u) => 0.02 * Math.exp(-u * 6),
    setup({ C, P }) { only(C, ['hermana']); C.hermana.expression = 'scared'; P.porch = true; P.sister = true; P.flashRed = 0; },
    cam: peephole(-4.85, -4.85) },
  { t: 19.20, word: 'llorando', subject: 'hermana', desc: 'Mirilla: llora y suplica', look: 'peep',
    setup({ C, P }) { only(C, ['hermana']); C.hermana.expression = 'cry'; P.porch = true; P.sister = true; P.sisterLean = 0.1; },
    cam: peephole(-4.8, -4.75) },
  { t: 20.40, word: 'entrar', subject: 'hermana', desc: 'En el porche: golpea la puerta, llorando',
    setup({ C, P }) { only(C, ['hermana']); C.hermana.expression = 'cry'; P.porch = true; P.sister = true; },
    cam: { from: { pos: [3.5, 2.6, -6.8], look: [1.5, 1.25, -4.4] }, to: { pos: [3.2, 2.4, -6.4], look: [1.5, 1.3, -4.4] }, ease: easeInOut } },
  { t: 21.50, word: 'teléfono', subject: 'hermano', desc: 'Se aparta de la puerta y mira el teléfono',
    setup({ C, P, u }) {
      only(C, ['hermano', 'hermana']); const h = C.hermano;
      h.place(DOOR_X, 0, lerp(-3.55, -2.6, easeOut(clamp(u / 0.5))));
      h.root.rotation.y = lerp(PI, PI / 2, easeInOut(clamp(u / 0.5)));
      phoneLook(h); h.expression = 'scared'; P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 };
    },
    cam: { from: { pos: [3.0, 1.5, -2.2], look: [1.5, 1.45, -2.9] }, to: { pos: [2.65, 1.48, -2.45], look: [1.5, 1.45, -2.65] }, ease: easeInOut } },
  { t: 22.90, word: 'voz', subject: null, desc: 'Inserto: la pantalla sigue en llamada',
    setup({ C, P }) { only(C, ['hermano', 'hermana']); const h = C.hermano; h.place(DOOR_X, 0, -2.6); h.root.rotation.y = PI / 2; phoneLook(h); h.expression = 'scared'; P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { dyn: phoneCam(0.22) } },
  { t: 24.24, word: 'cama', subject: 'hermana', desc: 'Mirilla: ella deja de llorar y mira fijamente', look: 'peep',
    setup({ C, P, u }) { only(C, ['hermana']); C.hermana.expression = u < 0.35 ? 'cry' : 'neutral'; C.hermana.forceBlink = false; C.hermana.blinkPeriod = 99; P.porch = true; P.sister = true; P.stillSister = u > 0.2; P.sisterTilt = clamp((u - 0.4) / 0.6) * 0.18; },
    cam: peephole(-4.8, -4.8) },
  { t: 25.60, word: 'cama', subject: [8.45, 0.3, 1.0], desc: 'El cuarto oscuro: el hueco bajo la cama',
    setup({ C, P }) { only(C, []); P.porch = true; },
    cam: { from: { pos: [6.0, 1.35, 3.1], look: [9.0, 0.3, 1.0] }, to: { pos: [7.0, 0.75, 2.0], look: [9.0, 0.25, 1.0] }, ease: easeInOut } },
  { t: 27.04, word: 'volteé', subject: 'hermano', desc: 'Se gira lentamente hacia la habitación',
    setup({ C, P, u }) {
      only(C, ['hermano', 'hermana']); const h = C.hermano;
      h.place(DOOR_X, 0, -2.6); h.root.rotation.y = lerp(PI / 2, 0.77, easeInOut(u));
      h.brazos(0, lerp(-1.25, -0.2, easeInOut(u))); h.expression = 'scared'; P.porch = true; P.sister = true; P.phone = { where: 'hand', state: 'call', t0: 7.9 };
    },
    cam: { from: { pos: [3.35, 1.5, -0.8], look: [1.5, 1.45, -2.6] }, to: { pos: [3.15, 1.5, -1.0], look: [1.5, 1.48, -2.6] }, ease: easeInOut } },
  { t: 28.40, word: 'habitación', subject: [8.45, 0.35, 1.0], desc: 'Subjetiva: la puerta del cuarto, oscura',
    setup({ C, P }) { only(C, ['sombra']); P.porch = true; P.creature = 0.15; },
    cam: { from: { pos: [2.0, 1.55, 0.25], look: [8.4, 0.5, 1.0] }, to: { pos: [3.2, 1.45, 0.8], look: [8.5, 0.4, 1.0] }, ease: easeIn } },
  { t: 29.60, word: 'reírse', subject: { at: [8.62, 0.2, 1.0], of: 'sombra' }, desc: 'Bajo la cama: unos ojos y una sonrisa enorme',
    shake: (u) => (u > 0.25 ? 0.006 : 0),
    setup({ C, P, u }) { only(C, ['sombra']); P.creature = 1; C.sombra.expression = u < 0.25 ? 'sleepy' : 'creepy'; P.redFlash = u > 0.25 && u < 0.36 ? 0.35 : 0; },
    cam: { fov: 48, from: { pos: [7.2, 0.24, 1.0], look: [8.62, 0.2, 1.0] }, to: { pos: [7.75, 0.22, 1.0], look: [8.62, 0.2, 1.0] }, ease: easeIn } },
  { t: 30.60, word: 'reírse', subject: 'hermano', desc: 'Su cara de terror',
    shake: () => 0.008,
    setup({ C, P }) { only(C, ['hermano']); const h = C.hermano; h.place(DOOR_X, 0, -2.6); h.root.rotation.y = 0.77; h.brazos(0, -0.2); h.expression = 'scared'; h.blinkPeriod = 99; P.porch = true; P.desat = 0.45; P.phone = { where: 'hand', state: 'call', t0: 7.9 }; },
    cam: { from: { pos: [2.2, 1.55, -1.85], look: [1.5, 1.5, -2.6] }, to: { pos: [2.05, 1.52, -2.0], look: [1.5, 1.5, -2.6] }, ease: easeIn } },
  // Final en pantalla dividida: arriba la hermana en la puerta, abajo la que está bajo la cama. ¿A quién le crees?
  { t: 31.64, word: 'creído', subject: 'hermana', desc: 'Final dividido: la puerta (arriba) y la cama (abajo)',
    setup({ C, P }) {
      only(C, ['sombra', 'hermana']); C.hermana.expression = 'neutral'; C.hermana.blinkPeriod = 99;
      P.porch = true; P.sister = true; P.stillSister = true; P.sisterTilt = 0.18; P.creature = 1; C.sombra.expression = 'creepy';
    },
    cam: { from: { pos: [DOOR_X, 1.55, -4.17], look: [DOOR_X, 1.47, -4.85] }, to: { pos: [DOOR_X, 1.53, -4.3], look: [DOOR_X, 1.47, -4.85] }, ease: easeInOut },
    split: {
      top: { fov: 58, from: { pos: [DOOR_X, 1.55, -4.17], look: [DOOR_X, 1.47, -4.85] }, to: { pos: [DOOR_X, 1.53, -4.32], look: [DOOR_X, 1.47, -4.85] } },
      bottom: { fov: 44, from: { pos: [7.25, 0.23, 1.0], look: [8.62, 0.2, 1.0] }, to: { pos: [7.7, 0.22, 1.0], look: [8.62, 0.2, 1.0] } },
    } },
];

// ---------------------------------------------------------------- historia
export default {
  id: 'llamada',
  title: 'La llamada',
  audio: 'audio/llamada.mp3',
  duration: 33.25,
  exposure: 1.7,
  cast,
  shots: SHOTS,
  captions: wordCaptions(),
  captionStyle: { mode: 'word', size: 128, y: 0.3 }, // una palabra a la vez, debajo de la mitad
  sfx: [
    { t: 6.10, type: 'buzz', d: 1.15 },
    { t: 7.23, type: 'buzz', d: 0.35 },
    ...BURSTS.map((t) => ({ t, type: 'knock' })),
    { t: 18.15, type: 'boom' },
    { t: 29.85, type: 'boom', gain: 0.6 },
    { t: 29.6, type: 'drone', d: 3.65 },
  ],
  build,

  reset(W, C) {
    // la criatura bajo la cama: solo la cabeza asoma (el resto del cuerpo queda oculto en la oscuridad)
    const s = C.sombra;
    s.place(8.62, 0.2 - (4 + 0.6) * s.dims.f, 1.0); s.root.rotation.y = -PI / 2;
    for (const b of [s.torso, s.brazoIzq, s.brazoDer, s.piernaIzq, s.piernaDer]) b.visible = false;
    C.hermana.place(DOOR_X, 0.15, -4.85, DOOR_X, 0);
    C.hermano.place(-2, 0, 3);
    return { phone: { where: 'table', state: 'off' }, porch: false, sister: false, creature: 0, redFlash: 0, desat: 0 };
  },

  apply(W, { shot, u, T, P, C, grade, director }) {
    // Grado de color nocturno
    // sin filtro VHS: sin grano ni desaturación; solo una viñeta suave
    grade.desat.value = P.desat || 0;
    grade.vignette.value = 0.3;
    grade.redFlash.value = P.redFlash || 0;
    if (shot.look === 'peep') { grade.fisheye.value = 0.9; grade.mask.value = 0.255; grade.vignette.value = 0.8; }

    // Reloj
    W.clock.draw(Math.floor(T) % 60);

    // Luz del porche (parpadeo determinista) y franja bajo la puerta
    const fl = 0.78 + 0.22 * Math.sin(T * 23.0) * Math.sin(T * 7.3) - (Math.sin(T * 3.1) > 0.97 ? 0.6 : 0);
    W.porchLight.intensity = P.porch ? 7 * fl : 0;
    W.porchBulb.material.emissiveIntensity = P.porch ? 3 * fl : 0.05;
    W.underDoor.visible = P.porch;
    W.leak.intensity = P.porch ? 2.2 * fl : 0;
    W.underDoor.material.opacity = 0.55 + 0.45 * fl;

    // Puerta: tiembla con cada golpe
    const imp = P.sister && !P.stillSister ? knockImpulse(T) : 0;
    W.door.rotation.y = -0.012 * imp;

    // Hermana en el porche: golpea alternando los brazos
    const sis = C.hermana;
    if (P.sister) {
      sis.place(DOOR_X, 0.15, -4.85 + (P.sisterLean || 0), DOOR_X, 0);
      if (!P.stillSister) {
        const i = lastKnockIndex(T);
        const base = -1.45;
        sis.brazos(base - (i % 2 === 0 ? 0.35 * imp : 0), base - (i % 2 === 1 ? 0.35 * imp : 0) - 0.1);
        sis.lookDown(0.05);
      } else {
        sis.brazos(0.05, 0.05);
        sis.cabezaRot(-0.05, P.sisterTilt || 0);
      }
    }

    // Criatura
    const s = C.sombra;
    s.mFace.emissiveIntensity = 0.35 * (P.creature || 0);

    // Teléfono
    const ph = W.phone;
    const st = P.phone || { where: 'hidden' };
    ph.group.visible = st.where !== 'hidden';
    if (st.where === 'table') {
      const jit = st.buzz && st.state === 'incoming' && Math.floor(T * 5) % 3 !== 2 ? Math.sin(T * 180) * 0.004 : 0;
      ph.group.position.set(-2.05 + jit, 0.485, 1.25);
      ph.group.rotation.set(-PI / 2, 0, 0.35 + jit * 3);
    } else if (st.where === 'hand') {
      const h = C.hermano;
      h.root.updateMatrixWorld(true);
      const hand = h.brazoDer.localToWorld(new THREE.Vector3(-0.15, -1.0, 0.1)); // punta de la mano
      const head = h.cabeza.getWorldPosition(new THREE.Vector3());
      ph.group.position.copy(hand);
      ph.group.lookAt(head);
    }
    ph.draw(st.state || 'off', T, st.t0 || 0);
    ph.light.intensity = st.where !== 'hidden' && st.state && st.state !== 'off' ? (st.where === 'table' ? 0.25 : 0.6) : 0;
    director.scene.fog.near = shot.index <= 3 ? 14 : 60;
  },
};
