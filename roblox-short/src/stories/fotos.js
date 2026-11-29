// Historia: "Las fotos del buró" (61.28 s). Recámara con rejilla de ventilación en el techo, sala con cerrojos y la casa a las afueras del pueblo.
// Colores naturales y poco brillo. Cara clásica de Roblox; el pelo nunca tapa los ojos. Sin gráficos 2D superpuestos.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn, linear } from '../config.js';
import { box, canvasTex, texMat, woodTex, rugTex, curtains, tableLamp } from '../props.js';
import { room, flat, paper, point, addL, windowPlane, triPrism, chair, skyPlane, faceCam, overCam, still, sitAt, lie, only, M, E, v3, head } from './gemelo.js';

const PI = Math.PI;
const END = 61.28;
const BD = [0, 0], LV = [30, 0], EX = [0, 200];
const A = (s, x, y, z) => [s[0] + x, y, s[1] + z];
const SETS = { bed: BD, liv: LV, ext: EX };
const H = 2.7;
const VENT = { x: 0.1, z: -1.5, w: 0.5, d: 0.36 };
const BED = { x: 0.1, top: 0.57, feet: -0.45 };
const SEAT = 0.615; // encima de la cobija lisa

// ---------------------------------------------------------------- texturas
/** Foto instantánea: él dormido, vista desde arriba con flash. */
function polaroid(seed) {
  return (g, w, h) => {
    const r = mulberry32(seed); const j = (k) => (r() - 0.5) * k;
    g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h);
    const m = 16, s = w - 2 * m;
    g.save(); g.beginPath(); g.rect(m, m, s, s); g.clip(); g.translate(m + s / 2 + j(8), m + s / 2 + j(8)); g.rotate(j(0.08));
    g.fillStyle = '#2a2622'; g.fillRect(-s, -s, 2 * s, 2 * s);
    g.fillStyle = '#4a3424'; g.fillRect(-80, -110, 160, 230);
    g.fillStyle = '#d9dde2'; g.fillRect(-72, -104, 144, 218);
    g.fillStyle = '#f4f4f2'; g.beginPath(); g.roundRect(-52, -98, 104, 40, 12); g.fill();
    g.fillStyle = '#e9c6a4'; g.beginPath(); g.arc(0, -62, 24, 0, PI * 2); g.fill();
    g.fillStyle = '#4a3426'; g.beginPath(); g.arc(0, -70, 24, PI * 1.05, PI * 1.95); g.fill();
    g.strokeStyle = '#222'; g.lineWidth = 2.5; for (const x of [-9, 9]) { g.beginPath(); g.arc(x, -60, 4, 0.2, PI - 0.2); g.stroke(); }
    g.fillStyle = '#5b6f8f'; g.fillRect(-70, -34, 140, 146); g.fillStyle = '#6d81a1'; for (let i = 0; i < 4; i++) g.fillRect(-70, -20 + i * 34, 140, 6);
    g.fillStyle = '#6f86a6'; g.fillRect(-46, -40, 92, 12);
    g.restore();
    const gr = g.createRadialGradient(w / 2, m + s * 0.42, 10, w / 2, m + s / 2, s * 0.75); gr.addColorStop(0, 'rgba(255,250,235,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = gr; g.fillRect(m, m, s, s);
  };
}
const clockTex = (txt) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#121214'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8453c'; g.font = 'bold 84px Courier New'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
const eyesTex = () => canvasTex(128, 64, (g, w, h) => { const sh = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); sh.addColorStop(0, 'rgba(24,22,20,0.8)'); sh.addColorStop(1, 'rgba(24,22,20,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); for (const x of [34, 94]) { g.fillStyle = '#d9d4c6'; g.beginPath(); g.ellipse(x, 32, 22, 13, 0, 0, PI * 2); g.fill(); g.fillStyle = '#1a1210'; g.beginPath(); g.arc(x, 33, 8, 0, PI * 2); g.fill(); } });

// ---------------------------------------------------------------- perro
function makeDog(scene) {
  const g = new THREE.Group(); scene.add(g); const fur = M('#a47a4e'), dark = M('#6b4a2e'), light = M('#c9a275');
  const body = new THREE.Group(); g.add(body);
  box(body, fur, 0.34, 0.3, 0.68, 0, 0.38, 0); box(body, light, 0.3, 0.06, 0.5, 0, 0.23, 0.02, { cast: false });
  const legs = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Group(); l.position.set(sx * 0.11, 0.26, sz * 0.24); body.add(l); box(l, fur, 0.09, 0.26, 0.09, 0, -0.13, 0); box(l, light, 0.1, 0.04, 0.12, 0, -0.24, 0.01); l.userData.front = sz > 0; legs.push(l); }
  const hd = new THREE.Group(); hd.position.set(0, 0.5, 0.33); body.add(hd);
  box(hd, fur, 0.27, 0.25, 0.26, 0, 0.08, 0.05); box(hd, light, 0.15, 0.11, 0.17, 0, 0.02, 0.23); box(hd, M('#161616'), 0.06, 0.045, 0.03, 0, 0.065, 0.32);
  for (const sx of [-1, 1]) { box(hd, M('#141414', { roughness: 0.3 }), 0.04, 0.045, 0.02, sx * 0.075, 0.13, 0.18, { cast: false }); const ear = box(hd, dark, 0.08, 0.13, 0.05, sx * 0.11, 0.22, 0.0); ear.rotation.z = sx * 0.25; }
  const teeth = box(hd, M('#efeadf'), 0.11, 0.025, 0.02, 0, -0.03, 0.31, { cast: false });
  const tail = new THREE.Group(); tail.position.set(0, 0.48, -0.33); body.add(tail); const t = box(tail, fur, 0.05, 0.05, 0.26, 0, 0, -0.12); tail.rotation.x = 0.7;
  return { g, body, legs, hd, teeth, tail };
}

// ---------------------------------------------------------------- construcción
function build(scene) {
  const W = { colliders: [], lights: [], skies: [] };
  const rnd = mulberry32(17);
  W.skyDay = skyPlane(false); W.skyNight = skyPlane(true);
  W.bgDay = new THREE.Color('#b7c6d2'); W.bgNight = new THREE.Color('#0c1220');
  scene.background = W.bgDay.clone(); scene.fog = new THREE.Fog('#b7c6d2', 60, 170);
  W.hemi = new THREE.HemisphereLight('#f2eee6', '#7f7262', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff3e0', 1.6); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  scene.add(W.sun, W.sun.target);
  box(scene, M('#5d5a55', { roughness: 1 }), 300, 0.2, 120, 0, -0.12, 0, { cast: false });

  // ================= RECÁMARA (techo propio con el hueco de la rejilla)
  { const [ox, oz] = BD;
    room(scene, W, BD, 5, 5, H, paper('#cdd3d0', '#bcc4c0'), flat('#8c8f8b'), { left: [{ a: oz - 0.6, b: oz + 0.6, y0: 1.0, y1: 2.1 }], right: [{ a: oz + 0.6, b: oz + 1.6, y0: 0, y1: 2.1 }] }, texMat(woodTex('#8a6a4a', 21), 3, 3), null);
    const cm = M('#e9e6df'); const hx0 = ox + VENT.x - VENT.w / 2, hx1 = ox + VENT.x + VENT.w / 2, hz0 = oz + VENT.z - VENT.d / 2, hz1 = oz + VENT.z + VENT.d / 2, Y = H + 0.05;
    box(scene, cm, hx0 - (ox - 2.65), 0.1, 5.3, (hx0 + ox - 2.65) / 2, Y, oz, { cast: false }); box(scene, cm, ox + 2.65 - hx1, 0.1, 5.3, (hx1 + ox + 2.65) / 2, Y, oz, { cast: false });
    box(scene, cm, VENT.w, 0.1, hz0 - (oz - 2.65), ox + VENT.x, Y, (hz0 + oz - 2.65) / 2, { cast: false }); box(scene, cm, VENT.w, 0.1, oz + 2.65 - hz1, ox + VENT.x, Y, (hz1 + oz + 2.65) / 2, { cast: false });
    W.ductMat = new THREE.MeshStandardMaterial({ color: '#9a9d9f', metalness: 0.2, roughness: 0.6, side: THREE.BackSide, emissive: '#3a3c3e', emissiveIntensity: 1 }); const vd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.7), W.ductMat); vd.position.set(ox + VENT.x, H + 0.32, oz + VENT.z); scene.add(vd);
    for (const dz of [-0.17, 0.17]) box(scene, M('#7d8183', { roughness: 0.7 }), 0.9, 0.012, 0.02, ox + VENT.x, H + 0.538, oz + VENT.z + dz, { cast: false }); // juntas de la lámina
    // rejilla con bisagra en su borde -x (se abre hacia abajo)
    W.grille = new THREE.Group(); W.grille.position.set(hx0, H - 0.005, oz + VENT.z); scene.add(W.grille); const gm = M('#d6d3cc', { metalness: 0.3, roughness: 0.5 });
    box(W.grille, gm, VENT.w + 0.06, 0.015, 0.04, VENT.w / 2, 0, -VENT.d / 2 - 0.01); box(W.grille, gm, VENT.w + 0.06, 0.015, 0.04, VENT.w / 2, 0, VENT.d / 2 + 0.01);
    box(W.grille, gm, 0.04, 0.015, VENT.d + 0.06, -0.01, 0, 0); box(W.grille, gm, 0.04, 0.015, VENT.d + 0.06, VENT.w + 0.01, 0, 0);
    for (let i = 1; i < 9; i++) { const s = box(W.grille, gm, 0.018, 0.035, VENT.d, (i * VENT.w) / 9, 0.0, 0, { cast: false }); s.rotation.z = 0.5; }
    W.eyes = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshBasicMaterial({ map: eyesTex(), color: '#bdb6a6', transparent: true, depthWrite: false })); W.eyes.rotation.x = PI / 2; W.eyes.position.set(ox + VENT.x + 0.1, H + 0.13, oz + VENT.z); scene.add(W.eyes);
    // polvo que cae de la rejilla
    const dp = []; for (let i = 0; i < 40; i++) dp.push((rnd() - 0.5) * 0.4, rnd(), (rnd() - 0.5) * 0.3);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); W.ventDust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#d8cfbf', size: 0.012, transparent: true, opacity: 0.8 })); scene.add(W.ventDust); W.ventDustBase = dp;
    // ventana con luna
    windowPlane(scene, W, ox - 2.9, 1.55, oz, 1.6, 1.4, PI / 2, 'bed'); curtains(scene, ox - 2.36, 1.57, oz, PI / 2, 1.2, 1.3, '#6d7a8a');
    // cama
    const wood = M('#5e4330', { roughness: 0.6 });
    box(scene, wood, 1.55, 0.3, 2.15, ox + BED.x, 0.22, oz - 1.38); box(scene, wood, 1.6, 1.1, 0.1, ox + BED.x, 0.55, oz - 2.47); box(scene, wood, 1.6, 0.5, 0.08, ox + BED.x, 0.3, oz - 0.3);
    box(scene, M('#e4e6e8'), 1.45, 0.16, 2.05, ox + BED.x, 0.48, oz - 1.38); box(scene, M('#f4f4f2'), 0.95, 0.11, 0.62, ox + BED.x, 0.615, oz - 2.0, { cast: false });
    W.blanketFull = box(scene, M('#5b6f8f', { roughness: 0.95 }), 1.5, 0.4, 1.26, ox + BED.x, 0.755, oz - 0.99); box(W.blanketFull, M('#e4e6e8'), 1.01, 1.02, 0.08, 0, 0.0, -0.5, { cast: false });
    W.blanketLegs = box(scene, M('#5b6f8f', { roughness: 0.95 }), 1.5, 0.4, 0.62, ox + BED.x, 0.755, oz - 0.67);
    W.blanketFlat = box(scene, M('#5b6f8f', { roughness: 0.95 }), 1.5, 0.06, 1.95, ox + BED.x, 0.585, oz - 1.32, { cast: false });
    // buró, lámpara, reloj y fotos
    box(scene, M('#6b4a30'), 0.5, 0.55, 0.45, ox - 1.15, 0.275, oz - 2.15); box(scene, M('#5e4330'), 0.46, 0.02, 0.02, ox - 1.15, 0.4, oz - 1.92);
    W.lamp = tableLamp(scene, ox - 1.28, 0.55, oz - 2.25); addL(W, 'bed', W.lamp.light, 0, 0);
    W.clock = new THREE.Group(); W.clock.position.set(ox - 1.0, 0.62, oz - 2.12); W.clock.rotation.y = 0.2; scene.add(W.clock); box(W.clock, M('#2a2b2e'), 0.2, 0.12, 0.08, 0, 0, 0);
    W.clockN = clockTex('3:00'); W.clockD = clockTex('7:14');
    W.clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), new THREE.MeshBasicMaterial({ map: W.clockD, color: '#bbbbbb' })); W.clockFace.position.z = 0.042; W.clock.add(W.clockFace);
    W.buroPhotos = [];
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.106), new THREE.MeshStandardMaterial({ map: canvasTex(256, 310, polaroid(40 + i)), roughness: 0.5 })); p.rotation.x = -PI / 2; p.rotation.z = 0.3 - i * 0.35; p.position.set(ox - 1.1 + i * 0.05, 0.553 + i * 0.002, oz - 2.0 + i * 0.03); scene.add(p); W.buroPhotos.push(p); }
    // fotos regadas en la cama
    W.bedPhotos = new THREE.Group(); scene.add(W.bedPhotos);
    [[-0.45, -1.45, 0.4], [0.55, -1.5, -0.3], [-0.12, -1.6, 0.15], [0.25, -1.44, 0.6], [0.06, -1.38, -0.5], [-0.55, -1.12, -0.2], [0.66, -1.0, 0.3]].forEach(([x, z, r], i) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.106), new THREE.MeshStandardMaterial({ map: canvasTex(256, 310, polaroid(50 + i)), roughness: 0.5 })); p.rotation.x = -PI / 2; p.rotation.z = r; p.position.set(ox + x, 0.618 + i * 0.002, oz + z); W.bedPhotos.add(p); });
    // ropero, tapete, cama del perro, cuadro
    box(scene, M('#7a5a3e', { roughness: 0.6 }), 1.1, 2.0, 0.55, ox + 1.8, 1.0, oz - 2.15); box(scene, M('#6b4a30'), 0.02, 1.8, 0.02, ox + 1.8, 1.0, oz - 1.87);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshStandardMaterial({ map: rugTex('#8a7560', '#5e4a3a', '#c4b394'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(ox + 0.1, 0.035, oz + 0.45); scene.add(rug);
    W.dogBed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.12, 24), M('#7d6a5a', { roughness: 1 })); W.dogBed.position.set(ox + 1.35, 0.06, oz - 1.0); scene.add(W.dogBed);
    box(scene, M('#3b2a1e'), 0.7, 0.5, 0.03, ox + BED.x, 1.75, oz - 2.44);
    box(scene, M('#2a2622'), 0.1, 2.1, 1.2, ox + 3.7, 1.05, oz + 1.1, { cast: false }); // pasillo oscuro
    W.bedDoor = new THREE.Group(); W.bedDoor.position.set(ox + 2.5, 0, oz + 1.6); W.bedDoor.rotation.y = -1.3; scene.add(W.bedDoor); box(W.bedDoor, M('#efe9de', { roughness: 0.6 }), 0.05, 2.08, 0.98, 0, 1.04, -0.5);
    W.bedMoon = new THREE.SpotLight('#9fb2d9', 0, 9, 0.5, 0.7, 1.2); W.bedMoon.position.set(ox - 3.4, 2.2, oz); W.bedMoon.target.position.set(ox + 0.2, 0.4, oz - 0.9); W.bedMoon.castShadow = true; W.bedMoon.shadow.mapSize.set(1024, 1024); scene.add(W.bedMoon, W.bedMoon.target);
    addL(W, 'bed', W.bedMoon, 0, 16);
    W.bedSun = new THREE.SpotLight('#fff1dc', 0, 10, 0.55, 0.7, 1.2); W.bedSun.position.set(ox - 3.4, 2.3, oz); W.bedSun.target.position.set(ox + 0.4, 0.3, oz - 0.6); W.bedSun.castShadow = true; W.bedSun.shadow.mapSize.set(1024, 1024); scene.add(W.bedSun, W.bedSun.target);
    addL(W, 'bed', W.bedSun, 26, 0);
    point(scene, W, 'bed', ox + 0.6, 2.3, oz + 0.8, '#fff1dc', 3.5, 0.0, 8); point(scene, W, 'bed', ox + 0.3, 1.9, oz - 1.95, '#fff1dc', 2.0, 0.0, 4); point(scene, W, 'bed', ox + 1.2, 1.8, oz + 0.6, '#8ea4c8', 0, 2.6, 7); point(scene, W, 'bed', ox + 3.2, 1.9, oz + 1.1, '#d9b88a', 0, 2.2, 5);
  }

  // ================= SALA (puerta de entrada con chapa y cerrojo)
  { const [ox, oz] = LV;
    room(scene, W, LV, 6, 5, H, paper('#d6ccb8', '#c6b99f'), flat('#8c8272'), { back: [{ a: ox - 0.5, b: ox + 0.5, y0: 0, y1: 2.1 }], left: [{ a: oz - 0.6, b: oz + 0.6, y0: 1.0, y1: 2.1 }], right: [{ a: oz + 0.6, b: oz + 1.6, y0: 0, y1: 2.1 }] }, texMat(woodTex('#8a6a4a', 22), 4, 3));
    windowPlane(scene, W, ox - 3.5, 1.55, oz, 2.4, 1.8, PI / 2, 'liv'); curtains(scene, ox - 2.86, 1.57, oz, PI / 2, 1.2, 1.3, '#7f6a58');
    box(scene, M('#d9d6cf', { transparent: true, opacity: 0.15, roughness: 0.05 }), 0.02, 1.1, 1.2, ox - 3.0, 1.55, oz, { cast: false });
    W.latch = box(scene, M('#b39a5a', { metalness: 0.6, roughness: 0.35 }), 0.05, 0.04, 0.12, ox - 2.9, 1.1, oz);
    // puerta cerrada con chapa nueva y cerrojo
    const door = new THREE.Group(); door.position.set(ox, 0, oz - 2.5); scene.add(door); box(door, M('#5a3e2a', { roughness: 0.6 }), 0.98, 2.08, 0.06, 0, 1.04, 0.0);
    const brass = M('#c2a35a', { metalness: 0.7, roughness: 0.3 });
    box(door, brass, 0.07, 0.2, 0.02, 0.36, 1.0, 0.04); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), brass); kn.position.set(0.36, 0.98, 0.09); door.add(kn);
    box(door, brass, 0.09, 0.09, 0.03, 0.36, 1.22, 0.045); const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 14), brass); cyl.rotation.x = PI / 2; cyl.position.set(0.36, 1.22, 0.07); door.add(cyl);
    box(door, M('#9a9a9a', { metalness: 0.7, roughness: 0.35 }), 0.16, 0.05, 0.03, 0.3, 1.45, 0.045); W.bolt = box(door, M('#b0b0b0', { metalness: 0.8, roughness: 0.3 }), 0.12, 0.025, 0.025, 0.3, 1.45, 0.07);
    box(scene, M('#9a9a9a', { metalness: 0.7, roughness: 0.35 }), 0.06, 0.07, 0.04, ox + 0.56, 1.45, oz - 2.44);
    W.oldLock = box(door, M('#7a6a4a', { metalness: 0.3, roughness: 0.6 }), 0.07, 0.2, 0.02, 0.36, 1.0, 0.045);
    // muebles
    const sofa = M('#6e7a63', { roughness: 0.95 }); box(scene, sofa, 4.5, 0.42, 0.9, ox, 0.22, oz + 1.85); box(scene, sofa, 4.82, 0.6, 0.22, ox, 0.72, oz + 2.25); for (const sx of [-1, 1]) box(scene, sofa, 0.22, 0.62, 0.9, ox + sx * 2.3, 0.31, oz + 1.85);
    box(scene, M('#5e4330', { roughness: 0.5 }), 1.1, 0.06, 0.6, ox, 0.42, oz + 0.9); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, M('#4e3726'), 0.05, 0.4, 0.05, ox + sx * 0.48, 0.2, oz + 0.9 + sz * 0.24);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 12), M(['#b5655a', '#5a7a9a', '#8a9a5a'][i])); c.position.set(ox - 0.3 + i * 0.3, 0.5, oz + 0.85); scene.add(c); }
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), new THREE.MeshStandardMaterial({ map: rugTex('#8d6e5a', '#5e4636', '#c9b48f'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(ox, 0.035, oz + 1.0); scene.add(rug);
    box(scene, M('#2a2622'), 0.3, 2.1, 1.0, ox + 3.2, 1.05, oz + 1.1, { cast: false }); box(scene, M('#2a2622'), 1.0, 2.1, 0.3, ox, 1.05, oz - 2.75, { cast: false });
    W.livLamp = tableLamp(scene, ox - 2.72, 0.0, oz + 2.05); box(scene, M('#5e4330'), 0.4, 0.55, 0.4, ox - 2.72, 0.275, oz + 2.05); W.livLamp.light.position.y += 0.55; addL(W, 'liv', W.livLamp.light, 0, 5);
    point(scene, W, 'liv', ox, 2.4, oz, '#fff1dc', 6, 0, 9, true);
    W.livMoon = point(scene, W, 'liv', ox - 2.2, 1.7, oz, '#8ea4c8', 0, 3, 7);
    // destornillador
    W.driver = new THREE.Group(); scene.add(W.driver); box(W.driver, M('#c0392b'), 0.03, 0.1, 0.03, 0, 0, 0); box(W.driver, M('#9a9a9a', { metalness: 0.7 }), 0.008, 0.1, 0.008, 0, -0.1, 0);
  }

  // ================= LA CASA a las afueras (noche)
  { const [ox, oz] = EX; const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
    box(g, M('#55684a', { roughness: 1 }), 120, 0.06, 120, 0, 0, 0, { cast: false });
    box(g, M('#7d6e5a', { roughness: 1 }), 1.4, 0.04, 30, 0, 0.04, 15, { cast: false });
    const wallm = M('#a89c88', { roughness: 0.95 });
    box(g, wallm, 7, 2.8, 6, 0, 1.4, -3); for (let y = 0.3; y < 2.8; y += 0.3) box(g, M('#998d79'), 7.02, 0.03, 6.02, 0, y, -3, { cast: false });
    const roof = triPrism(M('#4f433d', { roughness: 0.9 }), 7.8, 2.0, 6.8); roof.position.set(0, 2.8, -3); g.add(roof);
    box(g, M('#4a3426'), 1.0, 2.1, 0.05, 0, 1.05, 0.01); W.extWins = [];
    for (const x of [-2.2, 2.2]) { const m = new THREE.MeshStandardMaterial({ color: '#3a4350', emissive: '#e3b46e', emissiveIntensity: 0, roughness: 0.3 }); W.extWins.push(m); box(g, m, 1.1, 1.0, 0.05, x, 1.5, 0.02, { cast: false }); box(g, M('#e7e1d4'), 1.2, 0.07, 0.08, x, 0.97, 0.05); box(g, M('#e7e1d4'), 0.05, 1.0, 0.08, x, 1.5, 0.05); }
    box(g, M('#7a6e5e'), 2.2, 0.15, 1.2, 0, 0.075, 0.6); for (const sx of [-1, 1]) box(g, M('#e7e1d4'), 0.12, 2.3, 0.12, sx * 1.0, 1.2, 1.1); box(g, M('#5a4a42'), 2.4, 0.1, 1.4, 0, 2.38, 0.65);
    W.porchMat = new THREE.MeshStandardMaterial({ color: '#e8d6b0', emissive: '#ffcf8a', emissiveIntensity: 0 }); box(g, W.porchMat, 0.16, 0.2, 0.1, 0.7, 2.0, 0.08, { cast: false });
    point(scene, W, 'ext', ox + 0.7, 1.95, oz + 0.6, '#ffcf8a', 0, 3.5, 8);
    for (const [x, z, s] of [[-6, -1, 1.4], [6.5, 1, 1.6], [-9, -8, 1.8], [8, -7, 1.5], [-4, 8, 1.2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.6, 8), M('#4a3a2a')); t.position.set(x, 1.3, z); t.castShadow = true; g.add(t); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (1 - k * 0.2), 0), M(['#3f5a34', '#47633a', '#3a5230'][k], { flatShading: true })); c.position.set(x + (k - 1) * 0.3, 2.8 + k * 0.7, z); c.castShadow = true; g.add(c); } }
    for (let x = -10; x <= 10; x += 0.6) { if (Math.abs(x) < 1) continue; box(g, M('#8a7a62'), 0.07, 0.75, 0.05, x, 0.37, 10); }
    box(g, M('#8a7a62'), 9, 0.05, 0.04, -5.5, 0.55, 10); box(g, M('#8a7a62'), 9, 0.05, 0.04, 5.5, 0.55, 10);
    // el pueblo a lo lejos
    for (let i = 0; i < 26; i++) { const lit = rnd() < 0.7; box(g, lit ? E('#d9b06a', 0.5) : M('#1d2230'), 1.5 + rnd() * 2, 1 + rnd() * 3, 1.5, -40 + i * 3.2 + rnd(), 0.5, -70 - rnd() * 6, { cast: false }); }
    W.moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#d9d6c8', fog: false })); W.moon.position.set(ox - 14, 20, oz - 40); scene.add(W.moon);
    const sp = []; for (let i = 0; i < 220; i++) { const a = rnd() * PI - PI / 2, e = 0.15 + rnd() * 1.2; sp.push(Math.sin(a) * 90, Math.sin(e) * 90, -Math.cos(a) * Math.cos(e) * 90); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8d8d0', size: 0.35, fog: false })); W.stars.position.set(ox, 0, oz); scene.add(W.stars);
  }

  W.dog = makeDog(scene);
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'prota', height: 1.8, skin: '#e9c6a4', shirt: '#6f86a6', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#4a3426', hairStyle: 'curly' },
  { name: 'a1', height: 1.72, skin: '#ecc9a8', shirt: '#a5694f', pants: '#3e4148', shoes: '#2a2a2a', hair: '#2a1a10', hairStyle: 'long' },
  { name: 'a2', height: 1.8, skin: '#c99a74', shirt: '#5f7d6e', pants: '#34383f', shoes: '#2a2a2a', hair: '#1f1f1f', hairStyle: 'curly' },
  { name: 'a3', height: 1.76, skin: '#e3bf9c', shirt: '#8a8a5a', pants: '#3e4148', shoes: '#2a2a2a', hair: '#6b4a2b', hairStyle: 'curly' },
];
const ALL = cast.map((c) => c.name);

