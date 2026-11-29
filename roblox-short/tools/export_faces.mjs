// Exporta todas las caras/expresiones de los personajes como PNG de 1024x1024, más una hoja de muestra.
//   node tools/export_faces.mjs [carpeta_salida]
//   con_piel/   la cara completa del bloque de la cabeza (como en las animaciones)
//   sin_fondo/  solo los rasgos, con fondo transparente (para poner encima de cualquier color de piel)
//   */parpadeo/ la misma cara con los ojos cerrados
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'caras'));

const PAGE = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{ "imports": { "three": "/node_modules/three/build/three.module.js" } }</script>
</head><body><script type="module">
import { drawFaceCanvas } from '/src/faces.js';
const SKIN = '#e9c6a4';
const FACES = [
  ['classic', 'clasica'], ['neutral', 'neutral'], ['smile', 'sonrisa'], ['wink', 'guino'], ['sad', 'triste'], ['cry', 'llorando'],
  ['scared', 'asustado'], ['angry', 'enojado'], ['determined', 'decidido'], ['strain', 'esfuerzo'], ['sleepy', 'dormido'], ['evil', 'malvado'], ['creepy', 'siniestra'],
];
const png = (c) => c.toDataURL('image/png').split(',')[1];
const files = {};
FACES.forEach(([code, name], i) => {
  const n = String(i + 1).padStart(2, '0') + '_' + name + '.png';
  files['con_piel/' + n] = png(drawFaceCanvas(SKIN, code, false));
  files['sin_fondo/' + n] = png(drawFaceCanvas('transparent', code, false));
  if (code !== 'creepy' && code !== 'sleepy') {
    files['con_piel/parpadeo/' + n] = png(drawFaceCanvas(SKIN, code, true));
    files['sin_fondo/parpadeo/' + n] = png(drawFaceCanvas('transparent', code, true));
  }
});
// hoja de muestra: cada cara sobre un bloque de cabeza redondeado, con su nombre
const COLS = 5, CW = 300, CH = 360, PAD = 40;
const rows = Math.ceil(FACES.length / COLS);
const sheet = document.createElement('canvas'); sheet.width = COLS * CW + PAD * 2; sheet.height = rows * CH + PAD * 2;
const g = sheet.getContext('2d'); g.fillStyle = '#d7dde2'; g.fillRect(0, 0, sheet.width, sheet.height);
FACES.forEach(([code, name], i) => {
  const x = PAD + (i % COLS) * CW + 30, y = PAD + Math.floor(i / COLS) * CH + 20, s = 240;
  g.save(); g.beginPath(); g.roundRect(x, y, s, s, 46); g.clip(); g.drawImage(drawFaceCanvas(SKIN, code, false, {}, 512), x, y, s, s); g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, s, s, 46); g.stroke();
  g.fillStyle = '#2b2f33'; g.font = '600 30px Segoe UI, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(name, x + s / 2, y + s + 46);
});
files['muestra_caras.png'] = png(sheet);
window.result = files; window.done = true;
</script></body></html>`;

const MIME = { '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__faces.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(PAGE); }
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 0 });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[página]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/__faces.html`, { waitUntil: 'load' });
  await page.waitForFunction('window.done === true', { timeout: 60000 });
  const files = await page.evaluate(() => window.result);
  for (const [rel, data] of Object.entries(files)) {
    const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.from(data, 'base64'));
  }
  console.log(Object.keys(files).length, 'imágenes guardadas en', OUT);
} finally {
  await browser.close(); server.close();
}
