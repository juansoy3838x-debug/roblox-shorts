// Peinados de mechones finos (estilo pelo UGC de Roblox): 'emo', 'lacio', 'chongo', 'coletas'.
// Todo en unidades R6 y relativo al cuello: la cabeza ocupa y 0..1.2, radio 0.6, cara hacia +z.
import * as THREE from 'three';

export const STRAND_STYLES = ['emo', 'lacio', 'chongo', 'coletas'];
const PI = Math.PI;

/** Textura de mechas: rayas verticales claras y oscuras sobre el color base. */
const texCache = new Map();
function strandTex(color) {
  if (texCache.has(color)) return texCache.get(color);
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  const base = new THREE.Color(color);
  g.fillStyle = base.getStyle(); g.fillRect(0, 0, 128, 256);
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 128, w = 1 + rnd() * 3;
    const k = rnd();
    const col = base.clone().multiplyScalar(k < 0.5 ? 0.55 + rnd() * 0.2 : 1.15 + rnd() * 0.35);
    g.fillStyle = col.getStyle(); g.globalAlpha = 0.55; g.fillRect(x, 0, w, 256);
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(color, t);
  return t;
}

/** z de la frente (superficie de la cabeza) a la altura x, un poco por fuera. */
const fz = (x, d = 0.05) => Math.sqrt(Math.max(0.03, 0.36 - x * x)) + d;
const STRAND = new THREE.CylinderGeometry(1, 0.38, 1, 8, 4, false); STRAND.translate(0, -0.5, 0); // cuelga desde la raíz

