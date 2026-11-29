#!/usr/bin/env node
// Render fotograma a fotograma (60 FPS, 1080x1920) -> PNG numerados.
// Uso:
//   node render.js --story llamada       historia a renderizar (pueblo por defecto)
//   node render.js --start 0 --end 120   solo un rango de fotogramas
//   node render.js --every 30            1 de cada 30 fotogramas (prueba rápida)
//   node render.js --check               solo informe del camera check (sin PNG)
//   node render.js --mux                 al terminar, une PNG + narración en un .mp4 (ffmpeg)
//   node render.js --mux --sfx           ...y mezcla los efectos de sonido de la historia (--boom = --sfx)
//   node render.js --mux-only --sfx      solo vuelve a unir los PNG ya renderizados con el audio
//   node render.js --gpu                 usa la GPU (por defecto: SwiftShader, más lento pero estable)
//   node render.js --serve               visor interactivo en http://localhost:8123/?story=...
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };

const STORY = opt('story', 'pueblo');
const OUT = path.resolve(ROOT, opt('out', STORY === 'pueblo' ? 'frames' : `frames_${STORY}`));
const VIDEO = path.join(ROOT, opt('video', STORY === 'pueblo' ? 'video.mp4' : `video_${STORY}.mp4`));
const PORT = Number(opt('port', flag('serve') ? 8123 : 0));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary' };
function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, url === '/' ? 'index.html' : url);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

// Efectos de sonido sintetizados con ffmpeg (sin archivos externos)
const SFX = {
  boom: () => ({ d: 1.6, expr: '0.9*sin(2*PI*(48-20*t)*t)*exp(-3.2*t)' }),
  knock: (s) => {
    const hits = (s.offs || [0, 0.17, 0.34, 0.6]).map((o) => `gte(t,${o})*(sin(2*PI*82*(t-${o}))*exp(-30*(t-${o}))+0.5*(random(0)*2-1)*exp(-70*(t-${o})))`);
    return { d: Math.max(...(s.offs || [0.6])) + 0.5, expr: `0.9*(${hits.join('+')})` };
  },
  buzz: (s) => ({ d: s.d || 1, expr: '0.35*sin(2*PI*165*t)*pow(sin(2*PI*31*t),2)*lt(mod(t,0.55),0.38)' }),
  drone: (s) => ({ d: s.d || 3, expr: `0.28*(sin(2*PI*55*t)+sin(2*PI*58.3*t)+0.5*sin(2*PI*110.7*t))*min(1,t/1.2)*min(1,(${s.d || 3}-t)/0.4)` }),
};

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
if (flag('serve')) {
  console.log(`Visor interactivo: ${base}/?story=${STORY}   (Ctrl+C para salir)`);
} else {
  const browser = await puppeteer.launch({
    headless: true,
    args: flag('gpu')
      ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    protocolTimeout: 0,
  });
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.error('[página]', m.text()); });
  page.on('pageerror', (e) => console.error('[página]', e.message));
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(`${base}/index.html?render&story=${STORY}${flag('nocaps') ? '&nocaps' : ''}`, { waitUntil: 'load' });
  await page.waitForFunction('window.ready === true', { timeout: 120000 });
  const { total, fps, audio, sfx } = await page.evaluate(() => ({
    total: window.director.totalFrames, fps: window.CONFIG.FPS,
    audio: window.director.story.audio, sfx: window.director.sfx,
  }));

  if (flag('check')) {
    const step = Number(opt('step', 2));
    console.log(`Camera check (${STORY}) sobre ${total} fotogramas (cada ${step})...`);
    const rep = await page.evaluate((s) => window.director.checkSequence(s), step);
    console.table(rep.map((r) => ({ plano: r.shot, palabra: r.word, inicio_s: r.start, muestras: r.frames, dentro: r.inside, tapada: r.occluded, corregida: r.corrected, detalle: r.examples })));
    const bad = rep.filter((r) => r.inside || r.occluded);
    console.log(bad.length ? `⚠ ${bad.length} plano(s) con problemas (se corrigen automáticamente al renderizar).` : '✔ Ninguna cámara dentro de paredes ni detrás de gigantes.');
  } else {
    fs.mkdirSync(OUT, { recursive: true });
    const start = Number(opt('start', 0));
    const end = Math.min(Number(opt('end', total - 1)), total - 1);
    const every = Number(opt('every', 1));
    console.log(`Renderizando ${STORY}: fotogramas ${start}..${end} (de ${total}, ${fps} FPS) en ${OUT}`);
    const t0 = Date.now();
    let n = 0, warnings = 0;
    // --frames 10,200,450: solo esos fotogramas (para hojas de contactos)
    const list = opt('frames') ? opt('frames').split(',').map(Number) : null;
    const queue = list || [];
    if (!list) for (let f = start; f <= end; f += every) queue.push(f);
    for (const f of flag('mux-only') ? [] : queue) {
      const { info, data } = await page.evaluate((i) => window.renderFramePNG(i), f);
      fs.writeFileSync(path.join(OUT, `frame_${String(f).padStart(5, '0')}.png`), Buffer.from(data, 'base64'));
      if (!info.check.ok) {
        warnings++;
        if (warnings <= 20) console.warn(`  f${f} plano ${info.shot}: ${info.check.inside ? 'dentro de ' + info.check.inside : 'tapada por ' + info.check.occluder}${info.check.corrected ? ' -> corregida' : ' -> SIN corrección'}`);
      }
      n++;
      if (n % 30 === 0 || f === end) {
        const el = (Date.now() - t0) / 1000;
        const left = (((end - f) / every) * el) / n;
        process.stdout.write(`\r  ${f}/${end}  ${(n / el).toFixed(2)} fps  ~${Math.ceil(left / 60)} min restantes   `);
      }
    }
    console.log(`\nListo: ${n} PNG en ${((Date.now() - t0) / 1000).toFixed(0)} s. Avisos de cámara: ${warnings}.`);

    if (flag('mux') || flag('mux-only')) {
      const ffArgs = ['-y', '-framerate', String(fps), '-start_number', String(start), '-i', path.join(OUT, 'frame_%05d.png'), '-i', path.join(ROOT, audio)];
      let map = ['-map', '0:v', '-map', '1:a'];
      const effects = flag('sfx') || flag('boom') ? sfx : [];
      if (effects.length) {
        const chains = [];
        effects.forEach((s, i) => {
          const { d, expr } = SFX[s.type](s);
          ffArgs.push('-f', 'lavfi', '-i', `aevalsrc='${expr}':s=44100:d=${d}`);
          const ms = Math.round(s.t * 1000);
          chains.push(`[${i + 2}:a]aformat=channel_layouts=stereo,volume=${s.gain ?? 1},adelay=${ms}|${ms}[s${i}]`);
        });
        const mix = `[1:a]aformat=channel_layouts=stereo[n];${chains.join(';')};[n]${effects.map((_, i) => `[s${i}]`).join('')}amix=inputs=${effects.length + 1}:duration=first:normalize=0,alimiter=limit=0.89:level=0,volume=0.85[a]`;
        ffArgs.push('-filter_complex', mix);
        map = ['-map', '0:v', '-map', '[a]'];
      }
      ffArgs.push(...map, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'slow', '-c:a', 'aac', '-b:a', '192k', '-shortest', VIDEO);
      const r = spawnSync('ffmpeg', ffArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
      console.log(r.status === 0 ? `Video: ${VIDEO}` : `ffmpeg falló:\n${r.stderr.toString().slice(-1500)}`);
    }
  }
  await browser.close();
  server.close();
}
