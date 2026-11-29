import puppeteer from 'puppeteer';
const [,, url, T] = process.argv;
const b = await puppeteer.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.goto(url); await p.waitForFunction('window.ready === true');
console.log(await p.evaluate((T) => { const d = window.director; d.setTime(+T); const o = {}; for (const [n, c] of Object.entries(d.C)) { const h = c.headWorld(); o[n] = { vis: c.root.visible, pos: c.root.position.toArray().map(v=>+v.toFixed(2)), rotY: +c.root.rotation.y.toFixed(2), head: h.toArray().map(v=>+v.toFixed(2)) }; } o.cam = d.camera.position.toArray().map(v=>+v.toFixed(2)); return JSON.stringify(o); }, T));
await b.close();