export function makeStrandHair(color, style, seedName = 'x', { ghost = false } = {}) {
  const g = new THREE.Group();
  const gh = { transparent: ghost, opacity: ghost ? 0.33 : 1, depthWrite: !ghost };
  const map = strandTex(color);
  const mat = (k = 1) => new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(k), map, roughness: 0.55, metalness: 0.05, ...gh });
  const main = mat(1), dark = mat(0.7), light = mat(1.2);
  let s = 0; for (const ch of seedName + style) s = (s * 31 + ch.charCodeAt(0)) % 233280;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const add = (m) => { m.castShadow = !ghost; g.add(m); return m; };

  /** Mechón: raíz en (x,y,z), cuelga `len`, ancho `w`; inclinaciones rx (adelante +) y rz (lado), giro ry. */
  const strand = (x, y, z, len, w, rx = 0, rz = 0, ry = 0, m = main, flat = 0.4) => {
    const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.set(rx, ry, rz, 'YXZ');
    const mesh = new THREE.Mesh(STRAND, m); mesh.scale.set(w, len, w * flat); mesh.castShadow = !ghost; p.add(mesh); g.add(p);
    return p;
  };
  /** Casquete: media esfera sobre la cabeza + concha trasera hasta `backLen` por debajo. */
  const cap = (backLen = 0.9, r = 0.66) => {
    const top = new THREE.Mesh(new THREE.SphereGeometry(r + 0.05, 32, 16, 0, PI * 2, 0, PI * 0.47), dark); top.position.set(0, 0.62, -0.04); top.scale.y = 1.12; top.rotation.x = -0.42; add(top); // inclinado: deja la frente libre
    const back = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r * 0.98, backLen, 24, 1, true, PI / 2, PI), dark); back.material = dark.clone(); back.material.side = THREE.DoubleSide;
    back.position.y = 0.66 - backLen / 2; add(back);
  };
  /** Anillo de mechones alrededor de la cabeza (lados y nuca), dejando libre la cara. */
  const ring = (n, y, len0, len1, w, out = 0.25, faceGap = 0.9, m = [main, dark, light]) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;               // 0 = frente (+z)
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < faceGap) continue;
      const rr = Math.abs(Math.cos(a)) > 0.5 && Math.cos(a) < 0 ? 0.7 : 0.64, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
      const len = len0 + rnd() * (len1 - len0);
      const p = strand(x, y + rnd() * 0.08, z, len, w * (0.8 + rnd() * 0.4), 0, 0, a, m[i % m.length]);
      p.rotation.set(-Math.cos(0) * 0 + out * 0.2, a, 0, 'YXZ');
      p.rotateX(-out * 0.5 - rnd() * 0.08); // abre un poco hacia fuera
    }
  };

  if (style === 'emo') {
    // despeinado, en capas y con puntas hacia fuera; flequillo que tapa un ojo; arete de cruz
    cap(0.8, 0.67);
    ring(26, 1.2, 0.6, 0.9, 0.17, 0.35, 0.95);
    ring(20, 0.95, 0.45, 0.7, 0.15, 0.7, 1.05, [dark, main]);
    // puntas superiores
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2 + rnd() * 0.3; strand(Math.sin(a) * 0.3, 1.33, Math.cos(a) * 0.3 - 0.05, 0.32 + rnd() * 0.15, 0.17, PI - 1.35 - rnd() * 0.2, 0, a + PI, i % 2 ? light : main); }
    // flequillo barrido hacia la izquierda, cubriendo un ojo
    for (let i = 0; i < 9; i++) {
      const x = 0.45 - i * 0.11, len = 0.3 + (i > 5 ? (i - 5) * 0.04 : 0) + rnd() * 0.04;
      strand(x, 1.22, fz(x), len, 0.15, -0.18 - rnd() * 0.06, -0.3 - rnd() * 0.12, 0, i % 3 ? main : light);
    }
    strand(-0.36, 1.18, fz(-0.36), 0.5, 0.12, -0.12, -0.12, 0, light); // mechón largo junto al ojo
    // arete de cruz (plata) en la oreja izquierda
    const silver = new THREE.MeshStandardMaterial({ color: '#d7dbe0', metalness: 0.9, roughness: 0.25 });
    const cross = new THREE.Group(); cross.position.set(-0.66, 0.36, 0.05);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), silver); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.18), silver); b2.position.y = 0.06; cross.add(b1, b2); add(cross);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 12), silver); hoop.position.set(-0.66, 0.53, 0.05); hoop.rotation.y = PI / 2; add(hoop);
  } else if (style === 'lacio') {
    // largo y liso hasta media espalda, raya al lado, con moño negro
    cap(1.8, 0.66);
    ring(30, 1.2, 1.55, 1.85, 0.17, 0.12, 0.85);
    // mechones delanteros que caen sobre los hombros
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) strand(sx * (0.6 + i * 0.02), 1.05, 0.28 - i * 0.12, 1.45 + rnd() * 0.25, 0.15, 0.03, sx * 0.06, 0, i % 2 ? light : main);
    // flequillo lateral en cortina
    for (let i = 0; i < 8; i++) { const x = -0.4 + i * 0.115; strand(x, 1.22, fz(x), 0.26 + Math.abs(x) * 0.5, 0.14, -0.15, x * 0.6, 0, i % 2 ? main : light); }
    // moño negro arriba a la derecha
    const bowM = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.4 }), dotM = new THREE.MeshStandardMaterial({ color: '#f2f2f2' });
    const bow = new THREE.Group(); bow.position.set(0.32, 1.3, -0.05); bow.rotation.set(0, 0.3, -0.35);
    for (const sx of [-1, 1]) { const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 12), bowM); lobe.rotation.z = sx * PI / 2; lobe.position.x = sx * 0.17; lobe.scale.z = 0.6; bow.add(lobe); for (const dy of [-0.05, 0.05]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), dotM); d.position.set(sx * 0.22, dy, 0.07); bow.add(d); } }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bowM); knot.scale.set(1, 1.1, 0.8); bow.add(knot);
    add(bow);
  } else if (style === 'chongo') {
    // chongo alto despeinado, flequillo de lado y mechones sueltos ondulados
    cap(0.75, 0.66);
    ring(28, 1.2, 0.72, 0.88, 0.17, 0.1, 0.95, [dark, main]);
    const bun = new THREE.Group(); bun.position.set(0, 1.42, -0.18);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), main); core.scale.set(1, 0.85, 1); bun.add(core);
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20, PI * (1.2 + rnd() * 0.6)), i % 2 ? light : main); t.rotation.set(rnd() * PI, rnd() * PI, rnd() * PI); bun.add(t); }
    bun.children.forEach((m) => (m.castShadow = !ghost)); g.add(bun);
    for (let i = 0; i < 6; i++) { const a = rnd() * PI * 2; strand(Math.sin(a) * 0.15, 1.6, -0.18 + Math.cos(a) * 0.15, 0.2 + rnd() * 0.12, 0.07, PI - 1.2, 0, a, light); }
    // flequillo barrido
    for (let i = 0; i < 9; i++) { const x = 0.45 - i * 0.11; strand(x, 1.22, fz(x), 0.27 + rnd() * 0.06, 0.15, -0.16, -0.4 - rnd() * 0.1, 0, i % 2 ? main : light); }
    // mechones sueltos ondulados junto a la cara
    for (const sx of [-1, 1]) {
      let y = 0.98; const x = sx * 0.6;
      for (let k = 0; k < 3; k++) { const len = 0.36; strand(x + sx * (k % 2 ? 0.06 : 0), y, 0.36, len, 0.11, -0.05, sx * (k % 2 ? 0.22 : -0.22), 0, k % 2 ? light : main); y -= len * 0.9; }
    }
  } else if (style === 'coletas') {
    // flequillo recto, dos coletas altas con rizos largos y moños azules
    cap(0.7, 0.66);
    ring(28, 1.2, 0.7, 0.85, 0.17, 0.12, 0.95, [main, light]);
    for (let i = 0; i < 12; i++) { const x = -0.55 + i * 0.1; strand(x, 1.22, fz(x), 0.3, 0.11, -0.15, 0, 0, i % 2 ? main : light); }
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) strand(sx * 0.6, 1.05, 0.3 - i * 0.05, 0.55 + i * 0.05, 0.07, 0.05, sx * 0.05, 0, light);
    const ribbon = new THREE.MeshStandardMaterial({ color: '#4f7fd9', roughness: 0.4 });
    for (const sx of [-1, 1]) {
      const root = new THREE.Vector3(sx * 0.62, 1.1, -0.15);
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), ribbon); tie.position.copy(root); tie.scale.set(1.1, 0.8, 1.3); add(tie);
      for (const dz of [-1, 1]) { const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), ribbon); lobe.rotation.x = dz * PI / 2; lobe.position.set(root.x + sx * 0.05, root.y + 0.08, root.z + dz * 0.14); lobe.scale.x = 0.6; add(lobe); }
      // rizo largo: espiral de bucles que bajan y se abren hacia fuera
      for (let k = 0; k < 14; k++) {
        const t = k / 13, y = root.y - 0.12 - t * 1.75, rad = 0.17 + t * 0.07;
        const ang = k * 1.25;
        const cx = root.x + sx * (0.12 + t * 0.32), cz = root.z - 0.05;
        const loop = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.09, 10, 18), k % 2 ? light : main);
        loop.position.set(cx + Math.cos(ang) * 0.04, y, cz + Math.sin(ang) * 0.04); loop.rotation.set(PI / 2 + 0.3 * Math.sin(ang), ang, 0); add(loop);
      }
    }
  }
  return g;
}
