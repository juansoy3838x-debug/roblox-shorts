// Historia: "El gemelo" (65.28 s). Hospital, estudio, boda, la vieja casa (fachada, sala, ático, cuarto de bebés) y la oficina.
// Colores naturales y poco brillo (sin neón). Cara clásica de Roblox; el pelo nunca tapa los ojos. Sin gráficos 2D superpuestos.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, wallpaperTex, rugTex, wall, frame, curtains, tableLamp } from '../props.js';

const PI = Math.PI;
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const E = (color, k = 0.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.6 });
const END = 65.28;

// ---------------------------------------------------------------- sets (origen x, z)
const HO = [-120, 0], ST = [-90, 0], LV = [0, 0], AT = [30, 0], NR = [60, 0], OF = [90, 0], EX = [0, 200], WD = [100, 200];
const A = (s, x, y, z) => [s[0] + x, y, s[1] + z];
const SETS = { hosp: HO, study: ST, liv: LV, attic: AT, nurs: NR, off: OF, ext: EX, wed: WD };
const OUTDOOR = { ext: true, wed: true };

// ---------------------------------------------------------------- texturas
function ecgDraw(g, w, h, T, flat) {
  g.fillStyle = '#0c1713'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#173226'; g.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#62c98c'; g.lineWidth = 3; g.beginPath();
  const mid = h * 0.6;
  for (let x = 0; x < w * 0.82; x++) {
    let y = mid;
    if (!flat) {
      const p = ((x + T * 150) % 130 + 130) % 130;
      if (p > 40 && p <= 44) y -= (p - 40) * 11; else if (p > 44 && p <= 49) y -= 44 - (p - 44) * 13; else if (p > 49 && p <= 52) y += 21 - (p - 49) * 7;
      else if (p > 66 && p < 84) y -= Math.sin(((p - 66) / 18) * PI) * 9;
    }
    x ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.fillStyle = '#62c98c'; g.font = 'bold 34px Arial'; g.textAlign = 'right'; g.fillText(flat ? '0' : '72', w - 10, 40);
  g.font = '16px Arial'; g.fillText('BPM', w - 12, 62);
}
function corkDraw(g, w, h) {
  const rnd = mulberry32(7);
  g.fillStyle = '#a7835a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(80,50,25,0.25)' : 'rgba(210,170,120,0.25)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  const notes = [[60, 50, -0.1], [190, 40, 0.08], [410, 60, -0.05], [80, 230, 0.06], [420, 240, 0.1], [300, 290, -0.08], [170, 300, 0.04]];
  const cx = w / 2, cy = h / 2 + 6;
  g.strokeStyle = '#a3302b'; g.lineWidth = 3;
  for (const [x, y] of notes) { g.beginPath(); g.moveTo(x + 40, y + 30); g.lineTo(cx, cy); g.stroke(); }
  g.font = '22px Georgia'; g.textAlign = 'center';
  const words = ['¿2?', 'papá', '¿DOS?', '¿quién?', '2', '¿qué?', '?'];
  notes.forEach(([x, y, r], i) => {
    g.save(); g.translate(x + 40, y + 30); g.rotate(r); g.fillStyle = i % 3 === 1 ? '#d9cfa0' : '#ece6d6'; g.fillRect(-42, -32, 84, 64);
    g.fillStyle = '#3a3530'; g.fillText(words[i], 0, 6); g.restore();
    g.fillStyle = '#8a2a25'; g.beginPath(); g.arc(x + 40, y + 6, 5, 0, PI * 2); g.fill();
  });
  g.save(); g.translate(cx, cy); g.rotate(-0.03); g.fillStyle = '#f1ece0'; g.fillRect(-70, -60, 140, 120); g.fillStyle = '#2a2622'; g.font = 'bold 92px Georgia'; g.fillText('2', 0, 32); g.restore();
  g.fillStyle = '#8a2a25'; g.beginPath(); g.arc(cx, cy - 52, 6, 0, PI * 2); g.fill();
}
/** Foto vieja: dos cunas, la de la derecha tapada con una sábana. */
function photoDraw(seed) {
  return (g, w, h) => {
    const r = mulberry32(seed); const j = (k) => (r() - 0.5) * k;
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
    const m = 14, iw = w - 2 * m, ih = h - 2 * m - 18;
    g.save(); g.translate(m, m);
    g.fillStyle = '#bfa77f'; g.fillRect(0, 0, iw, ih);                // pared
    g.fillStyle = '#9b8158'; g.fillRect(0, ih * 0.72, iw, ih * 0.28);  // piso
    const crib = (x, covered) => {
      const cw = iw * 0.36, top = ih * 0.36, bot = ih * 0.8;
      g.fillStyle = '#6b4c2e'; g.fillRect(x, top, cw, 6); g.fillRect(x, bot - 26, cw, 6); g.fillRect(x, top, 6, bot - top); g.fillRect(x + cw - 6, top, 6, bot - top);
      if (covered) { g.fillStyle = '#ece4d2'; g.beginPath(); g.moveTo(x - 6, bot - 8); g.quadraticCurveTo(x + cw * 0.1, top - 30, x + cw * 0.5, top - 26 + j(6)); g.quadraticCurveTo(x + cw * 0.9, top - 30, x + cw + 6, bot - 8); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(120,100,70,0.5)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + cw * k / 4, top - 16); g.lineTo(x + cw * k / 4 + j(10), bot - 10); g.stroke(); } }
      else { g.fillStyle = '#6b4c2e'; for (let k = 1; k < 7; k++) g.fillRect(x + (cw * k) / 7, top, 3, bot - top - 26);
        g.fillStyle = '#e2c49e'; g.beginPath(); g.arc(x + cw * 0.38, bot - 40, 12, 0, PI * 2); g.fill(); g.fillStyle = '#e9e1cf'; g.fillRect(x + cw * 0.45, bot - 48, cw * 0.38, 16); }
    };
    crib(iw * 0.08 + j(10), false); crib(iw * 0.56 + j(10), true);
    g.restore();
    // envejecido
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.7); gr.addColorStop(0, 'rgba(120,90,40,0)'); gr.addColorStop(1, 'rgba(90,60,25,0.45)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(160,120,60,0.18)'; g.fillRect(0, 0, w, h);
  };
}
function cityDraw(night) {
  const rnd = mulberry32(night ? 31 : 32);
  return canvasTex(1024, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (night) { gr.addColorStop(0, '#0d1424'); gr.addColorStop(1, '#1f2a40'); } else { gr.addColorStop(0, '#8fb2cf'); gr.addColorStop(1, '#cddbe6'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0; while (x < w) { const bw = 50 + rnd() * 80, bh = 120 + rnd() * 220; g.fillStyle = night ? '#161d2c' : '#8f9aa6'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 10; yy < h - 8; yy += 18) for (let xx = x + 6; xx < x + bw - 8; xx += 14) { if (rnd() < (night ? 0.28 : 0.85)) { g.fillStyle = night ? '#c9a464' : '#b9c7d3'; g.fillRect(xx, yy, 7, 9); } }
      x += bw + 6; }
  });
}
function skyPlane(night) {
  return canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); if (night) { gr.addColorStop(0, '#0e1526'); gr.addColorStop(1, '#27324a'); } else { gr.addColorStop(0, '#9ebcd6'); gr.addColorStop(1, '#dfe8ee'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = night ? '#1a2133' : '#7e9a74'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 64 + 20, h, 60 + (i % 3) * 18, PI, 0); g.fill(); } });
}

// ---------------------------------------------------------------- construcción
function room(scene, W, s, w, d, H, inMat, outMat, opens = {}, floorMat = null, ceilCol = '#ece8df') {
  const [ox, oz] = s, x0 = ox - w / 2, x1 = ox + w / 2, z0 = oz - d / 2, z1 = oz + d / 2;
  const o = (a, b, op) => ({ H, matPos: a, matNeg: b, openings: op || [], colliders: W.colliders });
  wall(scene, 'x', z0, x0, x1, o(inMat, outMat, opens.back));
  wall(scene, 'x', z1, x0, x1, o(outMat, inMat, opens.front));
  wall(scene, 'z', x0, z0, z1, o(inMat, outMat, opens.left));
  wall(scene, 'z', x1, z0, z1, o(outMat, inMat, opens.right));
  if (floorMat) box(scene, floorMat, w, 0.06, d, ox, 0.0, oz, { cast: false });
  if (ceilCol) box(scene, M(ceilCol), w + 0.3, 0.1, d + 0.3, ox, H + 0.05, oz, { cast: false });
}
const flat = (c) => () => M(c, { roughness: 0.92 });
const paper = (a, b, k = 'stripes') => (w, h) => texMat(wallpaperTex(a, b, k), w / 1.2, h / 1.2, { roughness: 0.92 });
function addL(W, set, light, day, night) { W.lights.push({ set, light, day, night }); return light; }
function point(scene, W, set, x, y, z, col, day, night, dist = 9, shadow = false) {
  const l = new THREE.PointLight(col, 0, dist, 1.4); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; } scene.add(l); return addL(W, set, l, day, night);
}
function windowPlane(scene, W, x, y, z, w, h, ry, set) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: W.skyDay })); p.position.set(x, y, z); p.rotation.y = ry; scene.add(p); W.skies.push({ p, set });
}
function triPrism(mat, w, hgt, depth) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, hgt); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function crib(scene, x, z) {
  const wood = M('#8a6845', { roughness: 0.6 }); const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, wood, 0.06, 1.0, 0.06, sx * 0.52, 0.5, sz * 0.32);
  for (const sz of [-1, 1]) { box(g, wood, 1.1, 0.05, 0.05, 0, 0.95, sz * 0.32); box(g, wood, 1.1, 0.05, 0.05, 0, 0.36, sz * 0.32); for (let i = -4; i <= 4; i++) box(g, wood, 0.03, 0.58, 0.03, i * 0.11, 0.66, sz * 0.32, { cast: false }); }
  for (const sx of [-1, 1]) { box(g, wood, 0.05, 0.05, 0.66, sx * 0.52, 0.95, 0); for (let i = -2; i <= 2; i++) box(g, wood, 0.03, 0.58, 0.03, sx * 0.52, 0.66, i * 0.11, { cast: false }); }
  box(g, M('#e9e3d6'), 1.0, 0.12, 0.6, 0, 0.44, 0); box(g, M('#c9d3dc'), 0.98, 0.03, 0.4, 0.15, 0.51, 0, { cast: false });
  return g;
}
function chair(scene, x, z, ry, col = '#6d5138') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const m = M(col, { roughness: 0.6 });
  box(g, m, 0.48, 0.05, 0.46, 0, 0.46, 0); box(g, m, 0.48, 0.5, 0.05, 0, 0.72, -0.22);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, m, 0.04, 0.46, 0.04, sx * 0.21, 0.23, sz * 0.2);
  return g;
}

