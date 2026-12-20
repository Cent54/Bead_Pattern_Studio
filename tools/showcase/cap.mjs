import { launch } from './cdp.mjs';
import { encodeGif } from './gif.mjs';
import { muxMp4 } from './mp4.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [ROOT, OUT, MODE = 'stills', ONLYS = ''] = process.argv.slice(2), ONLY = ONLYS.split(',').filter(Boolean);
const SHOW = [
  { id: 'wfcmaze', engine: 'Wave function collapse', title: 'Grown maze' },
  { id: 'wfckilim', engine: 'Wave function collapse', title: 'Grown kilim' },
  { id: 'coral', engine: 'Reaction-diffusion', title: 'Living coral' },
  { id: 'leopardrd', engine: 'Reaction-diffusion', title: 'Grown spots' },
  { id: 'truchet', engine: 'Knotwork and Truchet tiles', title: 'Truchet arcs' },
  { id: 'celtic', engine: 'Knotwork and Truchet tiles', title: 'Knotwork' },
  { id: 'marbled', engine: 'Paper marbling', title: 'Marbled paper' },
  { id: 'swirls', engine: 'Paper marbling', title: 'Marbled swirls' },
  { id: 'quilt', engine: 'Patchwork quilt', title: 'Patchwork quilt' },
];
const srv = spawn('python', ['-m', 'http.server', '8772', '--directory', ROOT], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const S = 720;
const b = await launch(9332, 'http://127.0.0.1:8772/index.html', S + 40, S + 140);
fs.mkdirSync(OUT, { recursive: true });
const PAGE = `(async()=>{
  const st=document.createElement('style'); st.textContent='.v3d{position:fixed!important;left:0;top:0;width:${S}px!important;height:${S}px!important;z-index:99999;background:#f4f0e9} .v3d canvas{width:100%!important;height:100%!important}'; document.head.appendChild(st);
  document.querySelector('[data-tab=designs]').click();
  await new Promise(r=>setTimeout(r,3000));
  window.__prep=async(id,shape)=>{
    document.querySelector('.recipe[data-r="'+id+'"]').click();
    await new Promise(r=>setTimeout(r,1500));
    const A=window.__beads, v=A.v3; v.set({shape, spin:false, form:false}); v.build(true); v.group.rotation.y=0; v.resetView();
    await new Promise(r=>setTimeout(r,300));
  };
  // draw one frame onto canvas 'out' (any size); RW x RH is the render size; u scales the caption
  window.__frame=(out,title,engine,RW,RH,u,flat)=>{
    const v=window.__beads.v3, ctx=out.getContext('2d'), W=out.width, H=out.height;
    v.renderer.setSize(RW,RH,false); v.camera.aspect=RW/RH;
    if(flat){ const L=v.L, fov=v.camera.fov*Math.PI/180, d=(L.Lmm/2*1.2)/(Math.tan(fov/2)*v.camera.aspect); const t=v.controls.target; v.camera.position.set(t.x, t.y+d*0.96, t.z+d*0.28); v.camera.near=d/100; v.camera.far=d*20; }
    v.camera.updateProjectionMatrix(); v.controls.update();
    v.renderer.render(v.scene,v.camera);
    ctx.fillStyle='#f4f0e9'; ctx.fillRect(0,0,W,H); ctx.drawImage(v.cv,0,0,W,H);
    if(title){ const k=W/RW*u; ctx.textBaseline='alphabetic'; ctx.fillStyle='#2b2620'; ctx.font='600 '+Math.round(26*k)+'px system-ui,Segoe UI,sans-serif'; ctx.fillText(title,30*k,H-52*k); ctx.fillStyle='#7a7064'; ctx.font=Math.round(17*k)+'px system-ui,Segoe UI,sans-serif'; ctx.fillText(engine,30*k,H-26*k); }
  };
  return 1;
})()`;
try {
  await b.ev(PAGE);
  console.log('v3 ready', await b.ev('!!window.__beads.v3'));
  for (const s of SHOW) {
    if (ONLY.length && !ONLY.includes(s.id)) continue;
    const q = JSON.stringify;
    if (MODE === 'stills') {
      await b.ev(`window.__prep(${q(s.id)},'cuff')`);
      let url = await b.ev(`(()=>{const o=document.createElement('canvas'); o.width=o.height=${S}; window.__frame(o,${q(s.title)},${q(s.engine)},${S},${S},1,false); return o.toDataURL('image/png');})()`);
      fs.writeFileSync(`${OUT}/${s.id}-cuff.png`, Buffer.from(url.split(',')[1], 'base64'));
      await b.ev(`window.__prep(${q(s.id)},'flat')`);
      url = await b.ev(`(()=>{const o=document.createElement('canvas'); o.width=1200; o.height=360; window.__frame(o,${q(s.title)},${q(s.engine)},1200,360,0.6,true); return o.toDataURL('image/png');})()`);
      fs.writeFileSync(`${OUT}/${s.id}-flat.png`, Buffer.from(url.split(',')[1], 'base64'));
      console.log('stills', s.id);
    }
    if (MODE === 'gif') {
      await b.ev(`window.__prep(${q(s.id)},'cuff')`);
      const N = 30, G = 320, frames = [];
      for (let k = 0; k < N; k++) {
        const d = await b.ev(`(()=>{const v=window.__beads.v3; v.group.rotation.y=${(2 * Math.PI) / N}*${k}; const o=window.__oc||(window.__oc=document.createElement('canvas')); o.width=o.height=${G}; window.__frame(o,${q(s.title)},${q(s.engine)},${S},${S},0.5,false); const px=o.getContext('2d').getImageData(0,0,${G},${G}).data; let bin=''; const CH=32768; for(let i=0;i<px.length;i+=CH) bin+=String.fromCharCode.apply(null,px.subarray(i,i+CH)); return btoa(bin);})()`);
        frames.push(Buffer.from(d, 'base64'));
      }
      const gif = encodeGif(frames, G, G, 6);
      fs.writeFileSync(`${OUT}/${s.id}-turntable.gif`, gif);
      console.log('gif', s.id, gif.length);
    }
    if (MODE === 'video') {
      await b.ev(`window.__prep(${q(s.id)},'cuff')`);
      const FPS = 30, N = 240;
      const d = await b.ev(`(async()=>{
        const v=window.__beads.v3; const o=document.createElement('canvas'); o.width=o.height=${S};
        const chunks=[]; let desc=null; let err=null;
        const enc=new VideoEncoder({output:(c,m)=>{ const u=new Uint8Array(c.byteLength); c.copyTo(u); chunks.push({k:c.type==='key',d:u}); if(m&&m.decoderConfig&&m.decoderConfig.description) desc=new Uint8Array(m.decoderConfig.description); }, error:e=>err=String(e)});
        const cfg={codec:'avc1.64001f',width:${S},height:${S},bitrate:1.8e6,framerate:${FPS},avc:{format:'avc'},latencyMode:'quality'};
        const sup=await VideoEncoder.isConfigSupported(cfg); if(!sup.supported) throw new Error('avc not supported');
        enc.configure(cfg);
        for(let k=0;k<${N};k++){
          v.group.rotation.y=2*Math.PI*k/${N}; window.__frame(o,${q(s.title)},${q(s.engine)},${S},${S},1,false);
          const f=new VideoFrame(o,{timestamp:Math.round(k*1e6/${FPS}),duration:Math.round(1e6/${FPS})});
          enc.encode(f,{keyFrame:k%60===0}); f.close();
          if(enc.encodeQueueSize>8) await new Promise(r=>setTimeout(r,10));
        }
        await enc.flush(); if(err) throw new Error(err);
        const b64=(u)=>{let bin='';const CH=32768;for(let i=0;i<u.length;i+=CH)bin+=String.fromCharCode.apply(null,u.subarray(i,i+CH));return btoa(bin);};
        return JSON.stringify({desc:b64(desc),chunks:chunks.map(c=>({k:c.k,d:b64(c.d)}))});
      })()`);
      const j = JSON.parse(d);
      const samples = j.chunks.map((c) => Buffer.from(c.d, 'base64')), keys = j.chunks.flatMap((c, i) => (c.k ? [i] : []));
      const mp4 = muxMp4({ samples, keys, avcC: Buffer.from(j.desc, 'base64'), width: S, height: S, fps: FPS });
      fs.writeFileSync(`${OUT}/${s.id}-turntable.mp4`, mp4);
      console.log('video', s.id, samples.length, 'frames', keys.length, 'keys', mp4.length);
    }
  }
} finally { console.log(b.logs.join('\n')); b.close(); srv.kill(); }
