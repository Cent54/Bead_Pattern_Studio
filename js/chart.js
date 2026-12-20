// chart.js: the bead chart canvas. Drawing, zoom and pan, and the hand tools.
import { luma } from './core.js';

export const SYMBOLS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RULER = 26;

export class Chart {
  constructor(canvas, A) {
    this.cv = canvas; this.A = A;
    this.ctx = canvas.getContext('2d');
    this.z = 8; this.ox = 40; this.oy = 40;
    this.dpr = 1; this.wPx = 0; this.hPx = 0;
    this.sprites = new Map();
    this.ptrs = new Map();
    this.drag = null; this.hover = -1; this.preview = null; this.space = false;
    this.pending = false;
    this.bind();
  }

  // ---------- geometry ----------
  get G() { return this.A.G; }
  get v() { return this.A.opts.orient === 'v'; }
  rect(c, r) {
    const G = this.G, z = this.z, x0 = G.x0(c, r), y0 = G.y0(c, r);
    return this.v ? [this.ox + x0 * z, this.oy + y0 * z, G.cw * z, G.ch * z] : [this.ox + y0 * z, this.oy + (G.width - x0 - G.cw) * z, G.ch * z, G.cw * z];
  }
  toMM(sx, sy) {
    const G = this.G, z = this.z;
    return this.v ? [(sx - this.ox) / z, (sy - this.oy) / z] : [G.width - (sy - this.oy) / z, (sx - this.ox) / z];
  }
  hit(sx, sy) { const [x, y] = this.toMM(sx, sy); return this.G.hit(x, y); }
  contentSize() { const G = this.G; return this.v ? [G.width, G.length] : [G.length, G.width]; }

  resize() {
    const r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.wPx = Math.max(1, r.width); this.hPx = Math.max(1, r.height);
    this.cv.width = Math.round(this.wPx * this.dpr); this.cv.height = Math.round(this.hPx * this.dpr);
    this.clampPan(); this.draw();
  }
  // Fit the band's width to the view, keeping beads a readable size; whole = fit everything.
  fit(whole = false) {
    const [cw, chh] = this.contentSize(), G = this.G;
    const aw = this.wPx - RULER - 24, ah = this.hPx - RULER - 24;
    let z;
    if (whole) z = Math.min(aw / cw, ah / chh);
    else {
      const across = this.v ? aw / G.width : ah / G.width;
      z = Math.min(across, 34 / G.cw);
      const along = this.v ? ah / G.length : aw / G.length;
      z = Math.max(Math.min(z, Math.max(along, 15 / G.cw)), Math.min(across, along));
    }
    this.z = Math.max(0.6, z);
    const [w, h] = this.contentSize().map((v) => v * this.z);
    this.ox = RULER + Math.max(12, (this.wPx - RULER - w) / 2);
    this.oy = RULER + Math.max(12, (this.hPx - RULER - h) / 2);
    this.draw();
  }
  zoomAt(f, sx, sy) {
    const nz = Math.min(120, Math.max(0.5, this.z * f));
    const k = nz / this.z;
    this.ox = sx - (sx - this.ox) * k; this.oy = sy - (sy - this.oy) * k; this.z = nz;
    this.clampPan(); this.draw();
  }
  clampPan() {
    const [w, h] = this.contentSize().map((v) => v * this.z), m = 60;
    this.ox = Math.min(this.wPx - m, Math.max(m - w, this.ox));
    this.oy = Math.min(this.hPx - m, Math.max(m - h, this.oy));
  }
  // Scroll so a cell is in view (used by the bead-along tracker).
  reveal(i) {
    const W = this.G.W, [x, y, w, h] = this.rect(i % W, (i / W) | 0), pad = 60;
    if (x < RULER + pad) this.ox += RULER + pad - x; else if (x + w > this.wPx - pad) this.ox -= x + w - (this.wPx - pad);
    if (y < RULER + pad) this.oy += RULER + pad - y; else if (y + h > this.hPx - pad) this.oy -= y + h - (this.hPx - pad);
    this.clampPan(); this.draw();
  }