function build(scene) {
  const W = { colliders: [], lights: [], skies: [] };
  const rnd = mulberry32(11);
  W.skyDay = skyPlane(false); W.skyNight = skyPlane(true);
  W.bgDay = new THREE.Color('#aac3d8'); W.bgNight = new THREE.Color('#0d1322');
  scene.background = W.bgDay.clone(); scene.fog = new THREE.Fog('#aac3d8', 60, 160);
  W.hemi = new THREE.HemisphereLight('#f4efe6', '#8a7a66', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff3e0', 1.6); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);
  box(scene, M('#5d5a55', { roughness: 1 }), 400, 0.2, 120, 0, -0.12, 0, { cast: false });

  // ================= HOSPITAL
  { const [ox, oz] = HO; const H = 2.8;
    room(scene, W, HO, 6, 6, H, flat('#c9d8cf'), flat('#8f9a94'), { right: [{ a: oz - 1.4, b: oz + 0.4, y0: 1.0, y1: 2.2 }] }, M('#c4c7c2', { roughness: 0.5 }));
    windowPlane(scene, W, ox + 3.6, 1.6, oz - 0.5, 2.4, 1.8, -PI / 2, 'hosp');
    const metal = M('#a9b0b5', { metalness: 0.5, roughness: 0.4 });
    box(scene, metal, 1.05, 0.08, 2.2, ox, 0.48, oz - 1.52); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, metal, 0.05, 0.48, 0.05, ox + sx * 0.48, 0.24, oz - 1.52 + sz * 1.05);
    box(scene, metal, 1.05, 0.9, 0.06, ox, 0.75, oz - 2.62); box(scene, metal, 1.05, 0.25, 0.05, ox, 0.62, oz - 0.42);
    box(scene, M('#f1efea'), 1.0, 0.14, 2.15, ox, 0.59, oz - 1.52);
    box(scene, M('#ffffff'), 0.7, 0.1, 0.4, ox, 0.69, oz - 2.32, { cast: false });
    W.hospBlanket = box(scene, M('#9db3c9', { roughness: 0.95 }), 1.04, 0.36, 1.45, ox, 0.84, oz - 1.16);
    box(scene, M('#e8ecef', { roughness: 0.95 }), 1.06, 0.38, 0.16, ox, 0.85, oz - 1.86, { cast: false });
    // monitor
    box(scene, metal, 0.05, 1.3, 0.05, ox - 0.95, 0.65, oz - 2.35); box(scene, M('#d9dcdc'), 0.62, 0.44, 0.12, ox - 0.95, 1.45, oz - 2.32);
    W.ecgCanvas = document.createElement('canvas'); W.ecgCanvas.width = 256; W.ecgCanvas.height = 160; W.ecgTex = new THREE.CanvasTexture(W.ecgCanvas); W.ecgTex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshBasicMaterial({ map: W.ecgTex })); scr.position.set(ox - 0.95, 1.45, oz - 2.255); scr.rotation.y = 0.35; scene.add(scr);
    // suero, sillón, cortina, cuadro
    box(scene, metal, 0.03, 1.9, 0.03, ox + 0.75, 0.95, oz - 2.3); const bag = box(scene, M('#e6eef2', { transparent: true, opacity: 0.8 }), 0.16, 0.24, 0.06, ox + 0.75, 1.75, oz - 2.3);
    box(scene, M('#6f8a9a'), 0.7, 0.45, 0.7, ox - 2.1, 0.23, oz + 0.8); box(scene, M('#6f8a9a'), 0.7, 0.6, 0.15, ox - 2.1, 0.7, oz + 1.1);
    frame(scene, ox - 2.92, 1.7, oz - 1.0, PI / 2, 0.6, 0.45, (g, w, h) => { g.fillStyle = '#a9c4c9'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c9a6e'; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = '#e9dcb2'; g.beginPath(); g.arc(w * 0.7, h * 0.3, 18, 0, PI * 2); g.fill(); });
    const pan = box(scene, E('#f4f1ea', 0.35), 1.2, 0.04, 0.6, ox, H - 0.03, oz - 1.0, { cast: false });
    point(scene, W, 'hosp', ox, 2.4, oz - 0.6, '#fff4e6', 9, 6, 10, true);
  }

  // ================= ESTUDIO (noche)
  { const [ox, oz] = ST; const H = 2.7;
    room(scene, W, ST, 5, 5, H, paper('#cfc3ad', '#bfb197'), flat('#8f8574'), { left: [{ a: oz - 0.6, b: oz + 0.6, y0: 1.0, y1: 2.1 }] }, texMat(woodTex('#7a5a3e', 5), 3, 3));
    windowPlane(scene, W, ox - 2.9, 1.55, oz, 1.6, 1.4, PI / 2, 'study');
    const wood = M('#6b4a30', { roughness: 0.6 });
    box(scene, wood, 1.6, 0.05, 0.7, ox, 0.75, oz - 1.95); for (const sx of [-1, 1]) box(scene, wood, 0.05, 0.74, 0.66, ox + sx * 0.76, 0.37, oz - 1.95);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.05), new THREE.MeshStandardMaterial({ map: canvasTex(512, 336, corkDraw), roughness: 0.95 })); board.position.set(ox, 1.72, oz - 2.41); scene.add(board);
    box(scene, M('#4a3322'), 1.7, 1.15, 0.03, ox, 1.72, oz - 2.43);
    W.studyLamp = tableLamp(scene, ox - 0.55, 0.77, oz - 2.05); addL(W, 'study', W.studyLamp.light, 0, 2.6);
    for (let i = 0; i < 5; i++) { const p = box(scene, M('#ece6d6'), 0.21, 0.004, 0.29, ox + 0.1 + i * 0.09, 0.78 + i * 0.002, oz - 1.8 - (i % 2) * 0.1, { cast: false }); p.rotation.y = (rnd() - 0.5) * 0.8; }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14), M('#7d4b3a')); mug.position.set(ox + 0.6, 0.83, oz - 1.75); scene.add(mug);
    chair(scene, ox, oz - 1.2, 0, '#4f3a28');
    box(scene, wood, 0.9, 2.0, 0.35, ox + 2.2, 1.0, oz + 0.4); for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) box(scene, M(['#6d4c41', '#55707e', '#7a6a4f', '#8a5d50'][(s + i) % 4]), 0.25, 0.32, 0.05 + rnd() * 0.04, ox + 2.05, 0.3 + s * 0.48, oz + 0.05 + i * 0.12);
    point(scene, W, 'study', ox, 2.4, oz + 0.5, '#ffe6c8', 4, 0.9, 8);
    { const l = new THREE.PointLight('#8ea4c8', 0, 6, 1.5); l.position.set(ox - 2.0, 1.7, oz); scene.add(l); addL(W, 'study', l, 0, 0.8); }
  }

  // ================= SALA de la vieja casa
  { const [ox, oz] = LV; const H = 2.8;
    room(scene, W, LV, 8, 6.4, H, paper('#d6ccb8', '#c6b99f'), flat('#8c8272'), { left: [{ a: oz - 1.6, b: oz - 0.6, y0: 0, y1: 2.1 }], right: [{ a: oz - 1.0, b: oz + 0.6, y0: 1.0, y1: 2.2 }] }, texMat(woodTex('#8a6a4a', 8), 4, 3));
    windowPlane(scene, W, ox + 4.5, 1.6, oz - 0.2, 2.6, 1.8, -PI / 2, 'liv'); curtains(scene, ox + 3.86, 1.62, oz - 0.2, -PI / 2, 1.6, 1.5, '#7f6a58');
    box(scene, M('#2a2622'), 0.4, 2.1, 1.0, ox - 4.3, 1.05, oz - 1.1, { cast: false }); // pasillo oscuro tras la puerta
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshStandardMaterial({ map: rugTex('#8d6e5a', '#5e4636', '#c9b48f'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(ox, 0.035, oz + 0.2); scene.add(rug);
    // sofá mirando a la TV (-z)
    const sofa = M('#6e7a63', { roughness: 0.95 });
    box(scene, sofa, 2.3, 0.42, 0.9, ox, 0.22, oz + 0.95); box(scene, sofa, 2.3, 0.6, 0.22, ox, 0.72, oz + 1.35); for (const sx of [-1, 1]) box(scene, sofa, 0.22, 0.62, 0.9, ox + sx * 1.15, 0.31, oz + 0.95);
    for (const x of [-0.6, 0.6]) box(scene, M('#7c8970', { roughness: 0.95 }), 1.0, 0.1, 0.75, ox + x, 0.47, oz + 0.9, { cast: false });
    // mesa de centro
    box(scene, M('#5e4330', { roughness: 0.5 }), 1.1, 0.06, 0.6, ox + 0.1, 0.42, oz - 0.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, M('#4e3726'), 0.05, 0.4, 0.05, ox + 0.1 + sx * 0.48, 0.2, oz - 0.3 + sz * 0.24);
    // TV y mueble
    box(scene, M('#4e3726'), 2.0, 0.5, 0.45, ox, 0.25, oz - 2.95); box(scene, M('#151515'), 1.5, 0.85, 0.07, ox, 1.05, oz - 3.0);
    W.tvScr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.76), new THREE.MeshStandardMaterial({ color: '#10141a', emissive: '#6d8fb5', emissiveIntensity: 0, roughness: 0.3 })); W.tvScr.position.set(ox, 1.05, oz - 2.96); scene.add(W.tvScr);
    W.tvLight = point(scene, W, 'liv', ox, 1.2, oz - 1.9, '#a9bfdc', 0, 5, 7);
    // sillón individual, lámpara de pie, repisa con fotos
    box(scene, M('#7a5a48', { roughness: 0.95 }), 0.9, 0.42, 0.85, ox - 2.6, 0.22, oz + 0.9); box(scene, M('#7a5a48'), 0.9, 0.6, 0.2, ox - 2.6, 0.7, oz + 1.25);
    box(scene, M('#2b2b2b', { metalness: 0.4 }), 0.05, 1.55, 0.05, ox + 1.8, 0.78, oz + 1.4); W.floorShade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.32, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#e8dcc0', emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.DoubleSide })); W.floorShade.position.set(ox + 1.8, 1.65, oz + 1.4); scene.add(W.floorShade);
    W.floorLamp = point(scene, W, 'liv', ox + 1.8, 1.55, oz + 1.4, '#ffcf9a', 0, 9, 8, true);
    box(scene, M('#5e4330'), 1.6, 0.05, 0.3, ox - 1.9, 1.3, oz - 3.05);
    frame(scene, ox - 2.3, 1.48, oz - 3.0, 0, 0.26, 0.32, (g, w, h) => { g.fillStyle = '#c9b48f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e1c39f'; g.beginPath(); g.arc(w / 2, h * 0.4, 30, 0, PI * 2); g.fill(); g.fillStyle = '#7d8f9a'; g.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.4); }, '#3b2a1e');
    frame(scene, ox - 1.6, 1.46, oz - 3.0, 0, 0.3, 0.26, (g, w, h) => { g.fillStyle = '#b9a98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e1c39f'; g.beginPath(); g.arc(w * 0.35, h * 0.45, 22, 0, PI * 2); g.arc(w * 0.68, h * 0.5, 16, 0, PI * 2); g.fill(); }, '#3b2a1e');
    frame(scene, ox + 3.9, 1.7, oz + 2.0, -PI / 2, 0.8, 0.55, (g, w, h) => { g.fillStyle = '#9fb3bf'; g.fillRect(0, 0, w, h); g.fillStyle = '#6f8a5e'; g.fillRect(0, h * 0.55, w, h * 0.45); });
    // puerta de entrada (bisagra en z = -1.6)
    W.livDoor = new THREE.Group(); W.livDoor.position.set(ox - 4, 0, oz - 1.6); scene.add(W.livDoor); box(W.livDoor, M('#5a3e2a', { roughness: 0.6 }), 0.06, 2.08, 0.98, 0, 1.04, 0.5);
    // sábanas sobre los muebles (al llegar)
    W.sheets = new THREE.Group(); scene.add(W.sheets); const sh = M('#e6e1d6', { roughness: 1 });
    for (const [x, y, z, w, h, d] of [[0, 0.5, 1.0, 2.5, 1.0, 1.05], [-2.6, 0.5, 1.0, 1.05, 1.0, 1.0], [0.1, 0.25, -0.3, 1.25, 0.5, 0.75], [0, 0.8, -2.9, 2.15, 1.6, 0.6]]) {
      box(W.sheets, sh, w, h, d, ox + x, y, oz + z); for (let i = 0; i < 4; i++) box(W.sheets, M('#d9d3c6', { roughness: 1 }), 0.06, h * 0.9, d + 0.04, ox + x - w / 2 + (i + 0.5) * (w / 4), y - h * 0.04, oz + z, { cast: false }); }
    W.livCeil = point(scene, W, 'liv', ox, 2.5, oz, '#fff1dc', 6, 0, 10, true);
    addL(W, 'liv', W.hallLight = new THREE.PointLight('#ffd9a8', 0, 5, 1.6), 0, 1.4); W.hallLight.position.set(ox - 3.2, 2.2, oz - 1.8); scene.add(W.hallLight);
    // gorra y lentes sobre la mesa
    W.tableCap = new THREE.Group(); W.tableCap.position.set(ox + 0.3, 0.45, oz - 0.32); scene.add(W.tableCap);
    { const cm = M('#2d3646', { roughness: 0.8 }); const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 10, 0, PI * 2, 0, PI / 2), cm); W.tableCap.add(c); box(W.tableCap, cm, 0.18, 0.012, 0.12, 0, 0.006, 0.13); }
    W.tableShades = new THREE.Group(); W.tableShades.position.set(ox - 0.12, 0.46, oz - 0.25); W.tableShades.rotation.y = 0.4; scene.add(W.tableShades);
    { const gm = M('#0e0f12', { roughness: 0.15, metalness: 0.3 }); box(W.tableShades, gm, 0.07, 0.035, 0.008, -0.045, 0.02, 0); box(W.tableShades, gm, 0.07, 0.035, 0.008, 0.045, 0.02, 0); box(W.tableShades, gm, 0.004, 0.006, 0.14, -0.08, 0.03, -0.07); box(W.tableShades, gm, 0.004, 0.006, 0.14, 0.08, 0.03, -0.07); }
  }

  // ================= ÁTICO (techo a dos aguas: alero a 0.6 m en x = ±3, cumbrera a 3.2 m)
  { const [ox, oz] = AT;
    box(scene, texMat(woodTex('#8e7152', 9), 3, 4), 6.2, 0.06, 7.2, ox, 0.0, oz, { cast: false });
    const roofMat = texMat(woodTex('#7a5f44', 10), 2, 4); const ang = Math.atan2(2.6, 3.0), len = Math.hypot(3.0, 2.6) + 0.2;
    for (const sx of [-1, 1]) { const r = box(scene, roofMat, len, 0.08, 7.4, ox + sx * 1.5, 1.9, oz); r.rotation.z = -sx * ang;
      for (let i = -3; i <= 3; i++) { const b = box(scene, M('#5e4632'), len, 0.12, 0.12, ox + sx * 1.45, 1.86, oz + i * 1.1); b.rotation.z = -sx * ang; } }
    for (const sz of [-1, 1]) { const g = triPrism(M('#9a8468', { roughness: 0.95 }), 6.2, 2.7, 0.1); g.position.set(ox, 0.55, oz + sz * 3.6); scene.add(g); box(scene, M('#9a8468'), 6.2, 0.6, 0.1, ox, 0.3, oz + sz * 3.6, { label: 'pared', colliders: W.colliders }); }
    // ventana redonda en el frente (-z) con luz de día
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), new THREE.MeshBasicMaterial({ color: '#e9eef0' })); win.position.set(ox, 2.05, oz - 3.54); scene.add(win);
    box(scene, M('#5e4632'), 0.9, 0.06, 0.08, ox, 2.05, oz - 3.52); box(scene, M('#5e4632'), 0.06, 0.9, 0.08, ox, 2.05, oz - 3.52);
    W.atticSun = new THREE.SpotLight('#ffe9c6', 0, 12, 0.45, 0.6, 1.2); W.atticSun.position.set(ox, 2.1, oz - 3.3); W.atticSun.target.position.set(ox + 0.4, 0, oz + 0.6); W.atticSun.castShadow = true; W.atticSun.shadow.mapSize.set(1024, 1024); scene.add(W.atticSun, W.atticSun.target); addL(W, 'attic', W.atticSun, 26, 0);
    point(scene, W, 'attic', ox, 2.5, oz + 0.8, '#ffe2b8', 4, 0, 9);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), E('#fff0d0', 0.6)); bulb.position.set(ox, 2.55, oz + 0.8); scene.add(bulb); box(scene, M('#222'), 0.01, 0.6, 0.01, ox, 2.9, oz + 0.8);
    // cajas viejas, baúl, silla, espejo tapado
    const card = M('#a7865c', { roughness: 0.95 });
    for (const [x, y, z, s] of [[-2.0, 0.22, -1.6, 0.45], [-1.6, 0.2, -2.4, 0.4], [-2.1, 0.62, -1.6, 0.36], [1.9, 0.22, -2.0, 0.44], [2.1, 0.2, 1.8, 0.4], [-2.0, 0.2, 2.0, 0.4]]) box(scene, card, s * 1.2, s, s, ox + x, y, oz + z);
    box(scene, M('#5a3b26'), 1.0, 0.5, 0.55, ox + 1.6, 0.25, oz - 0.5); box(scene, M('#b08c3a', { metalness: 0.5 }), 1.02, 0.05, 0.57, ox + 1.6, 0.4, oz - 0.5);
    chair(scene, ox - 1.5, oz + 0.6, 0.7, '#6d5138');
    box(scene, M('#d8d1c2', { roughness: 1 }), 0.7, 1.4, 0.3, ox + 1.9, 0.7, oz + 0.9);
    // caja de fotos con tapa
    W.photoBox = new THREE.Group(); W.photoBox.position.set(ox + 0.3, 0, oz + 0.4); scene.add(W.photoBox);
    box(W.photoBox, M('#9c7b52', { roughness: 0.95 }), 0.6, 0.32, 0.42, 0, 0.16, 0);
    for (let i = 0; i < 6; i++) box(W.photoBox, M(i % 2 ? '#efe6d2' : '#e3d7bf'), 0.18, 0.12, 0.01, -0.15 + i * 0.06, 0.3, -0.1 + (i % 3) * 0.08, { cast: false });
    W.lid = new THREE.Group(); W.lid.position.set(0, 0.33, -0.22); W.photoBox.add(W.lid); box(W.lid, M('#8c6c46', { roughness: 0.95 }), 0.64, 0.05, 0.46, 0, 0.02, 0.22);
    // fotos en el piso
    W.floorPhotos = new THREE.Group(); scene.add(W.floorPhotos);
    [[1.0, 0.55, 0.3], [1.35, 0.85, -0.25], [0.95, 1.1, 0.15], [1.45, 1.35, 0.4], [1.15, 0.2, -0.4]].forEach(([x, z, r], i) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.24), new THREE.MeshStandardMaterial({ map: canvasTex(320, 256, photoDraw(20 + i)), roughness: 0.6 })); p.rotation.x = -PI / 2; p.rotation.z = r; p.position.set(ox + x, 0.04 + i * 0.002, oz + z); W.floorPhotos.add(p); });
    // polvo
    const dp = []; for (let i = 0; i < 160; i++) dp.push((rnd() - 0.5) * 3, 0.3 + rnd() * 2.2, (rnd() - 0.5) * 5);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
    W.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#e8dcc4', size: 0.018, transparent: true, opacity: 0.55 })); scene.add(W.dust);
  }

  // ================= CUARTO DE BEBÉS
  { const [ox, oz] = NR; const H = 2.6;
    room(scene, W, NR, 4.5, 4.5, H, paper('#c9d2cf', '#b9c4c0', 'diamonds'), flat('#8a918f'), { right: [{ a: oz - 0.7, b: oz + 0.7, y0: 1.0, y1: 2.0 }] }, texMat(woodTex('#9a7a58', 12), 3, 3));
    windowPlane(scene, W, ox + 2.8, 1.5, oz, 1.8, 1.4, -PI / 2, 'nurs'); curtains(scene, ox + 2.12, 1.52, oz, -PI / 2, 1.4, 1.3, '#c9b89a');
    W.crib1 = crib(scene, ox - 0.65, oz - 1.5); W.crib2 = crib(scene, ox + 0.65, oz - 1.5);
    // móvil
    const mob = new THREE.Group(); mob.position.set(ox, 2.2, oz - 1.5); scene.add(mob); W.mobile = mob; box(mob, M('#8a6845'), 0.6, 0.02, 0.02, 0, 0, 0);
    for (const [x, c] of [[-0.28, '#b9a77a'], [0.28, '#9fb0b8'], [0, '#c79a8a']]) { box(mob, M('#ccc'), 0.005, 0.3, 0.005, x, -0.15, 0, { cast: false }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M(c)); s.position.set(x, -0.32, 0); mob.add(s); }
    // sábana sobre la cuna 2
    W.sheet = new THREE.Group(); W.sheet.position.set(ox + 0.65, 0, oz - 1.5); scene.add(W.sheet); const sm = M('#e8e3d8', { roughness: 1 }), sm2 = M('#d8d2c5', { roughness: 1 });
    { const geo = new THREE.PlaneGeometry(2.3, 1.9, 60, 50); geo.rotateX(-PI / 2); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const dx = Math.max(0, Math.abs(x) - 0.56), dz = Math.max(0, Math.abs(z) - 0.36); const d = Math.hypot(dx, dz);
        let y = 1.0 + 0.02 * Math.cos(x * 3) - d * d * 0.4 - (d > 0 ? Math.min(d, 0.7) * 0.95 : 0); y = Math.max(0.3, y); const fold = Math.sin(x * 14 + z * 3) * 0.025 * Math.min(1, d * 3);
        p.setXYZ(i, x * (1 - Math.min(d, 0.6) * 0.12) + (Math.abs(x) > 0.56 ? fold : 0), y, z * (1 - Math.min(d, 0.6) * 0.12) + (Math.abs(z) > 0.36 ? fold : 0)); }
      geo.computeVertexNormals(); const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#e8e3d8', roughness: 1, side: THREE.DoubleSide })); cloth.castShadow = cloth.receiveShadow = true; W.sheet.add(cloth); }
    W.sheetBump = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 10, 0, PI * 2, 0, PI / 2), sm); W.sheetBump.scale.set(1.2, 0.35, 0.9); W.sheetBump.position.set(0.1, 0.99, 0); W.sheet.add(W.sheetBump);
    // mecedora, cómoda, osito
    box(scene, M('#d9cfbf'), 1.0, 0.8, 0.45, ox - 1.7, 0.4, oz + 0.6); const ted = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), M('#8a6440')); ted.position.set(ox - 1.7, 0.92, oz + 0.6); scene.add(ted);
    point(scene, W, 'nurs', ox, 2.3, oz, '#fff0dc', 5, 0, 8, true);
  }

  // ================= OFICINA
  { const [ox, oz] = OF; const H = 3.0;
    room(scene, W, OF, 10, 8, H, flat('#d9d6cf'), flat('#8d8a84'), { back: [{ a: ox - 4.2, b: ox + 4.2, y0: 0.9, y1: 2.6 }], left: [{ a: oz + 1.6, b: oz + 2.8, y0: 0, y1: 2.2 }] }, M('#6f747a', { roughness: 1 }));
    W.cityDay = cityDraw(false); W.cityNight = cityDraw(true);
    W.city = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), new THREE.MeshBasicMaterial({ map: W.cityDay })); W.city.position.set(ox, 1.8, oz - 5.5); scene.add(W.city);
    for (let i = -4; i <= 4; i++) box(scene, M('#55595e', { metalness: 0.4 }), 0.05, 1.7, 0.08, ox + i * 1.05, 1.75, oz - 4.0);
    box(scene, M('#2a2d31'), 0.6, 2.2, 0.1, ox - 5.05, 1.1, oz + 2.2, { cast: false });
    W.panels = []; for (const x of [-3, 0, 3]) for (const z of [-2, 1]) { const p = box(scene, E('#f1efe8', 0.3), 1.2, 0.03, 0.6, ox + x, H - 0.02, oz + z, { cast: false }); W.panels.push(p.material); }
    W.desks = [];
    for (const [x, z] of [[-2.6, -2.0], [0, -2.0], [2.6, -2.0], [-2.6, 0.6], [0, 0.6], [2.6, 0.6]]) {
      const g = new THREE.Group(); g.position.set(ox + x, 0, oz + z); scene.add(g); W.desks.push(g);
      box(g, M('#d8cdb8', { roughness: 0.5 }), 1.5, 0.05, 0.75, 0, 0.75, 0); for (const sx of [-1, 1]) box(g, M('#9a9a9a', { metalness: 0.4 }), 0.05, 0.73, 0.7, sx * 0.7, 0.37, 0);
      box(g, M('#1d1f23'), 0.6, 0.38, 0.04, 0, 1.06, -0.2); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.33), new THREE.MeshStandardMaterial({ color: '#203040', emissive: '#4d6b8a', emissiveIntensity: 0.35 })); s.position.set(0, 1.06, -0.177); g.add(s);
      box(g, M('#1d1f23'), 0.05, 0.25, 0.05, 0, 0.88, -0.22); box(g, M('#2a2c30'), 0.42, 0.02, 0.14, 0, 0.785, 0.05);
      box(g, M('#ece6d6'), 0.21, 0.01, 0.29, 0.45, 0.785, 0.0, { cast: false });
      const ch = chair(g, 0, 0.62, PI, '#3d4651'); ch.position.y = -0.0;
    }
    W.offLamp = tableLamp(scene, ox - 0.55, 0.775, oz + 0.45); addL(W, 'off', W.offLamp.light, 0, 2.6);
    for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 2.0], [1.3, 2.0]]) point(scene, W, 'off', ox + x * 2, 2.7, oz + z, '#fff6ea', 4.5, 0, 9);
    addL(W, 'off', W.offNight = new THREE.PointLight('#7f93b8', 0, 9, 1.4), 0, 1.6); W.offNight.position.set(ox, 2.2, oz - 3.2); scene.add(W.offNight);
    // plantas
    for (const x of [-4.5, 4.5]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.45, 14), M('#7c6a58')); pot.position.set(ox + x, 0.22, oz + 3.5); scene.add(pot); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), M('#4f7a48', { flatShading: true })); l.position.set(ox + x + Math.cos(i * 1.3) * 0.13, 0.6 + i * 0.12, oz + 3.5 + Math.sin(i * 1.3) * 0.13); scene.add(l); } }
    // celular que se cae
    W.fphone = box(scene, M('#18191c', { roughness: 0.3 }), 0.08, 0.16, 0.012, 0, -5, 0); W.fphone.visible = false;
  }

  // ================= FACHADA de la casa (exterior)
  { const [ox, oz] = EX; const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g); W.ext = g;
    box(g, M('#6f8a5a', { roughness: 1 }), 80, 0.06, 80, 0, 0.0, 0, { cast: false });
    box(g, M('#9a9184', { roughness: 1 }), 1.3, 0.04, 12, 0, 0.04, 6.4, { cast: false });
    const wallm = M('#a49883', { roughness: 0.95 });
    // fachada con huecos (puerta y 4 ventanas) y cuerpo de la casa detrás
    const fw = (a, b, y0, y1) => box(g, wallm, b - a, y1 - y0, 0.2, (a + b) / 2, (y0 + y1) / 2, 0);
    fw(-4.5, -0.5, 0, 3.2); fw(0.5, 4.5, 0, 3.2); fw(-0.5, 0.5, 2.15, 3.2);
    box(g, M('#2b2723'), 1.0, 2.15, 0.1, 0, 1.075, -0.6, { cast: false });
    box(g, wallm, 9, 3.2, 6, 0, 1.6, -3.7);
    for (let y = 0.3; y < 3.2; y += 0.3) box(g, M('#968a76'), 9.02, 0.03, 0.21, 0, y, 0.01, { cast: false });
    W.extWins = [];
    for (const [x, y] of [[-2.6, 1.5], [2.6, 1.5], [-2.6, 4.3], [2.6, 4.3]]) {
      const m = new THREE.MeshStandardMaterial({ color: '#3a4350', emissive: '#e3b46e', emissiveIntensity: 0, roughness: 0.3 }); W.extWins.push(m);
      box(g, m, 1.1, 1.2, 0.05, x, y, 0.12, { cast: false }); box(g, M('#e7e1d4'), 1.25, 0.08, 0.1, x, y - 0.64, 0.16); box(g, M('#e7e1d4'), 0.06, 1.2, 0.1, x, y, 0.16); box(g, M('#e7e1d4'), 1.1, 0.06, 0.1, x, y, 0.16);
      for (const sx of [-1, 1]) box(g, M('#5f6e66'), 0.35, 1.25, 0.05, x + sx * 0.75, y, 0.14);
    }
    // segundo piso (hastial) y techo
    box(g, wallm, 7, 2.6, 5, 0, 4.4, -2.8);
    const roof = triPrism(M('#5a4a42', { roughness: 0.9 }), 9.8, 2.6, 6.8); roof.position.set(0, 5.7, -2.9); g.add(roof);
    const roof2 = triPrism(M('#5a4a42', { roughness: 0.9 }), 10, 1.4, 0.3); roof2.position.set(0, 3.2, 0.2); g.add(roof2);
    // porche
    box(g, M('#8a7e6e'), 2.6, 0.18, 1.4, 0, 0.09, 0.8); box(g, M('#8a7e6e'), 2.0, 0.09, 0.4, 0, 0.045, 1.7);
    for (const sx of [-1, 1]) box(g, M('#e7e1d4'), 0.14, 2.5, 0.14, sx * 1.15, 1.35, 1.4);
    box(g, M('#6a5a50'), 2.8, 0.1, 1.6, 0, 2.62, 0.75);
    W.porchMat = new THREE.MeshStandardMaterial({ color: '#e8d6b0', emissive: '#ffcf8a', emissiveIntensity: 0 }); box(g, W.porchMat, 0.18, 0.22, 0.12, 0.85, 2.3, 0.16, { cast: false });
    W.porch = point(scene, W, 'ext', ox + 0.85, 2.2, oz + 0.6, '#ffcf8a', 0, 3.5, 8);
    // puerta con bisagra (x = -0.5), abre hacia dentro
    W.extDoor = new THREE.Group(); W.extDoor.position.set(-0.5, 0, 0.05); g.add(W.extDoor); box(W.extDoor, M('#5a3e2a', { roughness: 0.6 }), 1.0, 2.12, 0.06, 0.5, 1.06, 0);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), M('#b0903e', { metalness: 0.7, roughness: 0.4 })); kn.position.set(0.85, 1.0, 0.05); W.extDoor.add(kn);
    // cerca, árboles, buzón, hojas
    for (let x = -9; x <= 9; x += 0.5) { if (Math.abs(x) < 1) continue; box(g, M('#ddd5c4'), 0.08, 0.8, 0.05, x, 0.4, 11.5); }
    box(g, M('#ddd5c4'), 7.9, 0.06, 0.05, -5.0, 0.6, 11.5); box(g, M('#ddd5c4'), 7.9, 0.06, 0.05, 5.0, 0.6, 11.5);
    for (const [x, z, s] of [[-6.5, 2.5, 1.3], [6.8, 3.5, 1.5], [-8, -4, 1.6], [9, -3, 1.4]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.6, 8), M('#5a4632')); t.position.set(x, 1.3, z); t.castShadow = true; g.add(t); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (1 - k * 0.2), 0), M(['#4d6b3c', '#56743f', '#46623a'][k], { flatShading: true })); c.position.set(x + (k - 1) * 0.3, 2.8 + k * 0.7, z); c.castShadow = true; g.add(c); } }
    box(g, M('#5a4632'), 0.08, 1.1, 0.08, 1.4, 0.55, 10.8); box(g, M('#6e7d84', { metalness: 0.4 }), 0.25, 0.25, 0.45, 1.4, 1.2, 10.8);
    for (let i = 0; i < 40; i++) { const l = box(g, M(['#9a6a3a', '#7d5a32', '#a88446'][i % 3]), 0.12, 0.01, 0.08, (rnd() - 0.5) * 9, 0.04, 1.5 + rnd() * 9, { cast: false }); l.rotation.y = rnd() * 3; }
    W.moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#d9d6c8', fog: false })); W.moon.position.set(ox + 14, 22, oz - 40); scene.add(W.moon);
  }

  // ================= BODA (jardín)
  { const [ox, oz] = WD; const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
    box(g, M('#6f8f58', { roughness: 1 }), 80, 0.06, 80, 0, 0.0, 0, { cast: false });
    box(g, M('#e6e0d4', { roughness: 1 }), 1.2, 0.02, 9, 0, 0.04, 2.5, { cast: false });
    const white = M('#ece8de', { roughness: 0.7 });
    for (const sx of [-1, 1]) box(g, white, 0.14, 2.6, 0.14, sx * 1.1, 1.3, -2.2);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 10, 30, PI), white); arc.position.set(0, 2.6, -2.2); arc.castShadow = true; g.add(arc);
    for (let i = 0; i < 22; i++) { const a = (i / 21) * PI; const f = new THREE.Mesh(new THREE.SphereGeometry(0.1 + (i % 3) * 0.02, 10, 8), M(['#d9a8a8', '#ece8de', '#b9c99a', '#e2c6a0'][i % 4])); f.position.set(Math.cos(a) * 1.1, 2.6 + Math.sin(a) * 1.1, -2.15); g.add(f); }
    for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const ch = chair(g, sx * (1.2 + c * 0.75), 1.2 + r * 1.1, PI, '#efe9dc'); }
    for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), M(['#4a6a3e', '#557548'][i % 2], { flatShading: true })); h.position.set(-8 + i * 2, 0.7, -5); h.castShadow = true; g.add(h); }
    for (const [x, z] of [[-7, -7], [7, -8], [-10, 3]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 3, 8), M('#5a4632')); t.position.set(x, 1.5, z); g.add(t); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), M('#4e6d3f', { flatShading: true })); c.position.set(x, 3.6, z); c.castShadow = true; g.add(c); }
    W.petals = []; const pr = mulberry32(5);
    for (let i = 0; i < 70; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.035), new THREE.MeshStandardMaterial({ color: ['#e0b4b4', '#ece6dc', '#d79a9a'][i % 3], side: THREE.DoubleSide })); p.userData = { x: (pr() - 0.5) * 3, z: -2.6 + pr() * 4.5, sp: 0.3 + pr() * 0.3, ph: pr() * 10 }; g.add(p); W.petals.push(p); }
  }
  return W;
}

