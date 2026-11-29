// Lista de planos del guion "El pueblo de los altos" (29 planos).
// Cada plano: palabra que detona el corte, sujeto (para el camera check),
// setup(ctx) que posa personajes/props, y cam { from, to, ease } con posición de
// inicio y fin (pos = posición de cámara, look = punto al que mira).
// Si cam.follow = 'nombre', pos/look son desplazamientos relativos a ese personaje (tracking).
// Si cam.orbit está definido, la cámara gira alrededor de un centro.
import { UNDERGROUND_X as U } from './village.js';
import { easeInOut, easeOut, easeOutExpo, easeIn, linear, clamp, lerp } from './config.js';

const PI = Math.PI;
const crowdNames = ['v0', 'v1', 'v2', 'v3', 'v4', 'v5'];
// Ángulos del corro que dejan libre el frente (+z), por donde entra la cámara
const SIDE_ANGLES = [50, 100, 150, 180, 210, 260, 310];
// Gigantes alrededor de Nico (planos 21-22). Separados según su ancho R6 (4 studs × escala).
const GIANTS_21 = [['v5', 2.6, 0.6], ['v2', 5, -1.4], ['v4', 8.7, 0.6]];
// Fila de la multitud del plano 16 (centros calculados con el ancho de cada uno)
const LINE_16 = [['v5', -7.1], ['v1', -3.75], ['herrero', -0.45], ['v2', 2.7], ['v4', 6.5]];

function ring(C, names, R = 5.5, angles = [20, 75, 130, 230, 285, 335]) {
  names.forEach((n, i) => {
    const a = (angles[i % angles.length] * PI) / 180;
    C[n].place(Math.sin(a) * R, 0, Math.cos(a) * R, 0, 0);
  });
}

function hide(C, names) { names.forEach((n) => (C[n].root.visible = false)); }
function only(C, keep) { Object.keys(C).forEach((n) => (C[n].root.visible = keep.includes(n))); }

