// Vista previa de un modelo .glb: lista sus animaciones, medidas y materiales, y saca una hoja con varias poses y ángulos.
//   node tools/preview_glb.mjs models/x.glb salida.png
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [rel, outPng] = process.argv.slice(2);
const PAGE = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{ "imports": { "three": "/node_modules/three/build/three.module.js", "three/addons/": "/node_modules/three/examples/jsm/" } }</script>
</head><body><script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const gltf = await new GLTFLoader().loadAsync('/${rel}');
const root = gltf.scene; const info = { anims: gltf.animations.map((a) => ({ name: a.name, dur: +a.duration.toFixed(2), tracks: a.tracks.length })), mats: [] };
root.traverse((o) => { if (o.isMesh) { const m = o.material; info.mats.push({ mesh: o.name, skinned: !!o.isSkinnedMesh, mat: m.name, type: m.type, color: '#' + m.color.getHexString(), map: !!m.map, emissive: m.emissive ? '#' + m.emissive.getHexString() : null, transparent: m.transparent }); o.frustumCulled = false; } });
const W = 1600, H = 900, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#c9d3db'); scene.add(new THREE.HemisphereLight('#ffffff', '#666666', 2.0)); const sun = new THREE.DirectionalLight('#ffffff', 2); sun.position.set(3, 5, 4); scene.add(sun); scene.add(root);
const mixer = new THREE.AnimationMixer(root); const clip = gltf.animations[0]; if (clip) mixer.clipAction(clip).play();
const strip = document.createElement('canvas'); strip.width = W; strip.height = H; const g = strip.getContext('2d');
const views = [[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [0, 1], [0, 2], [0.5, 3], [0.5, 1]];
const cw = W / 4, ch = H / 2;
views.forEach(([f, ang], i) => {
  mixer.setTime(clip ? f * clip.duration : 0); root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  if (i === 0) { info.size = s.toArray().map((v) => +v.toFixed(3)); info.center = c.toArray().map((v) => +v.toFixed(3)); info.min = box.min.toArray().map((v) => +v.toFixed(3)); }
  const d = Math.max(s.x, s.y, s.z) * 1.4, a = ang * Math.PI / 2;
  const cam = new THREE.PerspectiveCamera(35, cw / ch, d / 100, d * 10); cam.position.set(c.x + Math.sin(a) * d, c.y + s.y * 0.1, c.z + Math.cos(a) * d); cam.lookAt(c);
  r.setSize(cw, ch); r.render(scene, cam); g.drawImage(r.domElement, (i % 4) * cw, Math.floor(i / 4) * ch);
});
// movimiento de la cadera durante la animación (para saber si camina en su lugar)
let hips = null; root.traverse((o) => { if (!hips && o.isBone && /hips/i.test(o.name)) hips = o; });
if (hips && clip) info.hips = [0, 0.25, 0.5, 0.75, 1].map((f) => { mixer.setTime(f * clip.duration); root.updateMatrixWorld(true); return hips.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(3)); });
info.png = strip.toDataURL('image/png').split(',')[1];
window.result = info; window.done = true;
</script></body></html>`;
const MIME = { '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__p.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(PAGE); }
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.error('[página]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/__p.html`); await page.waitForFunction('window.done === true', { timeout: 60000 });
  const info = await page.evaluate(() => window.result); fs.writeFileSync(outPng, Buffer.from(info.png, 'base64')); delete info.png; console.log(JSON.stringify(info, null, 1));
} finally { await browser.close(); server.close(); }
