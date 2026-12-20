// Collection sheets for the README: every loom-band style once, then a dozen designs from a few styles.
// node tools/showcase/sheets.mjs <site folder> <out folder> [sheet,sheet...]
import { launch } from './cdp.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [ROOT, OUT, ONLY] = process.argv.slice(2);
const srv = spawn('python', ['-m', 'http.server', '8773', '--directory', ROOT], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await launch(9333, 'http://127.0.0.1:8773/index.html', 1200, 900);
fs.mkdirSync(OUT, { recursive: true });
const SHEETS = [
  ['all-loom-band-styles', 'Twenty loom-band generators', 'tag:Loom bands'],
  ['new-engines', 'Ten more pattern engines', 'ids:glassy,topo,frosty,lifemaze,vines,quasi,rope,sandpile,hitomezashi,labyrinth'],
  ['new-geometry', 'Ten more geometry generators', 'ids:targets,starband,wavy,chevrons2,argyle,spiralband,sett,halftone,carpet,fishscales'],
  ['kenyan-african', 'Kenyan & African designs', 'tag:Kenyan & African'],
  ['maasai', 'Maasai collar blocks', 'maasai', 21, 2101],
  ['ndebele-houses', 'Ndebele houses & razor blades', 'ndebelehouse', 23, 2302],
  ['zulu', 'Zulu love letters', 'zulu', 24, 2403],
  ['folk', 'Folk embroidery', 'folk', 15, 4242],
  ['rainbow', 'Rainbow chevrons', 'rainbow', 4, 77],
  ['blossom', 'Little flowers', 'blossom', 17, 901],
  ['ojo', "God's eyes", 'ojo', 16, 3131],
  ['chain', 'Diamond & ring chains', 'chain', 10, 555],
];
try {
  for (const [file, title, style, cw, seed] of SHEETS) {
    if (ONLY && !ONLY.split(',').includes(file)) continue;
    const url = await b.ev(`(async () => {
      const gen = await import('/js/gen.js'), core = await import('/js/core.js');
      const st = ${JSON.stringify(style)}, [kind, rest] = st.includes(':') ? st.split(':') : ['lang', st];
      const docs = kind === 'tag' ? gen.RECIPES.filter((r) => r.tag === rest).map((r) => gen.recipeDoc(r.id))
        : kind === 'ids' ? rest.split(',').map((id) => gen.recipeDoc(id))
        : gen.variations(kind, rest, 12, core.paletteFrom(${cw | 0}, 8), ${seed | 0});
      return window.__beads.collectionSheet(docs, ${JSON.stringify(title)}).toDataURL('image/jpeg', 0.9);
    })()`);
    fs.writeFileSync(`${OUT}/${file}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', file);
  }
  if (b.logs.length) console.log(b.logs.join('\n'));
} finally { b.close(); srv.kill(); }