export const SHOTS = [
  { // 1
    word: 'En', subject: [0, 1, 0],
    desc: 'Vista aérea del pueblo de casas altas',
    setup({ C }) { ring(C, [...crowdNames, 'herrero'], 5.5, SIDE_ANGLES); },
    cam: { from: { pos: [0, 70, 55], look: [0, 0, 0] }, to: { pos: [0, 24, 26], look: [0, 2, 0] }, ease: easeOut },
  },
  { // 2  (LOW BOOM)
    word: 'alto', subject: 'v0', shake: (u) => 0.12 * Math.exp(-u * 5),
    desc: 'Contrapicado del gigante arrogante',
    setup({ C }) {
      only(C, ['v0', 'v1', 'v4']);
      C.v0.place(0, 0, 4, 0, 10); C.v0.expression = 'angry';
      C.v1.place(-3, 0, 0, 0, 10); C.v4.place(3.2, 0, 0.5, 0, 10);
    },
    cam: { from: { pos: [0.6, 0.35, 7.2], look: [0, 0.8, 4] }, to: { pos: [0.6, 0.35, 7.2], look: [0, 5.0, 4] }, ease: easeInOut },
  },
  { // 3
    word: 'eso',
    // el sujeto es quien está en el centro del encuadre mientras la cámara recorre la fila
    subject: (u) => ['v1', 'v2', 'v3', 'v4', 'v5', 'herrero'][Math.round((lerp(7.0, -2.5, easeInOut(u)) + 2.5) / 1.9)],
    desc: 'Fila de aldeanos en pijama frente a la máquina',
    setup({ C }) {
      only(C, ['v1', 'v2', 'v3', 'v4', 'v5', 'herrero']);
      ['v1', 'v2', 'v3', 'v4', 'v5', 'herrero'].forEach((n, i) => {
        C[n].place(-9, 0, -2.5 + i * 1.9, -9, -20); C[n].expression = 'sleepy';
      });
    },
    cam: { from: { pos: [-3, 2.6, 8.5], look: [-9, 2.4, 7.0] }, to: { pos: [-3, 2.6, 0.5], look: [-9, 2.4, -2.5] }, ease: easeInOut },
  },
  { // 4
    word: 'mañana', subject: 'v3',
    desc: 'Aldeano estirándose en la Máquina Estiradora',
    setup({ C, P, u, t }) {
      only(C, ['v3', 'v1', 'v2']);
      const H = lerp(3.0, 5.2, easeInOut(u));
      C.v3.setHeight(H); C.v3.place(-7, 0.4, -6, -7, 10); C.v3.pose('stretch', t);
      C.v3.expression = u < 0.5 ? 'strain' : 'smile';
      P.clampY = 0.4 + C.v3.dims.reach + 0.15; // la abrazadera tira de sus manos
      C.v1.place(-9.5, 0, -1.5, -7, -6); C.v2.place(-4.2, 0, -1.8, -7, -6);
    },
    cam: { from: { pos: [-7, 3.5, 3], look: [-7, 3.0, -6] }, to: { pos: [-7, 5.1, -2.6], look: [-7, 5.0, -6] }, ease: easeInOut },
  },
  { // 5
    word: 'altos', subject: 's0',
    desc: 'Gigantes con corona señalan hacia abajo',
    setup({ C, t }) {
      only(C, ['v0', 'v4', 'v2', 's0', 's1']);
      C.s0.place(4, 0, 4.5, 4, 10); C.s1.place(2.4, 0, 5, 2, 10);
      for (const [n, x, z] of [['v0', 2.2, -2.4], ['v4', 6.6, 0.2], ['v2', -2.8, 1.6]]) {
        C[n].place(x, 0, z, 3.3, 4.7); C[n].pose('pointDown', t); C[n].expression = 'angry'; C[n].crown.visible = true;
      }
      for (const n of ['s0', 's1']) { C[n].pose('sweep', t); C[n].broom.visible = true; C[n].expression = 'sad'; }
    },
    cam: { from: { pos: [5.5, 2.2, 10.5], look: [3.5, 6.0, 0] }, to: { pos: [5.5, 2.2, 10.5], look: [3.3, 0.8, 4.6] }, ease: easeInOut },
  },
  { // 6
    word: 'Y', subject: 's0',
    desc: 'Los bajitos barren la plaza, tristes',
    setup({ C, t }) {
      only(C, ['s0', 's1', 'v0']);
      C.s0.place(2.5, 0, 5, 4, 9); C.s1.place(4.3, 0, 5.4, 6, 9);
      for (const n of ['s0', 's1']) { C[n].pose('sweep', t + (n === 's1' ? 0.4 : 0)); C[n].broom.visible = true; C[n].expression = 'sad'; }
      C.v0.place(5, 0, -1, 3, 5);
    },
    cam: { from: { pos: [0.5, 0.6, 9], look: [2.5, 0.7, 5] }, to: { pos: [6, 0.6, 9], look: [4.3, 0.7, 5.4] }, ease: linear },
  },
  { // 7  (flashback)
    word: 'que', subject: 'nico', sepia: () => 0.85,
    desc: 'Flashback: Nico (aún normal) entra a la máquina, nervioso',
    setup({ C, P, t }) {
      only(C, ['nico', 'v1', 'v4', 'abuela']);
      C.nico.setHeight(1.4); C.nico.place(-7, 0.4, -6, -7, 10); C.nico.expression = 'scared';
      C.nico.root.position.x += Math.sin(t * 40) * 0.015; // tiembla de nervios
      P.clampY = 0.4 + 1.4 + 0.18;
      C.v1.place(-10, 0, -2, -7, -6); C.v4.place(-4, 0, -2.5, -7, -6);
      C.abuela.place(-4.6, 0, 0.5, -7, -6); C.abuela.expression = 'scared';
    },
    cam: { from: { pos: [-7, 1.6, 1.5], look: [-7, 1.3, -6] }, to: { pos: [-7, 1.5, -2.8], look: [-7, 1.45, -6] }, ease: easeInOut },
  },
  { // 8  (explosión)
    word: 'explotó', subject: [-7, 2, -6], sepia: () => 0.85,
    explodeAt: 0.12,
    shake: (u) => (u < 0.12 ? 0.01 : 0.35 * Math.exp(-(u - 0.12) * 6)),
    flash: (u) => (u < 0.12 ? 0 : clamp(1 - (u - 0.12) * 6)),
    desc: 'La máquina explota; todos se cubren',
    setup({ C, P, u }) {
      only(C, ['nico', 'v1', 'v4', 'abuela']);
      const boom = u >= 0.12;
      C.nico.setHeight(1.4); C.nico.place(-7, 0.4, -6, -7, 10); C.nico.expression = 'scared';
      C.nico.root.visible = !boom;
      P.clampY = 0.4 + 1.4 + 0.18;
      P.wrecked = boom;
      C.v1.place(-10, 0, -2, -7, -6); C.v4.place(-4, 0, -2.5, -7, -6);
      C.abuela.place(-4.6, 0, 0.5, -7, -6);
      for (const n of ['v1', 'v4', 'abuela']) { if (boom) C[n].pose('cover'); C[n].expression = 'scared'; }
    },
    cam: { from: { pos: [-7, 2.2, -1], look: [-7, 2.2, -6] }, to: { pos: [-7, 5.5, 9], look: [-7, 2.5, -6] }, ease: (u) => easeOutExpo(clamp((u - 0.12) / 0.88)) },
  },
  { // 9
    word: 'metro', subject: 'nico', sepia: (u) => 0.85 * clamp((1 - u) / 0.3),
    desc: 'Nico aplastado: medio metro, cuadrado como ladrillo',
    setup({ C, P, u }) {
      only(C, ['nico', 'v1', 'v4', 'abuela']);
      P.wrecked = true;
      C.nico.place(-7, 0, -4.4, -7, 10); C.nico.expression = 'scared';
      C.nico.forceBlink = u > 0.55 && u < 0.62;
      C.v1.place(-10, 0, -2, -7, -6); C.v4.place(-4, 0, -2.5, -7, -6);
      C.abuela.place(-4.6, 0, 0.5, -7, -4.4); C.abuela.expression = 'scared';
    },
    cam: { from: { pos: [-7, 1.8, -1.4], look: [-7, 4.5, -6] }, to: { pos: [-7, 1.2, -1.6], look: [-7, 0.45, -4.4] }, ease: easeInOut },
  },
  { // 10
    word: 'Su', subject: 'abuela',
    desc: 'La abuela se inclina y le susurra a Nico',
    setup({ C }) {
      only(C, ['nico', 'abuela', 's0']);
      C.abuela.place(-3, 0, 8.5, -1.6, 10.5); C.abuela.lookDown(0.4); C.abuela.expression = 'smile';
      C.nico.place(-1.9, 0, 8.9, -3.2, 10.5); C.nico.lookUp(0.35);
      C.s0.place(3, 0, 5, 3, 0); C.s0.pose('sweep', 0); C.s0.broom.visible = true;
    },
    cam: { from: { pos: [-2.0, 1.1, 12.2], look: [-2.1, 0.5, 8.9] }, to: { pos: [-2.0, 1.15, 12.2], look: [-3.0, 1.4, 8.5] }, ease: easeInOut },
  },
  { // 11
    word: 'grandes', subject: 'abuela',
    desc: 'La abuela señala el horizonte; Nico mira arriba',
    setup({ C }) {
      only(C, ['nico', 'abuela']);
      C.abuela.place(-3, 0, 8.5, -6, 4); C.abuela.pose('pointUp'); C.abuela.expression = 'smile';
      C.nico.place(-1.9, 0, 8.9, -5, 5); C.nico.lookUp(0.55); C.nico.expression = 'neutral';
    },
    cam: { from: { pos: [-0.6, 0.9, 12.2], look: [-2.6, 1.2, 8.6] }, to: { pos: [-0.6, 0.9, 12.2], look: [-7, 9, -6] }, ease: easeInOut },
  },
  { // 12
    word: 'pequeños', subject: 'nico',
    desc: 'Primer plano de Nico sonriendo; la abuela le toca la cabeza',
    setup({ C }) {
      only(C, ['nico', 'abuela']);
      C.nico.place(-2.4, 0, 8.9, -2.4, 14); C.nico.expression = 'smile';
      C.abuela.place(-2.4, 0, 8.4, -2.4, 14); C.abuela.expression = 'smile';
      C.abuela.brazos(0, -PI * 0.3); C.abuela.lookDown(0.3);
    },
    cam: { from: { pos: [-2.4, 0.75, 11.2], look: [-2.4, 0.65, 8.9] }, to: { pos: [-2.4, 0.62, 10.1], look: [-2.4, 0.6, 8.9] }, ease: easeInOut },
  },
  { // 13
    word: 'pozo', subject: [0, 1.3, 0],
    desc: 'El pozo seco: la cubeta sube vacía',
    setup({ C, P, u }) {
      ring(C, [...crowdNames, 'herrero']);
      hide(C, ['nico', 'abuela', 's0', 's1']);
      for (const n of [...crowdNames, 'herrero']) { C[n].expression = 'scared'; C[n].lookDown(0.4); }
      C.v2.pose('headHands'); C.v5.pose('headHands');
      P.bucketY = lerp(-0.6, 1.5, easeOut(u));
    },
    cam: { from: { pos: [0, 2.5, 3.2], look: [0, 0.8, 0] }, to: { pos: [0, 2.45, 1.55], look: [0, -0.4, -0.2] }, ease: easeInOut },
  },
  { // 14 (subterráneo)
    word: 'Algo', subject: [U + 3, -23.4, 0], env: 'under',
    desc: 'Corte de la tubería: algo brilla en el fondo',
    setup({ C }) { only(C, []); },
    cam: { from: { pos: [U + 1.0, -1, 7], look: [U, -4, 0] }, to: { pos: [U + 1.6, -19, 6.5], look: [U + 2, -23.4, 0] }, ease: easeInOut },
  },
  { // 15
    word: 'El', subject: 'alcalde',
    desc: 'El alcalde gigante en el podio, furioso',
    setup({ C }) {
      C.alcalde.place(7, 1.5, -7, 4, 3); C.alcalde.pose('armsOpen'); C.alcalde.expression = 'angry';
      C.alcalde.crown.visible = true;
      ring(C, crowdNames);
      C.v1.place(-4, 0, 2.5, 7, -7); C.v2.place(-6, 0, -1, 7, -7); // fuera del encuadre de la cámara
      hide(C, ['nico', 'abuela', 's0', 's1']);
    },
    cam: { from: { pos: [5.0, 0.8, 1.0], look: [7, 6, -7] }, to: { pos: [5.8, 2.8, -2.4], look: [7, 7.9, -7] }, ease: easeInOut },
  },
  { // 16
    word: 'alguien',
    subject: (u) => { const x = lerp(-6.5, 6.5, easeInOut(u)); return LINE_16.reduce((b, c) => (Math.abs(c[1] - x) < Math.abs(b[1] - x) ? c : b))[0]; },
    desc: 'La multitud mira al cielo buscando al más alto',
    setup({ C }) {
      LINE_16.forEach(([n, x], i) => { C[n].place(x, 0, 13, x, 0); C[n].lookUp(0.6); C[n].expression = i % 2 ? 'neutral' : 'sad'; });
      hide(C, ['nico', 'abuela', 's0', 's1', 'v0', 'v3']);
    },
    cam: { from: { pos: [0, 4.0, 5.5], look: [-6.5, 4.0, 13] }, to: { pos: [0, 4.0, 5.5], look: [6.5, 4.0, 13] }, ease: easeInOut },
  },
  { // 17
    word: 'hasta', subject: 'herrero',
    desc: 'Estiran al herrero hasta tres metros… y más',
    setup({ C, P, u, t }) {
      only(C, ['herrero', 'v1', 'v4', 'alcalde']);
      const H = lerp(3.2, 6.0, easeInOut(u));
      C.herrero.setHeight(H); C.herrero.place(-7, 0.4, -6, -7, 10); C.herrero.pose('stretch', t); C.herrero.expression = 'strain';
      P.clampY = 0.4 + C.herrero.dims.reach + 0.15;
      C.v1.place(-10, 0, -2, -7, -6); C.v4.place(-4, 0, -2.5, -7, -6);
      C.alcalde.place(7, 1.5, -7, -7, -6); C.alcalde.crown.visible = true; C.alcalde.pose('point');
    },
    cam: { from: { pos: [-7, 1.6, 0.8], look: [-7, 1.6, -6] }, to: { pos: [-7, 2.4, 0.8], look: [-7, 6.0, -6] }, ease: easeInOut },
  },
  { // 18
    word: 'metieron', subject: 'herrero',
    desc: 'Cargan al herrero como un tronco hacia el pozo',
    setup({ C, t, u }) {
      only(C, ['herrero', 'v1', 'v3']);
      const x = lerp(-12, -7.6, u);
      C.herrero.setHeight(6.0);
      // tumbado (giro de la raíz completa) y apoyado sobre las manos de los cargadores
      C.herrero.place(x, 6.6, -3.2); C.herrero.root.rotation.z = -PI / 2; C.herrero.expression = 'scared';
      C.herrero.pose('kick', t);
      [['v1', 1], ['v3', 4.6]].forEach(([n, dx], i) => {
        C[n].place(x + dx, 0, -3.2, x + 30, -3.2); C[n].pose('walk', t + i * 0.3);
        C[n].brazos(-PI * 0.9, -PI * 0.9); C[n].expression = 'determined';
      });
    },
    // gran angular: la farola en z=4 impide alejar más la cámara
    cam: { follow: 'herrero', fov: 72, from: { pos: [3, -2.4, 7.0], look: [3, -1.9, -0.3] }, to: { pos: [3, -2.4, 7.0], look: [3, -1.9, -0.3] }, ease: linear },
  },
  { // 19
    word: 'la', subject: { at: [0, 4.6, 0], of: 'herrero' }, // sus piernas (la cabeza está dentro del pozo)
    desc: 'El herrero atorado de cabeza en el pozo, pataleando',
    setup({ C, P, t }) {
      ring(C, crowdNames, 5.5, SIDE_ANGLES);
      hide(C, ['nico', 'abuela', 's0', 's1']);
      C.herrero.setHeight(6.0);
      C.herrero.place(0, 5.7, 0); P.wellTop = false; C.herrero.root.rotation.z = PI; // hombros apoyados en el brocal
      C.herrero.pose('kick', t); C.herrero.pose('flail', t);
      for (const n of crowdNames) { C[n].pose('headHands'); C[n].expression = 'scared'; }
    },
    cam: { from: { pos: [0, 3, 11], look: [0, 3.5, 0] }, to: { pos: [0, 5.0, 4.4], look: [0, 5.0, 0] }, ease: easeInOut },
  },
  { // 20
    word: 'Nada', subject: [3, 1.5, -1.5],
    desc: 'La escalera gigante se dobla y cae',
    setup({ C, P, u, t }) {
      ring(C, crowdNames, 5.5, [100, 150, 180, 210, 260, 310]); // libre el lado +x, donde cae la escalera
      hide(C, ['nico', 'abuela', 's0', 's1']);
      C.herrero.setHeight(6.0); C.herrero.place(0, 5.7, 0); P.wellTop = false; C.herrero.root.rotation.z = PI; C.herrero.pose('kick', t * 0.5);
      for (const n of crowdNames) { C[n].pose('defeated'); C[n].expression = 'sad'; }
      P.ladder = { visible: true, x: -1.5, z: -1.5, tilt: -0.08 - 1.42 * easeIn(clamp(u * 1.15)), wobble: Math.sin(t * 25) * 0.03 * (1 - u) };
    },
    cam: { from: { pos: [6, 2.5, 11], look: [-1, 10, -1.5] }, to: { pos: [6, 2.5, 11], look: [5, 0.8, -1] }, ease: easeInOut },
  },
  { // 21
    word: 'al', subject: 'nico',
    desc: 'Nico da un paso al frente; los gigantes lo miran desde arriba',
    setup({ C, t, u }) {
      only(C, ['nico', 'v5', 'v4', 'v2']);
      const k = clamp(1 - u / 0.6);
      C.nico.place(5, 0, lerp(1.6, 2.6, easeOut(clamp(u / 0.6))), 5, 10);
      C.nico.pose('walk', t, k); C.nico.expression = 'determined';
      for (const [n, x, z] of GIANTS_21) {
        C[n].place(x, 0, z, 5, 2.6); C[n].lookDown(0.55); C[n].expression = 'neutral';
      }
    },
    cam: { from: { pos: [5, 0.5, 7.5], look: [5, 0.45, 2.6] }, to: { pos: [5, 0.45, 4.4], look: [5, 0.5, 2.6] }, ease: easeInOut },
  },
  { // 22
    word: 'hondo', subject: 'nico', sepia: () => 0.35,
    desc: 'Primerísimo plano: Nico recuerda a su abuela',
    setup({ C }) {
      only(C, ['nico', 'v5', 'v4', 'v2', 'ghost']);
      C.nico.place(5, 0, 2.6, 5, 10); C.nico.forceBlink = true; C.nico.expression = 'smile';
      for (const [n, x, z] of GIANTS_21) { C[n].place(x, 0, z, 5, 2.6); C[n].lookDown(0.55); }
      C.ghost.place(5.6, 0, 1.9, 4.8, 6); C.ghost.expression = 'smile';
    },
    cam: { from: { pos: [5, 0.6, 4.4], look: [5, 0.62, 2.6] }, to: { pos: [5, 0.66, 3.75], look: [5, 0.66, 2.6] }, ease: easeInOut },
  },
  { // 23 (subterráneo)
    word: 'deslizó', subject: 'nico', env: 'under',
    desc: 'Nico se desliza de cabeza por la tubería',
    setup({ C, t, u }) {
      only(C, ['nico']);
      const y = lerp(-0.5, -20.5, easeIn(u) * 0.7 + u * 0.3);
      C.nico.place(U, y, 0); C.nico.root.rotation.z = PI; C.nico.root.rotation.y = 0.0;
      C.nico.pose('fly', t); C.nico.expression = 'smile';
    },
    cam: { follow: 'nico', from: { pos: [0.5, 2.0, 3.4], look: [0, -1.2, 0] }, to: { pos: [0.5, 2.0, 3.0], look: [0, -1.2, 0] }, ease: linear },
  },
  { // 24 (subterráneo)
    word: 'encontró', subject: [U + 3, -23.45, 0], env: 'under',
    desc: 'Una roca brillante atascada',
    setup({ C }) {
      only(C, ['nico']);
      C.nico.place(U + 1.5, -24.05, 0, U + 5, 0); C.nico.turnHead(-0.7); C.nico.expression = 'scared';
    },
    cam: { from: { pos: [U + 1.2, -22.6, 4.5], look: [U + 2.5, -23.5, 0] }, to: { pos: [U + 2.6, -23.2, 2.3], look: [U + 3, -23.45, 0] }, ease: easeInOut },
  },
  { // 25 (subterráneo)
    word: 'con', subject: 'nico', env: 'under', shake: () => 0.025,
    desc: 'Nico empuja la roca con todas sus fuerzas',
    setup({ C, P, u, t }) {
      only(C, ['nico']);
      const push = easeIn(u) * 0.45;
      C.nico.place(U + 2.05 + push, -24.05, 0, U + 9, 0); C.nico.pose('push', t); C.nico.expression = 'strain';
      C.nico.turnHead(-0.5);
      P.rockX = 3 + push + Math.sin(t * 45) * 0.02;
      P.underWater = u > 0.85;
    },
    cam: { from: { pos: [U + 2.4, -23.4, 3.6], look: [U + 2.5, -23.6, 0] }, to: { pos: [U + 2.6, -23.6, 2.3], look: [U + 2.6, -23.7, 0] }, ease: easeInOut },
  },
  { // 26
    word: 'agua', subject: [0, 1.5, 0],
    desc: '¡El agua sale disparada del pozo!',
    setup({ C, P, u }) {
      ring(C, [...crowdNames, 'herrero'], 6, [50, 100, 150, 180, 210, 260, 310]); // nadie entre la cámara y el pozo
      hide(C, ['nico', 'abuela', 's0', 's1']);
      for (const n of [...crowdNames, 'herrero']) { C[n].pose('armsUp'); C[n].expression = 'scared'; C[n].lookUp(0.5); }
      P.jet = lerp(0.1, 16, easeOut(u));
    },
    cam: { from: { pos: [0, 2, 12], look: [0, 1.5, 0] }, to: { pos: [0, 2.4, 12], look: [0, 14, 0] }, ease: easeInOut },
  },
  { // 27
    word: 'al', subject: 'nico',
    desc: 'Nico vuela al cielo sobre el chorro, riendo',
    setup({ C, P, u, t }) {
      ring(C, crowdNames);
      hide(C, ['abuela', 's0', 's1', 'herrero']);
      for (const n of crowdNames) { C[n].pose('armsUp'); C[n].expression = 'smile'; C[n].lookUp(0.6); }
      const jet = lerp(12, 22, easeOut(u));
      P.jet = jet;
      C.nico.place(0, 0.6 + jet + 0.4, 0, 0, 10); C.nico.pose('fly', t); C.nico.expression = 'smile';
    },
    cam: { follow: 'nico', from: { pos: [2.6, -0.6, 5.5], look: [0, 0.3, 0] }, to: { pos: [2.2, 0.3, 5.0], look: [0, 0.4, 0] }, ease: easeInOut },
  },
  { // 28
    word: 'la', subject: 'abuela',
    desc: 'Nico cae en brazos de la abuela; los gigantes se arrodillan',
    setup({ C }) {
      C.abuela.place(-1.5, 0, 4.5, -1.5, 12); C.abuela.pose('hold'); C.abuela.expression = 'smile';
      C.nico.place(-1.05, 0.72, 5.08, -1.5, 12); // en el brazo derecho, sin taparle la cara C.nico.pose('armsUp'); C.nico.expression = 'smile';
      // semicírculo amplio detrás de la abuela (radio 9: los gigantes R6 son anchos)
      const names = ['v1', 'v0', 'alcalde', 'v4', 'v2'];
      names.forEach((n, i) => {
        const a = PI * (1.12 + (i / (names.length - 1)) * 0.76); // de ~200° a ~340°
        C[n].place(-1.5 + Math.cos(a) * 9, 0, 4.5 + Math.sin(a) * 9, -1.5, 4.5);
        C[n].pose('kneel'); C[n].expression = 'smile';
      });
      C.alcalde.crown.visible = false;
      hide(C, ['s0', 's1', 'v3', 'v5', 'herrero']);
    },
    cam: { orbit: { center: [-1.5, 1.1, 4.5], radius: 5.2, height: 2.2, a0: -0.75, a1: 0.75 }, ease: easeInOut },
  },
  { // 29
    word: 'llegas', subject: 'nico',
    desc: 'Nico con corona guiña; la máquina en ruinas al fondo',
    setup({ C, P }) {
      P.wrecked = true;
      ring(C, [...crowdNames, 'herrero'], 6.5, SIDE_ANGLES);
      for (const n of [...crowdNames, 'herrero']) { C[n].expression = 'smile'; C[n].pose('armsUp'); }
      C.abuela.place(1.6, 0, 2.6, 0, 1.4); C.abuela.expression = 'smile';
      C.nico.place(0, 1.05 - C.nico.dims.L, 1.55, 0, 10); C.nico.expression = 'wink'; C.nico.crown.visible = true;
      C.nico.pose('sit');
      hide(C, ['s0', 's1']);
    },
    cam: { from: { pos: [0, 1.5, 3.7], look: [0, 1.25, 1.35] }, to: { pos: [0, 34, 30], look: [0, 0, -2] }, ease: (u) => easeIn(u) * 0.6 + easeInOut(u) * 0.4 },
  },
];
