// Historia: "La linterna" (62.62 s). Casa vieja de dos pisos: el pasillo de arriba (con el interruptor alto junto a la
// puerta del hermanito), su cuarto y la casa por fuera de noche. Pelo tipo hongo, caras básicas, colores naturales.
import * as THREE from 'three';
import { mulberry32, clamp, lerp, easeInOut, easeOut } from '../config.js';
import { box, canvasTex, texMat, woodTex, rugTex } from '../props.js';
import { room, flat, paper, point, addL, windowPlane, triPrism, skyPlane, still, only, M, E, head } from './gemelo.js';

const PI = Math.PI;
const END = 62.62;
const HL = [40, 0], RM = [80, 0], EX = [0, 300];
const A = (s, x, y, z) => [s[0] + x, y, s[1] + z];
const SETS = { hall: HL, room: RM, ext: EX };
const H = 2.6;
const SW = A(HL, 1.37, 1.36, -1.6);      // el interruptor (alto para él)
const DOORZ = -2.5;                       // centro de la puerta de su cuarto (pared derecha del pasillo)

// ---------------------------------------------------------------- construcción
function build(scene) {
  const W = { colliders: [], lights: [], skies: [] };
  const rnd = mulberry32(41);
  W.skyDay = skyPlane(false); W.skyNight = skyPlane(true);
  W.bgDay = new THREE.Color('#b7c6d2'); W.bgNight = new THREE.Color('#0a0f1c');
  scene.background = W.bgNight.clone(); scene.fog = new THREE.Fog('#0a0f1c', 40, 140);
  W.hemi = new THREE.HemisphereLight('#f2eee6', '#7f7262', 1.0); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#a9b8de', 0.5); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(W.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); scene.add(W.sun, W.sun.target);
  box(scene, M('#4a4743', { roughness: 1 }), 300, 0.2, 120, 60, -0.12, 0, { cast: false });

  // ================= PASILLO DE ARRIBA
  { const [ox, oz] = HL;
    room(scene, W, HL, 2.8, 10, H, paper('#cbbfa8', '#b9ab90'), flat('#7d7468'), { right: [{ a: oz + DOORZ - 0.5, b: oz + DOORZ + 0.5, y0: 0, y1: 2.05 }], back: [{ a: ox - 0.55, b: ox + 0.55, y0: 0.95, y1: 2.05 }], front: [{ a: ox - 0.7, b: ox + 0.7, y0: 0, y1: 2.2 }] }, texMat(woodTex('#7a5a3e', 51), 2, 6));
    windowPlane(scene, W, ox, 1.5, oz - 5.12, 1.1, 1.1, 0, 'hall');
    const run = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8.6), new THREE.MeshStandardMaterial({ map: rugTex('#6a4440', '#46302c', '#a8866a'), roughness: 1 })); run.rotation.x = -PI / 2; run.position.set(ox, 0.035, oz); scene.add(run);
    // escalera que baja (al fondo, z +5)
    for (let i = 0; i < 8; i++) box(scene, M(i % 2 ? '#6b4c34' : '#5e4330'), 1.3, 0.2, 0.3, ox, -0.1 - i * 0.2, oz + 5.2 + i * 0.3, { cast: false });
    box(scene, M('#1a1512'), 1.6, 3.2, 3.6, ox, -0.6, oz + 7.0, { cast: false });
    for (const sx of [-1, 1]) { box(scene, M('#5a3e2a'), 0.08, 0.95, 0.08, ox + sx * 0.68, 0.48, oz + 4.95); }
    // armario (donde se esconde ella)
    box(scene, M('#6a4a30', { roughness: 0.6 }), 0.6, 2.0, 1.1, ox - 1.08, 1.0, oz + 2.5); box(scene, M('#5a3e28'), 0.02, 1.8, 0.02, ox - 0.77, 1.0, oz + 2.5);
    for (const dz of [-0.12, 0.12]) box(scene, M('#c9a85a', { metalness: 0.6 }), 0.04, 0.12, 0.04, ox - 0.76, 1.05, oz + 2.5 + dz);
    // cuadros viejos
    for (const [z, c] of [[1.2, '#7d8a6a'], [-0.4, '#8a6f6a'], [3.6, '#6a7a8a']]) { box(scene, M('#3b2a1e'), 0.04, 0.5, 0.4, ox - 1.37, 1.6, oz + z); box(scene, M(c), 0.01, 0.4, 0.3, ox - 1.345, 1.6, oz + z, { cast: false }); }
    // puerta del cuarto (abre hacia dentro del cuarto) y el interruptor alto
    W.door = new THREE.Group(); W.door.position.set(ox + 1.4, 0, oz + DOORZ - 0.5); scene.add(W.door);
    box(W.door, M('#8a6a4a', { roughness: 0.6 }), 0.05, 2.02, 0.98, 0, 1.01, 0.49); box(W.door, M('#c9a85a', { metalness: 0.6 }), 0.06, 0.06, 0.06, -0.04, 0.95, 0.85);
    for (const dz of [-0.53, 0.53]) box(scene, M('#efe8da'), 0.06, 2.1, 0.08, ox + 1.36, 1.05, oz + DOORZ + dz); box(scene, M('#efe8da'), 0.06, 0.08, 1.14, ox + 1.36, 2.09, oz + DOORZ);
    box(scene, M('#efeadf'), 0.03, 0.16, 0.1, SW[0], SW[1], SW[2]);
    W.toggle = box(scene, M('#f7f3ea'), 0.04, 0.06, 0.03, SW[0] - 0.02, SW[1], SW[2]);
    // cuarto detrás de la puerta (lo que se ve por la puerta abierta)
    box(scene, M('#3a4458'), 0.1, 2.6, 2.6, ox + 3.6, 1.3, oz + DOORZ, { cast: false }); box(scene, M('#2b2622'), 2.2, 0.05, 2.6, ox + 2.5, 0.02, oz + DOORZ, { cast: false });
    box(scene, M('#5a7aa8'), 1.0, 0.4, 1.6, ox + 2.9, 0.25, oz + DOORZ - 0.4);
    W.spill = point(scene, W, 'hall', ox + 2.4, 2.2, oz + DOORZ, '#ffe3b0', 0, 0, 6); // luz del cuarto (se prende con el interruptor)
    // lámparas del techo del pasillo
    W.hallLamps = [];
    for (const z of [-2.8, 1.5]) { const lm = new THREE.MeshStandardMaterial({ color: '#f4ecd8', emissive: '#ffd9a0', emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), lm); b.position.set(ox, H - 0.2, oz + z); scene.add(b); const l = new THREE.PointLight('#ffdcaa', 0, 7, 1.4); l.position.set(ox, H - 0.35, oz + z); l.castShadow = z < 0; scene.add(l); W.hallLamps.push({ lm, l }); }
    W.moonHall = point(scene, W, 'hall', ox, 1.7, oz - 4.6, '#7f97c8', 0, 3.2, 9); point(scene, W, 'hall', ox - 0.6, 2.3, oz + 1.5, '#6f86b8', 0, 1.6, 7);
    point(scene, W, 'hall', ox, 2.2, oz, '#fff1dc', 4.5, 0, 9, true);
  }

  // ================= CUARTO DEL HERMANITO
  { const [ox, oz] = RM;
    room(scene, W, RM, 4, 4, H, paper('#9fb7c9', '#8fa8bb', 'stars'), flat('#7d7468'), { front: [{ a: ox - 0.5, b: ox + 0.5, y0: 0, y1: 2.05 }], left: [{ a: oz - 0.6, b: oz + 0.6, y0: 1.0, y1: 2.0 }] }, texMat(woodTex('#7a5a3e', 52), 2, 2));
    windowPlane(scene, W, ox - 2.12, 1.5, oz, 1.2, 1.0, PI / 2, 'room');
    box(scene, M('#1a1512'), 1.4, 2.4, 0.3, ox, 1.2, oz + 2.4, { cast: false }); // pasillo oscuro tras la puerta
    box(scene, M('#6a4a30'), 1.0, 0.35, 1.9, ox + 1.35, 0.18, oz - 0.9); box(scene, M('#5a7aa8', { roughness: 0.95 }), 0.98, 0.22, 1.6, ox + 1.35, 0.46, oz - 0.75); box(scene, M('#f2f2ee'), 0.7, 0.14, 0.35, ox + 1.35, 0.42, oz - 1.62);
    box(scene, M('#6a4a30'), 0.6, 1.0, 0.45, ox - 1.55, 0.5, oz - 1.6);
    for (let i = 0; i < 6; i++) box(scene, M(['#d9443a', '#3a7ad9', '#e3c23a', '#3aa86a'][i % 4]), 0.18, 0.18, 0.18, ox - 0.4 + (rnd() - 0.5) * 1.2, 0.09 + (i > 3 ? 0.18 : 0), oz - 0.3 + (rnd() - 0.5) * 1.0);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshStandardMaterial({ map: rugTex('#8a6f5a', '#5a463a', '#c8b394'), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(ox - 0.2, 0.035, oz + 0.2); scene.add(rug);
    W.roomLampMat = new THREE.MeshStandardMaterial({ color: '#f4ecd8', emissive: '#ffd9a0', emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 10), W.roomLampMat); b.position.set(ox, H - 0.22, oz); scene.add(b);
    W.roomLamp = point(scene, W, 'room', ox, H - 0.4, oz, '#ffdcaa', 0, 0, 8, true);
    point(scene, W, 'room', ox - 1.7, 1.6, oz, '#7f97c8', 2.5, 1.1, 6);
  }

  // ================= LA CASA VIEJA (afuera)
  { const [ox, oz] = EX; const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
    box(g, M('#3e4a36', { roughness: 1 }), 120, 0.06, 120, 0, 0, 0, { cast: false });
    const siding = canvasTex(256, 256, (gg, w, h) => { gg.fillStyle = '#7a6e5e'; gg.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { gg.fillStyle = 'rgba(0,0,0,0.18)'; gg.fillRect(0, y, w, 3); } }, { repeat: true });
    const sm = texMat(siding, 3, 3, { roughness: 0.95 });
    box(g, sm, 9, 6, 7, 0, 3, -3.5);
    const roof = triPrism(M('#3b302c', { roughness: 0.9 }), 10, 3, 8); roof.position.set(0, 6, -3.5); g.add(roof);
    box(g, M('#4a3a30'), 0.9, 2.6, 0.9, 2.6, 7.6, -4.0);
    box(g, M('#4a3426'), 1.1, 2.2, 0.05, 0, 1.1, 0.02); W.exWins = [];
    for (const [x, y, lit] of [[-2.8, 1.8, 1], [2.8, 1.8, 1], [-2.8, 4.6, 0], [2.8, 4.6, 0.25]]) { const m = new THREE.MeshStandardMaterial({ color: '#2a3140', emissive: '#e3b46e', emissiveIntensity: 0, roughness: 0.3 }); m.userData.lit = lit; W.exWins.push(m); box(g, m, 1.3, 1.3, 0.05, x, y, 0.03, { cast: false }); box(g, M('#d9d2c2'), 1.45, 0.08, 0.1, x, y - 0.68, 0.06); box(g, M('#d9d2c2'), 0.06, 1.3, 0.08, x, y, 0.06); box(g, M('#d9d2c2'), 1.3, 0.06, 0.08, x, y, 0.06); }
    box(g, M('#5a4a3e'), 4, 0.15, 1.6, 0, 0.075, 0.8); for (const sx of [-1, 1]) box(g, M('#d9d2c2'), 0.12, 2.6, 0.12, sx * 1.8, 1.3, 1.5); box(g, M('#3b302c'), 4.4, 0.12, 1.9, 0, 2.65, 0.85);
    point(scene, W, 'ext', ox, 2.2, oz + 1.0, '#ffcf8a', 0, 2.2, 7);
    // árbol seco y cerca
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 5, 7), M('#2e2620')); tr.position.set(-6.5, 2.5, 1.5); tr.castShadow = true; g.add(tr);
    for (let k = 0; k < 6; k++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 2.4, 5), M('#2e2620')); br.position.set(-6.5 + Math.cos(k) * 0.6, 4 + k * 0.25, 1.5 + Math.sin(k) * 0.6); br.rotation.set(Math.sin(k * 2) * 0.9, k, Math.cos(k) * 0.9); g.add(br); }
    for (let x = -9; x <= 9; x += 0.7) { if (Math.abs(x) < 1) continue; box(g, M('#6a5e50'), 0.08, 1.0, 0.06, x, 0.5, 5); }
    W.moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#dedbcf', fog: false })); W.moon.position.set(ox + 18, 26, oz - 50); scene.add(W.moon);
    const sp = []; for (let i = 0; i < 220; i++) { const a = rnd() * PI - PI / 2, e = 0.15 + rnd() * 1.2; sp.push(Math.sin(a) * 90, Math.sin(e) * 90, -Math.cos(a) * Math.cos(e) * 90); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8d8d0', size: 0.35, fog: false })); W.stars.position.set(ox, 0, oz); scene.add(W.stars);
  }
  return W;
}