// ---------------------------------------------------------------- reparto
const SKIN = '#e9c6a4';
const cast = [
  { name: 'prota', height: 1.8, skin: SKIN, shirt: '#46627d', pants: '#2f343d', shoes: '#2a2a2a', hair: '#3a2a1e', hairStyle: 'curly', broom: true },
  { name: 'gemelo', height: 1.8, skin: SKIN, shirt: '#46627d', pants: '#2f343d', shoes: '#2a2a2a', hair: '#3a2a1e', hairStyle: 'curly' },
  { name: 'esposa', height: 1.7, skin: '#ecc9a8', shirt: '#a9676a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#5a3a24', hairStyle: 'long' },
  { name: 'papa', height: 1.8, skin: '#e3bf9c', shirt: '#9fb3c4', pants: '#9fb3c4', shoes: '#9fb3c4', hair: '#9b9893', hairStyle: 'curly' },
  { name: 'mama', height: 1.7, skin: '#ecc9a8', shirt: '#7d8f6a', pants: '#5a4a3a', shoes: '#3a2a22', hair: '#4a3020', hairStyle: 'bun' },
  { name: 'nino', height: 1.0, skin: SKIN, shirt: '#c2a35a', pants: '#4a5a6a', shoes: '#2a2a2a', hair: '#3a2a1e', hairStyle: 'curly' },
  { name: 'bebe1', height: 0.72, skin: SKIN, shirt: '#e6dfcf', pants: '#e6dfcf', shoes: '#e6dfcf' },
  { name: 'bebe2', height: 0.72, skin: SKIN, shirt: '#e6dfcf', pants: '#e6dfcf', shoes: '#e6dfcf' },
  { name: 'jefe', height: 1.85, skin: '#d9b08c', shirt: '#4a4d52', pants: '#2b2c2f', shoes: '#1d1d1d', hair: '#2b2b2b', hairStyle: 'curly', glasses: true },
  { name: 'co1', height: 1.72, skin: '#ecc9a8', shirt: '#8a6e5c', pants: '#3e4148', shoes: '#2a2a2a', hair: '#2a1a10', hairStyle: 'long' },
  { name: 'co2', height: 1.78, skin: '#c99a74', shirt: '#5f7d6e', pants: '#34383f', shoes: '#2a2a2a', hair: '#5a4030', hairStyle: 'curly' },
  { name: 'co3', height: 1.7, skin: '#e9c6a4', shirt: '#8f86a3', pants: '#3e4148', shoes: '#2a2a2a', hair: '#1f1f1f', hairStyle: 'bun' },
];

