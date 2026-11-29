// Historia 1: "El pueblo de los altos".
import * as THREE from 'three';
import { buildVillage } from '../village.js';
import { buildEffects } from '../effects.js';
import { SHOTS } from '../shots.js';

const PI2 = Math.PI / 2;

export default {
  id: 'pueblo',
  title: 'Pueblo de los altos',
  audio: 'audio/narracion.mp3',
  duration: 53.52,
  shots: SHOTS, // sin tiempos explícitos: se reparten por igual sobre la duración
  // Efectos de sonido que render.js mezcla con la narración
  sfx: (shots) => [{ t: shots[1].start, type: 'boom' }],

  // Altura por la regla del guion: entre más importante, más alto (altura = BASE + importancia * FACTOR)
  cast: [
    { name: 'nico', height: 0.8, skin: '#efcaa6', shirt: '#d9a12c', pants: '#2f5f8f', hair: '#5a3317', crown: true },
    { name: 'abuela', importance: 0.6, skin: '#f1d0b4', shirt: '#8e44ad', pants: '#4a235a', hair: '#d9d9de', glasses: true },
    { name: 'alcalde', importance: 7, skin: '#e8bf98', shirt: '#c0392b', pants: '#1c1c1c', hair: '#2b1a10', crown: true },
    { name: 'herrero', importance: 2.5, skin: '#b9825a', shirt: '#7f5539', pants: '#3b2f2f', hair: '#1d1410' },
    { name: 'v0', importance: 5.4, skin: '#d9a77c', shirt: '#16a085', pants: '#0b4f42', hair: '#3a2414', crown: true },
    { name: 'v1', importance: 4.3, skin: '#8d5a3b', shirt: '#e67e22', pants: '#5d3a1a', hair: '#151010' },
    { name: 'v2', importance: 3.8, skin: '#f3d2b3', shirt: '#e84393', pants: '#2d3436', hair: '#c98a2e', crown: true },
    { name: 'v3', importance: 3.3, skin: '#efcaa6', shirt: '#00a8ff', pants: '#273c75', hair: '#6b3d1c' },
    { name: 'v4', importance: 4.8, skin: '#c68a5e', shirt: '#9b59b6', pants: '#2c2c54', hair: '#24170f', crown: true },
    { name: 'v5', importance: 2.8, skin: '#e3b48c', shirt: '#27ae60', pants: '#1e3d2f', hair: '#8a4b22' },
    { name: 's0', importance: 0.25, skin: '#d9a77c', shirt: '#95a5a6', pants: '#4b5455', hair: '#4a2c16', broom: true },
    { name: 's1', importance: 0.25, skin: '#f1cfae', shirt: '#6ab04c', pants: '#3d5a2a', hair: '#b5651d', broom: true },
    { name: 'ghost', importance: 0.6, skin: '#f1d0b4', shirt: '#8e44ad', pants: '#4a235a', hair: '#d9d9de', glasses: true, ghost: true },
  ],

  build(scene) {
    const V = buildVillage(scene);
    const fx = buildEffects(scene);
    return { V, fx, colliders: V.colliders };
  },

  /** Disposición por defecto de cada fotograma; devuelve el estado de los props (P). */
  reset(world, C) {
    C.ghost.root.visible = false;
    C.alcalde.place(7, 1.5, -7, 0, 3);
    C.s0.place(3, 0, 8, 3, 0); C.s1.place(4.6, 0, 9, 4.6, 0);
    C.abuela.place(-3, 0, 8.5, 0, 0); C.nico.place(-2, 0, 8.8, 0, 0);
    return { clampY: 3, wrecked: false, bucketY: null, ladder: null, jet: 0, rockX: 3, underWater: false, wellTop: true };
  },

  /** Aplica props, entorno y efectos después del setup del plano. */
  apply(world, { shot, T, P, grade, director }) {
    const { V, fx } = world;
    const m = V.machine;
    m.clamp.visible = !P.wrecked;
    m.clamp.position.y = P.clampY;
    m.pillarL.rotation.z = P.wrecked ? 0.45 : 0; m.pillarL.position.x = P.wrecked ? -3.6 : -2.65;
    m.pillarL.position.y = P.wrecked ? 3.5 : 4.25;
    m.pillarR.rotation.z = P.wrecked ? -0.9 : 0; m.pillarR.position.set(P.wrecked ? 4.4 : 2.65, P.wrecked ? 2.4 : 4.25, 0);
    m.crossbar.position.set(P.wrecked ? 0.6 : 0, P.wrecked ? 0.35 : 8.6, P.wrecked ? 1.2 : 0);
    m.crossbar.rotation.y = P.wrecked ? 0.6 : 0;
    m.sign.position.set(P.wrecked ? -1.6 : 0, P.wrecked ? 0.1 : 9.4, P.wrecked ? 1.6 : 0.1);
    m.sign.rotation.x = P.wrecked ? -PI2 : 0;
    for (const p of V.well.userData.top) p.visible = P.wellTop;
    V.bucket.visible = P.bucketY !== null;
    if (V.bucket.visible) V.bucket.position.set(0, P.bucketY, 0);
    V.ladder.visible = !!P.ladder;
    if (P.ladder) { V.ladder.position.set(P.ladder.x, 0, P.ladder.z); V.ladder.rotation.set(P.ladder.wobble, 0, P.ladder.tilt); }
    fx.waterJet(P.jet, T, P.jet > 0.05);
    V.under.rock.position.x = P.rockX;
    V.under.rock.rotation.set(T * 0.3, T * 0.5, 0);
    V.under.water.visible = P.underWater;

    // Entorno
    const under = shot.env === 'under';
    V.sun.intensity = under ? 0 : 2.6;
    V.hemi.intensity = under ? 0.12 : 0.9;
    V.skyMat.uniforms.dark.value = under ? 1 : 0;
    director.scene.fog.color.set(under ? '#0d0906' : '#f2c39c');
    director.scene.fog.near = under ? 8 : 45;
    director.scene.fog.far = under ? 40 : 170;
    V.under.group.visible = under;
    grade.vignette.value = under ? 0.6 : 0.35;

    // Explosión (plano 8 y su humo en el plano 9)
    const s8 = director.shots[7];
    const tExp = s8.start + s8.explodeAt * s8.dur;
    const showExp = shot.index === 8 || shot.index === 9;
    fx.explosion(new THREE.Vector3(-7, 2.5, -6), showExp ? T - tExp : -1);
  },
};
