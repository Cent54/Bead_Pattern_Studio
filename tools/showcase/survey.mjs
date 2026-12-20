import { launch } from './cdp.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const srv = spawn('python', ['-m', 'http.server', '8775', '--directory', process.argv[2]], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await launch(9335, 'http://127.0.0.1:8775/index.html', 900, 900);
try {
  await b.ev(`document.querySelector('[data-tab=designs]').click()`);
  await new Promise((r) => setTimeout(r, 3000));
  const ids = JSON.parse(await b.ev(`JSON.stringify([...document.querySelectorAll('.recipe')].map(b=>({id:b.dataset.r,tag:b.dataset.tag,n:b.querySelector('b').textContent})))`));
  console.log(ids.length, 'recipes');
  const res = [];
  for (const r of ids) {
    const o = JSON.parse(await b.ev(`(async()=>{ document.querySelector('.recipe[data-r="${r.id}"]').click(); await new Promise(r=>setTimeout(r,1200)); const A=window.__beads,v=A.v3; v.set({shape:'bangle'}); v.build(true); const L=v.L; return JSON.stringify({W:A.G.W,H:A.G.H,bead:A.doc.bead,stitch:A.doc.stitch,Rc:+L.Rc.toFixed(2),Wmm:+L.Wmm.toFixed(2),Lmm:+L.Lmm.toFixed(1),D:L.D,pal:A.doc.palette.length}); })()`));
    res.push({ ...r, ...o });
  }
  fs.writeFileSync(new URL('./survey.json', import.meta.url), JSON.stringify(res, null, 1));
  console.log(res.map((r) => `${r.id} ${r.tag} W${r.W} H${r.H} ${r.bead} ${r.stitch} Rc${r.Rc} Wmm${r.Wmm}`).join('\n'));
} catch (e) { console.log('ERR', e.message); } finally { console.log(b.logs.join('\n')); b.close(); srv.kill(); }