// ---------------------------------------------------------------- puesta en escena
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }
const DAY = (set) => ({ set, night: 0 }), NIGHT = (set) => ({ set, night: 1 });
function sitAt(c, x, seat, z, fx, fz) { c.place(x, seat + 0.5 * c.dims.f - c.dims.L, z, fx, fz); c.pose('sit'); return c; }
function lie(c, x, y, z, yaw) { c.root.rotation.order = 'YXZ'; c.root.rotation.set(-PI / 2, yaw, 0); c.root.position.set(x, y + 0.5 * c.dims.f, z); return c; }
const head = (d, n) => d.C[n].headWorld(new THREE.Vector3());
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
/** cámara frente a la cara de alguien (según hacia dónde mira su cuerpo) */
const faceCam = (name, o = {}) => ({
  fov: o.fov ?? 42,
  dyn(u, d) {
    const c = d.C[name]; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y + (o.yaw ?? 0); const e = (o.ease ?? easeInOut)(u);
    const dist = lerp(o.dist ?? 1.6, o.dist1 ?? (o.dist ?? 1.6) * 0.85, e), side = lerp(o.side ?? 0.3, o.side1 ?? o.side ?? 0.3, e), up = lerp(o.up ?? 0.05, o.up1 ?? o.up ?? 0.05, e);
    const fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return { pos: new THREE.Vector3(h.x + fx * dist + rx * side, h.y + up, h.z + fz * dist + rz * side), look: new THREE.Vector3(h.x, h.y + (o.lookDy ?? -0.04), h.z) };
  },
});
/** cámara con desplazamiento fijo (en el mundo) respecto a la cabeza de alguien */
const overCam = (name, a, b = a, fov = 42, look = [0, 0, 0]) => ({
  fov, dyn(u, d) { const h = head(d, name); const e = easeInOut(u); return { pos: new THREE.Vector3(h.x + lerp(a[0], b[0], e), h.y + lerp(a[1], b[1], e), h.z + lerp(a[2], b[2], e)), look: h.clone().add(v3(look)) }; },
});
const still = (fp, fl, tp, tl, fov = 44, ease = easeInOut) => ({ fov, from: { pos: fp, look: fl }, to: { pos: tp, look: tl }, ease });