// ---------------------------------------------------------------- reparto
const cast = [
  { name: 'hermana', height: 1.3, skin: '#ecc9a8', shirt: '#b5655a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#5a3a26', hairStyle: 'hongo_largo' },
  { name: 'hermano', height: 0.95, skin: '#ecc9a8', shirt: '#6f90b8', pants: '#6f90b8', shoes: '#e6dfcf', hair: '#5a3a26', hairStyle: 'hongo' },
  { name: 'mama', height: 1.7, skin: '#ecc9a8', shirt: '#7d8f6a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#6e4a30', hairStyle: 'hongo_chongo' },
];
const ALL = cast.map((c) => c.name);

// ---------------------------------------------------------------- puesta en escena
const DAY = (set) => ({ set, night: 0 }), NIGHT = (set) => ({ set, night: 1 });
const SEPIA = () => 0.8;
const hall = (x, z) => [HL[0] + x, HL[1] + z];
const put = (c, x, z, fx, fz) => { const p = hall(x, z), f = hall(fx, fz); return c.place(p[0], 0, p[1], f[0], f[1]); };
const walkZ = (c, x, z0, z1, u, t, k = 1) => { const z = lerp(z0, z1, u); put(c, x, z, x, z + (z1 > z0 ? 5 : -5)); c.pose('walk', t * k); return c; };
const T = [0, 3.37, 6.44, 9.16, 11.13, 12.85, 16.75, 19.89, 23.15, 24.72, 26.21, 28.84, 31.82, 34.4, 35.98, 38.13, 39.73, 41.48, 43.4, 45.36, 46.84, 48.3, 49.92, 52.16, 53.81, 55.88, 57.48, 59.84];

