// Escena de prueba: el avatar con la cabeza redonda clásica, sobre una placa de cuadrícula.
import * as THREE from 'three';
import { easeInOut } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';

function gridTex() {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#8f96a3'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7d8491'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }, { repeat: true });
}

const cast = [
  { name: 'emo', height: 2.0, skin: '#f1d3bd', shirt: '#1d1d1d', pants: '#2b2b2b', shoes: '#111', hair: '#141414', hairStyle: 'emo' },
  { name: 'lacio', height: 2.0, skin: '#f5d7c3', shirt: '#f2f2f2', pants: '#2c3e50', shoes: '#111', hair: '#d9b48a', hairStyle: 'lacio' },
  { name: 'chongo', height: 2.0, skin: '#f1c9a5', shirt: '#e8a0b4', pants: '#f2f2f2', shoes: '#f5f5f5', hair: '#c99a68', hairStyle: 'chongo' },
  { name: 'coletas', height: 2.0, skin: '#f5d7c3', shirt: '#9ec5f0', pants: '#f2f2f2', shoes: '#f5f5f5', hair: '#efd29a', hairStyle: 'coletas' },
];
const N = cast.map((c) => c.name);
const X = { emo: -2.4, lacio: -0.8, chongo: 0.8, coletas: 2.4 };
function line(C, face = 'smile') { for (const n of N) { C[n].place(X[n], 0, 0, X[n], 5); C[n].expression = face; } }
const close = (n, t) => ({ t, word: n, subject: n, setup({ C }) { line(C); }, cam: { from: { pos: [X[n] + 0.9, 2.0, 2.1], look: [X[n], 1.8, 0] }, to: { pos: [X[n] + 0.9, 2.0, 2.1], look: [X[n], 1.8, 0] }, ease: easeInOut } });
const back = (n, t) => ({ t, word: n + ' atrás', subject: n, setup({ C }) { line(C); }, cam: { from: { pos: [X[n] - 1.2, 2.1, -2.0], look: [X[n], 1.6, 0] }, to: { pos: [X[n] - 1.2, 2.1, -2.0], look: [X[n], 1.6, 0] }, ease: easeInOut } });

export default {
  id: 'modelo', title: 'Modelo', audio: 'audio/montana.mp3', duration: 9, exposure: 1.1,
  cast, captions: [], sfx: [],
  shots: [
    { t: 0, word: 'grupo', subject: [0, 1.2, 0], setup({ C }) { line(C); }, cam: { fov: 45, from: { pos: [0, 1.6, 8.5], look: [0, 1.15, 0] }, to: { pos: [0, 1.6, 8.5], look: [0, 1.15, 0] }, ease: easeInOut } },
    close('emo', 1), close('lacio', 2), close('chongo', 3), close('coletas', 4),
    back('emo', 5), back('lacio', 6), back('chongo', 7), back('coletas', 8),
  ],
  captionStyle: { mode: 'word', size: 108, y: 0.3 },
  build(scene) {
    scene.background = new THREE.Color('#b9c4d3');
    scene.add(new THREE.HemisphereLight('#ffffff', '#6b7280', 1.3));
    const sun = new THREE.DirectionalLight('#ffffff', 2.6); sun.position.set(-4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(sun);
    box(scene, texMat(gridTex(), 40, 40, { roughness: 0.9 }), 80, 0.2, 80, 0, -0.1, 0, { cast: false });
    return { colliders: [] };
  },
  reset() { return {}; },
  apply() {},
};
