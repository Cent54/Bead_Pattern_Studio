import { launch } from './cdp.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [ROOT, OUT, ONLYS = ''] = process.argv.slice(2), ONLY = ONLYS.split(',').filter(Boolean);
const survey = JSON.parse(fs.readFileSync(new URL('./survey.json', import.meta.url)));
const R0 = 31.4, pool = survey.filter((r) => Math.abs(r.Rc / R0 - 1) < 0.082).map((r) => r.id);
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const shuffle = (a, s) => { const r = rng(s), b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = (ids) => ids.filter((i) => pool.includes(i));
const SETS = [
  { name: 'oak-geometric', floor: 'oak', core: '#d3bf9a', light: 38, seed: 11, ids: pick(['aztec', 'chevron', 'greek', 'friendship', 'squares', 'waves', 'checker', 'tartan', 'houndstooth', 'gingham', 'herring', 'mosaic', 'kaleido', 'honey']) },
  { name: 'walnut-engines', floor: 'walnut', core: '#d9cdb8', light: 30, seed: 12, sun: 2.8, ids: pick(['wfcmaze', 'wfckilim', 'coral', 'leopardrd', 'truchet', 'celtic', 'marbled', 'swirls', 'quilt', 'paintedtile', 'maze', 'automaton']) },
  { name: 'concrete-motifs', floor: 'concrete', core: '#e4dccb', light: 45, seed: 13, ids: pick(['moons', 'clovers', 'spooky', 'paws', 'mushrooms', 'evileye', 'snow', 'sparkle', 'camo', 'leopard', 'rainbowfade', 'lattice']) },
  { name: 'tile-ancient', floor: 'tiles', core: '#c9a77c', light: 28, seed: 14, ids: pick(['sampler', 'temple', 'keycross', 'fireleaf', 'baltic', 'kilim', 'andes', 'ndebele', 'piano', 'symtiles', 'charms', 'shards']) },
  { name: 'linen-mixed', floor: 'linen', core: '#d6c7a8', light: 40, seed: 15, ids: shuffle(pool, 15).slice(0, 14) },
  { name: 'oak-mixed-long', floor: 'oak', core: '#bfa57c', light: 52, seed: 16, ids: shuffle(pool, 99).slice(0, 17) },
];
const VIEWS = [
  { n: 'three-quarter', az: 24, el: 30, fit: 0.88 },
  { n: 'low-angle', az: 14, el: 9, fit: 0.9 },
  { n: 'top-down', az: 0, el: 80, fit: 0.9 },
  { n: 'close-left', az: 38, el: 24, focus: (n) => [0, Math.min(4, n - 1)], fit: 0.92 },
  { n: 'close-right', az: -34, el: 20, focus: (n) => [Math.max(0, n - 5), n - 1], fit: 0.92 },
];
const srv = spawn('python', ['-m', 'http.server', '8776', '--directory', ROOT], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await launch(9336, 'http://127.0.0.1:8776/index.html', 1000, 800);
fs.mkdirSync(OUT, { recursive: true });
try {
  await b.ev(`document.querySelector('[data-tab=designs]').click()`);
  await new Promise((r) => setTimeout(r, 3000));
  await b.ev(fs.readFileSync(new URL('./tube-page.js', import.meta.url), 'utf8'));
  const need = [...new Set(SETS.filter((s) => !ONLY.length || ONLY.includes(s.name)).flatMap((s) => s.ids))];
  console.log('bands to grab', need.length);
  for (const id of need) await b.ev(`window.__T.grab(${JSON.stringify(id)})`);
  for (const s of SETS) {
    if (ONLY.length && !ONLY.includes(s.name)) continue;
    const ids = shuffle(s.ids, s.seed);
    const info = await b.ev(`JSON.stringify(window.__T.compose(${JSON.stringify(ids)},${JSON.stringify({ floor: s.floor, core: s.core, light: s.light, seed: s.seed, sun: s.sun })}))`);
    console.log(s.name, ids.length, 'designs', info, ids.join(','));
    for (const vw of VIEWS) {
      const o = { W: 2400, H: 1350, outW: 1600, outH: 900, az: vw.az, el: vw.el, fit: vw.fit, focus: vw.focus ? vw.focus(ids.length) : null };
      const url = await b.ev(`window.__T.shot(${JSON.stringify(o)})`);
      const f = `${OUT}/tube-${s.name}-${vw.n}.jpg`;
      fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
      console.log('  ', f.split('/').pop(), fs.statSync(f).size);
    }
  }
} catch (e) { console.log('ERR', e.message); } finally { console.log(b.logs.join('\n')); b.close(); srv.kill(); }
