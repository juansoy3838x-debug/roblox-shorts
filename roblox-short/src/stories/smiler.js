// Historia: "Las escaleras" (135.68 s). Un mundo que es una escalera de piedra en espiral, sin fin, flotando entre nubes
// (estética dreamcore). Si alguien deja de subir, el monstruo de abajo corre. Un botón rojo flota sobre la escalera.
// Monstruo: models/smiler.glb (animado, con esqueleto). Personajes R6 con pelo tipo hongo y caras básicas.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mulberry32, clamp, lerp, easeInOut, easeOut, easeIn } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';
import { only, M, head } from './gemelo.js';
import { dreamSkyTex, skyDome, cloudField, stoneTex, loadRigged } from '../dream.js';

const PI = Math.PI, TAU = PI * 2;
const END = 135.68;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- la escalera
const NT = 90, DA = TAU / NT, RISE = 0.2, R0 = 5.2, R1 = 10.2, RM = (R0 + R1) / 2, NSTEP = 660;
/** altura del piso en el parámetro s (en escalones); el pie sube al empezar cada escalón */
function stairY(s) { return RISE * Math.max(0, s) + 0.02; }
function stairPos(s, lane = 0) { const a = s * DA, r = RM + lane; return { x: Math.cos(a) * r, y: stairY(s), z: Math.sin(a) * r, yaw: -a, a }; }
const sp = (s, lane = 0, h = 0) => { const p = stairPos(s, lane); return V(p.x, p.y + h, p.z); };
/** punto fuera de la torre (en el cielo), a la altura del escalón s */
const outP = (s, r, h) => { const a = s * DA; return V(Math.cos(a) * r, stairY(s) + h, Math.sin(a) * r); };

// avance del grupo (Carlos, papá y Juno): 1.9 escalones/s; al doble cuando corren
const RUNS = [[44.7, 50.74], [73.72, 92.44], [112.8, 135.68]];
function SC(T) { let s = 180 + 1.9 * T; for (const [a, b] of RUNS) s += 1.9 * clamp(T - a, 0, b - a); return s; }

// ---------------------------------------------------------------- reparto
const rr = mulberry32(77);
const SHIRTS = ['#6f86a6', '#a9676a', '#7d8f6a', '#c2a35a', '#8a6e5c', '#5f7d6e', '#9a7fb0', '#c98b5e', '#4f6d8a', '#b5655a', '#7aa0a8', '#d9c7a0'];
const PANTS = ['#3d4a5e', '#34383f', '#4b4f63', '#5a4a3a', '#2f343d'];
const HAIRS = ['#2a1a10', '#4a3426', '#6e4a30', '#1f1f1f', '#8a6a4a', '#b8b4ad', '#c98a4a', '#5a3a26'];
const STYLES = ['hongo', 'hongo_largo', 'hongo_chongo', 'hongo', 'hongo_largo', 'hongo_copete'];
const SKINS = ['#ecc9a8', '#e9c6a4', '#c99a74', '#e3bf9c', '#a77b58', '#f0d2b4'];
const pick = (a) => a[Math.floor(rr() * a.length)];
const CROWD = [];
{ const spots = [];
  for (let row = -8; row <= 6; row++) for (const lane of [-1.75, -0.6, 0.6, 1.75]) { const ds = row * 2.3 + (rr() - 0.5) * 0.9; if (Math.abs(ds) < 2.4 && lane > -1.5 && lane < 1.6) continue; spots.push([ds, lane + (rr() - 0.5) * 0.3]); }
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  spots.slice(0, 26).sort((a, b) => b[0] - a[0]).forEach(([ds, lane], i) => CROWD.push({ name: 'c' + i, ds, lane, ph: rr() * 5, k: 0.9 + rr() * 0.2 }));
}
const crowdCast = CROWD.map((m) => { const kid = rr() < 0.25; const st = kid ? 'hongo_copete' : pick(STYLES);
  return { name: m.name, height: kid ? 1.35 : 1.75, skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), shoes: '#2a2a2a', hair: pick(HAIRS), hairStyle: st }; });
const cast = [
  { name: 'carlos', height: 1.35, skin: '#e9c6a4', shirt: '#c8553d', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#4a3426', hairStyle: 'hongo_copete' },
  { name: 'papa', height: 1.75, skin: '#e9c6a4', shirt: '#3b5b8a', pants: '#2f343d', shoes: '#2a2a2a', hair: '#2b2420', hairStyle: 'hongo' },
  { name: 'juno', height: 1.35, skin: '#c99a74', shirt: '#7d5ba6', pants: '#34383f', shoes: '#2a2a2a', hair: '#1d1d1d', hairStyle: 'hongo' },
  { name: 'abuelo', height: 1.75, skin: '#e3bf9c', shirt: '#8a6b4e', pants: '#4b4f63', shoes: '#2a2a2a', hair: '#b8b4ad', hairStyle: 'hongo' },
  { name: 'bisabuelo', height: 1.72, skin: '#e3bf9c', shirt: '#6e6a60', pants: '#5a4a3a', shoes: '#2a2a2a', hair: '#ece8e0', hairStyle: 'hongo' },
  { name: 'novio', height: 1.75, skin: '#e9c6a4', shirt: '#26282c', pants: '#26282c', shoes: '#1a1a1a', hair: '#2b2420', hairStyle: 'hongo' },
  { name: 'mama', height: 1.72, skin: '#ecc9a8', shirt: '#f2efe8', pants: '#f2efe8', shoes: '#e8e4dc', hair: '#5a3a24', hairStyle: 'hongo_chongo' },
  { name: 'juez', height: 1.75, skin: '#c99a74', shirt: '#55595e', pants: '#3a3d42', shoes: '#1a1a1a', hair: '#9b9893', hairStyle: 'hongo' },
  { name: 'verde', height: 1.75, skin: '#e3bf9c', shirt: '#4f8a3c', pants: '#3e4148', shoes: '#2a2a2a', hair: '#3a2a1e', hairStyle: 'hongo' },
  { name: 'senora', height: 1.72, skin: '#ecc9a8', shirt: '#b07a8a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#8a6a4a', hairStyle: 'hongo_largo' },
  { name: 'bebe1', height: 0.75, skin: '#e9c6a4', shirt: '#e6dfcf', pants: '#9fb3c4', shoes: '#e6dfcf', hair: '#6e4a30', hairStyle: 'hongo' },
  { name: 'bebe2', height: 0.72, skin: '#c99a74', shirt: '#f0d9a0', pants: '#c9b3d9', shoes: '#e6dfcf', hair: '#1f1f1f', hairStyle: 'hongo_largo' },
  { name: 'peqC', height: 0.8, skin: '#e9c6a4', shirt: '#c8553d', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#4a3426', hairStyle: 'hongo_copete' },
  { name: 'peqJ', height: 0.78, skin: '#c99a74', shirt: '#7d5ba6', pants: '#34383f', shoes: '#2a2a2a', hair: '#1d1d1d', hairStyle: 'hongo' },
  ...crowdCast,
];
const ALL = cast.map((c) => c.name);
const CN = CROWD.map((m) => m.name);

// ---------------------------------------------------------------- movimiento
/** coloca a un personaje sobre la escalera, mirando hacia arriba (o hacia abajo con back) */
function walkOn(c, s, lane, t, o = {}) {
  const p = stairPos(s, lane); c.place(p.x, p.y, p.z); c.root.rotation.order = 'YXZ';
  c.root.rotation.set(o.lean ?? 0, p.yaw + (o.back ? PI : 0) + (o.turn ?? 0), 0);
  if (o.still) c.pose('idle', t); else if (o.run) { c.pose('run', t); } else { c.pose('walk', t * (o.k ?? 1)); }
  return c;
}
/** sentado en un escalón, mirando hacia abajo de la escalera */
function sitOn(c, s, lane) { const p = stairPos(s, lane), f = c.dims.f; c.place(p.x, p.y + 0.5 * f - c.dims.L, p.z); c.root.rotation.order = 'YXZ'; c.root.rotation.set(0, p.yaw + PI, 0); c.pose('sit'); return c; }
const TRIO = ['carlos', 'papa', 'juno'];
/** el grupo: Carlos al centro, papá del lado de afuera y Juno del lado del hueco */
function trio(C, T, t, o = {}) {
  const s = o.s ?? SC(T), run = !!o.run, lean = run ? 0.16 : 0;
  walkOn(C.carlos, s, 0, t, { run, lean, still: o.still }).expression = o.ec ?? 'neutral';
  walkOn(C.papa, s - 0.7, 1.15, t + 0.4, { run, lean, still: o.still, k: 0.8 }).expression = o.ep ?? 'neutral';
  walkOn(C.juno, s + 0.35, -1.1, t + 0.8, { run, lean, still: o.still }).expression = o.ej ?? 'neutral';
  return s;
}
/** la multitud alrededor del punto s */
function crowd(C, T, t, o = {}) {
  const base = o.s ?? SC(T), run = !!o.run;
  for (const m of CROWD) { if (o.skip && o.skip.includes(m.name)) continue; const c = C[m.name]; c.root.visible = true;
    walkOn(c, base + m.ds * (o.spread ?? 1), m.lane, t * m.k + m.ph, { run, lean: run ? 0.17 : 0, still: o.still, k: m.k }); c.expression = o.expr ?? 'classic'; if (o.look) c.lookUp(o.look); }
}
const show = (C, names) => only(C, names);
const cam = (fov, fn) => ({ fov, fn });
/** monstruo caminando/corriendo por la escalera */
const monOn = (s, mode = 'walk', T = 0, o = {}) => ({ s, lane: o.lane ?? 0, at: mode === 'run' ? T * 2.4 : mode === 'still' ? o.at ?? 0 : T, scale: o.scale ?? 1.55, scream: o.scream ?? 0, turn: o.turn ?? 0 });
const BTN = (s, lane, h) => sp(s, lane, h);

// ---------------------------------------------------------------- tomas
const SH = [];
const add = (t0, word, o) => SH.push({ t0, word, ...o });

add(0, 'En este mundo, si alguien deja de subir,', { desc: 'La torre de escaleras en espiral entre nubes', subject: [0, 40, 0],
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); P.mon = [monOn(SC(T) - 60, 'walk', T)]; },
  cam: cam(46, (u, T) => { const e = easeInOut(u), s = SC(T); return { pos: outP(s - 30 + 10 * e, lerp(46, 30, e), lerp(16, 7, e)), look: V(0, stairY(s) + lerp(1, 2, e), 0) }; }) });