// poses frecuentes
const SEAT_SOFA = 0.47, SEAT_CHAIR = 0.48;
function papaBed(C, o = {}) { const p = lie(C.papa, HO[0], 0.66, HO[1] - 0.62, 0); p.expression = o.expr ?? 'sad'; p.turnHead(o.turn ?? 0); p.forceBlink = !!o.closed; return p; }
function protaHosp(C, x = 0.95, look = 0, z = -1.3) { const s = C.prota; s.place(HO[0] + x, 0, HO[1] + z, HO[0] - 5, HO[1] - 1.3); s.expression = 'sad'; s.lookDown(look); return s; }
function phoneEar(c, P, k = 1) { c.hombroDer.rotation.z = -2.75 * k; c.hombroDer.rotation.x = -0.15 * k; P.phone[c.name] = k > 0.5; }
function protaDesk(C) { return sitAt(C.prota, OF[0], SEAT_CHAIR, OF[1] + 1.22, OF[0], OF[1] - 5); }
function twinSofa(C, P, o = {}) { const g = sitAt(C.gemelo, LV[0] + 0.45, SEAT_SOFA, LV[1] + 0.95, LV[0] + 0.45, LV[1] - 5); g.brazos(-0.35, -0.35); P.cap.gemelo = false; P.tableCap = true; return g; }
function coworkers(C, t) {
  sitAt(C.co1, OF[0] - 2.6, SEAT_CHAIR, OF[1] + 1.22, OF[0] - 2.6, OF[1] - 5); C.co1.brazos(-1.25 + Math.sin(t * 9) * 0.05, -1.25 - Math.sin(t * 9) * 0.05);
  sitAt(C.co2, OF[0] - 2.6, SEAT_CHAIR, OF[1] - 1.38, OF[0] - 2.6, OF[1] - 6); C.co2.brazos(-1.2, -1.25 + Math.sin(t * 8) * 0.05);
  sitAt(C.co3, OF[0], SEAT_CHAIR, OF[1] - 1.38, OF[0], OF[1] - 6); C.co3.brazos(-1.25 + Math.sin(t * 10) * 0.05, -1.2);
}
const SEPIA = () => 0.55;

const T = [0, 1.55, 3.10, 4.62, 5.54, 7.00, 8.48, 10.49, 11.60, 13.96, 15.25, 17.01, 18.39, 19.75, 21.26, 22.64, 24.82, 26.00, 28.35, 30.37, 31.99, 33.70, 35.19, 37.18, 39.49, 41.28, 43.19, 45.12, 47.22, 48.47, 49.45, 51.30, 52.20, 53.58, 54.29, 56.11, 58.79, 60.05, 61.31, 62.75];
const ALL = cast.map((c) => c.name);


