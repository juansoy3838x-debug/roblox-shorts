#!/usr/bin/env node
// Foto de estudio del avatar R6:  node photo.js  ->  foto_avatar.png y foto_poses.png
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[página]', e.message));
const jobs = process.argv[2] === 'hair' ? [['studio.html?mode=hair', 'foto_pelo.png']] : [['studio.html', 'foto_avatar.png'], ['studio.html?mode=line', 'foto_poses.png']];
for (const [url, out] of jobs) {
  await page.goto(`${base}/${url}`, { waitUntil: 'load' });
  await page.waitForFunction('window.ready === true', { timeout: 60000 });
  const data = await page.evaluate(() => window.snapshot());
  fs.writeFileSync(path.join(ROOT, out), Buffer.from(data, 'base64'));
  console.log('Guardada', out);
}
await browser.close();
server.close();