add(2.2, 'el monstruo de abajo deja de caminar y empieza a correr.', { desc: 'En la niebla, el monstruo sube; luego corre', subject: 'carlos', fog: [0, 24],
  setup({ C, P, T, u }) { show(C, []); const k = clamp((u - 0.55) / 0.15); const s0 = SC(2.2) - 60 + 1.9 * (T - 2.2) + 9 * Math.max(0, T - 4.0) * k; P.mon = [monOn(s0, k > 0.5 ? 'run' : 'walk', T)]; P.focus = s0; },
  cam: cam(40, (u, T) => { const s0 = SC(2.2) - 60 + 4.6; return { pos: sp(s0 + 24, -1.2, 1.4), look: sp(s0 + lerp(0, 6, u), 0, 2.4) }; }) });
add(5.3, 'Por eso aquí nadie deja de subir escaleras.', { desc: 'La multitud sube; cámara afuera, en el cielo',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); },
  cam: cam(44, (u, T) => { const s = SC(T); return { pos: outP(s - 6, 14, 2.6 + u * 0.5), look: sp(s + 3, -0.6, 1.0) }; }) });
add(7.56, 'Nadie recuerda cuándo empezamos, ni mi abuelo,', { desc: 'El abuelo sube despacio con su bastón',
  setup({ C, P, T, t }) { show(C, ['abuelo', 'carlos', ...CN]); const s = SC(T); walkOn(C.abuelo, s + 1.2, 0.8, t, { k: 0.7 }).expression = 'neutral'; C.abuelo.lookDown(0.1); P.cane = true; walkOn(C.carlos, s, -0.6, t).expression = 'neutral'; crowd(C, T, t); },
  cam: cam(40, (u, T, d) => { const s = SC(T), e = easeInOut(u); return { pos: sp(s + 1.2 + lerp(5.5, 4.5, e), lerp(1.6, 0.9, e), 1.45), look: head(d, 'abuelo').add(V(0, -0.15, 0)) }; }) });
add(10.26, 'ni el abuelo de mi abuelo.', { desc: 'Recuerdo en sepia: el bisabuelo también subía', sepia: () => 0.85,
  setup({ C, P, T, t }) { show(C, ['bisabuelo', ...CN.slice(0, 10)]); const s = 40; walkOn(C.bisabuelo, s, 0.2, t, { k: 0.6 }).expression = 'neutral'; C.bisabuelo.lookDown(0.15); crowd(C, T, t, { s, skip: CN.slice(10) }); P.cane = true; P.caneOn = 'bisabuelo'; P.focus = s; },
  cam: cam(42, (u) => { const s = 40; return { pos: sp(s + 0.4, -2.0, lerp(1.2, 1.4, u)), look: sp(s + 0.3, 0.6, 1.2) }; }) });
add(11.58, 'Comemos en las escaleras, dormimos caminando.', { desc: 'Alguien come mientras sube; otro camina dormido',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); const s = SC(T);
    walkOn(C.c3, s + 3.0, 0.4, t).expression = 'smile'; C.c3.brazos(0, -1.6 - Math.max(0, Math.sin(t * 4)) * 0.5); P.sandwich = 'c3';
    walkOn(C.c5, s + 1.6, 1.55, t * 0.8, { k: 0.8 }).expression = 'sleepy'; C.c5.lookDown(0.3); },
  cam: cam(42, (u, T, d) => { const s = SC(T); return { pos: sp(s + lerp(7.2, 6.6, u), 0.2, 1.55), look: sp(s + 2.4, 0.9, 1.1) }; }) });
add(14.3, 'Mis papás se dieron el sí entre el escalón 4000 y el 4002.', { desc: 'Recuerdo: la boda sobre la escalera', sepia: () => 0.75,
  setup({ C, P, T, t, u }) { show(C, ['novio', 'mama', 'juez', ...CN.slice(0, 14)]); const s = 75 + 1.6 * (T - 14.3);
    walkOn(C.novio, s, 0.75, t).expression = 'smile'; walkOn(C.mama, s, -0.55, t + 0.3).expression = 'smile'; C.mama.brazos(-0.7, 0);
    walkOn(C.juez, s + 3.0, 1.65, t, { back: true }).expression = 'neutral'; C.juez.brazos(-1.0, -1.0);
    if (u > 0.55) { C.novio.turnHead(-0.6); C.mama.turnHead(0.6); }
    crowd(C, T, t, { s, skip: CN.slice(14), spread: 1.3 }); P.wedding = true; P.marks = [Math.round(s) - 1, Math.round(s) + 1]; P.focus = s; },
  cam: cam(40, (u, T) => { const s = 75 + 1.6 * (T - 14.3), e = easeInOut(u); return { pos: sp(s + lerp(6.5, 5, e), lerp(-1.4, -1.0, e), 1.35), look: sp(s + 0.6, 0.1, 1.15) }; }) });
add(17.94, 'Los bebés aprenden a caminar antes que gatear.', { desc: 'Bebés subiendo escalones',
  setup({ C, P, T, t }) { show(C, ['bebe1', 'bebe2', 'c6', 'c7', ...CN.slice(10, 22)]); const s = SC(T);
    walkOn(C.bebe1, s, -0.35, t * 1.3).expression = 'smile'; walkOn(C.bebe2, s - 0.6, 0.55, t * 1.3 + 1).expression = 'classic';
    walkOn(C.c6, s - 0.3, -1.35, t).expression = 'smile'; C.c6.brazos(0, -0.5); walkOn(C.c7, s - 1.0, 1.55, t).expression = 'classic'; C.c7.brazos(-0.5, 0);
    crowd(C, T, t, { skip: ['c6', 'c7', ...CN.slice(0, 10), ...CN.slice(22)] }); },
  cam: cam(44, (u, T) => { const s = SC(T); return { pos: outP(s - 0.3 + 0.4 * u, 4.3, 1.8), look: sp(s - 0.3, 0.0, 0.45) }; }) });
add(20.38, 'Detrás de nosotros, en la niebla, está el monstruo amarillo.', { desc: 'Atrás, al fondo, la silueta del monstruo en la niebla', fog: [0, 30],
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); C.carlos.turnHead(0.9); C.carlos.lookDown(0.15); crowd(C, T, t); P.mon = [monOn(SC(T) - 30, 'walk', T)]; },
  cam: cam(40, (u, T, d) => { const s = SC(T); return { pos: sp(s + 1.2, -1.75, lerp(2.5, 2.7, u)), look: sp(s - 30, 0, lerp(2.0, 2.4, u)) }; }) });
add(23.66, 'Nadie le ha visto la cara, solo lo escuchamos gritar.', { desc: 'De espaldas: el monstruo sube; levanta la cabeza y grita', fog: [0, 26], shake: (u) => (u > 0.55 && u < 0.85 ? 0.0030 : 0),
  setup({ C, P, T, u }) { show(C, CN.slice(0, 8)); const sm0 = SC(T) - 40; crowd(C, T, T, { s: SC(T), skip: CN.slice(8) }); P.mon = [monOn(sm0, 'walk', T, { scream: sm((u - 0.5) / 0.15) * (1 - sm((u - 0.88) / 0.12)) })]; P.focus = sm0; },
  cam: cam(42, (u, T) => { const s = SC(T) - 40; return { pos: sp(s - 6.5 + u, 0.9, 1.1), look: sp(s + 3, 0, 3.4) }; }) });
add(26.68, 'Mientras todos caminen, él camina.', { desc: 'Pies subiendo escalones',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); },
  cam: cam(46, (u, T) => { const s = SC(T); return { pos: outP(s + 0.5, 4.4, 1.9), look: sp(s + 0.8, 0.4, 0.55) }; }) });
