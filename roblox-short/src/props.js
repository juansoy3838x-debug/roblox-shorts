// Utilidades de escenario de mayor calidad: texturas procedurales (madera, baldosas, papel tapiz, alfombras)
// y paredes con huecos para puertas/ventanas, zócalos y marcos. Todo con Canvas 2D, sin archivos externos.
import * as THREE from 'three';
import { mulberry32 } from './config.js';

export const BOX = new THREE.BoxGeometry(1, 1, 1);
const PI = Math.PI;

export function canvasTex(w, h, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Material con textura repetida `rx` x `ry` veces (la imagen se comparte). */
export function texMat(tex, rx, ry, extra = {}) {
  const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, ...extra });
}

export function box(parent, mat, sx, sy, sz, x, y, z, opt = {}) {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = opt.cast !== false; m.receiveShadow = true;
  parent.add(m);
  if (opt.label) { m.userData.solid = opt.label; opt.colliders.push(m); }
  return m;
}

// ------------------------------------------------------------------ texturas
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

/** Tablones de madera (1 repetición = 1.6 m). */
export function woodTex(base = '#9a6a42', seed = 1) {
  const rnd = mulberry32(seed);
  return canvasTex(512, 512, (g, w, h) => {
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * 300;
      while (x < w) {
        const len = 180 + rnd() * 220, k = 0.82 + rnd() * 0.3;
        g.fillStyle = shade(base, k); g.fillRect(x, r * rh, len, rh);
        // vetas
        g.strokeStyle = shade(base, k * 0.8); g.lineWidth = 1.2; g.globalAlpha = 0.55;
        for (let i = 0; i < 5; i++) {
          const y = r * rh + 6 + rnd() * (rh - 12);
          g.beginPath(); g.moveTo(x, y);
          g.bezierCurveTo(x + len * 0.3, y + (rnd() - 0.5) * 8, x + len * 0.6, y + (rnd() - 0.5) * 8, x + len, y + (rnd() - 0.5) * 6);
          g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = shade(base, 0.45); g.fillRect(x, r * rh, 2, rh);
        x += len;
      }
      g.fillStyle = shade(base, 0.42); g.fillRect(0, r * rh, w, 2);
    }
  }, { repeat: true });
}

/** Baldosas en damero con junta (1 repetición = 4 baldosas). */
export function checkerTex(a = '#e9e4d8', b = '#9c8f7a') {
  return canvasTex(256, 256, (g, w) => {
    const n = 2, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * s, j * s, s, s);
      const gr = g.createLinearGradient(i * s, j * s, (i + 1) * s, (j + 1) * s);
      gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.06)');
      g.fillStyle = gr; g.fillRect(i * s, j * s, s, s);
    }
    g.strokeStyle = '#6d665c'; g.lineWidth = 4;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, { repeat: true });
}

/** Azulejo tipo metro (salpicadero de cocina). */
export function subwayTex(col = '#f2f1ec') {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9c6bd'; g.fillRect(0, 0, w, h);
    const rh = h / 8, cw = w / 2;
    for (let r = 0; r < 8; r++) for (let c = -1; c < 3; c++) {
      const x = c * cw + (r % 2) * cw / 2;
      g.fillStyle = col; g.fillRect(x + 2, r * rh + 2, cw - 4, rh - 4);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 4, r * rh + 4, cw - 8, 4);
    }
  }, { repeat: true });
}

/** Papel tapiz: rayas, rombos o estrellas sobre un color base. */
export function wallpaperTex(base, accent, kind = 'stripes') {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.strokeStyle = accent;
    if (kind === 'stripes') {
      for (let x = 0; x < w; x += 64) { g.globalAlpha = 0.5; g.fillRect(x, 0, 22, h); g.globalAlpha = 0.25; g.fillRect(x + 30, 0, 4, h); }
    } else if (kind === 'diamonds') {
      g.globalAlpha = 0.45; g.lineWidth = 2;
      for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
        g.beginPath(); g.moveTo(x + 32, y + 8); g.lineTo(x + 52, y + 32); g.lineTo(x + 32, y + 56); g.lineTo(x + 12, y + 32); g.closePath(); g.stroke();
        g.beginPath(); g.arc(x + 32, y + 32, 4, 0, PI * 2); g.fill();
      }
    } else if (kind === 'stars') {
      g.globalAlpha = 0.55;
      const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
      for (const [x, y, r] of [[40, 40, 14], [170, 70, 10], [100, 150, 16], [220, 200, 12], [30, 210, 9], [200, 140, 7]]) star(x, y, r);
    }
    g.globalAlpha = 1;
    // ligera textura de papel
    const rnd = mulberry32(7);
    g.fillStyle = 'rgba(0,0,0,0.035)';
    for (let i = 0; i < 400; i++) g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }, { repeat: true });
}

/** Alfombra rectangular con borde y patrón. */
export function rugTex(base, border, accent) {
  return canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = border; g.fillRect(0, 0, w, h);
    g.fillStyle = base; g.fillRect(28, 28, w - 56, h - 56);
    g.strokeStyle = accent; g.lineWidth = 6; g.strokeRect(46, 46, w - 92, h - 92);
    g.fillStyle = accent; g.globalAlpha = 0.7;
    for (let y = 90; y < h - 80; y += 56) for (let x = 90; x < w - 80; x += 56) {
      g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
  });
}