// ---------------------------------------------------------------- puesta en escena
const DAY = (set) => ({ set, night: 0 }), NIGHT = (set) => ({ set, night: 1 });
const SEPIA = () => 0.55;
/** En la cama: s = 0 acostado, s = 1 sentado con las piernas estiradas. Mira hacia +z; la cabeza hacia la cabecera. */
function inBed(c, s = 0) {
  const f = c.dims.f, L = c.dims.L, hipY = BED.top + 0.5 * f, hipZ = BD[1] + BED.feet - L, a = -(PI / 2 - 0.15) * (1 - s);
  c.root.rotation.order = 'YXZ'; c.root.rotation.set(a, 0, 0);
  c.root.position.set(BD[0] + BED.x, hipY - L * Math.cos(a), hipZ - L * Math.sin(a));
  c.piernas(-PI / 2 - a, -PI / 2 - a); return c;
}
const sleepP = (C, P, o = {}) => { const c = inBed(C.prota, 0); c.expression = o.expr ?? 'sleepy'; c.forceBlink = o.blink ?? true; P.blanket = 'full'; return c; };
/** sentado encima de la cama, cerca de los pies, mirando hacia la cabecera: la rejilla le queda enfrente y arriba */
const edge = (C, P) => { const c = sitAt(C.prota, BD[0] + BED.x, SEAT, BD[1] - 0.6, BD[0] + BED.x, BD[1] - 5); P.blanket = 'flat'; return c; };
const holdPhoto = (c, P) => { c.brazos(-1.1, -1.1); c.lookDown(0.3); P.photo = true; };
const photoCam = (a, b) => ({ fov: 38, dyn(u, d) { const p = d.world.photo.position; const e = easeInOut(u); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(d.world.photo.quaternion); return { pos: p.clone().addScaledVector(n, lerp(a, b, e)).add(new THREE.Vector3(0.015, 0.0, 0)), look: p.clone() }; } });
const dogAt = (P, x, z, yaw, o = {}) => { P.dog = { x, z, yaw, pose: o.pose ?? 'stand', pitch: o.pitch ?? 0, turn: o.turn ?? 0, growl: !!o.growl, wag: o.wag ?? 0, walk: o.walk ?? 0 }; };
const VENTP = [BD[0] + VENT.x, H, BD[1] + VENT.z];