add(28.46, 'Pero si una sola persona se detiene,', { desc: 'Uno se detiene; los demás lo pasan',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t, { skip: ['c9'] }); const s9 = SC(28.46) + 2; walkOn(C.c9, s9, 0.3, t, { still: true }).expression = 'neutral'; C.c9.lookDown(0.3 * u); },
  cam: cam(40, (u, T, d) => { const s = SC(28.46) + 2; return { pos: sp(s + 4.2, -0.9, 1.5), look: head(d, 'c9') }; }) });
add(29.6, 'corre.', { desc: 'El monstruo corre hacia la cámara entre la niebla', fog: [0, 24], shake: () => 0.0025,
  setup({ C, P, T, u }) { show(C, []); const s0 = SC(29.6) - 40 + 14 * easeIn(u); P.mon = [monOn(s0, 'run', T)]; P.focus = s0; },
  cam: cam(44, (u) => { const s0 = SC(29.6) - 40; return { pos: sp(s0 + 19, 0.4, 0.9), look: sp(s0 + 8 * u, 0, 2.6) }; }) });
add(31.18, 'Y hay una sola regla.', { desc: 'El botón rojo flota sobre la escalera',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); const s = SC(T); P.button = { pos: BTN(s + 7, 0, 2.6) }; },
  cam: cam(40, (u, T) => { const s = SC(T), e = easeInOut(u); return { pos: sp(s + lerp(1.5, 3, e), -0.8, 0.9), look: BTN(s + 7, 0, 2.6) }; }) });
add(32.6, 'Nunca toques el botón rojo.', { desc: 'El botón de cerca',
  setup({ C, P, T, t }) { show(C, CN); crowd(C, T, t); const s = SC(T); P.button = { pos: BTN(s + 7, 0, 2.6) }; },
  cam: cam(34, (u, T) => { const s = SC(T), b = BTN(s + 7, 0, 2.6); const back = sp(s + 4, -0.4, 0).sub(sp(s + 7, 0, 0)).normalize(); return { pos: b.clone().addScaledVector(back, lerp(2.6, 1.9, easeInOut(u))).add(V(0, 0.55, 0)), look: b }; }) });
add(34.46, 'Flota sobre las escaleras y nos sigue a todas partes.', { desc: 'El botón va encima de la multitud mientras suben',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); crowd(C, T, t); P.button = { pos: BTN(SC(T) + 6, 0, 2.7) }; },
  cam: cam(46, (u, T) => { const s = SC(T); return { pos: outP(s - 4, lerp(15, 13.5, u), 4.5), look: sp(s + 2, -0.5, 1.6) }; }) });
add(37.22, 'Me llamo Carlos y subo con mi papá y con mi mejor amigo, Juno.', { desc: 'Carlos al frente; la cámara se abre a papá y Juno',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { ec: u < 0.4 ? 'smile' : 'neutral', ej: 'smile', ep: 'classic' }); crowd(C, T, t); if (u > 0.55) { C.papa.turnHead(-0.4); C.juno.turnHead(0.4); } },
  cam: cam(40, (u, T, d) => { const s = SC(T), e = easeInOut(clamp((u - 0.3) / 0.6)); return { pos: sp(s + lerp(3.0, 6.2, e), lerp(0, 0.1, e), lerp(1.2, 1.75, e)), look: sp(s, 0, lerp(1.2, 1.0, e)) }; }) });
add(40.7, 'El primero que vi sentarse fue un señor de camisa verde.', { desc: 'El señor de camisa verde se detiene y se sienta',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, 'verde', ...CN]); trio(C, T, t); crowd(C, T, t, { skip: ['c2'] }); const sv = SC(40.7) + 4 + 1.9 * Math.min(T - 40.7, 1.1);
    if (u < 0.45) walkOn(C.verde, sv, -0.2, t, { k: lerp(1, 0.4, u / 0.45) }); else if (u < 0.62) walkOn(C.verde, sv, -0.2, t, { still: true, turn: PI * sm((u - 0.45) / 0.17) }); else sitOn(C.verde, sv, -0.2);
    C.verde.expression = 'neutral'; C.verde.lookDown(0.2); },
  cam: cam(42, (u, T, d) => { const s = SC(40.7) + 6; return { pos: outP(s + 0.4, 4.3, 2.1), look: head(d, 'verde').add(V(0, -0.35, 0)) }; }) });
add(43.3, 'Se sentó, nos sonrió', { desc: 'Sentado, nos sonríe mientras pasamos',
  setup({ C, P, T, t }) { show(C, [...TRIO, 'verde', ...CN]); const sv = SC(40.7) + 6.1; sitOn(C.verde, sv, -0.2).expression = 'smile'; C.verde.forceBlink = false; trio(C, T, t, { s: sv - 2.2 + 1.9 * (T - 43.3) }); crowd(C, T, t, { s: sv - 1 + 1.9 * (T - 43.3), skip: ['c2', 'c10', 'c11', 'c12', 'c13'] }); },
  cam: cam(38, (u, T, d) => { const h = head(d, 'verde'); const s = SC(40.7) + 6.1; return { pos: sp(s - 2.3, -0.4, 1.3), look: h.clone().add(V(0, -0.06, 0)) }; }) });
add(44.7, 'y todos empezamos a correr.', { desc: 'Todos corren', shake: () => 0.0015,
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'scared', ej: 'scared', ep: 'determined' }); crowd(C, T, t, { run: true, expr: 'scared' }); },
  cam: cam(46, (u, T) => { const s = SC(T); return { pos: sp(s + 5.5, -0.5, 1.2), look: sp(s - 1.5, 0.2, 1.0) }; }) });
add(46.44, 'Atrás, en la niebla, se escuchó un crujido tan fuerte', { desc: 'Atrás, en la niebla: el monstruo llega hasta el señor sentado', fog: [4, 44], shake: (u) => (u > 0.7 ? 0.0060 * (1 - (u - 0.7) / 0.3) : 0),
  setup({ C, P, T, u }) { show(C, ['verde']); const sv = SC(40.7) + 6.1; sitOn(C.verde, sv, -0.2).expression = 'smile'; C.verde.root.visible = u < 0.72;
    const k = easeIn(clamp(u / 0.7)); const smp = lerp(sv - 26, sv - 1.6, k); P.mon = [monOn(smp, u < 0.7 ? 'run' : 'walk', T, { scream: u > 0.7 ? 1 - sm((u - 0.72) / 0.25) : 0 })]; P.focus = sv; },
  cam: cam(42, (u, T) => { const sv = SC(40.7) + 6.1, sm0 = lerp(sv - 26, sv - 1.6, easeIn(clamp(u / 0.7))), mid = (sm0 + sv) / 2 + 2; return { pos: outP(mid, 31, 5.5), look: sp(mid, 0, 1.6) }; }) });
add(48.6, 'que lo sentí en los dientes.', { desc: 'Carlos, asustado, sigue corriendo', shake: (u) => 0.004 * (1 - u),
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'scared', ej: 'scared', ep: 'determined' }); C.carlos.forceBlink = false; crowd(C, T, t, { run: true, expr: 'scared' }); },
  cam: cam(38, (u, T, d) => { const h = head(d, 'carlos'); const s = SC(T); const f = sp(s + 2, 0, 0).sub(sp(s, 0, 0)).normalize(); return { pos: h.clone().addScaledVector(f, 1.25).add(V(0, 0.08, 0)), look: h }; }) });
add(50.74, 'Y el monstruo volvió a caminar.', { desc: 'El monstruo vuelve a caminar despacio en la niebla', fog: [0, 28],
  setup({ C, P, T }) { show(C, []); const s0 = SC(40.7) + 4 + 1.9 * (T - 50.74); P.mon = [monOn(s0, 'walk', T)]; P.focus = s0; },
  cam: cam(42, (u, T) => { const s0 = SC(40.7) + 4; return { pos: outP(s0 - 4 + 2 * u, 13, 2.5), look: sp(s0 + 2 * u, 0, 2.4) }; }) });
add(52.6, 'Ahí noté algo que nadie más vio.', { desc: 'Carlos mira el botón que flota arriba',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t); C.carlos.lookUp(0.5); crowd(C, T, t); P.button = { pos: BTN(SC(T) + 5, 0.2, 2.8) }; },
  cam: cam(42, (u, T, d) => { const h = head(d, 'carlos'), s = SC(T); return { pos: h.clone().add(sp(s - 2.2, 0.5, 0).sub(sp(s, 0, 0))).add(V(0, 0.15, 0)), look: BTN(s + 5, 0.2, 2.6) }; }) });
add(54.44, 'Cuando el señor se sentó, el botón se acercó a mí.', { desc: 'Recuerdo: al sentarse el señor, el botón baja hacia Carlos', sepia: () => 0.6,
  setup({ C, P, T, t, u }) { show(C, [...TRIO, 'verde', ...CN.slice(0, 14)]); const s = SC(T); trio(C, T, t); C.carlos.lookUp(0.4); sitOn(C.verde, s - 3, -0.3).expression = 'smile'; crowd(C, T, t, { skip: CN.slice(14) });
    const e = easeInOut(u); P.button = { pos: BTN(s + lerp(6, 1.6, e), lerp(0.4, 0.2, e), lerp(2.9, 2.0, e)) }; },
  cam: cam(46, (u, T) => { const s = SC(T); return { pos: sp(s + 1.5, 2.0, 1.6), look: sp(s + 2.5, -0.4, 1.6) }; }) });