// ------------------------------------------------------------------ paredes
/**
 * Pared recta con huecos. axis 'x' = la pared corre a lo largo de X en z = fixed; 'z' = a lo largo de Z en x = fixed.
 * matPos / matNeg: funciones (ancho, alto) -> material para la cara del lado + y del lado - del eje perpendicular.
 * openings: [{ a, b, y0, y1 }] en coordenadas a lo largo de la pared. y0 = 0 => puerta.
 */
export function wall(scene, axis, fixed, from, to, { H = 2.9, T = 0.15, matPos, matNeg, openings = [], colliders, trim = '#f3efe6', base = 0.12 }) {
  const edge = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.5 });
  const seg = (a, b, y0, y1) => {
    const len = b - a, hh = y1 - y0; if (len <= 0.001 || hh <= 0.001) return;
    const mp = matPos(len, hh), mn = matNeg(len, hh);
    const mats = axis === 'x' ? [edge, edge, edge, edge, mp, mn] : [mp, mn, edge, edge, edge, edge];
    const m = new THREE.Mesh(BOX, mats);
    const c = (a + b) / 2;
    if (axis === 'x') { m.scale.set(len, hh, T); m.position.set(c, y0 + hh / 2, fixed); }
    else { m.scale.set(T, hh, len); m.position.set(fixed, y0 + hh / 2, c); }
    m.castShadow = m.receiveShadow = true;
    m.userData.solid = 'pared'; colliders.push(m);
    scene.add(m);
  };
  const ops = [...openings].sort((p, q) => p.a - q.a);
  let cur = from;
  for (const o of ops) {
    seg(cur, o.a, 0, H);
    seg(o.a, o.b, 0, o.y0);
    seg(o.a, o.b, o.y1, H);
    // marco
    const fw = 0.08, depth = T + 0.04;
    const put = (a, b, y0, y1) => {
      const m = new THREE.Mesh(BOX, trimMat); const c = (a + b) / 2, hh = y1 - y0;
      if (axis === 'x') { m.scale.set(b - a, hh, depth); m.position.set(c, y0 + hh / 2, fixed); }
      else { m.scale.set(depth, hh, b - a); m.position.set(fixed, y0 + hh / 2, c); }
      m.castShadow = true; m.receiveShadow = true; scene.add(m);
    };
    put(o.a - fw, o.a, o.y0, o.y1 + fw); put(o.b, o.b + fw, o.y0, o.y1 + fw); put(o.a - fw, o.b + fw, o.y1, o.y1 + fw);
    if (o.y0 > 0) put(o.a - fw, o.b + fw, o.y0 - 0.05, o.y0); // alféizar
    cur = o.b;
  }
  seg(cur, to, 0, H);
  // zócalos a ambos lados (interrumpidos en las puertas)
  const doors = ops.filter((o) => o.y0 === 0);
  const spans = [];
  let s0 = from;
  for (const d of doors) { spans.push([s0, d.a]); s0 = d.b; }
  spans.push([s0, to]);
  for (const [a, b] of spans) {
    if (b - a < 0.01) continue;
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(BOX, trimMat); const c = (a + b) / 2, off = side * (T / 2 + 0.015);
      if (axis === 'x') { m.scale.set(b - a, base, 0.03); m.position.set(c, base / 2, fixed + off); }
      else { m.scale.set(0.03, base, b - a); m.position.set(fixed + off, base / 2, c); }
      m.receiveShadow = true; scene.add(m);
    }
  }
}

/** Cuadro con marco y una ilustración simple. */
export function frame(scene, x, y, z, ry, w, h, draw, frameCol = '#5a3b22') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  box(g, new THREE.MeshStandardMaterial({ color: frameCol, roughness: 0.5 }), w + 0.08, h + 0.08, 0.04, 0, 0, 0);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(256, Math.round(256 * h / w), draw), roughness: 0.6 }));
  pic.position.z = 0.022; g.add(pic);
  return g;
}

/** Cortinas a ambos lados de una ventana (pliegues con cajas). */
export function curtains(scene, x, y, z, ry, width, height, color) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const m1 = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  const m2 = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), roughness: 0.95 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    box(g, i % 2 ? m1 : m2, 0.1, height, 0.07 + (i % 2) * 0.03, s * (width / 2 + 0.05 + i * 0.09), 0, 0.02 * (i % 2));
  }
  box(g, new THREE.MeshStandardMaterial({ color: '#3b3b3b', metalness: 0.6, roughness: 0.4 }), width + 1.0, 0.04, 0.04, 0, height / 2 + 0.06, 0);
  return g;
}

/** Lámpara de mesa con pantalla y luz puntual (devuelve la luz y la pantalla). */
export function tableLamp(scene, x, y, z, color = '#f2e3c4') {
  box(scene, new THREE.MeshStandardMaterial({ color: '#8a6d4b', roughness: 0.4, metalness: 0.2 }), 0.16, 0.05, 0.16, x, y + 0.025, z);
  box(scene, new THREE.MeshStandardMaterial({ color: '#8a6d4b', roughness: 0.4, metalness: 0.2 }), 0.04, 0.28, 0.04, x, y + 0.17, z);
  const shadeMat = new THREE.MeshStandardMaterial({ color, emissive: '#ffcf8a', emissiveIntensity: 0, roughness: 0.9, side: THREE.DoubleSide });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.2, 20, 1, true), shadeMat);
  sh.position.set(x, y + 0.38, z); sh.castShadow = false; scene.add(sh);
  const light = new THREE.PointLight('#ffc98a', 0, 6, 1.4); light.position.set(x, y + 0.36, z);
  light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.002;
  scene.add(light);
  return { light, shadeMat };
}
