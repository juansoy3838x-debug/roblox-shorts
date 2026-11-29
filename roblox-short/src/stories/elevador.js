// Historia: "La hermana del piso 16" (65.23 s). Edificio de departamentos: la sala del piso 16, el lobby,
// el elevador (con su tablero de botones), el pasillo del piso 13 y la escalera.
// Personajes del kit (kit_shorts_animados/2_modelos): hongo_copete (el niño), hongo_melena (la hermana),
// hongo_corto (el vecino) y hongo_chongo (la mamá), con sus caras clásicas. Colores naturales, poco brillo.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut } from '../config.js';
import { box, canvasTex, texMat, woodTex, rugTex, checkerTex, curtains, tableLamp } from '../props.js';
import { room, flat, paper, point, addL, windowPlane, triPrism, skyPlane, faceCam, still, sitAt, only, M, E, v3, head } from './gemelo.js';

const PI = Math.PI;
const END = 65.23;
const AP = [0, 0], LB = [40, 0], HL = [120, 0], SW = [160, 0], EX = [0, 300];
const A = (s, x, y, z) => [s[0] + x, y, s[1] + z];
const SETS = { apt: AP, lob: LB, hall: HL, stair: SW, ext: EX };
const SEAT = 0.45;

// ---------------------------------------------------------------- cabinas del elevador
// Marco local: origen en el centro de la puerta (a nivel del piso), +z hacia afuera; el interior va de z = 0 a z = -1.9.
const CABL = { o: [LB[0], LB[1] - 3.0], ry: 0 };           // detrás de la pared del fondo del lobby
const CABH = { o: [HL[0] - 1.5, HL[1] - 1.5], ry: PI / 2 }; // detrás de la pared izquierda del pasillo
const cab = (c, lx, y, lz) => { const s = Math.sin(c.ry), co = Math.cos(c.ry); return [c.o[0] + lx * co + lz * s, y, c.o[1] - lx * s + lz * co]; };
const putCab = (ch, c, lx, lz, flx, flz) => { const p = cab(c, lx, 0, lz), f = cab(c, flx, 0, flz); return ch.place(p[0], 0, p[2], f[0], f[2]); };
const BTN_Y = (r) => 0.72 + r * 0.07;                       // fila 0 = PB ... fila 8 = 15/16
const W16 = A(EX, -1.33, 49.6, 0);                          // ventana del piso 16 en la fachada