add(56.74, 'Cuando mi papá levantó a una señora cansada, el botón se alejó.', { desc: 'Papá carga a una señora cansada; el botón se aleja', sepia: () => 0.6,
  setup({ C, P, T, t, u }) { show(C, ['carlos', 'papa', 'senora', ...CN.slice(0, 12)]); const s = SC(T);
    walkOn(C.carlos, s - 0.8, -0.6, t).expression = 'neutral'; C.carlos.lookUp(0.35);
    const lift = sm((u - 0.25) / 0.25);
    if (lift < 1) { const k = C.senora; walkOn(k, s + 0.6, 1.0, t, { still: true }); k.pose('kneel'); k.expression = 'sad'; walkOn(C.papa, s, 1.15, t, { still: true }); C.papa.brazos(-1.0 * lift, -1.0 * lift); C.papa.lookDown(0.3); }
    else { walkOn(C.papa, s + 1.9 * (T - 58.7) * 0.6, 1.15, t, { k: 0.7 }); C.papa.brazos(-0.6, -0.6); carry(C.papa, C.senora); C.senora.expression = 'sad'; }
    C.papa.expression = 'determined'; crowd(C, T, t, { skip: CN.slice(12) });
    const e = easeInOut(clamp((u - 0.4) / 0.6)); P.button = { pos: BTN(s + lerp(2.5, 9, e), lerp(0, 0.3, e), lerp(2.2, 3.2, e)) }; },
  cam: cam(46, (u, T) => { const s = SC(T); return { pos: sp(s + 4.6, -1.7, 1.9), look: sp(s + 1.8, 0.6, 1.5) }; }) });
add(60.5, 'Alguien se rinde, se acerca, alguien sigue, se aleja.', { desc: 'El botón se acerca y se aleja',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, ...CN]); trio(C, T, t); C.carlos.lookUp(0.45); crowd(C, T, t); const s = SC(T); const k = Math.sin(u * PI * 2 - PI / 2) * 0.5 + 0.5;
    P.button = { pos: BTN(s + lerp(7, 1.5, 1 - k), 0.1, lerp(3.0, 2.0, 1 - k)) }; },
  cam: cam(40, (u, T, d) => { const h = head(d, 'carlos'), s = SC(T); return { pos: h.clone().add(V(0, 0.12, 0)).add(sp(s - 1.2, -0.3, 0).sub(sp(s, 0, 0))), look: BTN(s + 4, 0.1, 2.4) }; }) });
add(63.96, 'Pensé que quería salvarnos.', { desc: 'Carlos, con esperanza',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { ec: 'smile' }); C.carlos.lookUp(0.35); crowd(C, T, t); P.button = { pos: BTN(SC(T) + 3, -0.2, 2.4) }; },
  cam: cam(38, (u, T, d) => { const h = head(d, 'carlos'), s = SC(T); const f = sp(s + 2, 0, 0).sub(sp(s, 0, 0)).normalize(); return { pos: h.clone().addScaledVector(f, lerp(1.4, 1.1, u)).add(V(0.0, -0.05, 0)), look: h.clone().add(V(0, 0.05, 0)) }; }) });
add(65.6, 'Luego llegó la semana larga.', { desc: 'Pasan los días: el cielo cambia', mood: (u) => (u < 0.5 ? ['day', 'dusk', u * 2] : ['dusk', 'night', (u - 0.5) * 2]),
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); const T2 = 65.6 + (T - 65.6) * 5; trio(C, T2, t * 3); crowd(C, T2, t * 3); },
  cam: cam(50, (u, T) => { const s = SC(65.6 + (T - 65.6) * 5); return { pos: outP(s - 18, 34, 10), look: V(0, stairY(s) + 1, 0) }; }) });
add(67.08, 'Cada día se sentaba más gente.', { desc: 'Atrás quedan varios sentados en la escalera', mood: () => 'dusk', fog: [4, 55],
  setup({ C, P, T, t }) { show(C, CN); const s = SC(T); CN.slice(0, 18).forEach((n, i) => walkOn(C[n], s + CROWD[i].ds * 0.5 + 16, CROWD[i].lane, t * CROWD[i].k + CROWD[i].ph).expression = 'classic');
    CN.slice(18).forEach((n, i) => { sitOn(C[n], s - 8 - i * 4.5, [-1.2, 0.8, -0.3, 1.4, -1.6, 0.4, 1.0, -0.8][i]).expression = 'sad'; }); },
  cam: cam(42, (u, T) => { const s = SC(T); return { pos: sp(s + 6, 0.5, 2.4), look: sp(s - 14, 0, 0.6) }; }) });
const sitters = (C, s, n) => CN.slice(0, n).forEach((nm, i) => { sitOn(C[nm], s + i * 1.7, [0.4, -1.0, 1.3, -0.3][i]).expression = 'sad'; });
add(68.94, 'El lunes, uno.', { desc: 'Uno sentado', mood: () => 'night', fog: [4, 50],
  setup({ C, P, T }) { show(C, CN.slice(0, 1)); sitters(C, 130, 1); P.focus = 130; },
  cam: cam(40, (u) => ({ pos: sp(130 - 7.5, 0.9, 1.6 + u * 0.2), look: sp(130, 0.4, 0.75) })) });
add(70.1, 'El miércoles, dos.', { desc: 'Dos sentados', mood: () => 'day', fog: [4, 60],
  setup({ C, P }) { show(C, CN.slice(0, 2)); sitters(C, 150, 2); P.focus = 150; },
  cam: cam(40, (u) => ({ pos: sp(150 - 6.5, 0.2, 1.6 + u * 0.2), look: sp(150.8, -0.3, 0.75) })) });
add(71.36, 'El viernes, cuatro.', { desc: 'Cuatro sentados', mood: () => 'dusk', fog: [4, 55],
  setup({ C, P }) { show(C, CN.slice(0, 4)); sitters(C, 170, 4); P.focus = 170; },
  cam: cam(42, (u) => ({ pos: sp(170 - 6, 1.6, 1.8 + u * 0.2), look: sp(172.4, 0, 0.8) })) });
add(72.78, 'Dejé de contar.', { desc: 'Carlos, cansado', mood: () => 'grim',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { ec: 'sad' }); C.carlos.lookDown(0.2); crowd(C, T, t); },
  cam: cam(36, (u, T, d) => { const h = head(d, 'carlos'), s = SC(T); const f = sp(s + 2, 0, 0).sub(sp(s, 0, 0)).normalize(); return { pos: h.clone().addScaledVector(f, 1.2).add(V(0, 0.05, 0)), look: h }; }) });
add(73.72, 'Ya no caminábamos, corríamos.', { desc: 'Corren todos', mood: () => 'grim', shake: () => 0.0020,
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'determined', ej: 'scared' }); crowd(C, T, t, { run: true, expr: 'scared' }); },
  cam: cam(48, (u, T) => { const s = SC(T); return { pos: sp(s + 4.5 - u, 1.9, 0.7), look: sp(s - 2, -0.4, 1.3) }; }) });
add(75.62, 'Mi papá cargaba gente en la espalda hasta que ya no pudo cargar a nadie más.', { desc: 'Papá carga a alguien en la espalda hasta que ya no puede', mood: () => 'grim',
  setup({ C, P, T, t, u }) { show(C, ['carlos', 'papa', 'senora', ...CN]); const s = SC(T); const tired = sm((u - 0.6) / 0.3);
    walkOn(C.papa, s - 0.6 - 2.5 * tired, 1.15, t, { run: tired < 0.5, lean: 0.2 + 0.15 * tired, k: 0.6 }); C.papa.brazos(-0.6, -0.6); C.papa.expression = tired > 0.3 ? 'sad' : 'determined'; C.papa.lookDown(0.25 * tired);
    if (tired < 0.85) { carry(C.papa, C.senora); C.senora.expression = 'sad'; } else C.senora.root.visible = false;
    walkOn(C.carlos, s, -0.5, t, { run: true, lean: 0.15 }).expression = 'scared'; crowd(C, T, t, { run: true, expr: 'scared', skip: ['c1', 'c4'] }); },
  cam: cam(44, (u, T, d) => { const s = SC(T); return { pos: outP(s + 0.4, 13.2, 1.9), look: sp(s - 0.9, 1.0, 1.35) }; }) });
add(79.08, 'Crack, crack, crack.', { desc: 'Atrás, en la niebla: crack, crack, crack', mood: () => 'grim', fog: [0, 26],
  shake: (u) => { const k = (u * 3) % 1; return 0.007 * Math.max(0, 1 - k * 4); },
  setup({ C, P, T, u }) { show(C, []); const s0 = SC(T) - 30; const k = (u * 3) % 1; P.mon = [monOn(s0, 'still', T, { at: 1.4 + k * 0.5, scream: Math.max(0, 1 - k * 3) })]; P.flash = Math.max(0, 1 - k * 5) * 0.35; P.focus = s0; },
  cam: cam(40, (u, T) => { const s0 = SC(T) - 30; return { pos: sp(s0 + 15, -0.8, 1.8), look: sp(s0, 0, 2.2) }; }) });