const SHOTS = [
  // ---------------- el hospital
  { word: 'Mi papá murió de repente', subject: 'papa', desc: 'Papá en la cama del hospital; el hijo a un lado',
    setup({ C, P }) { only(C, ['papa', 'prota']); Object.assign(P, DAY('hosp')); papaBed(C, { expr: 'sad', closed: true }); protaHosp(C, 0.95, 0.3); },
    cam: still(A(HO, -2.0, 1.85, 1.3), A(HO, 0.25, 0.95, -1.5), A(HO, -1.6, 1.8, 0.7), A(HO, 0.25, 0.95, -1.6), 46) },
  { word: 'antes de morir solo me dijo una palabra', subject: 'papa', desc: 'Primer plano: papá voltea hacia su hijo',
    setup({ C, P, u }) { only(C, ['papa', 'prota']); Object.assign(P, DAY('hosp')); papaBed(C, { expr: 'neutral', closed: u < 0.3 }); protaHosp(C, 0.95, 0.3); },
    cam: overCam('papa', [0.15, 1.05, 0.75], [0.12, 0.85, 0.6], 40, [0, 0, 0]) },
  { word: 'una palabra', subject: 'prota', desc: 'El hijo se acerca para escuchar',
    setup({ C, P, u }) { only(C, ['papa', 'prota']); Object.assign(P, DAY('hosp')); papaBed(C, { expr: 'neutral' }); protaHosp(C, lerp(0.95, 0.75, easeInOut(u)), 0.45); C.prota.expression = 'sad'; },
    cam: { fov: 44, dyn(u, d) { const m = head(d, 'papa').add(head(d, 'prota')).multiplyScalar(0.5); return { pos: v3(A(HO, -0.7, 2.0, lerp(1.0, 0.6, easeInOut(u)))), look: m }; } } },
  { word: 'dos', subject: [HO[0] - 0.3, 1.1, HO[1] - 1.9], desc: 'Dos: levanta la mano; el monitor se apaga',
    setup({ C, P, u }) { only(C, ['papa', 'prota']); Object.assign(P, DAY('hosp')); const up = easeOut(clamp(u / 0.3)) * (1 - easeIn(clamp((u - 0.62) / 0.25)));
      const p = papaBed(C, { expr: 'neutral', closed: u > 0.75 }); p.hombroDer.rotation.x = -1.5 * up; P.flat = u > 0.72; protaHosp(C, 0.8, 0.45, -2.35); C.prota.expression = u > 0.78 ? 'cry' : 'sad'; },
    cam: still(A(HO, -1.35, 1.75, -0.35), A(HO, 0.05, 1.05, -1.9), A(HO, -1.25, 1.7, -0.5), A(HO, 0.05, 1.05, -1.9), 46) },

  // ---------------- el tablero de pistas
  { word: 'Pasé muchísimo tiempo intentando entender', subject: [ST[0], 1.6, ST[1] - 2.3], desc: 'De noche frente al tablero de pistas',
    setup({ C, P, t }) { only(C, ['prota']); Object.assign(P, NIGHT('study')); const s = sitAt(C.prota, ST[0], SEAT_CHAIR, ST[1] - 1.2, ST[0], ST[1] - 5); s.brazos(-1.2, -1.2 + Math.sin(t * 6) * 0.05); s.lookUp(0.15); },
    cam: still(A(ST, 1.95, 2.05, 0.7), A(ST, -0.2, 1.4, -2.2), A(ST, 1.7, 1.95, 0.2), A(ST, -0.2, 1.45, -2.3), 48) },
  { word: 'qué significaba', subject: 'prota', desc: 'Se rasca la cabeza pensando',
    setup({ C, P, t }) { only(C, ['prota']); Object.assign(P, NIGHT('study')); const s = sitAt(C.prota, ST[0], SEAT_CHAIR, ST[1] - 1.2, ST[0], ST[1] - 5); s.brazos(-1.0, -2.55 + Math.sin(t * 14) * 0.12); s.hombroDer.rotation.z = -0.35; s.lookUp(0.2); s.turnHead(0.15); s.expression = 'neutral'; },
    cam: overCam('prota', [0.6, -0.05, -1.35], [0.5, -0.05, -1.15], 44) },
  { word: 'pero nunca encontré una explicación', subject: 'prota', desc: 'Se recarga, triste: nunca encontró explicación',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('study')); const s = sitAt(C.prota, ST[0], SEAT_CHAIR, ST[1] - 1.2, ST[0], ST[1] - 5); s.brazos(0.05, 0.05); s.lookDown(0.35); s.expression = 'sad'; },
    cam: overCam('prota', [-0.55, 0.05, -1.3], [-0.75, 0.12, -1.6], 44) },

  // ---------------- la boda y la casa
  { word: 'Años después me casé', subject: [WD[0], 1.4, WD[1] - 1.6], desc: 'La boda bajo el arco',
    setup({ C, P, t }) { only(C, ['prota', 'esposa', 'mama', 'co1', 'co2', 'co3', 'jefe']); Object.assign(P, DAY('wed')); P.wed = true;
      const a = C.prota.place(WD[0] - 0.42, 0, WD[1] - 1.6, WD[0] + 1, WD[1] - 1.6); a.brazos(-0.5, -0.5); a.expression = 'smile';
      const b = C.esposa.place(WD[0] + 0.42, 0, WD[1] - 1.6, WD[0] - 1, WD[1] - 1.6); b.brazos(-0.5, -0.5); b.expression = 'smile';
      [['mama', -1.2, 1.2], ['co1', 1.2, 1.2], ['co2', -1.95, 2.3], ['co3', 1.95, 2.3], ['jefe', -1.2, 3.4]].forEach(([n, x, z]) => { const c = sitAt(C[n], WD[0] + x, 0.48, WD[1] + z, WD[0] + x, WD[1] - 5); c.expression = 'smile'; c.brazos(-0.6 + Math.sin(t * 7 + x) * 0.05, -0.6); }); },
    cam: still(A(WD, 0, 1.55, 7.2), A(WD, 0, 1.3, -1.6), A(WD, 0, 1.5, 4.6), A(WD, 0, 1.3, -1.6), 38) },
  { word: 'nos fuimos a vivir a la vieja casa de mi papá', subject: [EX[0], 1.4, EX[1] + 4], desc: 'Llegan con cajas a la vieja casa',
    setup({ C, P, u, t }) { only(C, ['prota', 'esposa']); Object.assign(P, DAY('ext')); const e = lerp(0, 1, u);
      const a = C.prota.place(EX[0] - 0.4, 0, EX[1] + lerp(8.5, 4.6, e), EX[0] - 0.4, EX[1] - 5); a.pose('walk', t * 0.7); a.brazos(-1.3, -1.3); P.carry.prota = true; a.expression = 'neutral';
      const b = C.esposa.place(EX[0] + 0.45, 0, EX[1] + lerp(9.4, 5.5, e), EX[0] + 0.45, EX[1] - 5); b.pose('walk', t * 0.7 + 1); b.brazos(-1.3, -1.3); P.carry.esposa = true; },
    cam: still(A(EX, 4.6, 1.7, 11.5), A(EX, 0, 1.6, 8.0), A(EX, 3.6, 1.65, 9.6), A(EX, 0, 1.7, 4.8), 46) },
  { word: 'nunca había vuelto a entrar ahí', subject: 'prota', desc: 'Abre la puerta y duda',
    setup({ C, P, u }) { only(C, ['prota', 'esposa']); Object.assign(P, DAY('ext')); const a = C.prota.place(EX[0] + 0.15, 0.18, EX[1] + 1.0, EX[0] + 0.15, EX[1] - 5); a.brazos(-0.1, lerp(-1.4, -1.0, easeInOut(u))); a.expression = 'sad'; a.lookDown(0.12);
      const b = C.esposa.place(EX[0] + 1.0, 0, EX[1] + 2.4, EX[0], EX[1]); b.brazos(-1.3, -1.3); P.carry.esposa = true; b.expression = 'neutral'; P.extDoor = easeInOut(clamp((u - 0.1) / 0.8)) * 1.1; },
    cam: still(A(EX, -2.4, 1.7, 4.4), A(EX, 0.3, 1.3, 0.6), A(EX, -2.0, 1.65, 3.8), A(EX, 0.3, 1.3, 0.5), 50) },
  { word: 'nunca había vuelto', subject: [LV[0] - 1, 0.9, LV[1]], desc: 'Adentro: muebles tapados con sábanas y polvo',
    setup({ C, P, u }) { only(C, ['prota', 'esposa']); Object.assign(P, DAY('liv')); P.sheets = true; P.livDoor = 1.2;
      const a = C.prota.place(LV[0] - 3.3, 0, LV[1] - 1.1, LV[0] + 2, LV[1] + 0.5); a.expression = 'sad'; a.turnHead(lerp(-0.3, 0.3, easeInOut(u)));
      const b = C.esposa.place(LV[0] - 2.9, 0, LV[1] - 0.2, LV[0] + 2, LV[1] + 1); b.expression = 'neutral'; },
    cam: still(A(LV, 3.4, 2.0, -2.5), A(LV, -1.8, 0.9, 0.0), A(LV, 3.0, 1.9, -2.3), A(LV, -2.0, 0.95, -0.2), 52) },

  // ---------------- el ático
  { word: 'Mientras limpiábamos el ático', subject: [AT[0], 1.0, AT[1] - 0.6], desc: 'Limpian el ático',
    setup({ C, P, t }) { only(C, ['prota', 'esposa']); Object.assign(P, DAY('attic')); P.dust = true;
      const a = C.prota.place(AT[0] - 0.7, 0, AT[1] - 0.4, AT[0] - 1.6, AT[1] - 2.4); a.pose('sweep', t); a.broom.visible = true;
      const b = C.esposa.place(AT[0] + 0.75, 0, AT[1] - 1.25, AT[0] + 2.0, AT[1] - 2.2); b.brazos(-0.3, -1.6 + Math.sin(t * 9) * 0.3); P.duster = true; },
    cam: still(A(AT, 0.3, 1.75, 3.2), A(AT, 0, 1.0, -0.9), A(AT, 0.2, 1.65, 2.6), A(AT, 0, 1.0, -1.0), 54) },
  { word: 'esposa encontró una caja con fotos', subject: 'esposa', desc: 'Encuentra la caja y la abre',
    setup({ C, P, u }) { only(C, ['esposa']); Object.assign(P, DAY('attic')); P.dust = true; const b = C.esposa.place(AT[0] + 0.3, 0, AT[1] + 1.0, AT[0] + 0.3, AT[1] - 5); b.pose('kneel'); b.brazos(-0.9, -0.9); b.expression = 'smile'; P.lid = easeInOut(clamp((u - 0.15) / 0.55)); },
    cam: still(A(AT, 1.35, 1.35, -0.35), A(AT, 0.3, 0.6, 0.6), A(AT, 1.15, 1.3, -0.15), A(AT, 0.3, 0.65, 0.65), 46) },
  { word: 'cuando yo era bebé', subject: [AT[0] + 0.3, 1.0, AT[1] + 0.6], ignore: ['esposa'], desc: 'La foto: dos cunas, una tapada',
    setup({ C, P }) { only(C, ['esposa']); Object.assign(P, DAY('attic')); P.lid = 1; const b = C.esposa.place(AT[0] + 0.3, 0, AT[1] + 1.0, AT[0] + 0.3, AT[1] - 5); b.pose('kneel'); b.brazos(-1.15, -1.15); b.lookDown(0.3); b.expression = 'neutral'; P.photo = true; },
    cam: { fov: 38, dyn(u, d) { const p = d.world.photo.position; const e = easeInOut(u); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(d.world.photo.quaternion); return { pos: p.clone().addScaledVector(n, lerp(0.34, 0.27, e)).add(new THREE.Vector3(0.02, 0, 0)), look: p.clone() }; } } },
  { word: 'pero había algo extraño', subject: 'esposa', desc: 'Ella se queda extrañada',
    setup({ C, P }) { only(C, ['esposa']); Object.assign(P, DAY('attic')); P.lid = 1; const b = C.esposa.place(AT[0] + 0.3, 0, AT[1] + 1.0, AT[0] + 0.3, AT[1] - 5); b.pose('kneel'); b.brazos(-1.15, -1.15); b.lookDown(0.2); b.expression = 'neutral'; P.photo = true; },
    cam: faceCam('esposa', { dist: 1.05, dist1: 0.85, side: 0.3, up: 0.02, fov: 42 }) },
  { word: 'En todas las fotos había dos cunas', subject: [AT[0] + 1.2, 0.1, AT[1] + 0.8], ignore: ['esposa'], desc: 'Fotos en el piso: siempre dos cunas',
    setup({ C, P }) { only(C, ['esposa']); Object.assign(P, DAY('attic')); P.lid = 1; P.floorPhotos = true; const b = C.esposa.place(AT[0] + 0.3, 0, AT[1] + 1.0, AT[0] + 1.2, AT[1] + 0.8); b.pose('kneel'); b.brazos(-0.7, -1.1); b.expression = 'neutral'; },
    cam: still(A(AT, 1.15, 1.55, 1.25), A(AT, 1.2, 0.0, 0.75), A(AT, 1.18, 1.25, 1.12), A(AT, 1.2, 0.0, 0.78), 46) },

  // ---------------- las dos cunas
  { word: 'una junto a la otra', subject: [NR[0], 0.7, NR[1] - 1.5], ignore: ['bebe1'], sepia: SEPIA, desc: 'Las dos cunas una junto a la otra',
    setup({ C, P }) { only(C, ['bebe1']); Object.assign(P, DAY('nurs')); lie(C.bebe1, NR[0] - 0.32, 0.5, NR[1] - 1.5, PI / 2); C.bebe1.forceBlink = true; },
    cam: still(A(NR, -1.4, 1.5, 1.2), A(NR, -0.4, 0.65, -1.5), A(NR, 1.4, 1.5, 1.2), A(NR, 0.4, 0.65, -1.5), 44) },
  { word: 'una siempre estaba tapada con una sábana', subject: [NR[0] + 0.65, 0.8, NR[1] - 1.5], ignore: ['bebe1'], sepia: SEPIA, desc: 'La cuna tapada con la sábana parece respirar',
    setup({ C, P }) { only(C, ['bebe1']); Object.assign(P, DAY('nurs')); lie(C.bebe1, NR[0] - 0.32, 0.5, NR[1] - 1.5, PI / 2); C.bebe1.forceBlink = true; P.breath = 1; },
    cam: still(A(NR, 0.75, 1.45, 1.2), A(NR, 0.65, 0.75, -1.5), A(NR, 0.72, 1.3, 0.1), A(NR, 0.65, 0.75, -1.5), 44, easeOut) },
  { word: 'Mi mamá siempre me dijo que yo era hijo único', subject: 'mama', ignore: ['mama', 'nino'], sepia: SEPIA, desc: 'Recuerdo: mamá y su único hijo',
    setup({ C, P, t }) { only(C, ['mama', 'nino']); Object.assign(P, DAY('liv')); const m = sitAt(C.mama, LV[0] - 0.2, SEAT_SOFA, LV[1] + 0.95, LV[0] - 0.2, LV[1] - 5); m.brazos(-0.5, -0.9); m.expression = 'smile'; m.turnHead(-0.35);
      const n = C.nino.place(LV[0] + 0.38, 0, LV[1] + 0.3, LV[0] + 0.3, LV[1] - 5); n.expression = 'smile'; n.brazos(Math.sin(t * 3) * 0.1, -0.2); },
    cam: still(A(LV, 0.1, 1.3, -1.9), A(LV, 0.1, 1.05, 0.9), A(LV, 0.1, 1.25, -1.35), A(LV, 0.1, 1.05, 0.9), 44) },
  { word: 'así que no le di importancia', subject: 'prota', ignore: ['prota', 'esposa'], desc: 'Se encoge de hombros y cierra la caja',
    setup({ C, P, u }) { only(C, ['prota', 'esposa']); Object.assign(P, DAY('attic')); P.dust = true; P.lid = 1 - easeInOut(clamp((u - 0.4) / 0.4));
      const a = C.prota.place(AT[0] - 0.55, 0, AT[1] + 1.3, AT[0] + 0.3, AT[1] + 0.4); const k = Math.sin(clamp(u / 0.5) * PI); a.hombroIzq.rotation.z = -0.5 * k; a.hombroDer.rotation.z = 0.5 * k; a.brazos(-0.4 * k, -0.4 * k); a.expression = 'neutral';
      const b = C.esposa.place(AT[0] + 0.3, 0, AT[1] + 1.0, AT[0] + 0.3, AT[1] - 5); b.pose('kneel'); b.brazos(-0.9, -0.9); b.expression = 'neutral'; b.turnHead(-0.4); },
    cam: still(A(AT, 1.0, 1.6, -1.3), A(AT, -0.1, 1.0, 1.0), A(AT, 0.85, 1.55, -1.0), A(AT, -0.1, 1.0, 1.0), 48) },

  // ---------------- la oficina
  { word: 'en mi trabajo contrataron a un hombre nuevo', subject: 'gemelo', ignore: ALL, desc: 'El jefe trae al hombre nuevo',
    setup({ C, P, t, u }) { only(C, ['prota', 'gemelo', 'jefe', 'co1', 'co2', 'co3']); Object.assign(P, DAY('off')); P.cap.gemelo = true; coworkers(C, t);
      const a = protaDesk(C); a.brazos(-1.2, -1.2); a.turnHead(-0.8 * easeInOut(clamp(u / 0.5)));
      const e = easeOut(clamp(u / 0.85)); const j = C.jefe.place(OF[0] + lerp(-4.0, -0.6, e), 0, OF[1] + 2.5, OF[0] + 5, OF[1] + 2.5); if (u < 0.85) j.pose('walk', t * 0.6); j.expression = 'smile';
      const g = C.gemelo.place(OF[0] + lerp(-4.9, -1.5, e), 0, OF[1] + 2.5, OF[0] + 5, OF[1] + 2.5); if (u < 0.85) g.pose('walk', t * 0.6 + 1); },
    cam: still(A(OF, 3.9, 2.2, 3.6), A(OF, -1.6, 1.1, 1.9), A(OF, 3.4, 2.0, 3.3), A(OF, -1.8, 1.15, 2.0), 46) },
  { word: 'Todos decían', subject: 'gemelo', ignore: ['gemelo', 'jefe'], desc: 'El nuevo: gorra y lentes oscuros',
    setup({ C, P }) { only(C, ['gemelo']); Object.assign(P, DAY('off')); P.cap.gemelo = true; C.gemelo.place(OF[0] - 1.6, 0, OF[1] + 2.5, OF[0] + 2, OF[1] + 2.0); },
    cam: faceCam('gemelo', { dist: 2.3, dist1: 1.8, side: 0.25, up: 0.05, fov: 40 }) },
  { word: 'que nos parecíamos muchísimo', subject: [OF[0], 1.4, OF[1] + 2.5], ignore: ALL, desc: 'Todos dicen que se parecen',
    setup({ C, P, t, u }) { only(C, ['prota', 'gemelo', 'co1', 'co2']); Object.assign(P, DAY('off')); P.cap.gemelo = true;
      C.prota.place(OF[0] - 1.3, 0, OF[1] + 2.0, OF[0] - 6, OF[1] + 2.0).expression = 'smile'; C.prota.turnHead(0.3);
      C.gemelo.place(OF[0] - 1.3, 0, OF[1] + 3.0, OF[0] - 6, OF[1] + 3.0);
      const a = C.co1.place(OF[0] + 0.4, 0, OF[1] + 1.9, OF[0] - 1.3, OF[1] + 2.5); a.pose('point'); a.expression = 'smile'; a.turnHead(Math.sin(t * 3) * 0.3);
      const b = C.co2.place(OF[0] + 0.5, 0, OF[1] + 3.2, OF[0] - 1.3, OF[1] + 2.5); b.brazos(-0.2, -0.6); b.expression = 'smile'; b.turnHead(Math.sin(t * 3 + 1) * 0.3); },
    cam: still(A(OF, -4.6, 1.85, 2.5), A(OF, -0.6, 1.3, 2.5), A(OF, -4.3, 1.8, 2.5), A(OF, -0.6, 1.3, 2.5), 50) },
  { word: 'aunque él siempre usaba gorra y lentes oscuros', subject: 'gemelo', ignore: ['gemelo'], desc: 'Siempre con gorra y lentes, trabajando',
    setup({ C, P, t }) { only(C, ['gemelo', 'co1', 'co2', 'co3']); Object.assign(P, DAY('off')); P.cap.gemelo = true; coworkers(C, t); const g = sitAt(C.gemelo, OF[0] + 2.6, SEAT_CHAIR, OF[1] + 1.22, OF[0] + 2.6, OF[1] - 5); g.brazos(-1.25 + Math.sin(t * 11) * 0.05, -1.25 - Math.sin(t * 11) * 0.05); },
    cam: overCam('gemelo', [1.5, 0.12, -1.35], [1.2, 0.08, -1.05], 42, [0, -0.08, 0]) },
  { word: 'casi nunca hablaba conmigo', subject: 'prota', ignore: ALL, desc: 'Lo saluda y el otro se va sin hablar',
    setup({ C, P, t, u }) { only(C, ['prota', 'gemelo']); Object.assign(P, DAY('off')); P.cap.gemelo = true;
      const a = C.prota.place(OF[0] + 0.9, 0, OF[1] + 2.2, OF[0] - 2, OF[1] + 1.2); const w = clamp(u / 0.5); a.brazos(0, -2.6 * Math.sin(w * PI) ** 0.3 * (u < 0.5 ? 1 : 0) + (u < 0.5 ? Math.sin(t * 14) * 0.2 : 0)); a.expression = u < 0.5 ? 'smile' : 'neutral';
      const g = C.gemelo.place(OF[0] + lerp(-0.4, -2.6, easeIn(clamp((u - 0.15) / 0.85))), 0, OF[1] + 2.8, OF[0] - 6, OF[1] + 2.8); if (u > 0.15) g.pose('walk', t * 0.6); },
    cam: still(A(OF, 1.9, 1.75, -0.2), A(OF, 0.0, 1.25, 2.4), A(OF, 1.8, 1.72, -0.15), A(OF, -0.3, 1.25, 2.5), 58) },

  // ---------------- la llamada
  { word: 'Una noche me quedé hasta tarde en la oficina', subject: 'prota', ignore: ['prota'], desc: 'La oficina vacía de noche',
    setup({ C, P, t }) { only(C, ['prota']); Object.assign(P, NIGHT('off')); const a = protaDesk(C); a.brazos(-1.25 + Math.sin(t * 10) * 0.05, -1.25 - Math.sin(t * 10) * 0.05); a.expression = 'sleepy'; },
    cam: still(A(OF, -3.4, 2.2, 3.6), A(OF, 0, 0.9, 0.6), A(OF, -2.7, 2.0, 3.2), A(OF, 0, 0.95, 0.7), 46) },
  { word: 'y le marqué a mi esposa para avisarle', subject: 'prota', ignore: ['prota'], desc: 'Le marca a su esposa',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, NIGHT('off')); const a = protaDesk(C); a.brazos(-1.0, 0); phoneEar(a, P, easeInOut(clamp(u / 0.35))); a.expression = 'neutral'; },
    cam: overCam('prota', [1.4, 0.1, -1.4], [1.05, 0.06, -1.1], 42) },
  { word: 'Ella contestó muy confundida', subject: 'esposa', ignore: ['esposa'], desc: 'Ella contesta confundida en la casa',
    setup({ C, P }) { only(C, ['esposa']); Object.assign(P, NIGHT('liv')); P.tableCap = true; const b = C.esposa.place(LV[0] - 2.5, 0, LV[1] - 1.6, LV[0], LV[1] + 2.5); phoneEar(b, P, 1); b.brazos(-0.3, b.hombroDer.rotation.x); b.expression = 'neutral'; b.turnHead(-0.15); },
    cam: faceCam('esposa', { dist: 2.1, dist1: 1.7, side: 0.2, up: 0.05, fov: 42 }) },
  { word: 'cómo que vas a llegar tarde', subject: 'esposa', ignore: ['esposa'], desc: 'Voltea hacia el sillón',
    setup({ C, P, u }) { only(C, ['esposa']); Object.assign(P, NIGHT('liv')); P.tableCap = true; const b = C.esposa.place(LV[0] - 2.5, 0, LV[1] - 1.6, LV[0], LV[1] + 2.5); phoneEar(b, P, 1); b.expression = 'neutral'; b.turnHead(lerp(-0.15, 0.7, easeInOut(clamp(u / 0.6)))); b.lookUp(0.05); },
    cam: faceCam('esposa', { dist: 1.8, dist1: 1.5, side: 0.35, up: 0.05, fov: 42 }) },
  { word: 'si acabas de entrar', subject: 'gemelo', ignore: ['gemelo'], desc: 'Alguien sentado en el sillón, de espaldas',
    setup({ C, P }) { only(C, ['gemelo']); Object.assign(P, NIGHT('liv')); twinSofa(C, P); },
    cam: still(A(LV, 1.2, 1.55, 2.85), A(LV, 0.4, 1.2, 0.6), A(LV, 0.85, 1.5, 2.45), A(LV, 0.45, 1.25, 0.6), 44) },
  { word: 'estás aquí sentado en el sillón', subject: 'gemelo', ignore: ['gemelo'], desc: 'De perfil: es idéntico; la gorra y los lentes en la mesa',
    setup({ C, P }) { only(C, ['gemelo']); Object.assign(P, NIGHT('liv')); twinSofa(C, P); },
    cam: { fov: 42, dyn(u, d) { const e = easeInOut(u); const h = head(d, 'gemelo'); return { pos: v3(A(LV, lerp(2.0, 1.6, e), lerp(1.1, 1.55, e), lerp(-0.1, 0.2, e))), look: h.clone().add(new THREE.Vector3(0, lerp(-0.85, 0, e), lerp(-0.75, 0, e))) }; } } },

  // ---------------- todo encaja
  { word: 'En ese instante', subject: 'prota', ignore: ['prota'], desc: 'Él se congela en la oficina',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('off')); const a = protaDesk(C); a.brazos(-1.0, 0); phoneEar(a, P, 1); a.expression = 'scared'; },
    cam: overCam('prota', [1.4, 0.08, -1.35], [0.9, 0.04, -0.9], 42) },
  { word: 'recordé las dos cunas', subject: [NR[0], 0.7, NR[1] - 1.5], ignore: ['bebe1'], sepia: SEPIA, desc: 'Recuerda las dos cunas',
    setup({ C, P }) { only(C, ['bebe1']); Object.assign(P, DAY('nurs')); lie(C.bebe1, NR[0] - 0.32, 0.5, NR[1] - 1.5, PI / 2); C.bebe1.forceBlink = true; P.breath = 1; },
    cam: still(A(NR, 0, 1.55, 1.4), A(NR, 0, 0.65, -1.5), A(NR, 0, 1.4, 0.5), A(NR, 0, 0.65, -1.5), 44) },
  { word: 'la sábana', subject: 'bebe2', ignore: ['bebe1', 'bebe2'], sepia: SEPIA, desc: 'La sábana cae: hay otro bebé',
    setup({ C, P, u }) { only(C, ['bebe1', 'bebe2']); Object.assign(P, DAY('nurs')); lie(C.bebe1, NR[0] - 0.32, 0.5, NR[1] - 1.5, PI / 2); C.bebe1.forceBlink = true; lie(C.bebe2, NR[0] + 0.98, 0.5, NR[1] - 1.5, PI / 2); P.sheetFall = easeIn(clamp(u / 0.45)); },
    cam: still(A(NR, 0.6, 2.25, -0.8), A(NR, 0.5, 0.5, -1.5), A(NR, 0.6, 2.05, -0.95), A(NR, 0.5, 0.5, -1.5), 46) },
  { word: 'y la última palabra de mi papá', subject: [HO[0] - 0.3, 1.1, HO[1] - 1.9], ignore: ['papa'], sepia: SEPIA, desc: 'La última palabra de su papá: dos',
    setup({ C, P, u }) { only(C, ['papa']); Object.assign(P, DAY('hosp')); const p = papaBed(C, { expr: 'neutral' }); p.hombroDer.rotation.x = -1.5 * easeOut(clamp(u / 0.3)); },
    cam: still(A(HO, -1.0, 1.9, 0.7), A(HO, -0.25, 1.05, -1.9), A(HO, -0.85, 1.8, 0.3), A(HO, -0.25, 1.05, -1.9), 44) },
  { word: 'De repente todas las piezas comenzaron a encajar', subject: 'prota', ignore: ['prota'], desc: 'Todo encaja: la cámara gira a su alrededor',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('off')); const a = protaDesk(C); a.brazos(-1.0, 0); phoneEar(a, P, 1); a.expression = 'scared'; },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'prota'); const a = lerp(-0.9, 0.9, easeInOut(u)); return { pos: new THREE.Vector3(h.x + Math.sin(a) * 1.9, h.y + 0.08, h.z - Math.cos(a) * 1.9), look: h }; } } },
  { word: 'cuando entendí quién estaba en mi casa', subject: [EX[0], 2.0, EX[1]], desc: 'La casa de noche, ventanas encendidas',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT('ext')); },
    cam: still(A(EX, 3.0, 1.6, 12.5), A(EX, 0, 2.2, 0), A(EX, 1.8, 1.7, 8.0), A(EX, 0, 2.0, 0), 46) },
  { word: 'con mi esposa', subject: [LV[0], 1.3, LV[1] + 0.6], ignore: ['gemelo', 'esposa'], desc: 'La esposa, confundida, junto al otro en el sillón',
    setup({ C, P }) { only(C, ['gemelo', 'esposa']); Object.assign(P, NIGHT('liv')); twinSofa(C, P); C.gemelo.turnHead(-0.35);
      const b = C.esposa.place(LV[0] - 0.95, 0, LV[1] + 0.25, LV[0] + 0.2, LV[1] - 1.2); phoneEar(b, P, 1); b.expression = 'neutral'; b.turnHead(-0.5); },
    cam: still(A(LV, -0.25, 1.5, -2.3), A(LV, -0.25, 1.25, 0.6), A(LV, -0.25, 1.45, -1.9), A(LV, -0.25, 1.25, 0.6), 48) },
  { word: 'se me heló la sangre', subject: 'prota', ignore: ['prota'], desc: 'Se le hiela la sangre; se le cae el celular',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, NIGHT('off')); const a = protaDesk(C); a.brazos(-1.0, 0); const k = u < 0.3 ? 1 : 0; phoneEar(a, P, k); a.expression = 'scared'; P.fall = u < 0.3 ? -1 : (u - 0.3) * 1.44; },
    cam: overCam('prota', [1.35, 0.0, -1.3], [1.2, -0.05, -1.15], 44, [0, -0.25, 0]) },
  { word: '¿Tú, que eres tan inteligente, sabes quién era?', subject: 'gemelo', ignore: ['gemelo'], desc: 'El gemelo voltea a la cámara y sonríe',
    setup({ C, P, u }) { only(C, ['gemelo']); Object.assign(P, NIGHT('liv')); twinSofa(C, P); C.gemelo.expression = u > 0.4 ? 'evil' : 'classic'; P.dim = easeInOut(clamp((u - 0.3) / 0.6)); },
    cam: still(A(LV, 0.45, 1.5, -1.9), A(LV, 0.45, 1.45, 0.95), A(LV, 0.45, 1.53, -0.75), A(LV, 0.45, 1.5, 0.95), 40) },
];
SHOTS.forEach((s, i) => { s.t = T[i]; if (!s.ignore) s.ignore = ALL; });

