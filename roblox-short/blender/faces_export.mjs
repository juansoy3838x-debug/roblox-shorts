// Exporta las caras (fondo transparente, 1024 px) desde src/faces.js usando el visor local.
import puppeteer from 'puppeteer';
import fs from 'fs';
const out = new URL('./faces/', import.meta.url);
const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.goto('http://localhost:8123/?story=llave', { waitUntil: 'domcontentloaded' });
const data = await page.evaluate(async () => {
  let src = await (await fetch('/src/faces.js')).text();
  src = src.replace("canvas.width = canvas.height = SIZE;", "canvas.width = canvas.height = SIZE * 4;")
           .replace("drawFace(canvas.getContext('2d'), skin, expr, blink, opts);", "const c2 = canvas.getContext('2d'); c2.scale(4, 4); drawFace(c2, skin, expr, blink, opts);");
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const F = await import(url);
  const res = {};
  for (const e of ['classic', 'neutral', 'scared', 'smile', 'sad', 'sleepy', 'angry', 'determined', 'strain'])
    for (const b of [0, 1]) res[`${e}_${b}`] = F.getFaceTexture('rgba(0,0,0,0)', e, !!b).image.toDataURL('image/png');
  // ojos en espiral (hipnotizado) con sonrisa boba
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'); g.scale(4, 4);
  const spiral = (x, y, col) => { g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < Math.PI * 7; a += 0.08) { const r = 1 + a * 1.25; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); };
  g.fillStyle = '#fff'; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 108, 32, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 4; g.stroke(); }
  spiral(88, 108, '#7a2bd6'); spiral(168, 108, '#e0338a');
  g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(92, 168); g.quadraticCurveTo(128, 205, 168, 165); g.stroke(); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(128, 182, 14, 10, 0, 0, 7); g.fill();
  res['spiral_0'] = res['spiral_1'] = cv.toDataURL('image/png');
  // sonrisa malvada (ceja en V + sonrisa ancha)
  const c3 = document.createElement('canvas'); c3.width = c3.height = 1024; const h = c3.getContext('2d'); h.scale(4, 4);
  h.fillStyle = '#111'; for (const x of [92, 164]) { h.beginPath(); h.ellipse(x, 112, 12, 18, 0, 0, 7); h.fill(); }
  h.strokeStyle = '#111'; h.lineWidth = 8; h.lineCap = 'round'; h.beginPath(); h.moveTo(70, 78); h.lineTo(112, 94); h.moveTo(186, 78); h.lineTo(144, 94); h.stroke();
  h.lineWidth = 7; h.beginPath(); h.moveTo(78, 160); h.quadraticCurveTo(128, 210, 182, 152); h.stroke();
  res['evil_0'] = res['evil_1'] = c3.toDataURL('image/png');
  return res;
});
for (const [k, v] of Object.entries(data)) fs.writeFileSync(new URL(k + '.png', out), Buffer.from(v.split(',')[1], 'base64'));
console.log(Object.keys(data).length, 'caras');
await browser.close();
