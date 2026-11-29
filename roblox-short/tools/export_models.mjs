// Exporta los modelos base de los personajes (R6 de bloques, cara clásica) a .glb, más una imagen de muestra.
//   node tools/export_models.mjs [carpeta_salida]
// Los personajes se construyen igual que en las animaciones (src/character.js) y se guardan con sus articulaciones
// (cuello, hombros, caderas) como nodos separados, listos para animar en Blender u otro programa.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { HAIR_LIBRARY } from '../src/hairLibrary.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'modelos_base'));

const PAGE = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{ "imports": { "three": "/node_modules/three/build/three.module.js", "three/addons/": "/node_modules/three/examples/jsm/" } }</script>
</head><body><script type="module">
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { R6Character } from '/src/character.js';
import { getFaceTexture } from '/src/faces.js';
const BASE = [
  { file: 'hombre_base', o: { name: 'hombre', height: 1.8, skin: '#e9c6a4', shirt: '#6f86a6', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#4a3426', hairStyle: 'curly' } },
  { file: 'mujer_base', o: { name: 'mujer', height: 1.7, skin: '#ecc9a8', shirt: '#a9676a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#5a3a24', hairStyle: 'long' } },
  { file: 'mujer_chongo', o: { name: 'mujer_chongo', height: 1.7, skin: '#ecc9a8', shirt: '#7d8f6a', pants: '#5a4a3a', shoes: '#3a2a22', hair: '#4a3020', hairStyle: 'bun' } },
  { file: 'base_sin_pelo', o: { name: 'base', height: 1.8, skin: '#e9c6a4', shirt: '#6f86a6', pants: '#3d4a5e', shoes: '#2a2a2a' } },
];
// peinados tipo hongo (casco liso con flequillo recto)
const HONGO = [
  { file: 'hongo_corto', o: { name: 'hongo_corto', height: 1.8, skin: '#e9c6a4', shirt: '#6f86a6', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#5a3a26', hairStyle: 'hongo' } },
  { file: 'hongo_melena', o: { name: 'hongo_melena', height: 1.7, skin: '#ecc9a8', shirt: '#a9676a', pants: '#4b4f63', shoes: '#3a2a22', hair: '#6e4a30', hairStyle: 'hongo_largo' } },
  { file: 'hongo_chongo', o: { name: 'hongo_chongo', height: 1.7, skin: '#ecc9a8', shirt: '#9fb3c4', pants: '#4b4f63', shoes: '#3a2a22', hair: '#7a5236', hairStyle: 'hongo_chongo' } },
  { file: 'hongo_copete', o: { name: 'hongo_copete', height: 1.8, skin: '#ecc9a8', shirt: '#d9b84a', pants: '#3d4a5e', shoes: '#2a2a2a', hair: '#d0662e', hairStyle: 'hongo_copete' } },
];
const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const out = { files: {}, previews: {} };
const exporter = new GLTFExporter();
async function build(list) {
  const chars = [];
  for (const m of list) {
    const c = new R6Character(m.o);
    c.mFace.map = getFaceTexture(c.skin, 'classic', false, c.opts); // cara clásica de Roblox
    const names = { cabeza: 'Cabeza', torso: 'Torso', brazoIzq: 'BrazoIzq', brazoDer: 'BrazoDer', piernaIzq: 'PiernaIzq', piernaDer: 'PiernaDer', cuello: 'Cuello', hombroIzq: 'HombroIzq', hombroDer: 'HombroDer', caderaIzq: 'CaderaIzq', caderaDer: 'CaderaDer' };
    for (const [k, v] of Object.entries(names)) if (c[k]) c[k].name = v;
    if (c.hair) c.hair.name = 'Pelo';
    c.root.name = m.file;
    out.files[m.file + '.glb'] = b64(await exporter.parseAsync(c.root, { binary: true }));
    if (m.o.hairStyle && m.o.hairStyle.startsWith('hongo')) {
      // solo el pelo, a la misma escala y altura que el personaje (encaja en base_sin_pelo.glb)
      const holder = new THREE.Group(); holder.name = 'pelo_' + m.o.hairStyle; holder.scale.setScalar(c.scale);
      const h = c.hair.clone(); h.position.y += 4; holder.add(h);
      out.files['peinados/' + m.o.hairStyle + '.glb'] = b64(await exporter.parseAsync(holder, { binary: true }));
    }
    chars.push(c);
  }
  return chars;
}
const W = 1800, H = 1000;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
function stage(chars, spacing = 1.6) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#c9d3db');
  scene.add(new THREE.HemisphereLight('#f4f1ea', '#8a8073', 1.3));
  const sun = new THREE.DirectionalLight('#fff4e2', 2.2); sun.position.set(3, 6, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); scene.add(sun);
  const back = new THREE.DirectionalLight('#dfe6ff', 0.8); back.position.set(-4, 4, -6); scene.add(back);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  chars.forEach((c, i) => { c.root.position.set((i - (chars.length - 1) / 2) * spacing, 0, 0); c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(c.root); });
  return scene;
}
const shot = (scene, pos, look, fov = 30) => { const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100); cam.position.set(...pos); cam.lookAt(...look); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png').split(',')[1]; };
// personajes base
const base = await build(BASE);
base.forEach((c, i) => (c.root.rotation.y = (i - 1.5) * -0.12));
out.previews['muestra_personajes.png'] = shot(stage(base), [0, 1.5, 9.2], [0, 0.95, 0]);
// peinados hongo: de frente, de lado (3/4) y de espaldas, de cerca
const hongo = await build(HONGO);
const sc = stage(hongo, 1.7);
out.previews['muestra_hongo_frente.png'] = shot(sc, [0, 1.75, 8.2], [0, 1.2, 0], 28);
hongo.forEach((c) => (c.root.rotation.y = -0.75));
out.previews['muestra_hongo_lado.png'] = shot(sc, [0, 1.75, 8.2], [0, 1.2, 0], 28);
hongo.forEach((c) => (c.root.rotation.y = Math.PI));
out.previews['muestra_hongo_espalda.png'] = shot(sc, [0, 1.75, 8.2], [0, 1.2, 0], 28);
// primeros planos de 3/4 (para ver bien el flequillo y los lados)
hongo.forEach((c) => (c.root.rotation.y = -0.55));
const strip = document.createElement('canvas'); strip.width = 4 * 600; strip.height = 700; const g2 = strip.getContext('2d');
renderer.setSize(600, 700);
hongo.forEach((c, i) => { const hh = c.headWorld(new THREE.Vector3()); const cam = new THREE.PerspectiveCamera(30, 600 / 700, 0.05, 50); cam.position.set(hh.x, hh.y + 0.12, hh.z + 1.9); cam.lookAt(hh.x, hh.y + 0.06, hh.z); renderer.render(sc, cam); g2.drawImage(renderer.domElement, i * 600, 0); });
out.previews['muestra_hongo_cerca.png'] = strip.toDataURL('image/png').split(',')[1];
window.result = out; window.done = true;
</script></body></html>`;

const MIME = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__export.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(PAGE); }
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'], protocolTimeout: 0 });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[página]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[página]', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/__export.html`, { waitUntil: 'load' });
  await page.waitForFunction('window.done === true', { timeout: 120000 });
  const result = await page.evaluate(() => window.result);
  fs.mkdirSync(path.join(OUT, 'peinados'), { recursive: true });
  for (const [name, data] of Object.entries({ ...result.files, ...result.previews })) fs.writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
  // peinados .glb aprobados (aisha_np queda fuera)
  for (const [k, h] of Object.entries(HAIR_LIBRARY)) fs.copyFileSync(path.join(ROOT, h.url), path.join(OUT, 'peinados', `${k}.glb`));
  console.log('Modelos guardados en', OUT);
} finally {
  await browser.close(); server.close();
}