// ---------------------------------------------------------------- historia
export default {
  id: 'gemelo',
  title: 'El gemelo',
  audio: 'audio/gemelo.mp3',
  duration: END,
  exposure: 1.0,
  ao: { intensity: 0.8, radius: 0.45 },
  cast,
  shots: SHOTS,
  sfx: [],
  build,

  reset(W, C) {
    if (!C.prota.dressed) {
      C.prota.dressed = true;
      for (const c of [C.prota, C.esposa]) { const g = new THREE.Group(); c.root.add(g); g.position.set(0, 3.05, 1.35); c.carry = g; box(g, M('#a7865c', { roughness: 0.95 }), 2.0, 1.3, 1.3, 0, 0, 0); box(g, M('#d6c39a'), 2.02, 0.06, 0.35, 0, 0.65, 0, { cast: false }); }
      for (const c of [C.prota, C.esposa]) { const ph = new THREE.Group(); c.cuello.add(ph); ph.position.set(0.66, 0.62, 0.12); box(ph, M('#18191c', { roughness: 0.3 }), 0.1, 0.46, 0.24, 0, 0, 0); c.phone = ph; }
      // gorra y lentes oscuros del gemelo
      { const g = C.gemelo; const cap = new THREE.Group(); g.cuello.add(cap); g.cap = cap; const cm = M('#2d3646', { roughness: 0.8 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 12, 0, PI * 2, 0, PI / 2), cm); dome.scale.set(1, 0.75, 1); dome.position.y = 1.0; dome.castShadow = true; cap.add(dome);
        box(cap, cm, 1.36, 0.16, 1.36, 0, 1.0, 0); const brim = box(cap, cm, 1.0, 0.06, 0.6, 0, 1.0, 0.85); brim.rotation.x = 0.12;
        box(cap, M('#2a1d14'), 1.3, 0.35, 0.3, 0, 0.82, -0.52);
        const gm = M('#0e0f12', { roughness: 0.15, metalness: 0.3 }); for (const sx of [-1, 1]) box(cap, gm, 0.4, 0.24, 0.05, sx * 0.22, 0.7, 0.63); box(cap, gm, 0.1, 0.04, 0.04, 0, 0.74, 0.64);
        for (const sx of [-1, 1]) box(cap, gm, 0.04, 0.05, 0.62, sx * 0.62, 0.72, 0.32); }
      // vestido y velo de novia; plumero
      { const e = C.esposa; const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.7, 2.3, 24), M('#efebe2', { roughness: 0.8 })); dr.position.y = 1.15; dr.castShadow = true; e.root.add(dr); e.dress = dr;
        const veil = box(e.cuello, M('#f3f0ea', { transparent: true, opacity: 0.7, roughness: 1 }), 1.3, 1.6, 0.06, 0, 0.35, -0.75); e.veil = veil;
        const du = new THREE.Group(); e.hombroDer.add(du); du.position.set(0, -2.0, 0.3); box(du, M('#6b4a30'), 0.12, 0.12, 1.4, 0, 0, 0.5); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), M('#c9b9a0', { flatShading: true })); f.position.z = 1.3; du.add(f); e.duster = du; }
      C.prota.torsoMat = C.prota.torso.material; C.esposa.torsoMat = C.esposa.torso.material;
      C.prota.shirtCol = C.prota.torsoMat.color.clone(); C.esposa.shirtCol = C.esposa.torsoMat.color.clone();
    }
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); c.root.rotation.order = 'XYZ'; }
    return { set: 'liv', night: 0, flat: false, wed: false, carry: {}, phone: {}, cap: {}, tableCap: false, sheets: false, livDoor: 0, extDoor: 0, lid: 0, photo: false, floorPhotos: false, dust: false, duster: false, breath: 0, sheetFall: 0, fall: -1, dim: 0 };
  },

  apply(W, { T, P, C, grade, director }) {
    const scene = director.scene; const night = !!P.night; const [ox, oz] = SETS[P.set]; const out = !!OUTDOOR[P.set];
    // cielo, niebla, luz global
    scene.background.copy(night ? W.bgNight : W.bgDay); scene.fog.color.copy(scene.background);
    W.hemi.color.set(night ? '#7d8bb0' : '#f4efe6'); W.hemi.groundColor.set(night ? '#2a2a36' : '#8a7a66');
    W.hemi.intensity = night ? (out ? 0.35 : 0.6) : (out ? 1.0 : 1.05);
    W.sun.color.set(night ? '#a9b8de' : '#fff3e0'); W.sun.intensity = out ? (night ? 0.45 : 2.0) : 0;
    W.sun.position.set(ox + (night ? -6 : 6), 14, oz + 8); W.sun.target.position.set(ox, 0, oz);
    W.moon.visible = night && P.set === 'ext';
    for (const L of W.lights) L.light.intensity = L.set === P.set ? (night ? L.night : L.day) : 0;
    for (const s of W.skies) s.p.material.map = night ? W.skyNight : W.skyDay;
    W.city.material.map = night ? W.cityNight : W.cityDay; W.panels.forEach((m) => (m.emissiveIntensity = night ? 0 : 0.3));
    // hospital
    if (P.set === 'hosp') { ecgDraw(W.ecgCanvas.getContext('2d'), 256, 160, T, P.flat); W.ecgTex.needsUpdate = true; }
    // sala
    W.sheets.visible = !!P.sheets; W.livDoor.rotation.y = -(P.livDoor || 0);
    W.tvScr.material.emissiveIntensity = night ? 0.55 + Math.sin(T * 7) * 0.05 + Math.sin(T * 2.3) * 0.08 : 0; W.floorShade.material.emissiveIntensity = night ? 0.5 : 0;
    W.tableCap.visible = W.tableShades.visible = !!P.tableCap;
    W.studyLamp.shadeMat.emissiveIntensity = night ? 0.6 : 0; W.offLamp.shadeMat.emissiveIntensity = night && P.set === 'off' ? 0.6 : 0;
    // exterior
    W.extDoor.rotation.y = P.extDoor || 0; W.extWins.forEach((m, i) => { m.emissiveIntensity = night ? (i === 1 || i === 2 ? 0.25 : 0.75) : 0; m.color.set(night ? '#5a4a36' : '#3a4350'); }); W.porchMat.emissiveIntensity = night ? 0.7 : 0;
    // ático
    W.lid.rotation.x = -(P.lid || 0) * 1.9; W.floorPhotos.visible = !!P.floorPhotos; W.dust.visible = !!P.dust;
    if (P.dust) { W.dust.position.set(ox + Math.sin(T * 0.3) * 0.1, Math.sin(T * 0.5) * 0.05, oz + Math.cos(T * 0.2) * 0.1); }
    // foto en las manos de la esposa
    if (!W.photo) { W.photo = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.16), new THREE.MeshStandardMaterial({ map: canvasTex(320, 256, photoDraw(3)), roughness: 0.6, side: THREE.DoubleSide })); scene.add(W.photo); }
    W.photo.visible = !!P.photo;
    if (P.photo) { const c = C.esposa; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y; W.photo.position.set(h.x + Math.sin(ry) * 0.42, h.y - 0.26, h.z + Math.cos(ry) * 0.42); W.photo.rotation.set(0, ry + PI, 0); W.photo.rotateX(0.5); }
    // cuarto de bebés
    W.sheetBump.scale.y = 0.35 * (1 + (P.breath ? Math.sin(T * 2.4) * 0.5 : 0)); W.mobile.rotation.y = T * 0.3;
    { const k = P.sheetFall || 0; W.sheet.position.set(NR[0] + 0.65, -k * 0.95, NR[1] - 1.5 + k * 0.75); W.sheet.rotation.x = k * 1.1; W.sheet.visible = k < 0.999; }
    // oficina: celular que cae
    W.fphone.visible = P.fall >= 0;
    if (P.fall >= 0) { const s = Math.min(P.fall, 0.42); const h = C.prota.headWorld(new THREE.Vector3()); W.fphone.position.set(h.x - 0.3, Math.max(0.03, h.y - 0.05 - 0.5 * 9.8 * s * s), h.z + 0.05); W.fphone.rotation.set(s * 9, s * 4, 0); }
    // boda: pétalos
    W.petals.forEach((p) => { const d = p.userData; p.visible = !!P.wed; const y = 3.2 - ((T * d.sp + d.ph) % 3.2); p.position.set(d.x + Math.sin(T + d.ph) * 0.2, y, d.z); p.rotation.set(T * 2 + d.ph, T + d.ph, 0); });
    // accesorios
    const a = C.prota, b = C.esposa;
    a.carry.visible = !!P.carry.prota; b.carry.visible = !!P.carry.esposa; a.phone.visible = !!P.phone.prota; b.phone.visible = !!P.phone.esposa;
    C.gemelo.cap.visible = !!P.cap.gemelo; C.gemelo.hair.visible = !P.cap.gemelo;
    b.dress.visible = b.veil.visible = !!P.wed; b.duster.visible = !!P.duster;
    a.torsoMat.color.copy(P.wed ? new THREE.Color('#2f3138') : a.shirtCol); b.torsoMat.color.copy(P.wed ? new THREE.Color('#efebe2') : b.shirtCol);
    // gradación: viñeta suave; final a negro
    grade.vignette.value = night ? 0.42 : 0.3;
    const fade = clamp((T - 64.95) / 0.3), dim = 1 - 0.35 * (P.dim || 0);
    grade.tint.value.setRGB(dim * (1 - fade), dim * (1 - fade), dim * (1 - fade));
  },
};

// utilidades compartidas con otras historias
export { room, flat, paper, point, addL, windowPlane, triPrism, chair, skyPlane, faceCam, overCam, still, sitAt, lie, only, M, E, v3, head };