const T = [0, 3.09, 5.9, 7.47, 9.52, 10.77, 12.11, 13.42, 15.6, 17.41, 18.44, 20.47, 22.7, 23.91, 24.58, 26.82, 28.56, 29.86, 31.31, 33.09, 34.47, 36.38, 38.06, 39.88, 41.98, 44.69, 46.66, 50.13, 52.4, 53.33, 56.08, 58.47];

const SHOTS = [
  { word: 'Vivo solo con mi perro', subject: [EX[0], 1.4, EX[1] + 2], desc: 'La casa a las afueras del pueblo, de noche; él y su perro llegan',
    setup({ C, P, u, t }) { only(C, ['prota']); Object.assign(P, NIGHT('ext')); const z = lerp(8.5, 3.0, u);
      const a = C.prota.place(EX[0] - 0.25, 0, EX[1] + z, EX[0] - 0.25, EX[1] - 5); a.pose('walk', t * 0.6); dogAt(P, EX[0] + 0.45, EX[1] + z + 0.3, PI, { walk: t, wag: 1 }); },
    cam: still(A(EX, 4.5, 1.8, 13.0), A(EX, 0, 1.4, 7.5), A(EX, 3.4, 1.7, 10.0), A(EX, 0, 1.5, 3.0), 48) },
  { word: 'Hace un mes empezó a pasar algo', subject: [BD[0], 0.9, BD[1] - 1.4], desc: 'De noche: él duerme; el perro en su camita junto a la cama',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P); dogAt(P, BD[0] + 1.35, BD[1] - 1.0, -PI / 2, { pose: 'lie' }); P.lamp = 0; },
    cam: still(A(BD, 2.3, 1.75, 1.9), A(BD, 0.3, 0.8, -1.4), A(BD, 1.9, 1.7, 1.4), A(BD, 0.3, 0.8, -1.4), 48) },
  { word: 'Cada mañana, al despertar', subject: 'prota', desc: 'Por la mañana se despierta y se sienta en la cama',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const s = easeInOut(clamp(u / 0.6)); const c = inBed(C.prota, s); c.expression = s < 0.3 ? 'sleepy' : 'neutral'; P.blanket = s < 0.5 ? 'full' : 'legs'; if (s > 0.9) { const k = Math.sin(clamp((u - 0.6) / 0.4) * PI); c.brazos(-2.6 * k, -2.6 * k); } },
    cam: still(A(BD, 0.85, 1.8, 1.5), A(BD, 0.1, 1.25, -1.4), A(BD, 0.7, 1.75, 1.1), A(BD, 0.1, 1.3, -1.4), 46) },
  { word: 'encuentro una foto nueva sobre mi buró', subject: [BD[0] - 1.1, 0.6, BD[1] - 2.0], desc: 'La foto instantánea sobre el buró',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = inBed(C.prota, 1); c.turnHead(0.6); c.expression = 'neutral'; P.blanket = 'legs'; P.buro = 1; },
    cam: still(A(BD, -0.55, 1.15, -1.25), A(BD, -1.08, 0.56, -2.0), A(BD, -0.7, 0.95, -1.5), A(BD, -1.08, 0.56, -2.0), 44) },
  { word: 'Es una foto instantánea', subject: [BD[0], 1.4, BD[1] - 1], ignore: ALL, desc: 'Inserto: la foto en sus manos',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = inBed(C.prota, 1); holdPhoto(c, P); P.blanket = 'legs'; },
    cam: photoCam(0.32, 0.25) },
  { word: 'y en todas salgo yo', subject: 'prota', desc: 'Su cara: se asusta',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = inBed(C.prota, 1); holdPhoto(c, P); c.lookDown(0.15); c.expression = 'scared'; P.blanket = 'legs'; },
    cam: faceCam('prota', { dist: 2.0, dist1: 1.6, side: 0.25, up: 0.05, fov: 42 }) },
  { word: 'dormido en mi cama', subject: [BD[0], 1.4, BD[1] - 1], desc: 'La foto de cerca: él dormido, desde arriba',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = inBed(C.prota, 1); holdPhoto(c, P); P.blanket = 'legs'; },
    cam: photoCam(0.3, 0.22) },
  { word: 'La primera vez pensé que era una broma de mis amigos', subject: [LV[0], 1.2, LV[1] + 1.5], sepia: SEPIA, desc: 'Recuerdo: sus amigos se ríen en la sala',
    setup({ C, P, t }) { only(C, ALL); Object.assign(P, DAY('liv')); [['a1', -1.5], ['a2', 0], ['a3', 1.5]].forEach(([n, x], i) => { const c = sitAt(C[n], LV[0] + x, 0.45, LV[1] + 1.85, LV[0] + x, LV[1] - 5); c.expression = 'smile'; c.brazos(-0.5 + Math.sin(t * 9 + i) * 0.15, -0.5 - Math.sin(t * 8 + i) * 0.15); c.lookUp(Math.abs(Math.sin(t * 6 + i)) * 0.2); });
      const p = C.prota.place(LV[0], 0, LV[1] - 0.6, LV[0], LV[1] + 2); p.brazos(0, -1.0); p.expression = 'smile'; },
    cam: still(A(LV, -2.7, 1.6, -1.25), A(LV, 0.3, 1.0, 1.85), A(LV, -2.55, 1.58, -1.0), A(LV, 0.3, 1.0, 1.85), 60) },
  { word: 'pero ninguno tiene llave de mi casa', subject: [LV[0], 1.2, LV[1] + 1.5], sepia: SEPIA, desc: 'Ellos se encogen de hombros: nadie tiene llave',
    setup({ C, P, u }) { only(C, ALL); Object.assign(P, DAY('liv')); const k = Math.sin(clamp(u / 0.6) * PI) ** 0.5;
      // encogerse de hombros: el brazo del lado libre se abre; el que queda junto a otro amigo casi no se abre
      [['a1', -1.5, 0.06, 0.45], ['a2', 0, 0.06, 0.06], ['a3', 1.5, 0.45, 0.06]].forEach(([n, x, li, ld]) => { const c = sitAt(C[n], LV[0] + x, 0.45, LV[1] + 1.85, LV[0] + x, LV[1] - 5); c.expression = 'neutral'; c.brazos(-0.55 * k, -0.55 * k); c.hombroIzq.rotation.z = -li * k; c.hombroDer.rotation.z = ld * k; c.lookUp(0.12 * k); });
      const p = C.prota.place(LV[0], 0, LV[1] - 0.6, LV[0], LV[1] + 2); p.expression = 'sad'; },
    cam: still(A(LV, 2.7, 1.6, -1.25), A(LV, -0.3, 1.0, 1.85), A(LV, 2.55, 1.58, -1.0), A(LV, -0.3, 1.0, 1.85), 60) },
  { word: 'Cambié las chapas', subject: 'prota', desc: 'Cambia la chapa de la puerta',
    setup({ C, P, t }) { only(C, ['prota']); Object.assign(P, DAY('liv')); const c = C.prota.place(LV[0] + 0.3, 0, LV[1] - 1.75, LV[0] + 0.3, LV[1] - 5); c.pose('kneel'); c.brazos(-1.3, -1.35 + Math.sin(t * 10) * 0.08); c.lookDown(0.1); c.expression = 'determined'; P.driver = true; P.newLock = true; },
    cam: still(A(LV, 1.35, 1.35, -1.35), A(LV, 0.35, 1.0, -2.45), A(LV, 1.25, 1.3, -1.5), A(LV, 0.35, 1.0, -2.45), 44) },
  { word: 'puse cerrojo por dentro en todas las puertas', subject: [LV[0] + 0.35, 1.45, LV[1] - 2.42], ignore: ALL, desc: 'El cerrojo se corre',
    setup({ C, P, u }) { only(C, []); Object.assign(P, DAY('liv')); P.newLock = true; P.bolt = easeInOut(clamp((u - 0.25) / 0.4)); },
    cam: still(A(LV, 0.75, 1.55, -1.85), A(LV, 0.38, 1.42, -2.45), A(LV, 0.7, 1.52, -1.95), A(LV, 0.38, 1.42, -2.45), 40) },
  { word: 'y revisé cada ventana antes de dormir', subject: 'prota', desc: 'Revisa el seguro de la ventana de noche',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, NIGHT('liv')); P.newLock = true; P.bolt = 1; const c = C.prota.place(LV[0] - 2.35, 0, LV[1] + 0.15, LV[0] - 5, LV[1] + 0.1); c.brazos(-0.2, lerp(-1.0, -1.25, easeInOut(u))); c.lookDown(0.1); c.expression = 'neutral'; },
    cam: still(A(LV, -0.6, 1.75, 1.6), A(LV, -2.7, 1.45, -0.1), A(LV, -0.9, 1.7, 1.3), A(LV, -2.7, 1.45, -0.1), 46) },
  { word: 'Todo estaba cerrado', subject: [LV[0], 1.1, LV[1] - 1], desc: 'La sala cerrada; él se va a dormir con su perro',
    setup({ C, P, u, t }) { only(C, ['prota']); Object.assign(P, NIGHT('liv')); P.newLock = true; P.bolt = 1; const x = lerp(-1.0, 1.9, u);
      const c = C.prota.place(LV[0] + x, 0, LV[1] + 0.2, LV[0] + 5, LV[1] + 0.9); c.pose('walk', t * 0.55); dogAt(P, LV[0] + x - 0.8, LV[1] + 0.5, PI / 2, { walk: t }); },
    cam: still(A(LV, 2.4, 2.1, -2.0), A(LV, -0.5, 0.9, 0.6), A(LV, 2.2, 2.0, -1.8), A(LV, 0.2, 0.9, 0.6), 52) },
  { word: 'Aun así', subject: 'prota', desc: 'A la mañana siguiente despierta y voltea al buró',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = sleepP(C, P, { expr: 'neutral', blink: u < 0.25 }); c.turnHead(lerp(0, 0.7, easeInOut(clamp((u - 0.3) / 0.5)))); P.buro = 2; },
    cam: overCam('prota', [0.35, 1.05, 0.65], [0.3, 0.85, 0.55], 42) },
  { word: 'a la mañana siguiente apareció otra foto', subject: [BD[0] - 1.1, 0.6, BD[1] - 2.0], desc: 'Otra foto sobre el buró',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); sleepP(C, P, { expr: 'scared', blink: false }).turnHead(0.7); P.buro = 2; },
    cam: still(A(BD, -0.5, 1.25, -1.2), A(BD, -1.06, 0.56, -1.98), A(BD, -0.7, 1.0, -1.45), A(BD, -1.06, 0.56, -1.98), 42) },
  { word: 'Mi perro también se comporta raro', subject: [BD[0] + 2.0, 0.5, BD[1] + 1.1], ignore: ALL, desc: 'El perro en la puerta del cuarto, con las orejas bajas',
    setup({ C, P, t }) { only(C, []); Object.assign(P, NIGHT('bed')); dogAt(P, BD[0] + 2.05, BD[1] + 1.1, -PI / 2 - 0.4, { pitch: 0.15, turn: Math.sin(t * 1.3) * 0.25 }); },
    cam: still(A(BD, 0.6, 1.05, 0.1), A(BD, 2.05, 0.45, 1.1), A(BD, 0.75, 0.95, 0.25), A(BD, 2.05, 0.45, 1.1), 44) },
  { word: 'Antes dormía en mi cuarto', subject: [BD[0] + 1.2, 0.5, BD[1] - 1.0], sepia: SEPIA, desc: 'Recuerdo: el perro dormía en su camita junto a la cama',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P); P.lamp = 0.6; dogAt(P, BD[0] + 1.35, BD[1] - 1.0, -PI / 2, { pose: 'lie' }); },
    cam: still(A(BD, 2.2, 1.45, 0.4), A(BD, 0.8, 0.5, -1.2), A(BD, 2.0, 1.35, 0.2), A(BD, 0.8, 0.5, -1.2), 46) },
  { word: 'pero ahora se queda en la puerta', subject: [BD[0] + 1.9, 0.4, BD[1] + 1.1], desc: 'Ahora se queda echado en la puerta',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P); dogAt(P, BD[0] + 2.1, BD[1] + 1.1, -PI / 2, { pose: 'lie', pitch: 0.1 }); },
    cam: still(A(BD, -0.9, 1.55, -0.3), A(BD, 1.9, 0.45, 1.0), A(BD, -0.5, 1.4, 0.0), A(BD, 1.95, 0.45, 1.05), 46) },
  { word: 'y toda la noche le gruñe al techo', subject: [BD[0] + 2.0, 0.6, BD[1] + 1.1], ignore: ALL, desc: 'El perro le gruñe al techo',
    setup({ C, P, t }) { only(C, []); Object.assign(P, NIGHT('bed')); dogAt(P, BD[0] + 2.05, BD[1] + 1.1, -PI / 2, { pitch: 0.75 + Math.sin(t * 40) * 0.02, growl: true }); },
    cam: still(A(BD, 0.9, 0.55, 0.35), A(BD, 2.0, 0.8, 1.05), A(BD, 1.05, 0.5, 0.45), A(BD, 2.0, 0.85, 1.05), 46) },
  { word: 'Yo pensaba que había ardillas', subject: 'prota', desc: 'Él, acostado, mira el techo',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P, { expr: 'neutral', blink: false }); P.lamp = 1; },
    cam: overCam('prota', [0.5, 1.15, 0.85], [0.42, 0.95, 0.7], 42) },
  { word: 'porque a veces escucho pasitos arriba', subject: VENTP, ignore: ALL, shake: (u) => (u > 0.3 && u < 0.85 ? 0.004 : 0), desc: 'El techo y la rejilla: cae un poco de polvo',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P, { expr: 'neutral', blink: false }); P.lamp = 1; P.ventDust = true; },
    cam: still(A(BD, 0.55, 1.05, -0.4), A(BD, 0.1, 2.7, -1.5), A(BD, 0.45, 1.15, -0.6), A(BD, 0.1, 2.7, -1.5), 46) },
  { word: 'Anoche decidí quedarme despierto', subject: 'prota', desc: 'Decide quedarse despierto',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P, { expr: 'determined', blink: false }); P.lamp = 1; },
    cam: overCam('prota', [0.4, 0.95, 0.75], [0.32, 0.75, 0.6], 42) },
  { word: 'Me hice el dormido con la luz apagada', subject: 'prota', desc: 'Apaga la luz y finge dormir',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P, { expr: 'neutral', blink: true }); P.lamp = u < 0.2 ? 1 : 0; },
    cam: overCam('prota', [-0.45, 0.85, 0.7], [-0.35, 0.7, 0.55], 42) },
  { word: 'pero a las tres de la mañana me ganó el sueño', subject: [BD[0] - 1.0, 0.62, BD[1] - 2.1], desc: 'El reloj marca las 3:00; él se queda dormido',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, NIGHT('bed')); sleepP(C, P); P.clock = 'night'; },
    cam: { fov: 40, dyn(u, d) { const e = easeInOut(clamp((u - 0.35) / 0.55)); const h = head(d, 'prota'); return { pos: v3(A(BD, lerp(-0.92, -0.85, e), lerp(0.82, 1.3, e), lerp(-1.62, -1.2, e))), look: v3(A(BD, -1.0, 0.62, -2.12)).lerp(h, e) }; } } },
  { word: 'Hoy encontré la última foto y la revisé con calma', subject: 'prota', desc: 'Sentado en la orilla de la cama, revisa la foto',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); holdPhoto(c, P); c.expression = 'neutral'; P.buro = 3; },
    cam: { fov: 44, dyn(u, d) { const h = head(d, 'prota'); const e = easeInOut(u); return { pos: v3(A(BD, lerp(0.6, 0.5, e), 1.8, lerp(-2.1, -1.9, e))), look: h.clone().add(new THREE.Vector3(0, -0.12, 0)) }; } } },
  { word: 'Salgo yo dormido, igual que siempre', subject: [BD[0] + 1, 1.2, BD[1] - 1], ignore: ALL, desc: 'Inserto: la última foto',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); holdPhoto(c, P); },
    cam: photoCam(0.38, 0.3) },
  { word: 'todas las fotos estaban tomadas desde el mismo ángulo', subject: [BD[0], 0.62, BD[1] - 1.4], ignore: ALL, desc: 'Las fotos regadas en la cama: todas iguales',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); c.brazos(-0.6, -0.6); c.lookDown(0.6); c.turnHead(0.35); c.expression = 'neutral'; P.bedPhotos = true; },
    cam: still(A(BD, 0.75, 1.65, -2.0), A(BD, 0.08, 0.62, -1.42), A(BD, 0.62, 1.42, -1.95), A(BD, 0.08, 0.62, -1.45), 46) },
  { word: 'desde arriba, justo encima de mi cama', subject: [BD[0] + 0.4, 0.8, BD[1] - 1.1], ignore: ALL, desc: 'El mismo ángulo de las fotos: desde la rejilla, mirando la cama',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); c.brazos(-0.6, -0.6); c.lookDown(0.6); c.turnHead(0.35); P.bedPhotos = true; },
    cam: still(A(BD, 0.1, 2.62, -1.5), A(BD, 0.1, 0.7, -1.15), A(BD, 0.1, 2.42, -1.48), A(BD, 0.1, 0.7, -1.15), 62) },
  { word: 'Levanté la vista', subject: 'prota', desc: 'Él levanta la vista',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); c.brazos(-0.6, -0.6); c.lookUp(lerp(-0.4, 0.9, easeOut(clamp(u / 0.5)))); c.expression = 'neutral'; P.bedPhotos = true; },
    cam: { fov: 42, dyn(u, d) { const h = head(d, 'prota'); const e = easeInOut(u); return { pos: v3(A(BD, lerp(0.4, 0.32, e), lerp(1.2, 1.25, e), lerp(-2.05, -1.95, e))), look: h.clone().add(new THREE.Vector3(0, 0.05, 0)) }; } } },
  { word: 'y ahí estaba la pequeña rejilla de ventilación del techo', subject: VENTP, ignore: ALL, desc: 'Lo que él ve: la rejilla en el techo',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); c.lookUp(0.9); P.bedPhotos = true; P.grille = 0.12; },
    cam: { fov: 46, dyn(u, d) { const h = head(d, 'prota'); const e = easeInOut(u); const v = v3(VENTP); const s = h.clone().add(new THREE.Vector3(0.02, 0.22, -0.28)); return { pos: s.lerp(v, lerp(0, 0.35, e)), look: v }; } } },
  { word: 'Esta vez la rejilla estaba un poquito abierta', subject: VENTP, ignore: ALL, desc: 'La rejilla, un poquito abierta; algo brilla adentro',
    setup({ C, P, u }) { only(C, ['prota']); Object.assign(P, DAY('bed')); edge(C, P).lookUp(0.9); P.bedPhotos = true; P.grille = lerp(0.12, 0.2, easeInOut(u)); P.eyes = clamp((u - 0.55) / 0.2); },
    cam: still(A(BD, 0.75, 1.85, -1.05), A(BD, 0.14, 2.7, -1.5), A(BD, 0.55, 2.08, -1.22), A(BD, 0.16, 2.69, -1.5), 40) },
  { word: '¿Tú, que eres tan inteligente, sabes cuál era la verdad?', subject: 'prota', ignore: ALL, desc: 'Desde la rejilla: él mira hacia arriba, aterrado',
    setup({ C, P }) { only(C, ['prota']); Object.assign(P, DAY('bed')); const c = edge(C, P); c.lookUp(0.9); c.expression = 'scared'; c.brazos(-0.3, -0.3); P.bedPhotos = true; P.grille = 0.2; P.dim = 1; },
    cam: { fov: 46, dyn(u, d) { const h = head(d, 'prota'); const e = easeInOut(u); return { pos: new THREE.Vector3(VENTP[0] + 0.02, lerp(2.42, 2.58, e), VENTP[2] + lerp(0.12, 0.03, e)), look: h }; } } },
];
SHOTS.forEach((s, i) => { s.t = T[i]; if (!s.ignore) s.ignore = ALL; });

