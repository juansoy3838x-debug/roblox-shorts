// Prueba: varios peinados .glb puestos en la cabeza de personajes R6.
import * as THREE from 'three';
import { easeInOut } from '../config.js';
import { box, canvasTex, texMat } from '../props.js';
import { loadHairModel, attachHairModel } from '../glbParts.js';

export const HAIRS = {
  aisha_np: { url: 'models/aisha_np.glb', width: 2.35, top: 1.8, dz: -0.12 },
  raibaru: { url: 'models/raibaru.glb', width: 2.3, top: 2.25, dz: -0.2 },
  aisha: { url: 'models/aisha.glb', width: 2.3, top: 1.76, dz: -0.1 },
  osana: { url: 'models/osana.glb', width: 2.35, top: 1.86, dz: -0.12, color: '#f2b46a' },
};
const H = {};
function gridTex() {
  return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#8f96a3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d8491'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); }, { repeat: true });
}
const cam = (pos, look, fov = 40) => ({ fov, from: { pos, look }, to: { pos, look }, ease: easeInOut });
const NAMES = Object.keys(HAIRS);
const X = { aisha_np: -2.4, raibaru: -0.8, aisha: 0.8, osana: 2.4 };
const cast = NAMES.map((n, i) => ({ name: n, height: 2.0, skin: '#f5d7c3', shirt: ['#e8a0b4', '#f2f2f2', '#9ec5f0', '#f39c12'][i], pants: '#2c3e50', shoes: '#f5f5f5' }));
const line = (C) => { for (const n of NAMES) { C[n].place(X[n], 0, 0, X[n], 5); C[n].expression = 'smile'; } };
const shots = [];
NAMES.forEach((n, i) => {
  shots.push({ t: i * 2, word: n, subject: n, setup({ C }) { line(C); }, cam: cam([X[n] + 0.5, 1.85, 2.3], [X[n], 1.72, 0]) });
  shots.push({ t: i * 2 + 1, word: n + ' lado', subject: n, setup({ C }) { line(C); C[n].faceTowards(X[n] - 5, 0); }, cam: cam([X[n] + 0.5, 1.85, 2.3], [X[n], 1.72, 0]) });
});

export default {
  id: 'glbtest', title: 'GLB', audio: 'audio/montana.mp3', duration: 8, exposure: 1.1,
  cast, captions: [], sfx: [], shots,
  async preload() { for (const n of NAMES) { H[n] = await loadHairModel(HAIRS[n].url); console.error('[hair]', n, JSON.stringify(H[n].box.getSize(new THREE.Vector3()))); } },
  build(scene) {
    scene.background = new THREE.Color('#b9c4d3');
    scene.add(new THREE.HemisphereLight('#ffffff', '#6b7280', 1.3));
    const sun = new THREE.DirectionalLight('#ffffff', 2.6); sun.position.set(-4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(sun);
    box(scene, texMat(gridTex(), 40, 40, { roughness: 0.9 }), 80, 0.2, 80, 0, -0.1, 0, { cast: false });
    return { colliders: [] };
  },
  reset(W, C) {
    if (!C[NAMES[0]].hairModel) for (const n of NAMES) attachHairModel(C[n], H[n], HAIRS[n]);
    for (const c of Object.values(C)) c.place(0, -50, 60);
    return {};
  },
  apply() {},
};