const SHOTS = [
  { word: 'Una niña vivía con su familia en una casa vieja de dos pisos,', subject: A(EX, 0, 3, -3), desc: 'La casa vieja de noche',
    setup({ C, P }) { only(C, []); Object.assign(P, NIGHT('ext')); },
    cam: still(A(EX, 6.5, 1.6, 15), A(EX, 0, 3.5, -3), A(EX, 3.5, 2.6, 10.5), A(EX, 1.5, 4.2, -2), 44) },
  { word: 'pero su hermano menor tenía una costumbre bastante extraña.', subject: 'hermano', desc: 'En el pasillo: el hermanito con su linterna; ella lo mira desde lejos',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 1; P.flash = true;
      put(C.hermano, 0.35, -1.4, 0.35, 5).expression = 'neutral'; C.hermano.brazos(0, -0.9); C.hermano.forceBlink = false;
      put(C.hermana, -0.5, 2.0, 0.35, -1.4).expression = 'neutral'; C.hermana.turnHead(0.1); },
    cam: still(A(HL, 0.9, 1.15, 0.6), A(HL, 0.3, 0.6, -1.4), A(HL, 0.75, 1.05, 0.2), A(HL, 0.3, 0.6, -1.4), 44) },
  { word: 'Todas las noches, cuando alguien lo acompañaba a su cuarto,', subject: 'mama', desc: 'Mamá lo acompaña por el pasillo, con la luz prendida',
    setup({ C, P, u, t }) { only(C, ['hermano', 'mama']); Object.assign(P, NIGHT('hall')); P.hallLight = 1;
      walkZ(C.mama, 0.25, 3.2, -0.9, u, t).expression = 'classic'; C.mama.brazos(-0.3, -0.2); walkZ(C.hermano, -0.35, 3.0, -1.1, u, t, 1.3).expression = 'smile'; C.hermano.brazos(-0.6, 0); },
    cam: still(A(HL, 0.3, 1.5, -4.2), A(HL, 0, 0.9, 1.5), A(HL, 0.25, 1.45, -4.0), A(HL, 0, 0.9, 0.0), 46) },
  { word: 'encendía la luz sin ningún problema.', subject: SW, desc: 'Mamá aprieta el interruptor; se prende la luz del cuarto',
    setup({ C, P, u }) { only(C, ['hermano', 'mama']); Object.assign(P, NIGHT('hall')); P.hallLight = 1; P.door = 1.3;
      const m = put(C.mama, 0.75, -1.1, 5, -1.1); const k = easeInOut(clamp(u / 0.3)) - easeInOut(clamp((u - 0.55) / 0.3)); m.brazos(0, -1.5 * k); m.expression = 'classic';
      P.roomLight = u > 0.3 ? 1 : 0; put(C.hermano, 0.1, -0.2, 0.9, -2.5).expression = 'smile'; },
    cam: still(A(HL, -0.95, 1.5, -2.95), A(HL, 1.2, 1.15, -1.3), A(HL, -0.85, 1.45, -2.75), A(HL, 1.2, 1.15, -1.35), 46) },
  { word: 'Sin embargo, cuando subía solo,', subject: 'hermano', desc: 'Solo, en el pasillo a oscuras',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true;
      walkZ(C.hermano, 0.0, 4.6, 2.4, u, t, 1.2).expression = 'neutral'; C.hermano.brazos(0, -1.0); },
    cam: still(A(HL, -0.6, 1.9, -2.2), A(HL, 0, 0.5, 3.8), A(HL, -0.55, 1.85, -1.9), A(HL, 0, 0.5, 3.0), 50) },
  { word: 'nunca prendía la luz y entraba a oscuras usando una pequeña linterna.', subject: 'hermano', desc: 'Entra a su cuarto oscuro con la linterna',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, NIGHT('room')); P.roomLight = 0; P.flash = true;
      const z = lerp(2.3, 0.4, clamp(u / 0.8)); const c = C.hermano.place(RM[0] + 0.0, 0, RM[1] + z, RM[0] + 0.0 + Math.sin(u * 3) * 0.6, RM[1] - 5); if (u < 0.8) c.pose('walk', t * 1.2); c.brazos(0, -1.1); c.expression = 'neutral'; },
    cam: still(A(RM, -1.2, 1.4, -1.4), A(RM, 0, 0.7, 1.5), A(RM, -1.0, 1.35, -1.2), A(RM, 0, 0.6, 0.6), 50) },
  { word: 'Lo más raro era que, por las mañanas, cuando salía de su cuarto,', subject: 'hermano', desc: 'De mañana sale de su cuarto',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, DAY('hall')); P.door = 1.3; P.roomLight = 0;
      const k = clamp(u / 0.8); const c = put(C.hermano, lerp(1.7, 0.4, k), DOORZ, lerp(1.7, 0.4, k) - 5, DOORZ); if (k < 1) c.pose('walk', t * 1.2); c.expression = 'classic'; },
    cam: still(A(HL, -0.9, 1.0, -0.2), A(HL, 1.0, 0.8, -2.5), A(HL, -0.8, 1.0, -0.4), A(HL, 0.8, 0.7, -2.5), 46) },
  { word: 'siempre dejaba la luz apagada como si nunca la hubiera tocado.', subject: SW, desc: 'El interruptor, apagado, muy arriba de su cabeza',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, DAY('hall')); P.door = 0; P.roomLight = 0;
      walkZ(C.hermano, 0.6, -3.4, -0.6, u, t, 1.2).expression = 'classic'; },
    cam: still(A(HL, -0.9, 0.9, 0.6), A(HL, 1.2, 1.15, -1.8), A(HL, -0.85, 0.88, 0.4), A(HL, 1.2, 1.1, -1.7), 50) },
  { word: 'Cuando su hermana se dio cuenta de esto,', subject: 'hermana', desc: 'Ella lo ve pasar',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, DAY('hall')); P.door = 0;
      walkZ(C.hermano, 0.35, -1.0, 2.5, u, t, 1.2).expression = 'classic'; put(C.hermana, -0.45, 3.6, 0.35, lerp(-1, 2.5, u)).expression = 'neutral'; },
    cam: still(A(HL, 0.4, 1.3, 0.6), A(HL, -0.45, 1.05, 3.6), A(HL, 0.3, 1.25, 1.0), A(HL, -0.45, 1.05, 3.6), 42) },
  { word: 'se quedó muy confundida.', subject: 'hermana', desc: 'Confundida',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, DAY('hall')); const c = put(C.hermana, -0.45, 3.6, 0.4, 0); c.expression = 'neutral'; const k = easeInOut(clamp(u / 0.4)); c.brazos(0, -2.7 * k); c.turnHead(0.2 * k); },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'hermana'); return { pos: h.clone().add(new THREE.Vector3(lerp(0.25, 0.2, u), 0.05, lerp(-1.25, -1.05, u))), look: h }; } } },
  { word: 'Le preguntó por qué no encendía la luz cuando estaba solo.', subject: [HL[0], 0.9, HL[1] + 0.5], desc: 'Ella le pregunta',
    setup({ C, P, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, DAY('hall'));
      const s = put(C.hermana, -0.25, 1.2, 0.8, -0.1); s.expression = 'neutral'; s.brazos(-0.5 + Math.sin(t * 5) * 0.25, -0.4 - Math.sin(t * 4) * 0.2); s.lookDown(0.15);
      const b = put(C.hermano, 0.5, 0.2, -1.2, 1.8); b.expression = 'classic'; b.lookUp(0.3); },
    cam: still(A(HL, 1.1, 1.15, 2.3), A(HL, 0.1, 0.8, 0.6), A(HL, 1.0, 1.1, 2.0), A(HL, 0.1, 0.8, 0.6), 44) },
  { word: 'Pero su hermano solo bajó la mirada y se negó a contestar.', subject: 'hermano', desc: 'Baja la mirada y no contesta',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, DAY('hall')); const b = put(C.hermano, 0.5, 0.2, -0.25, 1.2); b.expression = u < 0.35 ? 'neutral' : 'sad'; b.forceBlink = false;
      b.lookUp(0.3 - 0.75 * easeInOut(clamp((u - 0.2) / 0.3))); b.turnHead(Math.sin(t * 6) * 0.25 * clamp((u - 0.55) / 0.1) * (1 - clamp((u - 0.85) / 0.1))); },
    cam: { fov: 38, dyn(u, d) { const h = head(d, 'hermano'); return { pos: h.clone().add(new THREE.Vector3(-0.6, 0.28, lerp(1.05, 0.9, u))), look: h.clone().add(new THREE.Vector3(0, -0.03, 0)) }; } } },
  { word: 'Esa misma noche, la niña decidió averiguarlo.', subject: 'hermana', desc: 'Esa noche, decidida',
    setup({ C, P, u }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; const c = put(C.hermana, -0.3, 3.4, -0.3, -5); c.expression = 'determined'; c.brazos(0, -1.2 * easeOut(clamp((u - 0.4) / 0.3))); },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'hermana'); return { pos: h.clone().add(new THREE.Vector3(0.25, 0.05, lerp(-1.35, -1.1, u))), look: h.clone().add(new THREE.Vector3(0, -0.05, 0)) }; } } },
  { word: 'Se escondió al final del pasillo y', subject: 'hermana', desc: 'Se esconde detrás del armario',
    setup({ C, P, u, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; const k = clamp(u / 0.6); const c = put(C.hermana, lerp(-0.3, -1.0, k), lerp(3.6, 3.35, k), -1.0, -5); if (k < 1) c.pose('walk', t); c.expression = 'determined'; c.lookDown(0.05); },
    cam: still(A(HL, 0.45, 1.45, 4.7), A(HL, -0.8, 0.85, 3.1), A(HL, 0.4, 1.4, 4.5), A(HL, -0.9, 0.85, 3.2), 46) },
  { word: 'esperó a que su hermano subiera a dormir.', subject: [HL[0], 0.8, HL[1] + 4.6], desc: 'Espía la escalera desde atrás del armario',
    setup({ C, P }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; const c = put(C.hermana, -1.0, 3.35, 0.2, 4.9); c.expression = 'neutral'; c.turnHead(0.25); },
    cam: still(A(HL, -0.6, 1.3, 1.7), A(HL, 0.2, 0.7, 4.9), A(HL, -0.6, 1.28, 1.85), A(HL, 0.2, 0.7, 4.9), 46) },
  { word: 'Cuando lo vio llegar con su linterna,', subject: 'hermano', desc: 'Llega con su linterna por la escalera',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; const c = walkZ(C.hermano, 0.2, 5.6, 3.6, u, t, 1.2); c.root.position.y = Math.min(0, (4.9 - lerp(5.6, 3.6, u)) * 0.66); c.brazos(0, -1.0); c.expression = 'neutral'; },
    cam: still(A(HL, -0.6, 1.1, 1.8), A(HL, 0.2, 0.55, 4.6), A(HL, -0.6, 1.1, 1.9), A(HL, 0.2, 0.55, 4.2), 44) },
  { word: 'comenzó a seguirlo en silencio.', subject: [HL[0], 0.8, HL[1] + 1.0], desc: 'Ella lo sigue de puntitas',
    setup({ C, P, u, t }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true;
      walkZ(C.hermano, 0.3, 3.4, 0.6, u, t, 1.2).brazos(0, -1.0); C.hermano.expression = 'neutral';
      const s = walkZ(C.hermana, -0.2, 5.0, 2.6, u, t * 0.7); s.brazos(-0.7, -0.7); s.expression = 'determined'; s.root.position.y = Math.min(0, (4.9 - lerp(5.0, 2.6, u)) * 0.66); },
    cam: still(A(HL, 0.6, 1.5, -2.6), A(HL, 0.0, 0.8, 2.0), A(HL, 0.55, 1.45, -2.3), A(HL, 0.0, 0.8, 1.2), 48) },
  { word: 'Él se detuvo frente a la puerta de su cuarto', subject: 'hermano', desc: 'Se detiene frente a su puerta',
    setup({ C, P, u, t }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; const k = clamp(u / 0.5); const c = put(C.hermano, lerp(0.3, 0.85, k), lerp(0.4, -1.95, k), k < 1 ? 0.85 : 5, k < 1 ? -1.95 : -1.95); if (k < 1) c.pose('walk', t * 1.2); c.brazos(0, -1.0); c.expression = 'neutral'; },
    cam: still(A(HL, -0.7, 1.0, 0.8), A(HL, 0.9, 0.6, -1.9), A(HL, -0.6, 0.95, 0.5), A(HL, 0.9, 0.6, -1.9), 44) },
  { word: 'y apuntó la linterna hacia la pared.', subject: SW, desc: 'Apunta la linterna a la pared, al interruptor',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; const c = put(C.hermano, 0.85, -1.85, 5, -1.7); c.brazos(0, lerp(-1.0, -2.25, easeInOut(clamp(u / 0.5)))); c.lookUp(0.45 * easeInOut(clamp(u / 0.5))); c.expression = 'neutral'; },
    cam: still(A(HL, -0.5, 0.85, -0.1), A(HL, 1.2, 1.1, -1.7), A(HL, -0.45, 0.85, -0.3), A(HL, 1.25, 1.2, -1.65), 46) },
  { word: 'Mientras lo miraba desde atrás,', subject: 'hermano', desc: 'Desde atrás de ella: él, chiquito, frente a la pared',
    setup({ C, P }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; const c = put(C.hermano, 0.85, -1.85, 5, -1.7); c.brazos(0, -2.25); c.lookUp(0.45); put(C.hermana, -0.3, 0.4, 0.85, -1.85).expression = 'neutral'; },
    cam: { fov: 44, dyn(u, d) { const p = d.C.hermana.root.position; return { pos: new THREE.Vector3(p.x - 0.55, 1.62, p.z + lerp(1.0, 0.8, u)), look: new THREE.Vector3(HL[0] + 1.0, 0.95, HL[1] - 1.7) }; } } },
  { word: 'la niña se quedó observando el interruptor', subject: SW, desc: 'El interruptor iluminado, alto: su manita no llega',
    setup({ C, P }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; const c = put(C.hermano, 0.85, -1.85, 5, -1.7); c.brazos(0, -2.25); c.lookUp(0.45); },
    cam: still(A(HL, 0.15, 1.0, -0.8), A(HL, 1.38, 1.2, -1.65), A(HL, 0.35, 1.05, -1.0), A(HL, 1.38, 1.22, -1.62), 40) },
  { word: 'durante unos segundos.', subject: 'hermana', desc: 'Ella observa',
    setup({ C, P }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flashGlow = 1; const s = put(C.hermana, -0.3, 0.4, 1.2, -1.6); s.lookUp(0.2); s.expression = 'neutral'; s.forceBlink = false; },
    cam: { fov: 38, dyn(u, d) { const h = head(d, 'hermana'); return { pos: h.clone().add(new THREE.Vector3(0.55, 0.0, lerp(-0.95, -0.8, u))), look: h }; } } },
  { word: 'De repente, pareció entenderlo todo.', subject: SW, sepia: SEPIA, desc: 'Recuerdo: de puntitas, su mano no alcanza el interruptor',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, DAY('hall')); const c = put(C.hermano, 1.05, -1.6, 5, -1.6); const k = easeOut(clamp(u / 0.35)); c.root.position.y += 0.03 * k; c.brazos(0, -PI * 0.96 * k); c.lookUp(0.6 * k); c.expression = 'determined'; },
    cam: still(A(HL, -0.95, 1.0, 0.5), A(HL, 1.2, 1.15, -1.6), A(HL, -0.85, 1.0, 0.3), A(HL, 1.2, 1.15, -1.6), 44) },
  { word: 'Pero cuando volvió a mirar a su hermano,', subject: 'hermano', desc: 'Él, quieto frente a la puerta; la linterna parpadea',
    setup({ C, P }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flicker = 1; const c = put(C.hermano, 0.85, -1.85, 5, -1.85); c.brazos(0, -0.9); c.forceBlink = false; put(C.hermana, -0.3, 0.4, 0.85, -1.85).expression = 'neutral'; },
    cam: { fov: 42, dyn(u, d) { const p = d.C.hermana.root.position; return { pos: new THREE.Vector3(HL[0] + 0.2, 1.55, HL[1] + 1.7), look: new THREE.Vector3(HL[0] + 0.85, 0.6, HL[1] - 1.85) }; } } },
  { word: 'se quedó completamente congelada.', subject: 'hermana', shake: () => 0.0025, desc: 'Ella, congelada de miedo',
    setup({ C, P }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flicker = 1; P.flashGlow = 0.8; const s = put(C.hermana, -0.3, 0.4, 0.85, -1.85); s.expression = 'scared'; s.forceBlink = false; },
    cam: { fov: 38, dyn(u, d) { const h = head(d, 'hermana'); return { pos: h.clone().add(new THREE.Vector3(0.3, 0.03, lerp(-1.05, -0.85, u))), look: h }; } } },
  { word: 'En ese momento descubrió la verdad', subject: 'hermano', desc: 'Él se voltea despacio, con la linterna iluminándole la cara',
    setup({ C, P, u }) { only(C, ['hermano']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flicker = 1; P.faceLight = 1;
      const c = put(C.hermano, 0.85, -1.85, 5, -1.85); c.root.rotation.y = lerp(PI / 2, -0.47, easeInOut(clamp(u / 0.75))); c.brazos(0, -0.55); c.expression = 'sad'; c.forceBlink = false; c.lookDown(0.1); },
    cam: { fov: 36, dyn(u, d) { return { pos: new THREE.Vector3(HL[0] - 0.25, 1.15, HL[1] + 0.35), look: head(d, 'hermano') }; } } },
  { word: 'y rompió a llorar sin poder detenerse.', subject: 'hermana', desc: 'Ella rompe a llorar',
    setup({ C, P, t }) { only(C, ['hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flashGlow = 0.8; const s = put(C.hermana, -0.3, 0.4, 0.85, -1.85); s.expression = 'cry'; s.brazos(-0.9, -0.9); s.root.position.y += Math.abs(Math.sin(t * 9)) * 0.008; s.lookDown(0.1); },
    cam: { fov: 40, dyn(u, d) { const h = head(d, 'hermana'); return { pos: h.clone().add(new THREE.Vector3(0.28, 0.02, lerp(-1.15, -0.95, u))), look: h }; } } },
  { word: 'Tú que eres tan inteligente, dime cuál era la verdad.', subject: [HL[0] + 0.3, 0.8, HL[1] - 0.8], desc: 'El pasillo oscuro: los dos, y la linterna sobre el interruptor',
    setup({ C, P }) { only(C, ['hermano', 'hermana']); Object.assign(P, NIGHT('hall')); P.hallLight = 0; P.flash = true; P.flicker = 0.6;
      const c = put(C.hermano, 0.85, -1.85, 5, -1.7); c.brazos(0, -2.25); c.lookUp(0.45); c.expression = 'sad'; const s = put(C.hermana, -0.3, 0.4, 0.85, -1.85); s.expression = 'cry'; s.brazos(-0.9, -0.9); },
    cam: still(A(HL, -0.9, 1.9, 3.6), A(HL, 0.4, 0.9, -1.2), A(HL, -0.9, 2.1, 4.4), A(HL, 0.4, 0.9, -1.2), 48) },
];
SHOTS.forEach((s, i) => { s.t = T[i]; if (!s.ignore) s.ignore = ALL; });

// ---------------------------------------------------------------- historia
export default {
  id: 'linterna',
  title: 'La linterna',
  audio: 'audio/linterna.mp3',
  duration: END,
  exposure: 1.0,
  ao: { intensity: 0.8, radius: 0.45 },
  cast,
  shots: SHOTS,
  sfx: [],
  build,

  reset(W, C) {
    for (const c of Object.values(C)) { c.place(0, -50, 60); c.root.rotation.set(0, 0, 0); c.root.rotation.order = 'XYZ'; c.hombroIzq.rotation.z = 0; c.hombroDer.rotation.z = 0; }
    return { set: 'hall', night: 1, hallLight: 0, roomLight: 0, door: 0, flash: false, flicker: 0, flashGlow: 0, faceLight: 0 };
  },

  apply(W, { T, P, C, grade, director }) {
    const scene = director.scene; const night = !!P.night; const [ox, oz] = SETS[P.set]; const out = P.set === 'ext';
    scene.background.copy(night ? W.bgNight : W.bgDay); scene.fog.color.copy(scene.background);
    W.hemi.color.set(night ? '#a9b6da' : '#f2eee6'); W.hemi.groundColor.set(night ? '#4a4f66' : '#7f7262');
    W.hemi.intensity = out ? (night ? 1.6 : 1.0) : night ? (P.hallLight ? 1.1 : 1.3) : 0.85;
    W.sun.intensity = out ? (night ? 1.7 : 0.85) : 0; W.sun.position.set(ox - 10, 22, oz + 14); W.sun.target.position.set(ox, 0, oz);
    W.moon.visible = W.stars.visible = out;
    for (const L of W.lights) L.light.intensity = L.set === P.set ? (night ? L.night * 1.8 : L.day) : 0;
    for (const s of W.skies) s.p.material.map = night ? W.skyNight : W.skyDay;
    W.exWins.forEach((m) => (m.emissiveIntensity = 0.8 * m.userData.lit));
    // luces del pasillo y del cuarto
    W.hallLamps.forEach(({ lm, l }) => { const on = P.set === 'hall' && P.hallLight; l.intensity = on ? 3.2 : 0; lm.emissiveIntensity = on ? 0.9 : 0; });
    W.spill.intensity = P.set === 'hall' ? 5 * (P.roomLight || 0) : 0;
    W.roomLamp.intensity = P.set === 'room' ? 6 * (P.roomLight || 0) : 0; W.roomLampMat.emissiveIntensity = P.roomLight ? 0.9 : 0;
    W.toggle.position.y = SW[1] + (P.roomLight ? 0.015 : -0.015);
    W.door.rotation.y = (P.door || 0);
    // linterna en la mano del hermanito
    if (!W.flash) {
      const arm = C.hermano.hombroDer; const g = new THREE.Group(); g.position.set(0, -2.05, 0.15); arm.add(g); W.flash = g;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.9, 12), M('#d9443a', { roughness: 0.5 })); body.position.y = -0.3; g.add(body);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 14), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#fff1c4', emissiveIntensity: 1.2 })); lens.position.y = -0.76; g.add(lens);
      const cg = new THREE.ConeGeometry(4.5, 16, 24, 1, true); cg.translate(0, -8, 0);
      W.beam = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); W.beam.position.y = -0.8; g.add(W.beam);
      W.spot = new THREE.SpotLight('#fff0cc', 0, 9, 0.38, 0.45, 1.3); W.spot.castShadow = true; W.spot.shadow.mapSize.set(1024, 1024); W.spot.position.y = -0.8; g.add(W.spot);
      const tgt = new THREE.Object3D(); tgt.position.y = -20; g.add(tgt); W.spot.target = tgt;
      W.faceL = new THREE.PointLight('#ffe9b8', 0, 2.5, 1.6); W.faceL.position.set(0, -0.9, 0.6); g.add(W.faceL);
    }
    const fl = P.flicker || 0, dip = Math.sin(T * 41.3) + Math.sin(T * 27.1 + 1) + Math.sin(T * 63.7 + 2) > 1.9 - fl * 0.5 ? 1 - 0.85 * fl : 1;
    const on = !!P.flash && C.hermano.root.visible;
    W.flash.visible = on; W.spot.intensity = on ? 10 * dip : 0; W.beam.material.opacity = on ? 0.06 * dip : 0; W.faceL.intensity = on && P.faceLight ? 2.2 * dip : 0;
    // un poco de luz de la linterna llega a la hermana aunque el hermano no salga en cuadro
    if (!W.glow) { W.glow = new THREE.PointLight('#fff0cc', 0, 4, 1.6); scene.add(W.glow); }
    W.glow.intensity = P.flashGlow ? 1.6 * P.flashGlow * dip : 0; W.glow.position.set(HL[0] + 0.7, 1.2, HL[1] - 1.2);
    if (P.faceLight && on) { const h = C.hermano.headWorld(new THREE.Vector3()), ry = C.hermano.root.rotation.y; W.glow.position.set(h.x + Math.sin(ry) * 0.45, h.y - 0.35, h.z + Math.cos(ry) * 0.45); W.glow.intensity = 2.4 * dip; }
    // gradación y fundido final
    grade.vignette.value = night ? 0.3 : 0.3;
    const fade = clamp((T - (END - 0.35)) / 0.3);
    grade.tint.value.setRGB(1 - fade, 1 - fade, 1 - fade);
  },
};
