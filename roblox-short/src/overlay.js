// Capa de motion graphics vectoriales (Canvas 2D + Path2D con datos de path SVG), pintada encima del render final.
// Determinista: cada fotograma se dibuja solo a partir del tiempo T. La historia aporta `overlay(g, T, kit)` y
// devuelve true si dibujó algo en ese instante.
import * as THREE from 'three';
import { CONFIG } from './config.js';

const SVGNS = 'http://www.w3.org/2000/svg';
let svgHost = null;
const LEN = new Map();

/** Longitud y muestreo de un path SVG (para trazos que se dibujan con dasharray/dashoffset). */
function pathInfo(d) {
  if (LEN.has(d)) return LEN.get(d);
  if (!svgHost) { svgHost = document.createElementNS(SVGNS, 'svg'); svgHost.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); document.body.appendChild(svgHost); }
  const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); svgHost.appendChild(p);
  const info = { len: p.getTotalLength(), el: p, p2d: new Path2D(d) };
  LEN.set(d, info);
  return info;
}

export const ease = {
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  /** muelle amortiguado: llega a 1 con un pequeño rebote */
  spring: (t) => (t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t)),
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const kit = {
  ease, clamp,
  /** progreso 0..1 entre t0 y t1 */
  prog: (T, t0, t1) => clamp((T - t0) / (t1 - t0)),
  /** dibuja un path SVG con progreso p (0..1) — stroke-dasharray = largo, dashoffset largo→0 */
  drawPath(g, d, p, { color = '#fff', width = 6, alpha = 1 } = {}) {
    if (p <= 0) return;
    const { len, p2d } = pathInfo(d);
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
    g.setLineDash([len, len]); g.lineDashOffset = len * (1 - clamp(p));
    g.stroke(p2d); g.restore();
  },
  fillPath(g, d, color, alpha = 1) { const { p2d } = pathInfo(d); g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.fill(p2d); g.restore(); },
  /** puntos equiespaciados a lo largo de un path */
  samples(d, n) { const { len, el } = pathInfo(d); const out = []; for (let i = 0; i < n; i++) { const q = el.getPointAtLength((len * i) / n); out.push([q.x, q.y]); } return out; },
  roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
  /** número con separador de miles (dígitos de ancho fijo) */
  fmt: (n) => new Intl.NumberFormat('es-ES').format(Math.round(n)),
};

export class Overlay {
  constructor(draw) {
    this.draw = draw;
    this.canvas = document.createElement('canvas');
    this.canvas.width = CONFIG.WIDTH; this.canvas.height = CONFIG.HEIGHT;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(0, CONFIG.WIDTH, CONFIG.HEIGHT, 0, -1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, depthTest: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.WIDTH, CONFIG.HEIGHT), mat); m.position.set(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2, 0);
    this.scene.add(m);
  }
  render(renderer, T) {
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.globalAlpha = 1;
    if (!this.draw(g, T, kit)) return;
    this.tex.needsUpdate = true;
    const prev = renderer.autoClear; renderer.autoClear = false;
    renderer.render(this.scene, this.cam);
    renderer.autoClear = prev;
  }
}
