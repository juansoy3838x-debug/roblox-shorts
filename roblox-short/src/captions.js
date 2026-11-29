// Subtítulos estilo Shorts dibujados en Canvas 2D y pintados encima del render final (capa HUD).
//   mode 'word': una palabra a la vez, grande, con un "pop" al aparecer.
//   mode 'line': la frase completa (con salto de línea automático).
import * as THREE from 'three';
import { CONFIG } from './config.js';

const W = CONFIG.WIDTH, H = 420;

export class Captions {
  /**
   * @param {{t0:number, t1:number, text:string, color?:string}[]} lines
   * @param {{mode?:'word'|'line', size?:number, y?:number}} style  y = altura desde abajo (0..1)
   */
  constructor(lines, style = {}) {
    this.lines = lines;
    this.style = { mode: 'line', size: 74, y: 0.37, ...style };
    this.canvas = document.createElement('canvas');
    this.canvas.width = W; this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(0, CONFIG.WIDTH, CONFIG.HEIGHT, 0, -1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, depthTest: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    this.mesh.position.set(CONFIG.WIDTH / 2, CONFIG.HEIGHT * this.style.y, 0);
    this.scene.add(this.mesh);
    this.current = null;
  }

  _wrap(text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (this.ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  _draw(entry, k) {
    const g = this.ctx;
    g.clearRect(0, 0, W, H);
    if (!entry) return;
    const size = this.style.size;
    g.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const lines = this.style.mode === 'word' ? [entry.text] : this._wrap(entry.text, W - 140);
    // en modo palabra, una palabra muy larga se encoge para caber
    if (this.style.mode === 'word') {
      const wdt = g.measureText(entry.text).width;
      if (wdt > W - 100) g.font = `900 ${Math.floor((size * (W - 100)) / wdt)}px "Arial Black", Arial, sans-serif`;
    }
    const lh = size * 1.24, y0 = H / 2 - ((lines.length - 1) * lh) / 2;
    const e = Math.min(1, k);
    const s = this.style.mode === 'word' ? 0.72 + 0.28 * (1 - Math.pow(1 - e, 3)) + 0.06 * Math.sin(e * Math.PI) : 0.85 + 0.15 * e;
    g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2, -H / 2);
    lines.forEach((l, i) => {
      const y = y0 + i * lh;
      g.lineWidth = size * 0.2; g.strokeStyle = '#000'; g.strokeText(l, W / 2, y);
      g.fillStyle = entry.color || '#ffffff'; g.fillText(l, W / 2, y);
    });
    g.restore();
  }

  render(renderer, T) {
    // la entrada más reciente que ya empezó y sigue activa (las palabras pueden solaparse un instante)
    let entry = null;
    for (let i = this.lines.length - 1; i >= 0; i--) { const l = this.lines[i]; if (T >= l.t0) { if (T < l.t1) entry = l; break; } }
    const k = entry ? (T - entry.t0) / 0.09 : 0;
    const key = entry ? entry.t0 + entry.text + (k < 1 ? Math.floor(k * 8) : 'x') : null;
    if (key !== this.current) { this._draw(entry, k); this.tex.needsUpdate = true; this.current = key; }
    if (!entry) return;
    const prev = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(this.scene, this.cam);
    renderer.autoClear = prev;
  }
}
