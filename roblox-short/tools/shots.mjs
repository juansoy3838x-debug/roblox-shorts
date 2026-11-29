const s = (await import(`../src/stories/${process.argv[2]}.js`)).default;
const sh = s.shots; const fr = [];
sh.forEach((x, i) => { const e = i + 1 < sh.length ? sh[i + 1].t : s.duration; fr.push(Math.round(((x.t + e) / 2) * 60)); console.error(i + 1, x.t.toFixed(2), x.word); });
console.log(fr.join(','));
