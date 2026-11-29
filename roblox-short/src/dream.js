// Piezas de ambiente "dreamcore": cielo pastel con nubes, mar de nubes, piedra y monstruo .glb animado.
// Todo es determinista (semilla fija) para que cada fotograma se renderice igual.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mulberry32 } from './config.js';
import { canvasTex } from './props.js';

/** Bola de nube: varios círculos suaves superpuestos, blanco arriba y gris azulado abajo. */
export function puffTex(seed = 1) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = mulberry32(seed);
    for (let i = 0; i < 14; i++) {
      const x = w * (0.22 + r() * 0.56), y = h * (0.35 + r() * 0.35), rad = w * (0.12 + r() * 0.16);
      const gr = g.createRadialGradient(x, y - rad * 0.3, rad * 0.1, x, y, rad);
      gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(236,241,248,0.75)'); gr.addColorStop(1, 'rgba(200,212,228,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    const sh = g.createLinearGradient(0, h * 0.45, 0, h);
    sh.addColorStop(0, 'rgba(150,165,190,0)'); sh.addColorStop(1, 'rgba(150,165,190,0.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h);
  });
}

/** Cielo: degradado azul (más profundo arriba, pálido en el horizonte) con nubes pintadas. */
export function dreamSkyTex(top = '#3f6fa8', mid = '#8fb4db', low = '#d6e4f1', seed = 3) {
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.42, mid); gr.addColorStop(0.5, low); gr.addColorStop(0.58, mid); gr.addColorStop(1, '#6f93bf');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(seed);
    for (let i = 0; i < 90; i++) {
      const x = r() * w, y = h * (0.28 + r() * 0.2), rad = 10 + r() * 46;
      const c = g.createRadialGradient(x, y, 1, x, y, rad);
      c.addColorStop(0, 'rgba(255,255,255,0.55)'); c.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rad * 1.8, rad, 0, 0, Math.PI * 2); g.fill();
    }
  });
}

/** Esfera de cielo que sigue a la cámara (se actualiza en apply). */
export function skyDome(scene, tex) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; scene.add(m); return m;
}

/** Mar de nubes: sprites suaves repartidos en un anillo/disco a cierta altura. */
export function cloudField(scene, { cx = 0, cz = 0, y = 0, r0 = 0, r1 = 120, n = 160, size = [14, 34], seed = 7, opacity = 0.95, tint = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.position.set(cx, y, cz); scene.add(g);
  const r = mulberry32(seed), texs = [1, 2, 3, 4].map((s) => puffTex(seed * 10 + s));
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = r0 + Math.sqrt(r()) * (r1 - r0), s = size[0] + r() * (size[1] - size[0]);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texs[i % 4], color: tint, transparent: true, opacity: opacity * (0.75 + r() * 0.25), depthWrite: false, fog: true }));
    sp.position.set(Math.cos(a) * d, (r() - 0.5) * s * 0.25, Math.sin(a) * d); sp.scale.set(s, s * 0.6, 1); g.add(sp);
  }
  return g;
}

/** Textura de piedra en bloques (muros y escalones), como en la referencia. */
export function stoneTex(base = '#9ca3ab', seed = 5) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = mulberry32(seed); g.fillStyle = '#6d747c'; g.fillRect(0, 0, w, h);
    for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = -(row % 2) * 24; x < w; x += 48) {
      const k = 0.85 + r() * 0.3, c = new THREE.Color(base).multiplyScalar(k);
      g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 2, y + 2, 44, 28);
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 2, y + 2, 44, 4);
    }
  }, { repeat: true });
}

/**
 * Escalera en espiral de piedra flotando en el cielo (como la de la referencia): escalones en anillo alrededor de un
 * hueco central, con un muro bajo en la orilla de afuera. Devuelve una función pathAt(s) -> {x, y, z, yaw} para caminarla.
 */
export function spiralStair(parent, { cx = 0, cz = 0, y0 = 0, r0 = 4, r1 = 7.5, rise = 0.18, perTurn = 48, turns = 3, mat, wallMat, edgeMat } = {}) {
  const n = Math.round(perTurn * turns), da = (Math.PI * 2) / perTurn, rm = (r0 + r1) / 2;
  const g = new THREE.Group(); g.position.set(cx, 0, cz); parent.add(g);
  const stepGeo = new THREE.BoxGeometry(r1 - r0, 0.5, 2 * rm * Math.tan(da / 2) * 1.08);
  const wallGeo = new THREE.BoxGeometry(0.45, 1.05, 2 * r1 * Math.tan(da / 2) * 1.1);
  for (let i = 0; i < n; i++) {
    const a = i * da, y = y0 + i * rise;
    const s = new THREE.Mesh(stepGeo, i % 2 ? mat : edgeMat || mat); s.position.set(Math.cos(a) * rm, y - 0.25, Math.sin(a) * rm); s.rotation.y = -a; s.castShadow = s.receiveShadow = true; g.add(s);
    const w = new THREE.Mesh(wallGeo, wallMat || mat); w.position.set(Math.cos(a) * (r1 - 0.22), y + 0.5, Math.sin(a) * (r1 - 0.22)); w.rotation.y = -a; w.castShadow = w.receiveShadow = true; g.add(w);
  }
  // camina por el centro del escalón; s = distancia angular recorrida en escalones (puede ser fraccionaria)
  const pathAt = (s, r = rm) => { const a = s * da; return { x: cx + Math.cos(a) * r, y: y0 + Math.max(0, Math.round(s)) * rise, z: cz + Math.sin(a) * r, yaw: -a }; }; // yaw: mira hacia donde sube
  return { group: g, pathAt, n, da, rm };
}

/** Carga un .glb con esqueleto y animación (el monstruo). Devuelve { scene, clips }. */
export async function loadRigged(url) {
  const gltf = await new GLTFLoader().loadAsync(url);
  gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
  return { scene: gltf.scene, clips: gltf.animations };
}