add(80.76, 'El botón ya estaba junto a mí.', { desc: 'El botón flota junto a Carlos', mood: () => 'grim',
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'scared', ej: 'scared' }); C.carlos.turnHead(-0.6); crowd(C, T, t, { run: true, expr: 'scared' }); const s = SC(T); P.button = { pos: BTN(s + 0.5, -0.9, 1.35) }; },
  cam: cam(40, (u, T) => { const s = SC(T); return { pos: sp(s + 3.2, 0.9, 1.4), look: sp(s + 0.3, -0.4, 1.2) }; }) });
add(82.26, 'Entonces a Juno le fallaron las piernas.', { desc: 'Juno cae de rodillas', mood: () => 'grim',
  setup({ C, P, T, t, u }) { show(C, [...TRIO, ...CN]); const s = SC(T); const fall = sm((u - 0.35) / 0.2);
    walkOn(C.carlos, s, 0, t, { run: true, lean: 0.15 }).expression = 'scared'; walkOn(C.papa, s + 1.5, 1.15, t, { run: true, lean: 0.15 }).expression = 'determined';
    const sj = u < 0.45 ? s + 0.35 : JS; walkOn(C.juno, sj, -1.1, t, { run: fall < 0.5, still: fall >= 0.5 }); if (fall >= 0.5) { C.juno.pose('kneel'); C.juno.lookDown(0.35); } C.juno.expression = 'scared'; crowd(C, T, t, { run: true, expr: 'scared' }); },
  cam: cam(44, (u, T, d) => { const s = SC(T); return { pos: outP(lerp(s + 0.5, JS + 1, u), 4.4, 2.7), look: head(d, 'juno').add(V(0, -0.3, 0)) }; }) });
const JS = SC(82.26 + 0.45 * 2.1) + 0.35; // donde quedó Juno de rodillas
add(84.36, 'Negó con la cabeza. Sigue, Carlos.', { desc: 'Juno niega con la cabeza: "sigue, Carlos"', mood: () => 'grim',
  setup({ C, P, T, t, u }) { show(C, ['carlos', 'juno']); walkOn(C.juno, JS, -1.1, t, { still: true }); C.juno.pose('kneel'); C.juno.turnHead(Math.sin(t * 7) * 0.35 * (1 - sm((u - 0.55) / 0.2))); C.juno.lookUp(0.2); C.juno.expression = 'sad';
    walkOn(C.carlos, JS + 1.2, 0.55, t, { still: true, back: true }).expression = 'sad'; C.carlos.lookDown(0.35); },
  cam: cam(38, (u, T, d) => { const h = head(d, 'juno'); return { pos: sp(JS + lerp(2.9, 2.6, u), -0.95, 1.05), look: h.clone().add(V(0, 0.02, 0)) }; }) });
add(86.68, 'Todos corrieron, pero yo no.', { desc: 'Todos pasan corriendo; Carlos se queda con Juno', mood: () => 'grim', shake: () => 0.0015,
  setup({ C, P, T, t }) { show(C, ['carlos', 'juno', ...CN]); walkOn(C.juno, JS, -1.1, t, { still: true }); C.juno.pose('kneel'); C.juno.root.rotation.y += PI * 0.35; C.juno.expression = 'sad';
    walkOn(C.carlos, JS + 0.9, -0.3, t, { still: true, back: true }).expression = 'sad'; crowd(C, T, t, { s: JS - 10 + 7.6 * (T - 86.68), run: true, expr: 'scared' }); },
  cam: cam(46, (u, T) => ({ pos: sp(JS + 8, 1.3, 2.4), look: sp(JS, -0.6, 0.8) })) });
add(88.42, 'Era mi mejor amigo desde que nacimos.', { desc: 'Recuerdo: Carlos y Juno chiquitos subiendo juntos', sepia: () => 0.85,
  setup({ C, P, T, t }) { show(C, ['peqC', 'peqJ', 'papa', ...CN.slice(0, 8)]); const s = 110 + 1.4 * (T - 88.42); walkOn(C.peqC, s, 0.2, t * 1.3).expression = 'smile'; walkOn(C.peqJ, s + 0.2, -0.45, t * 1.3 + 1).expression = 'smile'; C.peqC.brazos(0, -0.4); C.peqJ.brazos(-0.4, 0);
    walkOn(C.papa, s - 2.2, 1.4, t).expression = 'smile'; crowd(C, T, t, { s: s + 18, skip: CN.slice(8) }); P.focus = s; },
  cam: cam(42, (u, T) => { const s = 110 + 1.4 * (T - 88.42); return { pos: sp(s + 3.2, 0, 0.85), look: sp(s, -0.1, 0.55) }; }) });
add(90.28, 'El monstruo ya estaba a 30 segundos.', { desc: 'El monstruo corre, cada vez más cerca', mood: () => 'grim', fog: [0, 26], shake: () => 0.0030,
  setup({ C, P, T, u }) { show(C, []); const s0 = JS - 34 + 12 * u; P.mon = [monOn(s0, 'run', T)]; P.focus = s0; },
  cam: cam(46, (u) => ({ pos: sp(JS - 34 + 20, 0.6, 0.8), look: sp(JS - 34 + 12 * u, 0, 2.8) })) });
add(92.44, 'Corrí al botón y lo apreté. Nada.', { desc: 'Carlos corre al botón y lo aprieta; no pasa nada', mood: () => 'grim',
  setup({ C, P, T, t, u }) { show(C, ['carlos', 'juno']); walkOn(C.juno, JS, -1.1, t, { still: true }); C.juno.pose('kneel'); C.juno.expression = 'sad';
    const b = BTN(JS + 4.2, 0.6, 1.45); const k = clamp(u / 0.45); const c = walkOn(C.carlos, JS + 1 + 2.4 * k, 0.15, t, { run: k < 1, lean: 0.15 * (1 - k) }); c.expression = 'determined';
    const press = sm((u - 0.45) / 0.08); c.brazos(0, -1.55 * press); P.button = { pos: b, press: press * (1 - sm((u - 0.6) / 0.1)) }; },
  cam: cam(42, (u, T, d) => ({ pos: sp(JS + 6.8, -1.3, 1.5), look: sp(JS + 3.2, 0.3, 1.1) })) });
add(94.74, 'Lo apreté otra vez y otra 100 veces.', { desc: 'Lo aprieta una y otra vez', mood: () => 'grim',
  setup({ C, P, T, t }) { show(C, ['carlos']); const c = walkOn(C.carlos, JS + 3.4, 0.15, t, { still: true }); c.expression = 'determined'; const hit = Math.abs(Math.sin(t * 7)); c.brazos(-1.2 - hit * 0.4, -1.55 + hit * 0.35);
    P.button = { pos: BTN(JS + 4.2, 0.6, 1.45), press: 1 - hit }; },
  cam: cam(36, (u, T) => ({ pos: sp(JS + 5.6, -1.6, 1.6), look: BTN(JS + 4.0, 0.4, 1.35) })) });
add(97.48, 'Las escaleras temblaron.', { desc: 'La escalera tiembla', mood: () => 'grim', shake: () => 0.0100,
  setup({ C, P, T, t }) { show(C, [...CN]); crowd(C, T, t, { s: JS + 12, still: true, expr: 'scared' }); P.focus = JS + 12; },
  cam: cam(52, (u) => ({ pos: outP(JS + 2, 24, 7), look: V(0, stairY(JS + 8), 0) })) });
add(98.72, 'El monstruo gritó, se quedó quieto,', { desc: 'El monstruo grita y se queda congelado', mood: () => 'grim', fog: [0, 24], shake: (u) => (u < 0.6 ? 0.0060 : 0),
  setup({ C, P, T, u }) { show(C, []); const s0 = JS - 12; P.mon = [monOn(s0, 'still', T, { at: u < 0.6 ? 0.9 + u * 2 : 2.1, scream: u < 0.6 ? sm(u / 0.2) : 1 })]; P.focus = s0; },
  cam: cam(42, (u) => ({ pos: sp(JS - 12 - 10.5, -1.3, 1.7), look: sp(JS - 12 + 1, 0, 3.6) })) });
add(100.72, 'y después todo fue silencio.', { desc: 'Silencio: la torre quieta entre las nubes', mood: () => 'day', fog: [12, 95],
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { s: JS + 6, still: true }); crowd(C, T, t, { s: JS + 10, still: true }); P.focus = JS + 6; },
  cam: cam(46, (u) => ({ pos: outP(JS + 4 + 3 * u, 40, 14), look: V(0, stairY(JS + 6), 0) })) });