// ---------------------------------------------------------------- historia
export default {
  id: 'fotos',
  title: 'Las fotos del buró',
  audio: 'audio/fotos.mp3',
  duration: END,
  exposure: 1.0,
  ao: { intensity: 0.8, radius: 0.45 },
  cast,
  shots: SHOTS,
  sfx: [],
  build,

  reset(W, C) {
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); c.root.rotation.order = 'XYZ'; }
    return { set: 'bed', night: 0, lamp: 0, blanket: 'flat', buro: 0, photo: false, bedPhotos: false, clock: 'day', grille: 0, eyes: 0, ventDust: false, bolt: 0, newLock: false, driver: false, dog: null, dim: 0 };
  },

  apply(W, { T, P, C, grade, director }) {
    const scene = director.scene; const night = !!P.night; const [ox, oz] = SETS[P.set]; const out = P.set === 'ext';
    scene.background.copy(night ? W.bgNight : W.bgDay); scene.fog.color.copy(scene.background);
    W.hemi.color.set(night ? '#7d8bb0' : '#f2eee6'); W.hemi.groundColor.set(night ? '#2a2a36' : '#7f7262');
    W.hemi.intensity = night ? (out ? 0.4 : 0.6 + (P.lamp || 0) * 0.1) : (out ? 1.0 : 0.95);
    W.sun.color.set(night ? '#a9b8de' : '#fff3e0'); W.sun.intensity = out ? (night ? 0.5 : 2.0) : 0;
    W.sun.position.set(ox + (night ? -6 : 6), 14, oz + 8); W.sun.target.position.set(ox, 0, oz);
    W.moon.visible = W.stars.visible = night && out;
    for (const L of W.lights) L.light.intensity = L.set === P.set ? (night ? L.night : L.day) : 0;
    W.lamp.light.intensity = P.set === 'bed' ? (P.lamp || 0) * 2.4 : 0; W.lamp.shadeMat.emissiveIntensity = (P.set === 'bed' ? P.lamp || 0 : 0) * 0.6;
    W.livLamp.shadeMat.emissiveIntensity = night && P.set === 'liv' ? 0.6 : 0;
    for (const s of W.skies) s.p.material.map = night ? W.skyNight : W.skyDay;
    W.extWins.forEach((m) => { m.emissiveIntensity = night ? 0.7 : 0; m.color.set(night ? '#5a4a36' : '#3a4350'); }); W.porchMat.emissiveIntensity = night ? 0.7 : 0;
    // cobijas
    W.blanketFull.visible = P.blanket === 'full'; W.blanketLegs.visible = P.blanket === 'legs'; W.blanketFlat.visible = P.blanket === 'flat';
    // buró, reloj, fotos
    W.buroPhotos.forEach((p, i) => (p.visible = i < (P.buro || 0)));
    W.clockFace.material.map = P.clock === 'night' ? W.clockN : W.clockD;
    W.bedPhotos.visible = !!P.bedPhotos;
    if (!W.photo) { W.photo = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.106), new THREE.MeshStandardMaterial({ map: canvasTex(256, 310, polaroid(7)), roughness: 0.5, side: THREE.DoubleSide })); scene.add(W.photo); }
    W.photo.visible = !!P.photo;
    if (P.photo) { const c = C.prota; const h = c.headWorld(new THREE.Vector3()); const ry = c.root.rotation.y; W.photo.position.set(h.x + Math.sin(ry) * 0.36, h.y - 0.24, h.z + Math.cos(ry) * 0.36); W.photo.rotation.set(0, ry + PI, 0); W.photo.rotateX(0.55); }
    // rejilla, ojos, polvo
    W.grille.rotation.z = -(P.grille || 0); W.eyes.visible = (P.eyes || 0) > 0; W.eyes.material.opacity = P.eyes || 0; W.ductMat.emissiveIntensity = night ? 0.2 : 1;
    W.ventDust.visible = !!P.ventDust;
    if (P.ventDust) { const a = W.ventDust.geometry.attributes.position; const b = W.ventDustBase; for (let i = 0; i < a.count; i++) { const f = (b[i * 3 + 1] + T * 0.25) % 1; a.setXYZ(i, ox + VENT.x + b[i * 3] + Math.sin(T + i) * 0.02, H - 0.02 - f * 1.4, oz + VENT.z + b[i * 3 + 2]); } a.needsUpdate = true; }
    // sala: chapa y cerrojo
    W.bolt.position.x = 0.3 + (P.bolt || 0) * 0.17; W.oldLock.visible = !P.newLock;
    W.driver.visible = !!P.driver;
    if (P.driver) { const c = C.prota; c.root.updateMatrixWorld(true); const hand = c.brazoDer.localToWorld(new THREE.Vector3(0, -1.0, 0)); W.driver.position.copy(hand); W.driver.rotation.set(PI / 2, 0, 0); }
    // perro
    const d = W.dog; d.g.visible = !!P.dog;
    if (P.dog) { const o = P.dog; d.g.position.set(o.x, 0, o.z); d.g.rotation.y = o.yaw;
      const lie = o.pose === 'lie'; d.body.position.y = lie ? -0.18 : 0;
      d.legs.forEach((l, i) => { l.rotation.x = lie ? (l.userData.front ? -1.45 : 1.45) : (o.walk ? Math.sin(o.walk * 10 + (i % 2 ? PI : 0) + (l.userData.front ? 0 : PI / 2)) * 0.5 : 0); });
      d.hd.rotation.set(-(o.pitch || 0), o.turn || 0, 0); d.teeth.visible = !!o.growl;
      if (o.growl) d.hd.position.y = 0.5 + Math.sin(T * 50) * 0.004; else d.hd.position.y = 0.5;
      d.tail.rotation.set(0.7, Math.sin(T * 14) * 0.5 * (o.wag || 0), 0); if (o.growl) d.tail.rotation.x = -0.2; }
    // gradación
    grade.vignette.value = night ? 0.45 : 0.32;
    const fade = clamp((T - (END - 0.3)) / 0.28), dim = 1 - 0.3 * (P.dim || 0);
    grade.tint.value.setRGB(dim * (1 - fade), dim * (1 - fade), dim * (1 - fade));
  },
};