// ---------------------------------------------------------------- texturas
const texCache = new Map();
const cached = (k, make) => { if (!texCache.has(k)) texCache.set(k, make()); return texCache.get(k); };
/** Tablero de botones (dos columnas: impares a la izquierda, pares a la derecha; PB abajo al centro) con su pantallita. */
function panelTex(lit, floor) {
  return cached('panel|' + lit.join(',') + '|' + floor, () => canvasTex(128, 442, (g, w, h) => {
    g.fillStyle = '#b4b9bd'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(255,255,255,${0.04 + ((y * 7) % 5) * 0.012})`; g.fillRect(0, y, w, 1); }
    g.fillStyle = '#121416'; g.fillRect(22, 12, w - 44, 40);
    g.fillStyle = '#ffb547'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(floor, w / 2, 33);
    const btn = (label, x, row) => {
      const y = ((1.42 - BTN_Y(row)) / 0.76) * h, on = lit.includes(label);
      g.fillStyle = on ? '#ffcf7a' : '#e6e8ea'; g.beginPath(); g.arc(x, y, 13, 0, PI * 2); g.fill();
      g.lineWidth = 3; g.strokeStyle = on ? '#ff9a2e' : '#7d8286'; g.stroke();
      g.fillStyle = '#2a2c2e'; g.font = `bold ${label.length > 1 ? 12 : 14}px Arial`; g.fillText(label, x, y + 1);
    };
    btn('PB', 64, 0);
    for (let n = 1; n <= 16; n++) btn(String(n), n % 2 ? 38 : 90, Math.ceil(n / 2));
  }));
}
const displayTex = (floor) => cached('disp|' + floor, () => canvasTex(192, 72, (g, w, h) => {
  g.fillStyle = '#0d0e10'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffb547'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(floor, w / 2, h / 2 + 2);
}));
const signTex = (txt) => cached('sign|' + txt, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f1efe9'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3b3e42'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#2b2e32'; g.font = 'bold 150px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 8);
}));
const labelTex = (txt, bg, fg) => cached('lbl|' + txt, () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
}));
/** Vista de la ciudad desde la ventana del departamento (noche o día). */
function cityTex(night) {
  return canvasTex(512, 300, (g, w, h) => {
    const r = mulberry32(night ? 5 : 6);
    const sky = g.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, '#0b1426'); sky.addColorStop(1, '#2a3550'); } else { sky.addColorStop(0, '#8fb3d6'); sky.addColorStop(1, '#d7e3ea'); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2; k++) for (let x = -10; x < w; x += 26 + r() * 30) {
      const bw = 24 + r() * 40, bh = 60 + r() * (k ? 170 : 110), y = h - bh;
      g.fillStyle = night ? (k ? '#141b2b' : '#1c2436') : (k ? '#9aa6b0' : '#b8c1c8'); g.fillRect(x, y, bw, bh);
      for (let wy = y + 8; wy < h - 6; wy += 12) for (let wx = x + 5; wx < x + bw - 6; wx += 10) {
        if (night) { if (r() < 0.42) { g.fillStyle = r() < 0.7 ? '#f0c27a' : '#cfe0f0'; g.fillRect(wx, wy, 5, 6); } }
        else { g.fillStyle = 'rgba(70,90,110,0.45)'; g.fillRect(wx, wy, 5, 6); }
      }
    }
  });
}
/** Fachada: 6 columnas x 18 niveles (PB + 17 pisos). Devuelve el mapa base y el de ventanas encendidas. */
function facadeTex() {
  const C = 6, R = 18, cw = 64, rh = 64, r = mulberry32(31);
  const lit = []; for (let i = 0; i < R; i++) { lit.push([]); for (let j = 0; j < C; j++) lit[i].push(r() < 0.45); }
  lit[16][2] = true; // piso 16, la ventana de la familia
  const draw = (emis) => (g, w, h) => {
    g.fillStyle = emis ? '#000' : '#8d877d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const x = j * cw, y = h - (i + 1) * rh;
      if (!emis) { g.fillStyle = '#7b756b'; g.fillRect(x, y + rh - 6, cw, 6); }
      if (i === 0) { // planta baja: entrada iluminada al centro
        if (j === 2 || j === 3) { g.fillStyle = emis ? '#c99a52' : '#f2d9a6'; g.fillRect(x + 4, y + 10, cw - 8, rh - 10); }
        continue;
      }
      const on = lit[i][j], bright = i === 16 && j === 2;
      g.fillStyle = emis ? (on ? (bright ? '#ffdca0' : '#b88a4c') : '#000') : (on ? '#f3cf8e' : '#243041');
      g.fillRect(x + 12, y + 14, cw - 24, rh - 26);
      if (!emis) { g.strokeStyle = '#e7e2d8'; g.lineWidth = 3; g.strokeRect(x + 12, y + 14, cw - 24, rh - 26); g.beginPath(); g.moveTo(x + cw / 2, y + 14); g.lineTo(x + cw / 2, y + rh - 12); g.stroke(); }
    }
  };
  return { base: canvasTex(C * cw, R * rh, draw(false)), lit: canvasTex(C * cw, R * rh, draw(true)) };
}

// ---------------------------------------------------------------- escalera: recorrido (relativo al cubo de escalera)
const SP = [[0, 0, -3.5], [0, 0, -2.2], [0.755, 0, -1.6], [0.755, 0, -1.4], [0.755, 1.5, 1.4], [0.755, 1.5, 1.95], [-0.755, 1.5, 1.95], [-0.755, 1.5, 1.4],
  [-0.755, 3, -1.4], [-0.755, 3, -1.95], [0.755, 3, -1.95], [0.755, 3, -1.4], [0.755, 4.5, 1.4], [0.755, 4.5, 1.95], [-0.755, 4.5, 1.95], [-0.755, 4.5, 1.4], [-0.755, 6, -1.4], [-0.755, 6, -1.95]];
const SLOPE = new Set([3, 7, 11, 15]);
const SL = [0]; for (let i = 1; i < SP.length; i++) SL.push(SL[i - 1] + Math.hypot(SP[i][0] - SP[i - 1][0], SP[i][1] - SP[i - 1][1], SP[i][2] - SP[i - 1][2]));
function stairAt(s) {
  s = clamp(s, 0, SL[SL.length - 1]); let i = 0; while (i < SP.length - 2 && SL[i + 1] < s) i++;
  const f = (s - SL[i]) / (SL[i + 1] - SL[i] || 1), a = SP[i], b = SP[i + 1];
  return new THREE.Vector3(SW[0] + lerp(a[0], b[0], f), lerp(a[1], b[1], f) + (SLOPE.has(i) ? 0.075 : 0), SW[1] + lerp(a[2], b[2], f));
}
function onStairs(c, s, t, walk = true) {
  const p = stairAt(s), q = stairAt(s + 0.35), q0 = stairAt(s - 0.35);
  const dx = q.x - p.x || p.x - q0.x, dz = q.z - p.z || p.z - q0.z;
  c.place(p.x, p.y, p.z); c.root.rotation.y = Math.atan2(dx, dz);
  if (walk) c.pose('walk', t);
  return c;
}
const SIS_L1 = A(SW, -0.3, 3.0, -1.95);   // donde ella se detiene (descanso del piso de arriba)
const BOY_S = 9.8;                        // donde él se queda parado (a media escalera)

// ---------------------------------------------------------------- construcción
function buildCabin(scene, W, c, set, key) {
  const g = new THREE.Group(); g.position.set(c.o[0], 0, c.o[1]); g.rotation.y = c.ry; scene.add(g);
  const steel = M('#c6cacd', { metalness: 0.3, roughness: 0.42 }), dark = M('#62676b', { metalness: 0.4, roughness: 0.4 });
  const wd = 2.0, dp = 1.9, h = 2.5;
  box(g, M('#4d5154', { roughness: 0.9 }), wd, 0.05, dp, 0, 0.0, -dp / 2, { cast: false });
  box(g, steel, wd, h, 0.06, 0, h / 2, -dp, { cast: false });
  for (const sx of [-1, 1]) box(g, steel, 0.06, h, dp, (sx * wd) / 2, h / 2, -dp / 2, { cast: false });
  box(g, M('#dfe1e2'), wd, 0.06, dp, 0, h, -dp / 2, { cast: false });
  box(g, E('#fff4df', 0.85), 1.2, 0.02, 0.9, 0, h - 0.035, -dp / 2, { cast: false });
  box(g, dark, 1.8, 0.04, 0.05, 0, 0.92, -dp + 0.07);
  for (const sx of [-1, 1]) box(g, dark, 0.05, 0.04, 1.05, sx * 0.94, 0.92, -1.275);
  box(g, M('#9aa0a5', { metalness: 0.45, roughness: 0.22 }), 1.3, 1.25, 0.01, 0, 1.55, -dp + 0.036, { cast: false });
  // puertas (corren hacia dentro del muro)
  const doorM = M('#b7bcc0', { metalness: 0.35, roughness: 0.35 });
  const doors = [-1, 1].map((sx) => box(g, doorM, 0.6, 2.2, 0.04, sx * 0.3, 1.1, 0));
  // marco y pantalla de afuera, botón de llamada
  const trim = M('#9ea3a7', { metalness: 0.4, roughness: 0.35 });
  for (const sx of [-1, 1]) box(g, trim, 0.08, 2.3, 0.04, sx * 0.64, 1.15, 0.085);
  box(g, trim, 1.36, 0.08, 0.04, 0, 2.27, 0.085);
  const dOut = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.135), new THREE.MeshBasicMaterial({ map: displayTex('PB'), color: '#d8d8d8' })); dOut.position.set(0, 2.45, 0.09); g.add(dOut);
  box(g, trim, 0.1, 0.18, 0.02, -0.85, 1.0, 0.085);
  const call = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), new THREE.MeshStandardMaterial({ color: '#e6e8ea', emissive: '#ff9a2e', emissiveIntensity: 0 }));
  call.rotation.x = PI / 2; call.position.set(-0.85, 1.0, 0.1); g.add(call);
  // pantalla de adentro y tablero
  const dIn = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.135), new THREE.MeshBasicMaterial({ map: displayTex('PB'), color: '#d8d8d8' })); dIn.position.set(0, 2.32, -0.09); dIn.rotation.y = PI; g.add(dIn);
  box(g, dark, 0.016, 0.8, 0.26, 0.958, 1.04, -0.45, { cast: false });
  const pm = new THREE.MeshStandardMaterial({ map: panelTex([], 'PB'), roughness: 0.45, metalness: 0.15, emissive: '#ffffff', emissiveMap: panelTex([], 'PB'), emissiveIntensity: 0.22 });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.76), pm); panel.position.set(0.948, 1.04, -0.45); panel.rotation.y = -PI / 2; g.add(panel);
  const light = new THREE.PointLight('#fff2dc', 0, 5, 1.4); light.position.set(0, 2.25, -0.95); g.add(light); addL(W, set, light, 3.2, 3.2);
  W.cabs[key] = { g, doors, dOut, dIn, panel, call, light };
}

function build(scene) {
  const W = { colliders: [], lights: [], skies: [], cabs: {} };
  const rnd = mulberry32(23);
  W.skyDay = skyPlane(false); W.skyNight = skyPlane(true);
  W.bgDay = new THREE.Color('#b7c6d2'); W.bgNight = new THREE.Color('#0b1222');
  scene.background = W.bgDay.clone(); scene.fog = new THREE.Fog('#b7c6d2', 70, 220);
  W.hemi = new THREE.HemisphereLight('#f2eee6', '#7f7262', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff3e0', 1.6); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -30, right: 30, top: 60, bottom: -10, near: 1, far: 140 }); W.sun.shadow.bias = -0.0005; W.sun.shadow.normalBias = 0.04;
  scene.add(W.sun, W.sun.target);
  box(scene, M('#5d5a55', { roughness: 1 }), 400, 0.2, 120, 100, -0.12, 0, { cast: false });
  W.cityN = cityTex(true); W.cityD = cityTex(false);

  // ================= DEPARTAMENTO (piso 16)
  { const [ox, oz] = AP;
    room(scene, W, AP, 6, 5, 2.7, paper('#dcd5c6', '#cfc6b3'), flat('#8c8f8b'), { back: [{ a: ox - 1.1, b: ox + 1.1, y0: 0.9, y1: 2.2 }], right: [{ a: oz + 0.9, b: oz + 1.9, y0: 0, y1: 2.1 }] }, texMat(woodTex('#8f6c4a', 31), 4, 3));
    W.aptWin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ map: W.cityN, color: '#cfcfcf' })); W.aptWin.position.set(ox, 1.55, oz - 2.62); scene.add(W.aptWin);
    box(scene, M('#e8e4dc'), 2.3, 0.06, 0.2, ox, 0.88, oz - 2.45); for (const sx of [-1, 0, 1]) box(scene, M('#e8e4dc'), 0.05, 1.3, 0.05, ox + sx * 1.1, 1.55, oz - 2.5);
    curtains(scene, ox, 1.6, oz - 2.36, 0, 2.2, 1.6, '#7f8c6a');
    const sofa = M('#5f6f86', { roughness: 0.95 }); box(scene, sofa, 0.9, 0.42, 2.1, ox - 2.45, 0.22, oz + 0.6); box(scene, sofa, 0.22, 0.6, 2.1, ox - 2.85, 0.72, oz + 0.6); for (const sz of [-1, 1]) box(scene, sofa, 0.9, 0.62, 0.22, ox - 2.45, 0.31, oz + 0.6 + sz * 1.12);
    box(scene, M('#5e4330', { roughness: 0.5 }), 0.6, 0.06, 1.0, ox - 1.45, 0.42, oz + 0.6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, M('#4e3726'), 0.05, 0.4, 0.05, ox - 1.45 + sx * 0.25, 0.2, oz + 0.6 + sz * 0.42);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshStandardMaterial({ map: rugTex('#8a6f5a', '#5a463a', '#c8b394'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(ox - 0.9, 0.035, oz + 0.3); scene.add(rug);
    box(scene, M('#4a3a2c', { roughness: 0.6 }), 0.45, 0.5, 1.6, ox + 2.7, 0.25, oz - 0.2); W.tv = box(scene, new THREE.MeshStandardMaterial({ color: '#15181c', emissive: '#4a6a9a', emissiveIntensity: 0, roughness: 0.3 }), 0.08, 0.7, 1.2, ox + 2.75, 0.95, oz - 0.2);
    W.aptLamp = tableLamp(scene, ox - 2.55, 0.55, oz - 1.95); box(scene, M('#5e4330'), 0.42, 0.55, 0.42, ox - 2.55, 0.275, oz - 1.95); addL(W, 'apt', W.aptLamp.light, 0, 2.4);
    box(scene, M('#3b2a1e'), 0.7, 0.5, 0.03, ox + 1.9, 1.7, oz - 2.44); box(scene, M('#a9b7a0'), 0.62, 0.42, 0.01, ox + 1.9, 1.7, oz - 2.425, { cast: false });
    box(scene, M('#6b4a30'), 0.06, 2.05, 0.95, ox + 2.95, 1.03, oz + 1.4); // puerta de entrada
    point(scene, W, 'apt', ox, 2.45, oz, '#fff1dc', 3.0, 5.5, 9, true);
    point(scene, W, 'apt', ox, 1.8, oz - 1.9, '#cfdcf0', 3.5, 0.6, 5);
    W.aptSun = new THREE.SpotLight('#fff1dc', 0, 12, 0.6, 0.7, 1.2); W.aptSun.position.set(ox + 0.6, 3.2, oz - 4.2); W.aptSun.target.position.set(ox, 0.5, oz); W.aptSun.castShadow = true; W.aptSun.shadow.mapSize.set(1024, 1024); scene.add(W.aptSun, W.aptSun.target); addL(W, 'apt', W.aptSun, 30, 0);
  }

  // ================= LOBBY (planta baja)
  { const [ox, oz] = LB;
    room(scene, W, LB, 7, 6, 3.2, paper('#d8d0c0', '#c9bfac', 'plain'), flat('#8c8f8b'), { back: [{ a: ox - 0.6, b: ox + 0.6, y0: 0, y1: 2.2 }], front: [{ a: ox - 1.1, b: ox + 1.1, y0: 0, y1: 2.5 }] }, texMat(checkerTex('#e6e1d6', '#8f8574'), 7, 6));
    buildCabin(scene, W, CABL, 'lob', 'L');
    box(scene, M('#1a2233'), 3.0, 2.8, 0.1, ox, 1.4, oz + 4.2, { cast: false }); // la calle de noche, afuera
    box(scene, E('#e8c58a', 0.8), 0.25, 0.25, 0.1, ox + 1.2, 2.3, oz + 4.1, { cast: false });
    const glass = new THREE.MeshStandardMaterial({ color: '#cfe0e8', transparent: true, opacity: 0.18, roughness: 0.05 });
    for (const sx of [-1, 1]) { box(scene, glass, 1.05, 2.4, 0.03, ox + sx * 0.55, 1.2, oz + 3.0, { cast: false }); box(scene, M('#4a4d50', { metalness: 0.4 }), 0.05, 2.45, 0.06, ox + sx * 1.08, 1.22, oz + 3.0); }
    box(scene, M('#4a4d50', { metalness: 0.4 }), 2.2, 0.06, 0.06, ox, 2.45, oz + 3.0);
    const mail = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#8f9396'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#b9bdc0'; g.fillRect(6 + i * 41, 6 + j * 46, 36, 40); g.fillStyle = '#5a5e62'; g.fillRect(14 + i * 41, 20 + j * 46, 20, 4); } });
    const mb = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: mail, roughness: 0.5, metalness: 0.2 })); mb.position.set(ox - 3.42, 1.4, oz - 0.6); mb.rotation.y = PI / 2; scene.add(mb);
    box(scene, M('#6a5642'), 1.6, 0.45, 0.45, ox + 3.2, 0.225, oz + 0.4);
    for (const [x, z] of [[-3.0, -2.5], [3.0, -2.5], [-3.0, 2.5]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.45, 16), M('#8a5a3a')); pot.position.set(ox + x, 0.225, oz + z); scene.add(pot); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), M(['#4f7a45', '#5d8a4f', '#466e3e'][k % 3], { flatShading: true })); l.position.set(ox + x + (rnd() - 0.5) * 0.25, 0.7 + k * 0.18, oz + z + (rnd() - 0.5) * 0.25); scene.add(l); } }
    for (const z of [-1.5, 1.5]) box(scene, E('#fff4e0', 0.8), 1.4, 0.03, 0.5, ox, 3.16, oz + z, { cast: false });
    point(scene, W, 'lob', ox, 2.9, oz - 1.4, '#fff1dc', 4, 4, 9, true); point(scene, W, 'lob', ox, 2.9, oz + 1.5, '#fff1dc', 4, 4, 9);
  }

  // ================= PASILLO (pisos 13 y 16)
  { const [ox, oz] = HL;
    room(scene, W, HL, 3, 9, 2.6, paper('#d9d3c4', '#cbc3b1', 'plain'), flat('#8c8f8b'), { left: [{ a: oz - 2.1, b: oz - 0.9, y0: 0, y1: 2.2 }], front: [{ a: ox - 0.5, b: ox + 0.5, y0: 0, y1: 2.1 }], back: [{ a: ox - 0.6, b: ox + 0.6, y0: 1.0, y1: 2.0 }] }, texMat(checkerTex('#d9d2c4', '#b7ae9c'), 3, 9));
    buildCabin(scene, W, CABH, 'hall', 'H');
    windowPlane(scene, W, ox, 1.5, oz - 4.62, 1.4, 1.2, 0, 'hall');
    const run = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 8.4), new THREE.MeshStandardMaterial({ map: rugTex('#6e4a44', '#4a302c', '#b08a6a'), roughness: 1 })); run.rotation.x = -PI / 2; run.position.set(ox, 0.035, oz); scene.add(run);
    W.floorSign = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: signTex('13'), roughness: 0.6 })); W.floorSign.position.set(ox - 1.41, 1.6, oz - 2.8); W.floorSign.rotation.y = PI / 2; scene.add(W.floorSign);
    // puertas de departamentos (pared derecha)
    for (const z of [-2.8, 0.6, 3.0]) { box(scene, M('#7a5638', { roughness: 0.6 }), 0.05, 2.05, 0.95, ox + 1.42, 1.03, oz + z); box(scene, M('#c9a85a', { metalness: 0.6, roughness: 0.3 }), 0.04, 0.05, 0.12, ox + 1.38, 1.0, oz + z - 0.32); box(scene, M('#e3dccd'), 0.02, 0.1, 0.2, ox + 1.4, 1.65, oz + z); }
    // puerta de la escalera (al fondo) con letrero y salida verde
    W.stairDoor = new THREE.Group(); W.stairDoor.position.set(ox - 0.5, 0, oz + 4.48); scene.add(W.stairDoor); box(W.stairDoor, M('#8e9599', { metalness: 0.3, roughness: 0.5 }), 1.0, 2.08, 0.05, 0.5, 1.04, 0); box(W.stairDoor, M('#c9cdd0', { metalness: 0.5 }), 0.5, 0.05, 0.06, 0.5, 1.0, -0.05);
    box(scene, M('#55595c', { roughness: 0.9 }), 1.4, 2.5, 1.6, ox, 1.25, oz + 5.45, { cast: false }); // cubo de escalera (oscuro) detrás de la puerta
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: labelTex('ESCALERAS', '#2f6b4a', '#f2f2ea'), roughness: 0.5 })); sl.position.set(ox, 2.3, oz + 4.41); sl.rotation.y = PI; scene.add(sl);
    // la planta grande donde se esconde el niño
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.55, 18), M('#9a6a44')); pot.position.set(ox + 1.05, 0.275, oz - 0.45); pot.castShadow = true; scene.add(pot);
    for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26 + rnd() * 0.08, 0), M(['#4f7a45', '#5d8a4f', '#466e3e'][k % 3], { flatShading: true })); const a = k * 2.4; l.position.set(ox + 1.05 + Math.cos(a) * 0.2, 0.75 + (k % 4) * 0.2, oz - 0.45 + Math.sin(a) * 0.22); l.castShadow = true; scene.add(l); }
    for (const z of [-2.8, 0, 2.8]) { box(scene, E('#fff4e0', 0.8), 0.5, 0.03, 0.5, ox, 2.57, oz + z, { cast: false }); point(scene, W, 'hall', ox, 2.35, oz + z, '#fff1dc', 2.2, 2.8, 6); }
  }

  // ================= ESCALERA (cubo con dos tramos por piso)
  { const [ox, oz] = SW, conc = M('#b9b6ae', { roughness: 0.95 }), conc2 = M('#a7a49c', { roughness: 0.95 }), rail = M('#4f5458', { metalness: 0.4, roughness: 0.4 });
    room(scene, W, SW, 2.9, 5.2, 7.2, flat('#c9c7bd'), flat('#8c8f8b'), { back: [{ a: ox - 0.5, b: ox + 0.5, y0: 0, y1: 2.1 }, { a: ox - 0.5, b: ox + 0.5, y0: 3.0, y1: 5.1 }] }, conc2, '#d9d7cf');
    box(scene, conc, 0.12, 7.2, 2.8, ox, 3.6, oz); // muro central entre tramos
    const flight = (x0, y0, dir) => { // dir +1: sube hacia +z; -1: sube hacia -z
      for (let i = 0; i < 10; i++) { const top = y0 + 0.15 * (i + 1), z = oz + dir * (-1.4 + 0.28 * (i + 0.5)); box(scene, i % 2 ? conc : conc2, 1.39, 0.35, 0.28, ox + x0, top - 0.175, z); }
      const len = Math.hypot(2.8, 1.5), ang = Math.atan2(1.5, 2.8), sx = x0 > 0 ? 1.4 : -1.4;
      const r = box(scene, rail, 0.05, 0.05, len, ox + sx, y0 + 0.75 + 0.9, oz); r.rotation.x = -dir * ang;
    };
    for (const [x0, y0, dir] of [[0.755, 0, 1], [-0.755, 1.5, -1], [0.755, 3, 1], [-0.755, 4.5, -1]]) flight(x0, y0, dir);
    for (const y of [1.5, 4.5]) box(scene, conc2, 2.9, 0.25, 1.2, ox, y - 0.125, oz + 2.0);
    for (const y of [3.0, 6.0]) box(scene, conc2, 2.9, 0.25, 1.2, ox, y - 0.125, oz - 2.0);
    // puertas: piso 13 (se abre) y piso de arriba (cerrada)
    W.swDoor = new THREE.Group(); W.swDoor.position.set(ox + 0.5, 0, oz - 2.56); scene.add(W.swDoor); box(W.swDoor, M('#8e9599', { metalness: 0.3, roughness: 0.5 }), 1.0, 2.08, 0.05, -0.5, 1.04, 0);
    box(scene, M('#8e9599', { metalness: 0.3, roughness: 0.5 }), 1.0, 2.08, 0.05, ox, 4.04, oz - 2.56);
    box(scene, M('#4a4c4e', { roughness: 0.9 }), 1.4, 2.4, 1.4, ox, 1.2, oz - 3.4, { cast: false }); // pasillo detrás de la puerta
    const s13 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshStandardMaterial({ map: signTex('13'), roughness: 0.6 })); s13.position.set(ox + 0.85, 1.6, oz - 2.51); scene.add(s13);
    // lámparas de tubo en cada descanso
    W.stairLamps = [];
    for (const [x, y, z, ry] of [[0, 2.4, -2.5, 0], [0, 3.6, 2.5, PI], [0, 5.4, -2.5, 0], [0, 6.6, 2.5, PI]]) {
      const tube = box(scene, new THREE.MeshStandardMaterial({ color: '#f4f6ee', emissive: '#eef3e2', emissiveIntensity: 0.9 }), 0.9, 0.06, 0.08, ox + x, y, oz + z, { cast: false }); tube.rotation.y = ry;
      const l = new THREE.PointLight('#eef2e0', 0, 7, 1.4); l.position.set(ox + x, y - 0.2, oz + z * 0.9); scene.add(l); W.stairLamps.push({ tube, l });
    }
  }

  // ================= EL EDIFICIO (afuera, de noche)
  { const [ox, oz] = EX; const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
    box(g, M('#3b4048', { roughness: 1 }), 200, 0.06, 200, 0, 0, 0, { cast: false });
    box(g, M('#2c3036', { roughness: 0.9 }), 200, 0.07, 9, 0, 0.0, 14, { cast: false });
    for (let x = -60; x < 60; x += 4) box(g, M('#c9c3a8'), 1.8, 0.075, 0.15, x, 0.0, 14, { cast: false });
    box(g, M('#77736c', { roughness: 1 }), 200, 0.15, 3.5, 0, 0.075, 8.0, { cast: false });
    const f = facadeTex();
    const fm = new THREE.MeshStandardMaterial({ map: f.base, emissive: '#ffffff', emissiveMap: f.lit, emissiveIntensity: 1.0, roughness: 0.9 });
    const sm = new THREE.MeshStandardMaterial({ map: f.base, emissive: '#ffffff', emissiveMap: f.lit, emissiveIntensity: 0.6, roughness: 0.9 });
    const bld = new THREE.Mesh(new THREE.BoxGeometry(16, 54, 12), [sm, sm, M('#6d6962'), M('#6d6962'), fm, sm]); bld.position.set(0, 27, -6); bld.castShadow = bld.receiveShadow = true; g.add(bld);
    box(g, M('#5c5852'), 16.4, 0.8, 12.4, 0, 54.4, -6);
    box(g, M('#4a4d50', { metalness: 0.3 }), 5, 0.2, 2.2, 0, 3.2, 1.1);
    for (const [x, hgt, w] of [[-20, 18, 10], [21, 24, 11], [-34, 12, 9], [35, 15, 10]]) {
      const t = canvasTex(128, 256, (gg, w2, h2) => { const r = mulberry32(x + 99); gg.fillStyle = '#6f6a63'; gg.fillRect(0, 0, w2, h2); for (let y = 8; y < h2; y += 22) for (let xx = 8; xx < w2 - 10; xx += 24) { gg.fillStyle = r() < 0.4 ? '#e6bf7c' : '#1f2734'; gg.fillRect(xx, y, 12, 12); } });
      const mm = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.9 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 10), mm); b.position.set(x, hgt / 2, -6); g.add(b);
    }
    for (const x of [-9, 9]) { box(g, M('#2f3236'), 0.15, 5, 0.15, x, 2.5, 9.6); box(g, E('#ffd79a', 1.2), 0.5, 0.15, 0.3, x, 5.0, 9.4); point(scene, W, 'ext', ox + x, 4.7, oz + 9.2, '#ffd08a', 0, 9, 16); }
    for (const [x, z, s] of [[-13, 9, 1.6], [12, 9.5, 1.8], [-5, 10, 1.2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.6, 8), M('#4a3a2a')); t.position.set(x, 1.3, z); g.add(t); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (1 - k * 0.2), 0), M(['#33492c', '#3b5332', '#2f4428'][k], { flatShading: true })); c.position.set(x + (k - 1) * 0.3, 2.8 + k * 0.7, z); g.add(c); } }
    W.moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16), new THREE.MeshBasicMaterial({ color: '#d9d6c8', fog: false })); W.moon.position.set(ox + 26, 62, oz - 70); scene.add(W.moon);
    const sp = []; for (let i = 0; i < 260; i++) { const a = rnd() * PI - PI / 2, e = 0.1 + rnd() * 1.3; sp.push(Math.sin(a) * 140, Math.sin(e) * 140, -Math.cos(a) * Math.cos(e) * 140); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8d8d0', size: 0.45, fog: false })); W.stars.position.set(ox, 0, oz); scene.add(W.stars);
  }
  return W;
}

// ---------------------------------------------------------------- reparto (modelos del kit)
const cast = [
  { name: 'hermano', height: 1.4, skin: '#ecc9a8', shirt: '#d9b84a', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#d0662e', hairStyle: 'hongo_copete' },
  { name: 'hermana', height: 1.05, skin: '#ecc9a8', shirt: '#a9676a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#6e4a30', hairStyle: 'hongo_largo' },
  { name: 'vecino', height: 1.8, skin: '#e9c6a4', shirt: '#6f86a6', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#5a3a26', hairStyle: 'hongo' },
  { name: 'mama', height: 1.7, skin: '#ecc9a8', shirt: '#9fb3c4', pants: '#4b4f63', shoes: '#3a2a22', hair: '#7a5236', hairStyle: 'hongo_chongo' },
];
const ALL = cast.map((c) => c.name);

// ---------------------------------------------------------------- puesta en escena
const DAY = (set) => ({ set, night: 0 }), NIGHT = (set) => ({ set, night: 1 });
const SEPIA = () => 0.8;
const cabCam = (c, a, b, la, lb, fov) => still(cab(c, ...a), cab(c, ...la), cab(c, ...b), cab(c, ...lb), fov);
const countUp = (u, a, b, n0, n1) => { const n = Math.round(lerp(n0, n1, clamp((u - a) / (b - a)))); return n <= 0 ? 'PB' : String(n); };
const boyStairs = (C, t, o = {}) => { const b = onStairs(C.hermano, BOY_S, t, false); b.lookUp(o.look ?? 0.3); b.expression = o.expr ?? 'neutral'; return b; };
const sisLanding = (C, yaw = PI) => { const s = C.hermana.place(SIS_L1[0], SIS_L1[1], SIS_L1[2]); s.root.rotation.y = yaw; s.expression = 'neutral'; return s; };
const SIS_YAW = 2 * PI + Math.atan2(SW[0] - 0.755 - SIS_L1[0], stairAt(BOY_S).z - SIS_L1[2]); // mirando hacia él

const T = [0, 3.39, 6.63, 8.76, 10.45, 12.9, 14.55, 16.27, 19.4, 21.79, 24.97, 26.39, 27.95, 31.8, 35.36, 37.9, 39.35, 41.26, 42.74, 44.79, 47.66, 49.22, 51.96, 54.17, 55.87, 58.05, 59.83, 62.14];

const SHOTS = [
  { word: 'Un niño vivía con su familia en el piso dieciséis de un edificio', subject: W16, desc: 'El edificio de noche; la cámara sube hasta la ventana del piso 16',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT('ext')); },
    cam: still(A(EX, 14, 3.0, 62), A(EX, 0, 24, -6), A(EX, 2.6, 47.2, 14), W16, 42) },
  { word: 'pero su hermana menor tenía una costumbre bastante extraña', subject: 'hermana', desc: 'En la sala: la hermanita junto a la ventana; él la mira; mamá en el sillón',
    setup({ C, P }) { only(C, ['hermana', 'mama']); Object.assign(P, NIGHT('apt'));
      const h = C.hermana.place(AP[0] - 0.1, 0, AP[1] - 1.75, AP[0] + 0.9, AP[1] + 1.2); h.expression = 'neutral'; h.forceBlink = false;
      const b = C.hermano.place(AP[0] - 1.05, 0, AP[1] - 0.45, AP[0] - 0.1, AP[1] - 1.75); b.expression = 'neutral';
      const m = sitAt(C.mama, AP[0] - 2.4, SEAT, AP[1] + 0.6, AP[0] + 3, AP[1] + 0.2); m.brazos(-0.3, -0.3); m.expression = 'classic'; P.tv = 1; },
    cam: still(A(AP, 0.35, 1.25, 0.75), A(AP, -0.1, 0.8, -1.75), A(AP, 0.28, 1.18, 0.35), A(AP, -0.1, 0.82, -1.75), 46) },
  { word: 'Todas las noches, cuando regresaba a casa,', subject: 'hermana', desc: 'Lobby de noche: ella entra con su mochila y camina al elevador',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('lob')); P.backpack = true; P.floorL = 'PB';
      const c = C.hermana.place(LB[0] - 0.15, 0, LB[1] + lerp(2.4, 0.1, u), LB[0] - 0.15, LB[1] - 5); c.pose('walk', t); c.expression = 'neutral'; },
    cam: still(A(LB, 1.5, 1.25, -2.2), A(LB, -0.1, 0.65, 1.6), A(LB, 1.3, 1.2, -2.0), A(LB, -0.1, 0.65, 0.6), 46) },
  { word: 'si había alguien más en el elevador,', subject: cab(CABL, 0, 1.0, -1.0), desc: 'Desde el lobby: ella y un vecino dentro del elevador; las puertas se cierran',
    setup({ C, P, u }) { only(C, ['hermana', 'vecino']); Object.assign(P, NIGHT('lob')); P.backpack = true; P.floorL = 'PB'; P.doorsL = 1 - easeInOut(clamp((u - 0.62) / 0.38));
      const v = putCab(C.vecino, CABL, 0.42, -1.25, 0.42, 5); v.expression = 'classic';
      const h = putCab(C.hermana, CABL, -0.32, -0.7, -0.32, 5); h.expression = 'neutral'; h.turnHead(0.35); h.lookUp(0.2); },
    cam: still(A(LB, 0.15, 1.3, -0.3), A(LB, 0, 1.0, -3.9), A(LB, 0.1, 1.28, -0.7), A(LB, 0, 1.0, -3.9), 46) },
  { word: 'subía directamente hasta el piso dieciséis.', subject: cab(CABL, 0.95, 1.22, -0.42), desc: 'El vecino aprieta el 16; el número sube hasta 16',
    setup({ C, P, u }) { only(C, ['hermana', 'vecino']); Object.assign(P, NIGHT('lob')); P.doorsL = 0; P.backpack = true;
      const v = putCab(C.vecino, CABL, 0.3, -0.925, 5, -0.925); v.expression = 'classic'; // el 16 ya lo apretó él (brazo abajo: no tapa el tablero)
      P.lit = ['16']; P.floorIn = countUp(u, 0.05, 0.92, 0, 16);
      const h = putCab(C.hermana, CABL, -0.55, -1.35, 0.3, -0.925); h.lookUp(0.35); h.expression = 'neutral'; },
    cam: cabCam(CABL, [0.4, 1.25, -0.08], [0.45, 1.22, -0.1], [0.95, 1.08, -0.45], [0.95, 1.1, -0.45], 54) },
  { word: 'Sin embargo, cuando estaba sola,', subject: 'hermana', desc: 'Sola en el elevador, chiquita',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, NIGHT('lob')); P.doorsL = 0; P.backpack = true; P.lit = ['13']; P.floorIn = countUp(u, 0, 1, 3, 9); P.cabDim = 0.7;
      const h = putCab(C.hermana, CABL, -0.15, -1.05, -0.15, 5); h.expression = 'neutral'; h.forceBlink = false; },
    cam: cabCam(CABL, [0.75, 1.85, -0.15], [0.7, 1.75, -0.25], [-0.15, 0.7, -1.05], [-0.15, 0.72, -1.05], 54) },
  { word: 'siempre bajaba en el piso trece y', subject: cab(CABH, 0, 1.0, 0), desc: 'Pasillo del piso 13: se abren las puertas y ella sale',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.sign = '13'; P.floorH = '13'; P.backpack = true; P.doorsH = easeOut(clamp(u / 0.3));
      const k = clamp((u - 0.25) / 0.75); const h = putCab(C.hermana, CABH, 0, lerp(-0.9, 0.75, k), 0, 5); if (k > 0 && k < 1) h.pose('walk', t); h.expression = 'neutral'; },
    cam: still(A(HL, 1.15, 1.45, 0.4), A(HL, -1.4, 1.1, -1.9), A(HL, 1.05, 1.4, 0.2), A(HL, -1.4, 1.05, -1.9), 46) },
  { word: 'después utilizaba las escaleras para llegar a su departamento.', subject: 'hermana', desc: 'Escalera: ella sube sola',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; onStairs(C.hermana, lerp(2.6, 4.9, u), t).expression = 'neutral'; },
    cam: still(A(SW, 0.55, 3.15, 2.45), A(SW, 0.75, 0.9, -0.6), A(SW, 0.6, 3.05, 2.4), A(SW, 0.75, 1.3, 0.2), 48) },
  { word: 'Lo más extraño era que, cuando tenía que bajar,', subject: 'hermana', desc: 'Mañana, piso 16: llama al elevador',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, DAY('hall')); P.sign = '16'; P.floorH = countUp(u, 0, 1, 8, 15); P.backpack = true;
      const k = easeInOut(clamp((u - 0.2) / 0.35)); const h = C.hermana.place(HL[0] - 1.06, 0, HL[1] - 0.35, HL[0] - 5, HL[1] - 0.35); h.brazos(-2.06 * k, 0); h.expression = 'classic'; P.call = u > 0.5; },
    cam: still(A(HL, -0.7, 1.15, 1.15), A(HL, -1.25, 0.95, -0.45), A(HL, -0.75, 1.12, 0.95), A(HL, -1.25, 0.95, -0.45), 46) },
  { word: 'siempre tomaba el elevador directamente hasta la planta baja.', subject: cab(CABL, 0.95, 0.9, -0.5), desc: 'Aprieta PB (el botón de abajo) y el número baja',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, DAY('lob')); P.doorsL = 0; P.backpack = true; P.lit = u > 0.28 ? ['PB'] : []; P.floorIn = countUp(u, 0.35, 0.97, 16, 0);
      const k = easeInOut(clamp(u / 0.28) - clamp((u - 0.45) / 0.25)); const h = putCab(C.hermana, CABL, 0.59, -0.753, 5, -0.753); h.brazos(-1.35 * k, 0); h.expression = 'classic'; },
    cam: cabCam(CABL, [0.05, 1.25, -0.12], [0.15, 1.2, -0.17], [0.95, 0.95, -0.55], [0.95, 0.95, -0.55], 44) },
  { word: 'Cuando su hermano descubrió esto,', subject: 'hermana', desc: 'Piso 16: él la ve salir de la escalera',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.sign = '16'; P.floorH = 'PB'; P.backpack = true; P.stairDoor = easeOut(clamp(u / 0.35)) * 1.3;
      const s = C.hermana.place(HL[0] - 0.1, 0, HL[1] + lerp(4.3, 3.1, clamp((u - 0.15) / 0.85)), HL[0] - 0.1, HL[1] - 5); if (u > 0.15) s.pose('walk', t); s.expression = 'neutral';
      const b = C.hermano.place(HL[0] + 0.95, 0, HL[1] + 0.85, HL[0] - 0.1, HL[1] + 4); b.expression = 'neutral'; },
    cam: still(A(HL, 0.55, 1.6, -1.6), A(HL, 0.45, 1.0, 3.5), A(HL, 0.55, 1.58, -1.4), A(HL, 0.4, 1.0, 3.4), 44) },
  { word: 'se quedó muy confundido.', subject: 'hermano', desc: 'Él, confundido, se rasca la cabeza',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.sign = '16';
      const b = C.hermano.place(HL[0] + 0.95, 0, HL[1] + 0.85, HL[0] - 0.1, HL[1] + 4); b.expression = 'neutral'; const k = easeInOut(clamp(u / 0.4)); b.brazos(0, -2.75 * k); b.turnHead(0.18 * k); b.lookDown(0.1); },
    cam: faceCam('hermano', { dist: 1.3, dist1: 1.15, side: 0.25, up: 0.06, fov: 40 }) },
  { word: 'Le preguntó por qué no subía directamente hasta el piso dieciséis cuando estaba sola.', subject: [AP[0] - 0.25, 0.9, AP[1] - 0.95], desc: 'En la sala, él le pregunta; ella lo escucha',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('apt'));
      const b = C.hermano.place(AP[0] - 0.45, 0, AP[1] - 0.75, AP[0] + 0.9, AP[1] - 0.35); b.expression = 'neutral'; b.brazos(-0.45 + Math.sin(t * 5) * 0.25, -0.35 - Math.sin(t * 4 + 1) * 0.25); b.turnHead(Math.sin(t * 2) * 0.1);
      const s = C.hermana.place(AP[0] + 0.25, 0, AP[1] - 1.35, AP[0] - 0.05, AP[1] + 0.3); s.expression = 'neutral'; s.lookUp(0.25); s.turnHead(-0.35); },
    cam: still(A(AP, 1.9, 1.35, 1.6), A(AP, -0.1, 0.9, -1.05), A(AP, 1.7, 1.3, 1.35), A(AP, -0.1, 0.9, -1.05), 44) },
  { word: 'Pero su hermana simplemente guardó silencio y se negó a responder.', subject: 'hermana', desc: 'Ella guarda silencio, baja la mirada y se voltea',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('apt'));
      const s = C.hermana.place(AP[0] + 0.3, 0, AP[1] - 1.35, AP[0] - 0.8, AP[1] - 0.6); const y0 = s.root.rotation.y; s.expression = 'neutral'; s.forceBlink = false;
      const a = clamp((u - 0.35) / 0.25), b = easeInOut(clamp((u - 0.6) / 0.3));
      s.lookUp(0.25 - 0.55 * a); s.turnHead(-0.6 * a * (1 - b)); s.root.rotation.y = y0 + 2.3 * b; if (b > 0.2) s.pose('walk', t, 0.6); },
    cam: still(A(AP, -0.55, 1.22, -0.75), A(AP, 0.3, 0.9, -1.35), A(AP, -0.42, 1.18, -0.85), A(AP, 0.3, 0.88, -1.35), 38) },
  { word: 'Al día siguiente, el niño decidió investigar.', subject: 'hermano', desc: 'Al día siguiente, decidido',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, DAY('apt')); const b = C.hermano.place(AP[0] + 0.15, 0, AP[1] - 1.7, AP[0] + 0.15, AP[1] + 5); b.expression = 'determined'; const k = easeOut(clamp((u - 0.35) / 0.25)); b.brazos(0, -1.5 * k); },
    cam: still(A(AP, 0.55, 1.3, 0.2), A(AP, 0.15, 1.15, -1.7), A(AP, 0.4, 1.27, -0.35), A(AP, 0.15, 1.2, -1.7), 42) },
  { word: 'Se escondió en el piso trece y', subject: 'hermano', desc: 'Piso 13: se esconde detrás de la planta',
    setup({ C, P }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.sign = '13'; P.floorH = '5';
      const b = C.hermano.place(HL[0] + 1.2, 0, HL[1] + 0.05, HL[0] - 1.5, HL[1] - 1.5); b.pose('kneel'); b.lookUp(0.35); b.expression = 'determined'; },
    cam: still(A(HL, 0.15, 1.3, 2.1), A(HL, 1.0, 0.7, -0.4), A(HL, 0.25, 1.22, 1.85), A(HL, 1.0, 0.7, -0.4), 46) },
  { word: 'esperó a que su hermana regresara.', subject: cab(CABH, 0, 1.6, 0), desc: 'Espía el elevador: el número sube hasta 13',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.sign = '13'; P.floorH = countUp(u, 0, 0.95, 6, 13);
      const b = C.hermano.place(HL[0] + 1.2, 0, HL[1] + 0.05, HL[0] - 1.5, HL[1] - 1.5); b.pose('kneel'); b.lookUp(0.35); b.expression = 'determined'; },
    cam: still(A(HL, 1.35, 1.05, 0.9), A(HL, -1.45, 1.75, -1.55), A(HL, 1.3, 1.05, 0.75), A(HL, -1.45, 1.8, -1.55), 44) },
  { word: 'Cuando la vio salir del elevador,', subject: cab(CABH, 0, 0.8, 0), desc: 'Desde detrás de la planta: ella sale del elevador',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.sign = '13'; P.floorH = '13'; P.backpack = true; P.doorsH = easeOut(clamp(u / 0.3));
      const k = clamp((u - 0.2) / 0.8); const h = putCab(C.hermana, CABH, 0, lerp(-0.9, 0.45, k), 0, 5); if (k > 0 && k < 1) h.pose('walk', t); h.expression = 'neutral'; },
    cam: still(A(HL, 1.0, 0.85, 0.2), A(HL, -1.6, 0.8, -1.5), A(HL, 0.95, 0.85, 0.15), A(HL, -1.45, 0.75, -1.4), 44) },
  { word: 'comenzó a seguirla discretamente.', subject: [HL[0], 0.8, HL[1] + 1.0], desc: 'Ella va a la escalera; él la sigue de puntitas',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.sign = '13'; P.floorH = '13'; P.backpack = true;
      const s = C.hermana.place(HL[0] - 0.3, 0, HL[1] + lerp(0.4, 2.5, u), HL[0] - 0.3, HL[1] + 5); s.pose('walk', t); s.expression = 'neutral';
      const b = C.hermano.place(HL[0] + 0.4, 0, HL[1] + lerp(-1.3, 0.5, u), HL[0] + 0.2, HL[1] + 5); b.pose('walk', t * 0.7, 0.6); b.brazos(-0.7, -0.7); b.lookDown(0.05); b.expression = 'determined'; },
    cam: still(A(HL, 0.55, 1.55, 4.05), A(HL, -0.1, 0.75, 0.2), A(HL, 0.5, 1.5, 3.85), A(HL, 0.0, 0.75, 0.6), 48) },
  { word: 'Ambos entraron a las escaleras y subieron dos pisos.', subject: [SW[0] + 0.3, 0.7, SW[1] - 1.3], desc: 'Escalera: entran por la puerta y suben, él detrás',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; P.swDoor = easeOut(clamp(u / 0.2)) * 1.4;
      const ss = lerp(0.4, 3.6, u); onStairs(C.hermana, ss, t).expression = 'neutral';
      const b = onStairs(C.hermano, ss - 2.0, t * 0.8); b.brazos(-0.6, -0.6); b.expression = 'determined'; b.root.visible = ss - 2.0 > 0.4; },
    cam: still(A(SW, 0.12, 3.35, 2.45), A(SW, 0.3, 0.55, -1.7), A(SW, 0.15, 3.3, 2.35), A(SW, 0.35, 0.7, -1.2), 50) },
  { word: 'Mientras caminaba detrás de ella,', subject: 'hermana', desc: 'Por detrás de él: ella sube adelante',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true;
      const bs = lerp(8.6, 9.6, u); onStairs(C.hermano, bs, t * 0.8).expression = 'neutral'; onStairs(C.hermana, bs + 2.1, t).expression = 'neutral'; },
    cam: { fov: 46, dyn(u, d) { const p = d.C.hermano.root.position, s = head(d, 'hermana'); return { pos: new THREE.Vector3(p.x + 0.3, p.y + 1.45, p.z + 1.25), look: s }; } } },
  { word: 'el niño se quedó observándola durante unos segundos.', subject: 'hermano', desc: 'Él se detiene y la observa',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true;
      boyStairs(C, t, { look: 0.3 }); onStairs(C.hermana, lerp(11.9, 12.5, u), t).expression = 'neutral'; },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'hermano'); const e = easeInOut(u); return { pos: h.clone().add(new THREE.Vector3(lerp(0.3, 0.2, e), 0.2, lerp(-1.3, -1.1, e))), look: h.clone().add(new THREE.Vector3(0, -0.02, 0)) }; } } },
  { word: 'De repente, pareció comprender algo.', subject: cab(CABL, 0.97, 1.22, -0.5), sepia: SEPIA, desc: 'Recuerdo: de puntitas, solo alcanza el 13; el 16 queda más arriba',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, NIGHT('lob')); P.doorsL = 0; P.backpack = true; P.floorIn = 'PB'; P.lit = u > 0.45 ? ['13'] : [];
      const k = easeOut(clamp(u / 0.4)); const h = putCab(C.hermana, CABL, 0.86, -0.798, 5, -0.798); h.root.position.y += 0.03 * k; h.brazos(-PI * 0.9 * k, 0); h.lookUp(0.5 * k); h.expression = 'determined'; },
    cam: cabCam(CABL, [0.25, 1.3, -0.12], [0.33, 1.28, -0.18], [0.97, 1.22, -0.5], [0.97, 1.23, -0.48], 40) },
  { word: 'Pero cuando volvió a mirar a su hermana,', subject: 'hermana', desc: 'Él vuelve a mirarla: ella está quieta arriba, de espaldas',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; P.flicker = 1;
      boyStairs(C, t, { look: 0.35 }); sisLanding(C).forceBlink = false; },
    cam: { fov: 40, dyn(u, d) { const p = d.C.hermano.root.position, s = head(d, 'hermana'); return { pos: new THREE.Vector3(p.x + 0.28, p.y + lerp(1.7, 1.78, u), p.z + 1.0), look: s }; } } },
  { word: 'se quedó completamente paralizado.', subject: 'hermano', shake: () => 0.003, desc: 'Él, paralizado de miedo',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; P.flicker = 1;
      const b = boyStairs(C, t, { look: 0.35, expr: 'scared' }); b.forceBlink = false; sisLanding(C); },
    cam: { fov: 38, dyn(u, d) { const h = head(d, 'hermano'); const e = easeInOut(u); return { pos: h.clone().add(new THREE.Vector3(0.18, lerp(0.12, 0.08, e), lerp(-1.1, -0.85, e))), look: h }; } } },
  { word: 'En ese instante descubrió la verdad', subject: 'hermana', desc: 'Ella se voltea despacio hacia él',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; P.flicker = 1;
      const s = sisLanding(C, lerp(PI, SIS_YAW, easeInOut(clamp(u / 0.75)))); s.expression = 'sad'; s.forceBlink = false; s.lookDown(0.15); },
    cam: { fov: 34, dyn(u, d) { const b = stairAt(BOY_S); const h = new THREE.Vector3(b.x + 0.15, b.y + 1.3, b.z - 0.25); return { pos: h, look: head(d, 'hermana') }; } } },
  { word: 'y rompió a llorar desconsoladamente.', subject: 'hermano', desc: 'Él rompe a llorar',
    setup({ C, P, t }) { only(C, ['hermano']); Object.assign(P, NIGHT('stair')); P.flicker = 0.5;
      const b = boyStairs(C, t, { look: 0.05, expr: 'cry' }); b.brazos(-0.95, -0.95); b.root.position.y += Math.abs(Math.sin(t * 9)) * 0.012; },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'hermano'); const e = easeInOut(u); return { pos: h.clone().add(new THREE.Vector3(0.25, 0.06, lerp(-1.15, -0.95, e))), look: h }; } } },
  { word: '¿Tú, que eres tan inteligente, sabes cuál era la verdad?', subject: 'hermano', desc: 'Desde arriba: ella lo mira desde el descanso; él llora en la escalera',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('stair')); P.backpack = true; P.flicker = 0.6;
      const b = boyStairs(C, t, { look: 0.2, expr: 'cry' }); b.brazos(-0.95, -0.95); b.root.position.y += Math.abs(Math.sin(t * 9)) * 0.012;
      const s = sisLanding(C, SIS_YAW); s.expression = 'sad'; s.forceBlink = false; },
    cam: still(A(SW, -0.25, 3.05, 2.2), A(SW, -0.7, 3.2, -1.6), A(SW, -0.22, 3.2, 2.5), A(SW, -0.7, 3.25, -1.7), 46) },
];
SHOTS.forEach((s, i) => { s.t = T[i]; if (!s.ignore) s.ignore = ALL; });

// ---------------------------------------------------------------- historia
export default {
  id: 'elevador',
  title: 'La hermana del piso 16',
  audio: 'audio/elevador.mp3',
  duration: END,
  exposure: 1.0,
  ao: { intensity: 0.8, radius: 0.45 },
  cast,
  shots: SHOTS,
  sfx: [],
  build,

  reset(W, C) {
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); c.root.rotation.order = 'XYZ'; c.hombroIzq.rotation.z = 0; c.hombroDer.rotation.z = 0; }
    return { set: 'apt', night: 0, backpack: false, doorsL: 0, doorsH: 0, floorL: 'PB', floorH: 'PB', floorIn: 'PB', lit: [], call: false, sign: '13', stairDoor: 0, swDoor: 0, flicker: 0, cabDim: 1, tv: 0 };
  },

  apply(W, { T, P, C, grade, director }) {
    const scene = director.scene; const night = !!P.night; const [ox, oz] = SETS[P.set]; const out = P.set === 'ext';
    scene.background.copy(night ? W.bgNight : W.bgDay); scene.fog.color.copy(scene.background);
    W.hemi.color.set(night ? '#7d8bb0' : '#f2eee6'); W.hemi.groundColor.set(night ? '#2a2a36' : '#7f7262');
    W.hemi.intensity = out ? (night ? 0.35 : 1.0) : P.set === 'stair' ? 0.35 : night ? 0.55 : 0.9;
    W.sun.color.set(night ? '#a9b8de' : '#fff3e0'); W.sun.intensity = out ? (night ? 0.45 : 2.0) : 0;
    W.sun.position.set(ox + (night ? 30 : 12), 70, oz + 50); W.sun.target.position.set(ox, 20, oz);
    W.moon.visible = W.stars.visible = night && out;
    for (const L of W.lights) L.light.intensity = L.set === P.set ? (night ? L.night : L.day) : 0;
    for (const s of W.skies) s.p.material.map = night ? W.skyNight : W.skyDay;
    W.aptWin.material.map = night ? W.cityN : W.cityD; W.tv.material.emissiveIntensity = P.tv ? 0.8 : 0;
    W.aptLamp.shadeMat.emissiveIntensity = P.set === 'apt' && night ? 0.6 : 0;
    // elevadores
    const cabs = { L: [P.doorsL, P.floorL], H: [P.doorsH, P.floorH] };
    for (const [k, [open, floor]] of Object.entries(cabs)) {
      const c = W.cabs[k]; c.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.3 + (open || 0) * 0.6)));
      c.dOut.material.map = displayTex(floor || 'PB'); c.dIn.material.map = displayTex(P.floorIn || 'PB');
      const pt = panelTex(P.lit || [], P.floorIn || 'PB'); c.panel.material.map = pt; c.panel.material.emissiveMap = pt;
      c.call.material.emissiveIntensity = P.call && k === 'H' ? 1.2 : 0;
      if (c.light.intensity) c.light.intensity *= P.cabDim ?? 1;
    }
    W.floorSign.material.map = signTex(P.sign || '13');
    W.stairDoor.rotation.y = -(P.stairDoor || 0);
    W.swDoor.rotation.y = -(P.swDoor || 0);
    // luces de la escalera (parpadean al final)
    const fl = P.flicker || 0, dip = Math.sin(T * 37.1) + Math.sin(T * 23.7 + 1) + Math.sin(T * 51.3 + 2) > 1.7 - fl * 0.6 ? 1 - 0.75 * fl : 1;
    for (const { tube, l } of W.stairLamps) { const on = P.set === 'stair'; l.intensity = on ? 3.2 * dip : 0; tube.material.emissiveIntensity = 0.9 * (on ? dip : 1); }
    // mochila de la hermana
    if (!W.bag) { const t = C.hermana.torso; W.bag = new THREE.Group(); t.add(W.bag); box(W.bag, M('#4f6d8a', { roughness: 0.8 }), 1.5, 1.55, 0.55, 0, 0.05, -0.75); box(W.bag, M('#3d566e'), 1.1, 0.6, 0.12, 0, -0.25, -1.06); for (const sx of [-0.55, 0.55]) box(W.bag, M('#2f4256'), 0.22, 1.9, 0.12, sx, 0.1, 0.52); }
    W.bag.visible = !!P.backpack && C.hermana.root.visible;
    // gradación y fundido final
    grade.vignette.value = night ? 0.42 : 0.3;
    const fade = clamp((T - (END - 0.35)) / 0.3);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