add(102.5, 'Por primera vez en mi vida, nada nos perseguía.', { desc: 'Todos quietos, aliviados', mood: () => 'day',
  setup({ C, P, T, t }) { show(C, ['carlos', 'papa', ...CN]); walkOn(C.carlos, JS + 4.5, 0.1, t, { still: true, back: true }).expression = 'smile'; C.carlos.lookUp(0.2);
    walkOn(C.papa, JS + 6.8, 0.6, t, { still: true, back: true }).expression = 'smile'; crowd(C, T, t, { s: JS + 12, still: true, expr: 'smile', look: 0.15 }); },
  cam: cam(44, (u) => { const e = easeInOut(u); return { pos: sp(JS + 1.0, -1.2 + e * 0.3, lerp(1.3, 2.3, e)), look: sp(JS + 6, 0, 1.4) }; }) });
add(105.1, 'Mi papá me abrazó hasta que las escaleras volvieron a temblar.', { desc: 'Papá abraza a Carlos; la escalera vuelve a temblar', mood: () => 'day', shake: (u) => (u > 0.8 ? 0.0080 : 0),
  setup({ C, P, T, t, u }) { show(C, ['carlos', 'papa', ...CN.slice(0, 10)]); const c = walkOn(C.carlos, JS + 5.2, 0.4, t, { still: true }); c.expression = 'sad'; c.brazos(-1.2, -1.2);
    const p = walkOn(C.papa, JS + 6.3, 0.4, t, { still: true, back: true }); p.pose('kneel'); p.brazos(-1.35, -1.35); p.expression = 'sad'; p.lookDown(0.15);
    crowd(C, T, t, { s: JS + 14, still: true, skip: CN.slice(10) }); if (u > 0.8) { c.turnHead(0.5); p.lookUp(0.4); } },
  cam: cam(40, (u) => ({ pos: outP(JS + 5.7, lerp(3.6, 4.0, u), 1.35), look: sp(JS + 5.75, 0.4, 0.9) })) });
// a partir de aquí: monstruos cayendo por el hueco del centro
const FALL = Array.from({ length: 30 }, (_, i) => { const r = mulberry32(300 + i); return { a: r() * TAU, rad: 1.5 + r() * 2.4, t0: r() * 3.0, sp: 9 + r() * 6, spin: (r() - 0.5) * 3, land: r() < 0.55 ? r() * 60 - 30 : null }; });
add(108.26, 'Algo cayó por el hueco de enmedio, luego otro.', { desc: 'Por el hueco del centro cae algo; luego otro', mood: () => 'grim', fog: [8, 80],
  setup({ C, P, T, u }) { show(C, ['carlos', 'papa']); walkOn(C.carlos, JS + 5.2, -1.6, T, { still: true }).expression = 'scared'; C.carlos.lookUp(0.6); walkOn(C.papa, JS + 6.4, -1.0, T, { still: true }).expression = 'scared'; C.papa.lookUp(0.6);
    const y0 = stairY(JS + 5) + 30; P.mon = [null, ...[0.05, 0.45].map((t0, i) => { const dt = (u - t0) * 2.48; return dt > 0 ? { pos: [Math.cos(i * 2.2 + 1) * 2.2, y0 - 9.8 * dt * dt, Math.sin(i * 2.2 + 1) * 2.2], yaw: i, rx: 0.5 + dt, at: 0.5, scale: 1.5 } : null; })]; P.focus = JS + 5; },
  cam: cam(56, (u) => ({ pos: sp(JS + 5.2, -2.3, 1.2), look: V(0, stairY(JS + 5) + 14, 0) })) });
add(110.74, 'Luego cientos de monstruos cayendo del cielo.', { desc: 'Cientos de monstruos caen del cielo', mood: () => 'grim', fog: [8, 90], faces: true,
  setup({ C, P, T, u }) { show(C, []); const yb = stairY(JS + 5); P.mon = [null, ...FALL.map((f) => { const tt = u * 2.06 * 1.8 - f.t0 * 0.6; if (tt < 0) return null; return { pos: [Math.cos(f.a) * f.rad, yb + 60 - f.sp * tt * tt * 0.9 - tt * 8, Math.sin(f.a) * f.rad], yaw: f.a, rx: f.spin * tt, at: f.t0, scale: 1.4 }; })]; P.focus = JS + 5; },
  cam: cam(70, (u) => ({ pos: V(0.6, stairY(JS + 5) + 2, 0.4), look: V(0.0, stairY(JS + 5) + 60, 0.2) })) });
add(112.8, 'Ya no solo atrás, abajo, arriba, por todas partes.', { desc: 'Monstruos por toda la torre', mood: () => 'grim', fog: [8, 95], faces: true,
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { s: JS + 8 + 2 * (T - 112.8), run: true, ec: 'scared', ej: 'scared' }); crowd(C, T, t, { s: JS + 10 + 2 * (T - 112.8), run: true, expr: 'scared' });
    P.mon = [monOn(JS - 6 + 3 * (T - 112.8), 'run', T), ...FALL.slice(0, 22).map((f, i) => monOn(JS + 10 + f.land ?? i * 6, 'walk', T + f.t0, { lane: (i % 3 - 1) * 1.2, scale: 1.4 }))].map((e, i) => (i > 0 && FALL[i - 1].land === null ? monOn(JS + 10 + (i * 37) % 140 - 70, 'walk', T + i, { lane: (i % 3 - 1) * 1.1, scale: 1.4 }) : e)); P.focus = JS + 10; },
  cam: cam(54, (u, T) => ({ pos: outP(JS + 10 + 20 * u, 36, 6 + 6 * u), look: V(0, stairY(JS + 10) + 2, 0) })) });
add(116.76, 'Ahora nadie camina. Todos corren.', { desc: 'Todos corren aterrados', mood: () => 'grim', shake: () => 0.0030, faces: true,
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'scared', ej: 'scared', ep: 'scared' }); crowd(C, T, t, { run: true, expr: 'scared' }); const s = SC(T);
    P.mon = [monOn(s - 16, 'run', T), monOn(s + 30, 'walk', T + 1, { lane: 1, scale: 1.4 }), monOn(s - 40, 'run', T + 2, { lane: -1, scale: 1.4 })]; },
  cam: cam(50, (u, T) => { const s = SC(T); return { pos: sp(s + 5.2, 0.2, 1.1), look: sp(s - 3, 0, 1.6) }; }) });
add(118.86, 'Y cuando alguien ya no puede más, no se escucha un crujido. Se escuchan todos.', { desc: 'En la niebla, muchos monstruos; tiembla todo', mood: () => 'grim', fog: [0, 30], faces: true,
  shake: (u) => { const k = (u * 6) % 1; return 0.006 * Math.max(0, 1 - k * 3); },
  setup({ C, P, T, u }) { show(C, []); const s = SC(T) - 26; P.mon = [0, 1, 2, 3, 4, 5].map((i) => monOn(s - i * 9 + (i % 2) * 3, i % 2 ? 'still' : 'walk', T + i, { lane: (i % 3 - 1) * 1.3, at: 1.5 + ((u * 6 + i) % 1) * 0.6, scale: 1.45, scream: Math.max(0, 1 - ((u * 6 + i * 0.37) % 1) * 3) * 0.8 }));
    P.flash = Math.max(0, 1 - ((u * 6) % 1) * 5) * 0.3; P.focus = s; },
  cam: cam(42, (u, T) => { const s = SC(T) - 26; return { pos: sp(s + 14 - 3 * u, -0.8, 2.2), look: sp(s - 8, 0, 1.8) }; }) });
add(123.16, 'Juno nunca se levantó', { desc: 'Juno se quedó de rodillas, solo, en la niebla', mood: () => 'grim', fog: [0, 22],
  setup({ C, P, T, t }) { show(C, ['juno']); walkOn(C.juno, JS, -1.1, t, { still: true }); C.juno.pose('kneel'); C.juno.root.rotation.y += PI * 0.35; C.juno.lookDown(0.35); C.juno.expression = 'sad'; P.focus = JS; },
  cam: cam(40, (u) => ({ pos: sp(JS + 9 - u, 0.4, 2.0), look: sp(JS, -1.0, 0.6) })) });
add(124.6, 'y fui yo el que apretó el botón.', { desc: 'Carlos, culpable', mood: () => 'grim',
  setup({ C, P, T, t }) { show(C, ['carlos', ...CN.slice(0, 10)]); walkOn(C.carlos, SC(T), 0, t, { run: true, lean: 0.12 }).expression = 'sad'; C.carlos.lookDown(0.25); crowd(C, T, t, { run: true, expr: 'scared', skip: CN.slice(10) }); },
  cam: cam(36, (u, T, d) => { const h = head(d, 'carlos'), s = SC(T); const f = sp(s + 2, 0, 0).sub(sp(s, 0, 0)).normalize(); return { pos: h.clone().addScaledVector(f, lerp(1.3, 1.05, u)).add(V(0.05, 0.05, 0)), look: h }; }) });
add(126.16, 'El botón regresó, flotando, más cerca de mí que de nadie.', { desc: 'El botón baja y se queda junto a Carlos', mood: () => 'grim',
  setup({ C, P, T, t, u }) { show(C, ['carlos', ...CN]); const s = SC(T); walkOn(C.carlos, s, 0, t, { run: true, lean: 0.12 }).expression = 'sad'; C.carlos.lookUp(0.3 * easeInOut(u)); crowd(C, T, t, { run: true, expr: 'scared' });
    const e = easeInOut(u); P.button = { pos: BTN(s + lerp(4, 0.8, e), lerp(0.2, -0.75, e), lerp(4.5, 1.4, e)) }; },
  cam: cam(50, (u, T) => { const s = SC(T); return { pos: outP(s + 1.2, 3.4, 1.7), look: sp(s + 0.9, -0.4, 1.7) }; }) });