  // ---------- drawing ----------
  sprite(w, h) {
    const A = this.A, axisAcross = A.doc.stitch !== 'brick';
    // hole axis on screen: across the band for loom/peyote, along it for brick
    const holeVertical = axisAcross !== this.v;
    const shape = A.G.bead.shape;
    const key = w + 'x' + h + holeVertical + shape;
    let s = this.sprites.get(key);
    if (s) return s;
    if (this.sprites.size > 40) this.sprites.clear();
    s = document.createElement('canvas');
    s.width = w; s.height = h;
    const g = s.getContext('2d'), ins = Math.max(0.5, Math.min(w, h) * 0.06), rad = Math.min(w, h) * (shape === 'seed' ? 0.42 : 0.22);
    g.beginPath(); g.roundRect(ins, ins, w - 2 * ins, h - 2 * ins, rad); g.clip();
    const lg = holeVertical ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, 'rgba(0,0,0,0.38)'); lg.addColorStop(0.24, 'rgba(255,255,255,0.42)'); lg.addColorStop(0.42, 'rgba(255,255,255,0)');
    lg.addColorStop(0.78, 'rgba(0,0,0,0.06)'); lg.addColorStop(1, 'rgba(0,0,0,0.42)');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    const ag = holeVertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, 0);
    const e = shape === 'seed' ? 0.34 : 0.2;
    ag.addColorStop(0, `rgba(0,0,0,${e})`); ag.addColorStop(0.18, 'rgba(0,0,0,0)'); ag.addColorStop(0.82, 'rgba(0,0,0,0)'); ag.addColorStop(1, `rgba(0,0,0,${e})`);
    g.fillStyle = ag; g.fillRect(0, 0, w, h);
    this.sprites.set(key, s);
    return s;
  }

  request() { if (!this.pending) { this.pending = true; requestAnimationFrame(() => { this.pending = false; this.draw(); }); } }

  draw() {
    const A = this.A, G = this.G, ctx = this.ctx, d = this.dpr, cells = A.cells;
    if (!G || !cells) return;
    const th = A.theme || {};
    const stageBg = th.stage || 'rgb(233,230,223)', inkCol = th.ink || '#222', muted = th.muted || '#777', accent = th.accent || '#0e9a96';
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.fillStyle = stageBg; ctx.fillRect(0, 0, this.wPx, this.hPx);
    const W = G.W, H = G.H, z = this.z, pal = A.doc.palette, opts = A.opts;
    // visible rows
    const along = this.v ? [(-this.oy) / z, (this.hPx - this.oy) / z] : [(-this.ox) / z, (this.wPx - this.ox) / z];
    const r0 = Math.max(0, Math.floor(along[0] / G.ch) - 1), r1 = Math.min(H, Math.ceil(along[1] / G.ch) + 1);
    // backing strip (the thread showing between beads)
    const [bw, bh] = this.contentSize().map((v) => v * z);
    ctx.fillStyle = A.doc.palette[0] ? shade(pal[0].c, -0.25) : '#333';
    ctx.globalAlpha = 0.35; ctx.fillRect(this.ox, this.oy, bw, bh); ctx.globalAlpha = 1;
    const cellPx = Math.min(G.cw, G.ch) * z;
    const bead = opts.look !== 'flat' && cellPx >= 5;
    const grid = opts.grid && cellPx >= 4;
    const gap = bead ? 0 : grid ? Math.max(0.5, Math.min(1.2, cellPx * 0.07)) : 0;
    // group by colour to reduce fill changes
    const paths = new Map();
    const pathFor = (k) => { let p = paths.get(k); if (!p) { p = new Path2D(); paths.set(k, p); } return p; };
    const ins = bead ? Math.max(0.4, cellPx * 0.06) : 0, rad = bead ? cellPx * (G.bead.shape === 'seed' ? 0.4 : 0.2) : 0;
    for (let r = r0; r < r1; r++) for (let c = 0; c < W; c++) {
      const [x, y, w, h] = this.rect(c, r);
      if (x > this.wPx || y > this.hPx || x + w < 0 || y + h < 0) continue;
      const p = pathFor(cells[r * W + c]);
      if (bead) p.roundRect(x + ins, y + ins, w - 2 * ins, h - 2 * ins, rad);
      else p.rect(x + gap / 2, y + gap / 2, w - gap, h - gap);
    }
    for (const [k, p] of paths) { ctx.fillStyle = pal[k]?.c || '#f0f'; ctx.fill(p); }
    if (bead) {
      const [, , w0, h0] = this.rect(0, 0);
      const sw = Math.max(2, Math.round(w0 * d)), sh = Math.max(2, Math.round(h0 * d));
      const spr = this.sprite(sw, sh);
      for (let r = r0; r < r1; r++) for (let c = 0; c < W; c++) {
        const [x, y, w, h] = this.rect(c, r);
        if (x > this.wPx || y > this.hPx || x + w < 0 || y + h < 0) continue;
        ctx.drawImage(spr, x, y, w, h);
      }
    }
    // symbols
    if (opts.symbols && cellPx >= 11) {
      ctx.font = `600 ${Math.round(cellPx * 0.58)}px Figtree, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let r = r0; r < r1; r++) for (let c = 0; c < W; c++) {
        const k = cells[r * W + c], [x, y, w, h] = this.rect(c, r);
        if (x > this.wPx || y > this.hPx || x + w < 0 || y + h < 0) continue;
        ctx.fillStyle = luma(pal[k]?.c || '#000') > 0.55 ? 'rgba(0,0,0,.75)' : 'rgba(255,255,255,.85)';
        ctx.fillText(SYMBOLS[k] || '?', x + w / 2, y + h / 2 + 0.5);
      }
    }
    // bead-along: dim finished rows, ring the current one
    const T = A.track;
    if (T.on && T.passOf) {
      ctx.fillStyle = hexA(stageBg, 0.62);
      for (let r = r0; r < r1; r++) for (let c = 0; c < W; c++) {
        const i = r * W + c;
        if (T.passOf[i] < T.cur) { const [x, y, w, h] = this.rect(c, r); ctx.fillRect(x, y, w, h); }
      }
      const pass = T.passes[T.cur];
      if (pass) {
        ctx.strokeStyle = accent; ctx.lineWidth = Math.max(1.5, cellPx * 0.12);
        for (const i of pass.cells) { const [x, y, w, h] = this.rect(i % W, (i / W) | 0); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
      }
    }
    // repeat guides and centre line
    ctx.save();
    ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = accent;
    if (A.doc.repeat > 1) {
      for (let r = A.doc.repeat; r < H; r += A.doc.repeat) {
        const p = r * G.ch * z;
        ctx.beginPath();
        if (this.v) { ctx.moveTo(this.ox - 6, this.oy + p); ctx.lineTo(this.ox + bw + 6, this.oy + p); }
        else { ctx.moveTo(this.ox + p, this.oy - 6); ctx.lineTo(this.ox + p, this.oy + bh + 6); }
        ctx.stroke();
      }
    }
    if (opts.center) {
      ctx.strokeStyle = muted; ctx.beginPath();
      if (this.v) { ctx.moveTo(this.ox + bw / 2, this.oy - 6); ctx.lineTo(this.ox + bw / 2, this.oy + bh + 6); }
      else { ctx.moveTo(this.ox - 6, this.oy + bh / 2); ctx.lineTo(this.ox + bw + 6, this.oy + bh / 2); }
      ctx.stroke();
    }
    ctx.restore();
    // previews (shapes, stamps, paste)
    if (this.preview && this.preview.length) {
      ctx.globalAlpha = 0.8;
      for (let q = 0; q < this.preview.length; q += 2) {
        const i = this.preview[q], k = this.preview[q + 1];
        const [x, y, w, h] = this.rect(i % W, (i / W) | 0);
        ctx.fillStyle = pal[k]?.c || '#f0f';
        ctx.fillRect(x + w * 0.12, y + h * 0.12, w * 0.76, h * 0.76);
      }
      ctx.globalAlpha = 1;
    }
    // selection
    const S = A.sel;
    if (S) {
      const a = this.rect(S.c0, S.r0), b = this.rect(S.c1, S.r1);
      const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), x2 = Math.max(a[0] + a[2], b[0] + b[2]), y2 = Math.max(a[1] + a[3], b[1] + b[3]);
      ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.strokeRect(x, y, x2 - x, y2 - y);
      ctx.setLineDash([5, 4]); ctx.strokeStyle = accent; ctx.lineDashOffset = (performance.now() / 60) % 9; ctx.strokeRect(x, y, x2 - x, y2 - y); ctx.restore();
    }
    // hover
    if (this.hover >= 0 && this.hover < G.n) {
      const [x, y, w, h] = this.rect(this.hover % W, (this.hover / W) | 0);
      ctx.lineWidth = 2; ctx.strokeStyle = luma(pal[cells[this.hover]]?.c || '#000') > 0.5 ? '#000' : '#fff';
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
    this.drawRulers(r0, r1, stageBg, inkCol, muted);
  }

  drawRulers(r0, r1, bg, ink, muted) {
    const ctx = this.ctx, G = this.G, z = this.z, W = G.W;
    ctx.fillStyle = hexA(bg, 0.94);
    if (this.v) { ctx.fillRect(0, 0, RULER, this.hPx); ctx.fillRect(0, 0, this.wPx, RULER - 6); }
    else { ctx.fillRect(0, 0, this.wPx, RULER); ctx.fillRect(0, 0, RULER - 4, this.hPx); }
    ctx.font = '600 11px Figtree, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const step = G.ch * z;
    const every = step >= 26 ? 1 : step >= 11 ? 5 : step >= 5 ? 10 : step >= 2.4 ? 20 : 50;
    for (let r = r0; r < r1; r++) {
      const n = r + 1;
      if (n % every && n !== 1) continue;
      const p = (r + 0.5) * step;
      ctx.fillStyle = n % (every * 2 || 10) === 0 || every === 1 ? ink : muted;
      if (this.v) { const y = this.oy + p; if (y < RULER - 6 || y > this.hPx) continue; ctx.textAlign = 'right'; ctx.fillText(String(n), RULER - 4, y); }
      else { const x = this.ox + p; if (x < RULER - 4 || x > this.wPx) continue; ctx.textAlign = 'center'; ctx.fillText(String(n), x, RULER / 2); }
    }
    // column numbers
    const cstep = G.cw * z;
    if (cstep >= 12) {
      ctx.fillStyle = muted;
      for (let c = 0; c < W; c++) {
        const p = (c + 0.5) * cstep;
        if (this.v) { const x = this.ox + p; if (x < RULER) continue; ctx.textAlign = 'center'; ctx.fillText(String(c + 1), x, (RULER - 6) / 2); }
        else { const y = this.oy + (G.width - (c + 0.5) * G.cw) * z; if (y < RULER) continue; ctx.textAlign = 'center'; ctx.fillText(String(c + 1), (RULER - 4) / 2, y); }
      }
    }
  }

  // ---------- input ----------
  bind() {
    const cv = this.cv;
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerdown', (e) => this.down(e));
    cv.addEventListener('pointermove', (e) => this.move(e));
    cv.addEventListener('pointerup', (e) => this.up(e));
    cv.addEventListener('pointercancel', (e) => this.up(e, true));
    cv.addEventListener('pointerleave', () => { if (!this.drag) { this.hover = -1; this.preview = null; this.A.onHover(-1); this.request(); } });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const [sx, sy] = this.pos(e);
      if (e.ctrlKey || e.metaKey) { this.zoomAt(Math.exp(-e.deltaY * 0.0025), sx, sy); return; }
      let dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 18; dy *= 18; }
      if (e.shiftKey) [dx, dy] = [dy, dx];
      if (!this.v && Math.abs(dx) < Math.abs(dy) && !e.shiftKey) [dx, dy] = [dy, dx];
      this.ox -= dx; this.oy -= dy; this.clampPan(); this.draw();
    }, { passive: false });
  }
  pos(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cellAt(e) { const [x, y] = this.pos(e); return this.hit(x, y); }

  down(e) {
    const A = this.A;
    this.cv.setPointerCapture(e.pointerId);
    this.ptrs.set(e.pointerId, this.pos(e));
    if (this.ptrs.size === 2) {
      if (this.drag?.kind === 'paint') A.strokeCancel();
      const [a, b] = [...this.ptrs.values()];
      this.drag = { kind: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      this.preview = null; return;
    }
    if (this.ptrs.size > 2) return;
    const [sx, sy] = this.pos(e);
    const tool = A.tool;
    if (e.button === 1 || this.space || tool === 'hand') { this.drag = { kind: 'pan', sx, sy, ox: this.ox, oy: this.oy }; this.cv.style.cursor = 'grabbing'; return; }
    const i = this.hit(sx, sy);
    const alt = e.button === 2;
    if (e.altKey || tool === 'picker') { if (i >= 0) A.pickColor(i, alt); return; }
    if (tool === 'select') {
      if (i < 0) { A.setSel(null); return; }
      const W = this.G.W;
      this.drag = { kind: 'select', a: i };
      A.setSel({ c0: i % W, r0: (i / W) | 0, c1: i % W, r1: (i / W) | 0 });
      return;
    }
    if (i < 0) { this.drag = { kind: 'pan', sx, sy, ox: this.ox, oy: this.oy }; return; }
    const col = tool === 'eraser' ? A.sec : tool === 'restore' ? -1 : alt ? A.sec : A.prim;
    if (tool === 'pencil' || tool === 'eraser' || tool === 'restore') {
      A.strokeBegin();
      A.paint([i], col);
      this.drag = { kind: 'paint', last: i, col };
    } else if (tool === 'fill') {
      A.fill(i, col, e.shiftKey);
    } else if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
      this.drag = { kind: 'shape', a: i, b: i, col, shift: e.shiftKey };
      this.preview = this.shapeCells(tool, i, i, col, e.shiftKey);
      this.request();
    } else if (tool === 'stamp' || tool === 'text' || tool === 'paste') {
      A.placeStamp(i, alt);
    }
  }
  move(e) {
    const A = this.A;
    if (this.ptrs.has(e.pointerId)) this.ptrs.set(e.pointerId, this.pos(e));
    const D = this.drag;
    if (D?.kind === 'pinch') {
      const pts = [...this.ptrs.values()];
      if (pts.length < 2) return;
      const [a, b] = pts, dd = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      this.ox += m[0] - D.m[0]; this.oy += m[1] - D.m[1];
      this.zoomAt(dd / Math.max(1, D.d), m[0], m[1]);
      D.d = dd; D.m = m; return;
    }
    const [sx, sy] = this.pos(e);
    if (D?.kind === 'pan') { this.ox = D.ox + sx - D.sx; this.oy = D.oy + sy - D.sy; this.clampPan(); this.draw(); return; }
    const i = this.hit(sx, sy);
    if (i !== this.hover) { this.hover = i; A.onHover(i); }
    if (D?.kind === 'paint' && i >= 0 && i !== D.last) {
      A.paint(this.lineCells(D.last, i), D.col);
      D.last = i;
    } else if (D?.kind === 'shape' && i >= 0) {
      D.b = i; D.shift = e.shiftKey;
      this.preview = this.shapeCells(A.tool, D.a, i, D.col, e.shiftKey);
    } else if (D?.kind === 'select' && i >= 0) {
      const W = this.G.W;
      A.setSel({ c0: D.a % W, r0: (D.a / W) | 0, c1: i % W, r1: (i / W) | 0 }, true);
    } else if (!D) {
      this.preview = i >= 0 ? A.stampPreview(i) : null;
    }
    this.request();
  }
  up(e, cancel) {
    const A = this.A, D = this.drag;
    this.ptrs.delete(e.pointerId);
    if (D?.kind === 'pinch') { if (this.ptrs.size === 0) this.drag = null; return; }
    this.drag = null;
    this.cv.style.cursor = '';
    if (!D) return;
    if (D.kind === 'paint') { if (cancel) A.strokeCancel(); else A.strokeEnd('Draw'); }
    else if (D.kind === 'shape' && !cancel) {
      const cells = this.shapeCells(A.tool, D.a, D.b, D.col, D.shift), list = [];
      for (let q = 0; q < cells.length; q += 2) list.push(cells[q]);
      A.strokeBegin(); A.paint(list, D.col); A.strokeEnd('Shape');
      this.preview = null;
    } else if (D.kind === 'select') A.setSel(A.sel, false);
    this.request();
  }

  // ---------- shape rasterising (in cell index space) ----------
  lineCells(a, b) {
    const W = this.G.W;
    let c0 = a % W, r0 = (a / W) | 0;
    const c1 = b % W, r1 = (b / W) | 0, out = [];
    const dc = Math.abs(c1 - c0), dr = -Math.abs(r1 - r0), sc = c0 < c1 ? 1 : -1, sr = r0 < r1 ? 1 : -1;
    let err = dc + dr;
    for (let k = 0; k < 4000; k++) {
      out.push(r0 * W + c0);
      if (c0 === c1 && r0 === r1) break;
      const e2 = 2 * err;
      if (e2 >= dr) { err += dr; c0 += sc; }
      if (e2 <= dc) { err += dc; r0 += sr; }
    }
    return out;
  }
  shapeCells(tool, a, b, col, shift) {
    const G = this.G, W = G.W, out = [];
    if (tool === 'line') { for (const i of this.lineCells(a, b)) out.push(i, col); return out; }
    let c0 = a % W, r0 = (a / W) | 0, c1 = b % W, r1 = (b / W) | 0;
    if (shift) { // square / circle in real proportions
      const span = Math.max(Math.abs(c1 - c0) * G.cw, Math.abs(r1 - r0) * G.ch);
      c1 = c0 + Math.sign(c1 - c0 || 1) * Math.round(span / G.cw); r1 = r0 + Math.sign(r1 - r0 || 1) * Math.round(span / G.ch);
    }
    const ca = Math.max(0, Math.min(c0, c1)), cb = Math.min(W - 1, Math.max(c0, c1)), ra = Math.max(0, Math.min(r0, r1)), rb = Math.min(G.H - 1, Math.max(r0, r1));
    const filled = this.A.opts.shapeFill;
    if (tool === 'rect') {
      for (let r = ra; r <= rb; r++) for (let c = ca; c <= cb; c++) if (filled || r === ra || r === rb || c === ca || c === cb) out.push(r * W + c, col);
      return out;
    }
    const cx = (Math.min(c0, c1) + Math.max(c0, c1)) / 2, cy = (Math.min(r0, r1) + Math.max(r0, r1)) / 2;
    const rx = Math.abs(c1 - c0) / 2 + 0.5, ry = Math.abs(r1 - r0) / 2 + 0.5;
    const inside = (c, r) => ((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1.0001;
    for (let r = ra; r <= rb; r++) for (let c = ca; c <= cb; c++) {
      if (!inside(c, r)) continue;
      if (filled || !inside(c - 1, r) || !inside(c + 1, r) || !inside(c, r - 1) || !inside(c, r + 1)) out.push(r * W + c, col);
    }
    return out;
  }
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function hexA(col, a) {
  if (col.startsWith('#') && col.length === 7) { const n = parseInt(col.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  const m = /rgba?\(([^)]+)\)/.exec(col);
  if (m) { const [r, g, b] = m[1].split(/[ ,/]+/).map(Number); return `rgba(${r},${g},${b},${a})`; }
  return col;
}