add(129.56, 'Nunca quiso salvarnos.', { desc: 'El botón, de cerca y oscuro', mood: () => 'grim',
  setup({ C, P, T, t }) { show(C, ['carlos']); const s = SC(T); walkOn(C.carlos, s, 0, t, { run: true, lean: 0.12 }).expression = 'sad'; const b = BTN(s + 0.8, -0.75, 1.4), dir = sp(s + 3.2, -0.2, 0).sub(sp(s + 0.8, -0.75, 0)).normalize(); P.button = { pos: b, dim: 0.45, face: b.clone().addScaledVector(dir, 2.4).add(V(0, 0.35, 0)) }; },
  cam: cam(32, (u, T) => { const s = SC(T), b = BTN(s + 0.8, -0.75, 1.4); const dir = sp(s + 3.2, -0.2, 0).sub(sp(s + 0.8, -0.75, 0)).normalize(); return { pos: b.clone().addScaledVector(dir, lerp(2.6, 2.1, u)).add(V(0, 0.35, 0)), look: b }; }) });
add(130.98, 'Y ahora sé por qué nadie recuerda cómo empezó todo esto.', { desc: 'La cámara se aleja de Carlos y el botón', mood: () => 'grim', faces: true, fog: [10, 90],
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true, ec: 'sad', ej: 'scared' }); C.juno.root.visible = false; crowd(C, T, t, { run: true, expr: 'scared' }); const s = SC(T); P.button = { pos: BTN(s + 0.8, -0.75, 1.4), dim: 0.6 };
    P.mon = [monOn(s - 18, 'run', T), monOn(s + 45, 'walk', T + 1, { lane: 1, scale: 1.4 }), monOn(s - 60, 'walk', T + 2, { scale: 1.4 }), monOn(s + 95, 'walk', T + 0.5, { lane: -1, scale: 1.4 })]; },
  cam: cam(46, (u, T) => { const s = SC(T), e = easeInOut(u); return { pos: outP(s + lerp(2, -8, e), lerp(11, 30, e), lerp(1.6, 12, e)), look: sp(s, -0.4, 1.1).lerp(V(0, stairY(s), 0), e) }; }) });
add(133.76, 'Alguien ya lo había apretado antes.', { desc: 'Desde arriba, por el hueco: la escalera sin fin', mood: () => 'grim', faces: true, fog: [10, 110],
  setup({ C, P, T, t }) { show(C, [...TRIO, ...CN]); trio(C, T, t, { run: true }); C.juno.root.visible = false; crowd(C, T, t, { run: true }); const s = SC(T); P.mon = [monOn(s - 18, 'run', T), monOn(s - 60, 'walk', T + 1, { scale: 1.4 }), monOn(s - 110, 'walk', T + 2, { scale: 1.4 })]; },
  cam: cam(64, (u, T) => { const s = SC(T); return { pos: V(0.4, stairY(s) + lerp(10, 26, easeInOut(u)), 0.3), look: V(0, stairY(s) - 40, 0) }; }) });

// ---------------------------------------------------------------- de tomas a la estructura del director
const SHOTS = SH.map((o, i) => {
  const t1 = i + 1 < SH.length ? SH[i + 1].t0 : END;
  return {
    t: o.t0, word: o.word, desc: o.desc, subject: o.subject ?? 'carlos', ignore: ALL, sepia: o.sepia, shake: o.shake,
    setup(ctx) {
      const run = (u) => { const T = o.t0 + u * (t1 - o.t0), c2 = { ...ctx, u, T, t: T }; const P = ctx.P; P.mood = o.mood ? o.mood(u) : 'day'; P.fog = o.fog ?? [14, 95]; P.faces = !!o.faces; o.setup(c2); return T; };
      // Quién estorba a la cámara se decide UNA vez por toma (revisando toda la toma), para que nadie desaparezca a la mitad.
      if (!o.hidden) {
        o.hidden = new Set();
        for (let k = 0; k <= 12; k++) { const u = k / 12, T = run(u);
          const cv = o.cam.fn(u, T, { C: ctx.C }), cp = cv.pos, v = cv.look.clone().sub(cp), vv = v.lengthSq();
          for (const n of [...CN, ...(o.clearAlso || [])]) { const c = ctx.C[n]; if (!c.root.visible) continue; const p = c.root.position, H = c.dims.H;
            const dx = p.x - cp.x, dz = p.z - cp.z, dy = cp.y - p.y; if (dx * dx + dz * dz < 1.6 * 1.6 && dy > -0.6 && dy < H + 0.7) { o.hidden.add(n); continue; }
            const m = V(p.x, p.y + H * 0.55, p.z), kk = m.clone().sub(cp).dot(v) / vv; if (kk > 0 && kk < 0.88 && m.distanceTo(cp.clone().addScaledVector(v, kk)) < (o.clearLine ?? 0.95)) o.hidden.add(n); } }
      }
      run(ctx.u);
      for (const n of o.hidden) ctx.C[n].root.visible = false; },
    cam: { fov: o.cam.fov, dyn: (u, d) => o.cam.fn(u, o.t0 + u * (t1 - o.t0), d) },
  };
});

// piggyback: alguien va cargado en la espalda de otro
function carry(base, rider) {
  const r = base.root, f = base.dims.f; rider.root.visible = true; rider.root.rotation.order = 'YXZ';
  const yaw = r.rotation.y, bx = -Math.sin(yaw) * 0.42, bz = -Math.cos(yaw) * 0.42;
  rider.place(r.position.x + bx, r.position.y + 2.2 * f, r.position.z + bz); rider.root.rotation.set(0.15, yaw, 0); rider.pose('sit'); rider.brazos(-2.4, -2.4); rider.lookDown(0.1);
}

// ---------------------------------------------------------------- monstruo y mundo
let SMILER = null;
const MOODS = {
  day: { sky: '#ffffff', hemi: ['#e3ecf7', '#7f8ea3', 1.2], sun: ['#fff4e4', 1.7], fog: '#bfd1e6' },
  dusk: { sky: '#f3c7a6', hemi: ['#f0cdb0', '#6a5a6a', 0.95], sun: ['#ffb37c', 1.35], fog: '#d8b7aa' },
  night: { sky: '#4a5a86', hemi: ['#9fb1e0', '#38425f', 0.85], sun: ['#b9c8ee', 0.75], fog: '#3f5078' },
  grim: { sky: '#b4bcc6', hemi: ['#c3cad3', '#5b6370', 0.9], sun: ['#e8ecf0', 1.0], fog: '#a2adba' },
};
const col = (a) => new THREE.Color(a);
function mood(P) { const m = P.mood; if (typeof m === 'string') return MOODS[m]; const [a, b, k] = m; const A = MOODS[a], B = MOODS[b];
  const L = (x, y) => '#' + col(x).lerp(col(y), k).getHexString();
  return { sky: L(A.sky, B.sky), hemi: [L(A.hemi[0], B.hemi[0]), L(A.hemi[1], B.hemi[1]), lerp(A.hemi[2], B.hemi[2], k)], sun: [L(A.sun[0], B.sun[0]), lerp(A.sun[1], B.sun[1], k)], fog: L(A.fog, B.fog) }; }

function build(scene) {
  const W = { colliders: [], lights: [], skies: [] };
  scene.background = col('#bfd1e6'); scene.fog = new THREE.Fog('#bfd1e6', 14, 95);
  W.hemi = new THREE.HemisphereLight('#e3ecf7', '#7f8ea3', 1.2); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#fff4e4', 1.7); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  Object.assign(W.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.04; scene.add(W.sun, W.sun.target);
  W.sky = skyDome(scene, dreamSkyTex());
  // escalera (instanciada): escalones, muro de afuera y muro bajo del lado del hueco
  const st = stoneTex('#a4abb3', 5), st2 = stoneTex('#8f979f', 9);
  const stepM = texMat(st, 2, 0.5, { roughness: 0.95 }), wallM = texMat(st2, 0.6, 0.8, { roughness: 0.95 }), capM = M('#c9ced3', { roughness: 0.9 });
  const w = R1 - R0, depth = 2 * RM * Math.tan(DA / 2) * 1.06;
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(w, 0.55, depth), stepM, NSTEP);
  const outer = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 1.15, 2 * R1 * Math.tan(DA / 2) * 1.08), wallM, NSTEP);
  const inner = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.75, 2 * R0 * Math.tan(DA / 2) * 1.1), wallM, NSTEP);
  const capO = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.1, 2 * R1 * Math.tan(DA / 2) * 1.1), capM, NSTEP);
  const capI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.1, 2 * R0 * Math.tan(DA / 2) * 1.12), capM, NSTEP);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1), yA = V(0, 1, 0);
  for (let i = 0; i < NSTEP; i++) {
    const a = i * DA, y = i * RISE; q.setFromAxisAngle(yA, -a);
    const put = (im, r, yy) => { m4.compose(V(Math.cos(a) * r, yy, Math.sin(a) * r), q, one); im.setMatrixAt(i, m4); };
    put(steps, RM, y - 0.275); put(outer, R1 - 0.25, y + 0.575); put(inner, R0 + 0.2, y + 0.375); put(capO, R1 - 0.25, y + 1.2); put(capI, R0 + 0.2, y + 0.8);
  }
  for (const im of [steps, outer, inner, capO, capI]) { im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }
  // nubes: mar abajo, nubes sueltas alrededor y arriba
  cloudField(scene, { y: -14, r0: 0, r1: 170, n: 230, size: [16, 40], seed: 3 });
  cloudField(scene, { y: 60, r0: 26, r1: 150, n: 120, size: [10, 30], seed: 5, opacity: 0.8 });
  for (let k = 0; k < 4; k++) cloudField(scene, { y: 10 + k * 32, r0: 22, r1: 90, n: 34, size: [8, 22], seed: 11 + k, opacity: 0.85 });
  cloudField(scene, { y: 175, r0: 0, r1: 160, n: 140, size: [18, 44], seed: 21, opacity: 0.9 });
  // números pintados de la boda
  W.marks = ['4000', '4002'].map((txt) => { const t = canvasTex(256, 128, (g, ww, hh) => { g.clearRect(0, 0, ww, hh); g.fillStyle = 'rgba(245,240,230,0.9)'; g.font = 'bold 92px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, ww / 2, hh / 2 + 4); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 })); scene.add(p); return p; });
  // el botón rojo
  W.btn = new THREE.Group(); scene.add(W.btn); W.btnIn = new THREE.Group(); W.btnIn.rotation.x = PI / 2; W.btn.add(W.btnIn);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.24, 32), M('#8e9399', { metalness: 0.5, roughness: 0.35 })); base.castShadow = true; W.btnIn.add(base);
  W.btnMat = new THREE.MeshStandardMaterial({ color: '#d4252a', roughness: 0.28, metalness: 0.05, emissive: '#8a0d10', emissiveIntensity: 0.25 });
  W.dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 16, 0, TAU, 0, PI / 2), W.btnMat); W.dome.scale.y = 0.6; W.dome.position.y = 0.12; W.dome.castShadow = true; W.btnIn.add(W.dome);
  // monstruos: uno principal y clones para la lluvia de monstruos
  W.mons = [];
  if (SMILER) {
    const clip = SMILER.clips[0];
    for (let i = 0; i < 31; i++) {
      const m = i === 0 ? SMILER.scene : SkeletonUtils.clone(SMILER.scene); const holder = new THREE.Group(); holder.add(m); scene.add(holder);
      const mixer = new THREE.AnimationMixer(m); mixer.clipAction(clip).play();
      const bones = {}; m.traverse((o) => { if (o.isBone) { if (/Head_06$/.test(o.name)) bones.head = o; if (/Neck_05$/.test(o.name)) bones.neck = o; if (/Spine2_04$/.test(o.name)) bones.spine = o; } if (o.isMesh && o.material.name === 'Material.004') bones.face = o; });
      W.mons.push({ holder, mixer, ...bones });
    }
  }
  return W;
}

// ---------------------------------------------------------------- historia
export default {
  id: 'smiler',
  title: 'Las escaleras',
  audio: 'audio/smiler.mp3',
  duration: END,
  exposure: 1.0,
  ao: { intensity: 0.7, radius: 0.45 },
  cast,
  shots: SHOTS,
  sfx: [],
  async preload() {
    SMILER = await loadRigged('models/smiler.glb');
    SMILER.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material;
      if (m.name === 'Material.003') { m.color.set('#0c0c0d'); m.roughness = 0.85; } // cuerpo negro, como el modelo original
      else { m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 0.35; } });
  },
  build,

  reset(W, C) {
    for (const c of Object.values(C)) { c.place(0, -500, 0); c.root.rotation.set(0, 0, 0); c.root.rotation.order = 'XYZ'; c.hombroIzq.rotation.z = 0; c.hombroDer.rotation.z = 0; }
    return { mood: 'day', fog: [14, 95], mon: [], button: null, focus: null, cane: false, caneOn: 'abuelo', sandwich: null, wedding: false, marks: null, faces: false, flash: 0 };
  },

  apply(W, { T, P, C, grade, director }) {
    const scene = director.scene, md = mood(P);
    const focusS = P.focus ?? SC(T), fy = stairY(focusS);
    scene.background.set(md.fog); scene.fog.color.set(md.fog); scene.fog.near = P.fog[0]; scene.fog.far = P.fog[1];
    W.hemi.color.set(md.hemi[0]); W.hemi.groundColor.set(md.hemi[1]); W.hemi.intensity = md.hemi[2];
    W.sun.color.set(md.sun[0]); W.sun.intensity = md.sun[1];
    const fp = sp(focusS, 0, 0); W.sun.position.set(fp.x + 22, fp.y + 40, fp.z + 14); W.sun.target.position.copy(fp);
    W.sky.material.color.set(md.sky); W.sky.position.set(0, fy, 0);
    // monstruos
    W.mons.forEach((m, i) => { const e = P.mon[i]; m.holder.visible = !!e; if (!e) return;
      let x, y, z, yaw; if (e.pos) { [x, y, z] = e.pos; yaw = e.yaw ?? 0; } else { const p = stairPos(e.s, e.lane ?? 0); x = p.x; y = p.y; z = p.z; yaw = p.yaw + (e.turn ?? 0); }
      m.holder.position.set(x, y, z); m.holder.rotation.set(e.rx ?? 0, yaw, 0); m.holder.scale.setScalar(e.scale ?? 1.55);
      m.mixer.setTime(e.at ?? T);
      if (e.scream && m.head) { m.head.rotation.x -= 0.7 * e.scream; m.neck.rotation.x -= 0.35 * e.scream; m.spine.rotation.x -= 0.3 * e.scream; }
      if (m.face) m.face.visible = !!P.faces; });
    // botón
    W.btn.visible = !!P.button;
    if (P.button) { const b = P.button; W.btn.position.copy(b.pos); W.btn.position.y += Math.sin(T * 1.7) * 0.06; const tgt = b.face || sp(focusS - 2, 0, 1.0); W.btn.lookAt(tgt); W.btn.rotateZ(Math.sin(T * 0.9) * 0.3); W.btn.rotateX(Math.sin(T * 1.3) * 0.08); W.dome.position.y = 0.12 - 0.07 * (b.press || 0); W.btnMat.emissiveIntensity = 0.25 * (b.dim ?? 1); W.btnMat.color.set(b.dim ? '#' + col('#d4252a').multiplyScalar(b.dim + 0.3).getHexString() : '#d4252a'); }
    // números de la boda
    W.marks.forEach((p, i) => { p.visible = !!P.marks; if (!P.marks) return; const s = P.marks[i], a = s * DA, r = R1 - 0.52; p.position.set(Math.cos(a) * r, stairY(s) + 0.6, Math.sin(a) * r); p.lookAt(0, p.position.y, 0); });
    // accesorios (bastón, sándwich, velo, ramo, corbata)
    if (!W.props) {
      W.props = {};
      const mk = (parent, mat, s, p) => { const b = box(parent, mat, ...s, ...p); return b; };
      W.props.cane = {}; for (const n of ['abuelo', 'bisabuelo']) W.props.cane[n] = mk(C[n].hombroDer, M('#5a3e2a'), [0.18, 2.1, 0.18], [0, -3.0, 0.35]);
      W.props.sandwich = {}; for (const m of CROWD) W.props.sandwich[m.name] = mk(C[m.name].hombroDer, M('#d9b27a'), [0.9, 0.45, 0.7], [0, -2.15, 0.45]);
      W.props.veil = mk(C.mama.cuello, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, roughness: 0.6 }), [1.35, 1.7, 0.08], [0, 0.55, -0.68]);
      W.props.bouquet = mk(C.mama.hombroIzq, M('#e8a0b0'), [0.6, 0.6, 0.6], [0, -2.2, 0.5]);
      W.props.tie = mk(C.novio.torso, M('#e8e4dc'), [0.3, 1.3, 0.06], [0, 0.25, 0.53]);
      W.props.book = mk(C.juez.hombroDer, M('#4a2e22'), [0.9, 1.1, 0.25], [-0.5, -2.1, 0.7]);
    }
    for (const [n, b] of Object.entries(W.props.cane)) b.visible = !!P.cane && (P.caneOn === n || (n === 'abuelo' && !P.caneOn));
    for (const [n, b] of Object.entries(W.props.sandwich)) b.visible = P.sandwich === n;
    W.props.veil.visible = W.props.bouquet.visible = W.props.tie.visible = W.props.book.visible = !!P.wedding;
    // gradación: viñeta suave, destello al "crack" y fundido final
    grade.vignette.value = 0.34;
    const fade = clamp((T - (END - 0.45)) / 0.4), fl = 1 - (P.flash || 0);
    grade.tint.value.setRGB(fl * (1 - fade), fl * (1 - fade), fl * (1 - fade));
  },
};
