// app.js: state, history, panels and glue for the bead pattern studio.
import { BEADS, STITCHES, FINISHES, COLORWAYS, clamp, newDoc, geom, passes, serialize, deserialize, toCode, fromCode, rgbLab, hexRgb, rgbHex, luma, hueShift, BAYER4 } from './core.js';
import { LAYERS, VSTYLES, makeLayer, layerInfo, renderLayers, remapLayerColors, RECIPES, RECIPE_TAGS, recipeDoc, surpriseDoc, langDoc, geoDoc, langErrors, writeScript, STYLES, GEO_FORMS, motifList, motifName, motifBitmap, textBitmap, rotBm, scaleBm, placeBm } from './gen.js';
import { Chart, SYMBOLS } from './chart.js';
import { Maker } from './maker.js';
import { HELP as LANG_HELP } from './lang.js';
import { engineDoc, engineNote, fitTile, starterTile, ENGINES, variations } from './gen.js';
import { FLAGS, TEAMS, paletteOf, flagDoc, teamDoc, TEAM_LAYOUTS, NAME_STYLES, nameDoc, CODES, codeText, messageDoc, readMessage, joinCheck, ITEMS, sizeCalc, PACKS, shopping, shoppingCsv, TRADITIONS, checkRules } from './extras.js';
import { hexToLch, lchToHex, lchToLab, oklabToRgb, maxChroma, colourName, HARMONIES, harmony, adjacency, assignColours, weakestPair, fixContrast, hexToLab, mostDifferent } from './color.js';

{
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(undefined, { maximumFractionDigits: d });
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};

const sv = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  pencil: sv('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
  eraser: sv('<path d="M8 20h12"/><path d="M4.5 15.5l9-9 5 5-8 8H8z"/><path d="M9 11l5 5"/>'),
  restore: sv('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>'),
  fill: sv('<path d="M4.5 11.5L11 5l7 7-6.5 6.5a2 2 0 0 1-2.8 0L4.5 14.3a2 2 0 0 1 0-2.8z"/><path d="M4.5 12.5h13"/><path d="M20 15s-1.5 2-1.5 3a1.5 1.5 0 0 0 3 0c0-1-1.5-3-1.5-3z"/>'),
  line: sv('<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.5"/><circle cx="19" cy="5" r="1.5"/>'),
  rect: sv('<rect x="4.5" y="6" width="15" height="12" rx="1.5"/>'),
  ellipse: sv('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),
  picker: sv('<path d="M15 4.5l4.5 4.5-2 2-4.5-4.5z"/><path d="M13.5 8.5L6 16v3h3l7.5-7.5"/>'),
  select: sv('<path d="M4 8V5h3M10 5h4M17 5h3v3M20 11v2M20 16v3h-3M14 19h-4M7 19H4v-3M4 13v-2"/>'),
  stamp: sv('<path d="M9 4h6v4l-1.5 3H19v4H5v-4h5.5L9 8z"/><path d="M5 19h14"/>'),
  text: sv('<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>'),
  hand: sv('<path d="M8 12.5V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 6.5-6 6.5-2.6 0-4.2-1.3-5.6-3.6l-2-3.3a1.5 1.5 0 0 1 2.6-1.5z"/>'),
  undo: sv('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: sv('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  swap: sv('<path d="M7 4L3.5 7.5 7 11"/><path d="M3.5 7.5H17"/><path d="M17 13l3.5 3.5L17 20"/><path d="M20.5 16.5H7"/>'),
  symX: sv('<path d="M3 12h18" stroke-dasharray="2 2"/><path d="M7 9l5-5 5 5z"/><path d="M7 15l5 5 5-5z"/>'),
  symY: sv('<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7L4 12l5 5z"/><path d="M15 7l5 5-5 5z"/>'),
  zin: sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.5-4.5M8 11h6M11 8v6"/>'),
  zout: sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.5-4.5M8 11h6"/>'),
  fit: sv('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
  orient: sv('<rect x="3.5" y="8" width="17" height="8" rx="1.5"/><path d="M8 3.5h8M16 20.5H8"/>'),
  eye: sv('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  eyeoff: sv('<path d="M3 3l18 18"/><path d="M10.6 5.7A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/>'),
  dice: sv('<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="15" r="1.1" fill="currentColor"/><circle cx="15" cy="9" r="1.1" fill="currentColor"/><circle cx="9" cy="15" r="1.1" fill="currentColor"/>'),
  up: sv('<path d="M6 14l6-6 6 6"/>'),
  down: sv('<path d="M6 10l6 6 6-6"/>'),
  dup: sv('<rect x="8" y="8" width="11.5" height="11.5" rx="2"/><path d="M15.5 8V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2"/>'),
  trash: sv('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5"/>'),
  chev: sv('<path d="M8 10l4 4 4-4"/>'),
};

const TOOLS = {
  pencil: { n: 'Pencil', k: 'P', h: 'Click or drag to place beads. The right button uses the 2nd colour; Alt-click picks up a colour.' },
  eraser: { n: 'Eraser', k: 'E', h: 'Paints with the 2nd colour.' },
  restore: { n: 'Restore', k: 'U', h: 'Removes hand edits so the generated pattern shows through again.' },
  fill: { n: 'Fill', k: 'G', h: 'Fills touching beads of one colour. Hold Shift to recolour every bead of that colour.' },
  line: { n: 'Line', k: 'L', h: 'Drag to draw a line.' },
  rect: { n: 'Rectangle', k: 'R', h: 'Drag to draw. Hold Shift for a square; tick “Filled shapes” for solid ones.' },
  ellipse: { n: 'Ellipse', k: 'O', h: 'Drag to draw. Hold Shift for a true circle; tick “Filled shapes” for solid ones.' },
  picker: { n: 'Pick colour', k: 'I', h: 'Click a bead to draw with its colour; right-click sets the 2nd colour.' },
  select: { n: 'Select', k: 'S', h: 'Drag to select an area, then copy, flip, repeat it to the ends or save it as a motif.' },
  stamp: { n: 'Stamp', k: 'M', h: 'Click to place the motif chosen below. Accents use the 2nd colour.' },
  text: { n: 'Text', k: 'T', h: 'Click to place the text written below.' },
  hand: { n: 'Move', k: 'H', h: 'Drag to move around. Ctrl + scroll or pinch to zoom; hold Space to move with any tool.' },
  paste: { n: 'Paste', k: '', h: 'Click to paste the copied beads. Esc stops pasting.' },
};
const TB_TOOLS = ['pencil', 'eraser', 'fill', 'line', 'rect', 'ellipse', 'picker', 'select', 'stamp', 'text', 'hand'];

// ---------- state ----------
const A = {
  doc: null, G: null, base: null, cells: null, theme: {},
  opts: { orient: 'h', look: 'bead', grid: true, symbols: false, center: false, shapeFill: false, symX: false, symY: false, repSync: false },
  tool: 'pencil', prim: 1, sec: 0, sel: null, clip: null,
  track: { on: false, cur: 0, passes: [], passOf: null },
  stamp: { motif: 'v:heart', size: 7, scale: 1, style: 'fill', rot: 0, accent: true, text: 'LOVE', font: 'large' },
  view3: { shape: 'cuff', wrist: 160, ends: 'ties', form: false, spin: false, paint: false },
  v3: null, dl: undefined, tab: 'layers', hist: [], hi: -1, closed: new Set(), editI: -1,
  img: null,
};
window.__beads = A; // handy for debugging from the console

const chart = new Chart($('chart'), A);
const maker = new Maker(A, {
  store, esc, SYMBOLS, toast: (m) => toast(m),
  onPass: (k) => { A.track.cur = k; const saved = store.get('bps:track') || {}; saved[A.doc.name] = k; store.set('bps:track', saved); },
  paintOff: () => set3d({ paint: false }),
  closed: () => { goPass(A.track.cur, false); chart.request(); },
});

// ---------- core flow ----------
function layersChanged() {
  A.G = geom(A.doc);
  if (A.doc.over.length !== A.G.n) A.doc.over = new Int8Array(A.G.n).fill(-1);
  A.base = renderLayers(A.doc, A.G);
  compose();
}
function compose() {
  const n = A.G.n, np = A.doc.palette.length, o = A.doc.over, b = A.base;
  if (!A.cells || A.cells.length !== n) A.cells = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const v = o[i]; A.cells[i] = v >= 0 && v < np ? v : b[i] < np ? b[i] : 0; }
}
let regenQ = false;
function regenSoon() {
  if (regenQ) return;
  regenQ = true;
  requestAnimationFrame(() => { regenQ = false; layersChanged(); refresh(); });
}
function refresh(o = {}) {
  chart.request();
  if (o.three !== false) sched3d();
  schedPanels();
}
function commit(label) {
  const s = serialize(A.doc);
  if (A.hist[A.hi] === s) return;
  A.hist = A.hist.slice(0, A.hi + 1);
  A.hist.push(s);
  if (A.hist.length > 150) A.hist.shift();
  A.hi = A.hist.length - 1;
  saveSoon(); updUndo();
}
function restore(s) {
  const dims = [A.doc.w, A.doc.h, A.doc.stitch, A.doc.bead].join();
  A.doc = deserialize(s);
  layersChanged();
  renderAll();
  if (dims !== [A.doc.w, A.doc.h, A.doc.stitch, A.doc.bead].join()) chart.fit();
  refresh(); saveSoon(); updUndo();
}
function undo() { if (A.hi > 0) { A.hi--; restore(A.hist[A.hi]); } }
function redo() { if (A.hi < A.hist.length - 1) { A.hi++; restore(A.hist[A.hi]); } }
function updUndo() { $('undoBtn').disabled = A.hi <= 0; $('redoBtn').disabled = A.hi >= A.hist.length - 1; }
function setDoc(d, label) {
  A.doc = d; A.sel = null; A.editI = -1;
  if (A.prim >= d.palette.length) A.prim = Math.min(1, d.palette.length - 1);
  if (A.sec >= d.palette.length) A.sec = 0;
  layersChanged(); commit(label); renderAll(); chart.fit(); refresh();
  A.v3?.set({});
}
let saveT = 0;
function saveSoon() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (!store.set('bps:doc', serialize(A.doc))) toast('Could not save in this browser');
    savePrefs();
  }, 400);
}
function savePrefs() {
  store.set('bps:prefs', { opts: A.opts, view3: A.view3, tab: A.tab, stamp: A.stamp, prim: A.prim, sec: A.sec, track: A.track.on });
}

// ---------- 3D and panel scheduling ----------
let t3 = 0, ch3 = null;
function sched3d(changed) {
  if (!A.v3) return;
  if (changed) { if (ch3 !== 'all') { ch3 ||= new Set(); changed.forEach((i) => ch3.add(i)); } } else ch3 = 'all';
  if (t3) return;
  t3 = setTimeout(() => { t3 = 0; const c = ch3; ch3 = null; if (c === 'all') A.v3.build(); else if (c) A.v3.recolor(c); }, changed ? 50 : 110);
}
let tp = 0;
function schedPanels() {
  clearTimeout(tp);
  tp = setTimeout(() => { renderInfo(); setupTrack(); renderAlong(); renderHandEdits(); renderPalette(); if (A.tab === 'colors') renderColorways(); }, 140);
}

// ---------- painting API used by the chart and the 3D view ----------
function expand(i) {
  const W = A.G.W, H = A.G.H;
  let pts = [[i % W, (i / W) | 0]];
  if (A.opts.symX) pts = pts.concat(pts.map(([c, r]) => [W - 1 - c, r]));
  if (A.opts.symY) pts = pts.concat(pts.map(([c, r]) => [c, H - 1 - r]));
  const P = A.doc.repeat | 0;
  if (A.opts.repSync && P > 1) {
    const out = [];
    for (const [c, r] of pts) for (let rr = r % P; rr < H; rr += P) out.push([c, rr]);
    pts = out;
  }
  return pts.map(([c, r]) => r * W + c);
}
A.strokeBegin = () => { A.snap = A.doc.over.slice(); A.changed = new Set(); };
A.paintPairs = (pairs, sym) => {
  const o = A.doc.over, ch = A.changed || (A.changed = new Set()), np = A.doc.palette.length;
  for (let q = 0; q < pairs.length; q += 2) {
    const col = pairs[q + 1];
    if (col >= np) continue;
    for (const i of sym ? expand(pairs[q]) : [pairs[q]]) {
      if (i < 0 || i >= o.length || o[i] === col) continue;
      o[i] = col;
      A.cells[i] = col >= 0 ? col : A.base[i];
      ch.add(i);
    }
  }
  chart.request();
  sched3d(ch);
};
A.paint = (list, col) => { const pairs = []; for (const i of list) pairs.push(i, col); A.paintPairs(pairs, true); };
A.strokeEnd = (label) => { if (A.changed?.size) { commit(label); schedPanels(); } A.snap = null; A.changed = null; };
A.strokeCancel = () => { if (A.snap) { A.doc.over = A.snap; compose(); refresh(); } A.snap = null; A.changed = null; };
A.fill = (i, col, global) => {
  const target = A.cells[i];
  if (target === col) return;
  const list = [];
  if (global) { for (let k = 0; k < A.cells.length; k++) if (A.cells[k] === target) list.push(k); }
  else {
    const seen = new Uint8Array(A.cells.length), q = [i];
    seen[i] = 1;
    while (q.length) { const k = q.pop(); list.push(k); for (const n of A.G.nb(k)) if (!seen[n] && A.cells[n] === target) { seen[n] = 1; q.push(n); } }
  }
  A.strokeBegin(); A.paint(list, col); A.strokeEnd(global ? 'Recolour' : 'Fill');
};
A.pickColor = (i, second) => { if (second) A.sec = A.cells[i]; else A.prim = A.cells[i]; updColors(); renderPalette(); savePrefs(); };
A.setSel = (s) => { A.sel = s; updSelButtons(); chart.request(); };
A.onHover = (i) => {
  if (i < 0) { $('status').textContent = TOOLS[A.tool]?.h || ''; return; }
  const W = A.G.W, k = A.cells[i], p = A.doc.palette[k];
  const edited = A.doc.over[i] >= 0 ? ' · edited by hand' : '';
  $('status').textContent = `Row ${((i / W) | 0) + 1} · Column ${(i % W) + 1} · ${p?.n || ''} (${SYMBOLS[k] || '?'})${edited}`;
};
function stampBitmap() {
  const s = A.stamp, v = A.opts.orient === 'v';
  if (A.tool === 'text') {
    let font = s.font, scale = 1;
    if (font === 'large2') { font = 'large'; scale = 2; }
    return scaleBm(textBitmap(s.text, font, 1, v), scale);
  }
  let bm = motifBitmap(s.motif, { size: s.size, style: s.style, thick: 1, scale: s.scale, rot: +s.rot, aspect: A.G.ch / A.G.cw }, A.doc);
  if (v) bm = rotBm(bm, 270);
  return bm;
}
A.stampPreview = (i) => {
  const W = A.G.W, pairs = [];
  if (A.tool === 'paste' && A.clip) {
    const { w, h, d } = A.clip, c0 = (i % W) - Math.floor((w - 1) / 2), r0 = ((i / W) | 0) - Math.floor((h - 1) / 2);
    for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < w; dc++) {
      const c = c0 + dc, r = r0 + dr;
      if (c >= 0 && c < W && r >= 0 && r < A.G.H) pairs.push(r * W + c, d[dr * w + dc]);
    }
    return pairs;
  }
  if (A.tool !== 'stamp' && A.tool !== 'text') return null;
  const bm = stampBitmap();
  placeBm(bm, i % W, (i / W) | 0, W, A.G.H, (idx, val) => {
    const col = bm.raw ? val : val === 2 ? (A.stamp.accent ? A.sec : -2) : A.prim;
    if (col >= 0) pairs.push(idx, col);
  });
  return pairs;
};
A.placeStamp = (i) => {
  const pairs = A.stampPreview(i);
  if (!pairs?.length) return;
  A.strokeBegin(); A.paintPairs(pairs, A.tool !== 'paste'); A.strokeEnd(A.tool === 'paste' ? 'Paste' : 'Stamp');
};

// ---------- theme ----------
function readTheme() {
  const p = document.createElement('i');
  p.style.cssText = 'position:absolute;visibility:hidden';
  document.body.append(p);
  const get = (v) => { p.style.color = `var(${v})`; return getComputedStyle(p).color; };
  A.theme = { stage: get('--stage'), ink: get('--ink'), muted: get('--muted'), accent: get('--accent'), bg: get('--bg') };
  p.remove();
}
function onTheme() { readTheme(); chart.draw(); renderRecipes(); if (A.tab === 'colors') renderColorways(); renderLayersPanel(); updStampBtn(); }
new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);

// ---------- small UI helpers ----------
let toastT = 0;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
const pop = $('pop');
let popCb = null, popAnchor = null;
function openPop(anchor, html, cb, after) {
  pop.innerHTML = html; pop.hidden = false; popCb = cb; popAnchor = anchor;
  after?.(pop);
  const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let x = Math.min(r.left, innerWidth - pw - 10), y = r.bottom + 6;
  if (y + ph > innerHeight - 10) y = Math.max(10, r.top - ph - 6);
  pop.style.left = Math.max(10, x) + 'px'; pop.style.top = y + 'px';
  pop.querySelector('button')?.focus({ preventScroll: true });
}
function closePop() { pop.hidden = true; popCb = null; popAnchor?.focus?.({ preventScroll: true }); popAnchor = null; }
pop.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && popCb && popCb(b) !== false) closePop(); });
document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !pop.contains(e.target) && !popAnchor?.contains(e.target)) closePop(); }, true);
function chooseColor(anchor, o, cb) {
  const pal = A.doc.palette;
  let h = o.title ? `<h4>${esc(o.title)}</h4>` : '';
  h += '<div class="grid">' + pal.map((p, i) => `<button data-v="${i}" style="--c:${p.c};color:${luma(p.c) > 0.55 ? '#000' : '#fff'}" title="${esc(p.n)}" aria-label="${esc(p.n)}">${i === o.current ? '✓' : SYMBOLS[i]}</button>`).join('') + '</div>';
  if (o.none) h += `<button class="lnk" data-v="-1">${esc(o.none)}</button> `;
  if (o.remove) h += `<button class="lnk" data-v="rm">Remove this colour from the list</button>`;
  openPop(anchor, h, (b) => { const v = b.dataset.v; if (v == null) return false; cb(v === 'rm' ? 'rm' : +v); });
}
function drawMotifThumb(cv, id) {
  const S = 80;
  cv.width = S; cv.height = S;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, S, S);
  if (!id || id === 'none') { g.strokeStyle = A.theme.muted; g.lineWidth = 4; g.beginPath(); g.moveTo(22, 58); g.lineTo(58, 22); g.stroke(); return; }
  const bm = motifBitmap(id, { size: 13, style: 'fill', thick: 2, scale: 1, rot: 0, aspect: 1, phase: 0.3 }, A.doc);
  const k = Math.max(1, Math.floor((S - 10) / Math.max(bm.w, bm.h))), ox = Math.floor((S - bm.w * k) / 2), oy = Math.floor((S - bm.h * k) / 2);
  for (let y = 0; y < bm.h; y++) for (let x = 0; x < bm.w; x++) {
    const v = bm.d[y * bm.w + x];
    if (bm.raw ? v < 0 : !v) continue;
    g.fillStyle = bm.raw ? A.doc.palette[v]?.c || '#888' : v === 2 ? A.theme.accent : A.theme.ink;
    g.fillRect(ox + x * k + 0.5, oy + y * k + 0.5, k - 1, k - 1);
  }
}
function chooseMotif(anchor, current, allowNone, cb) {
  const list = motifList(A.doc);
  let h = '<div class="mgrid">' + (allowNone ? `<button data-m="none" class="${current === 'none' ? 'on' : ''}"><canvas data-th="none"></canvas>None</button>` : '');
  let grp = '';
  h += list.map((m) => (m.group !== grp ? ((grp = m.group), `<h4 class="mg">${esc(grp)}</h4>`) : '') + `<button data-m="${m.id}" class="${m.id === current ? 'on' : ''}" title="${esc(m.n)}"><canvas data-th="${m.id}"></canvas>${esc(m.n)}</button>`).join('') + '</div>';
  openPop(anchor, h, (b) => { if (!b.dataset.m) return false; cb(b.dataset.m); }, (p) => p.querySelectorAll('canvas[data-th]').forEach((c) => drawMotifThumb(c, c.dataset.th)));
}
// Draw a pattern as a horizontal strip, centred on the middle of its length.
function drawStrip(cv, doc, cells, pal, cssW, cssH) {
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(cssW * d); cv.height = Math.round(cssH * d);
  const g = cv.getContext('2d'), G = geom(doc), z = cv.height / G.width;
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, cv.width, cv.height);
  const vis = Math.ceil(cv.width / (G.ch * z)) + 2;
  const r0 = Math.max(0, Math.floor(G.H / 2 - vis / 2));
  const off = G.H * G.ch * z < cv.width ? (cv.width - G.length * z) / 2 : 0;
  const gap = z > 3 ? 0.5 : 0;
  for (let r = r0; r < Math.min(G.H, r0 + vis); r++) for (let c = 0; c < G.W; c++) {
    g.fillStyle = pal[cells[r * G.W + c]]?.c || '#888';
    g.fillRect(off + (G.y0(c, r) - r0 * G.ch) * z + gap, (G.width - G.x0(c, r) - G.cw) * z + gap, G.ch * z - gap * 2, G.cw * z - gap * 2);
  }
}

// ---------- header ----------
$('undoBtn').innerHTML = ICON.undo; $('redoBtn').innerHTML = ICON.redo;
$('undoBtn').onclick = undo; $('redoBtn').onclick = redo;
$('docName').addEventListener('input', (e) => { A.doc.name = e.target.value.slice(0, 60) || 'Untitled bracelet'; });
$('docName').addEventListener('change', () => commit('Rename'));
$('surpriseBtn').onclick = () => { const d = surpriseDoc(); setDoc(d, 'Surprise'); toast('New design: ' + d.name); };
$('libBtn').onclick = openLibrary;
$('makeBtn').onclick = () => maker.show();
$('alongMake').onclick = () => maker.show();
$('exportBtn').onclick = (e) => openExport(e.currentTarget);

// ---------- tabs ----------
function setTab(t) {
  A.tab = t;
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
  document.querySelectorAll('.pane').forEach((p) => (p.hidden = p.dataset.pane !== t));
  if (t === 'colors') renderColorways();
  if (t === 'designs') renderRecipes();
  savePrefs();
}
$('tabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });

// ---------- designs ----------
let recipesDrawn = '', recipeTag = 'All';
$('recipeTags').innerHTML = ['All', ...RECIPE_TAGS].map((t) => `<button class="chip" data-tag="${esc(t)}" aria-pressed="${t === 'All'}">${esc(t)}</button>`).join('');
$('recipeTags').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tag]');
  if (!b) return;
  recipeTag = b.dataset.tag;
  $('recipeTags').querySelectorAll('[data-tag]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $('recipes').querySelectorAll('.recipe').forEach((el) => (el.hidden = recipeTag !== 'All' && el.dataset.tag !== recipeTag));
});
function renderRecipes() {
  const key = A.theme.ink;
  const host = $('recipes');
  if (recipesDrawn === key && host.children.length) return;
  recipesDrawn = key;
  host.innerHTML = RECIPES.map((r) => `<button class="recipe" data-r="${r.id}" data-tag="${esc(r.tag || '')}"${recipeTag !== 'All' && r.tag !== recipeTag ? ' hidden' : ''}><canvas></canvas><b>${esc(r.n)}</b><small></small></button>`).join('');
  host.querySelectorAll('.recipe').forEach((b) => {
    const d = recipeDoc(b.dataset.r), G = geom(d), cells = renderLayers(d, G);
    drawStrip(b.querySelector('canvas'), d, cells, d.palette, 150, 34);
    b.querySelector('small').textContent = `${d.w} × ${d.h} · ${d.stitch === 'loom' ? 'loom' : d.stitch}`;
  });
}
$('recipes').addEventListener('click', (e) => {
  const b = e.target.closest('[data-r]');
  if (!b) return;
  const d = recipeDoc(b.dataset.r);
  d.bead = A.doc.bead;
  setDoc(d, 'Design');
  toast(d.name + ' loaded. Its layers are in the Layers tab.');
});

// ---------- layers ----------
// ---------- pattern generators ----------
{
  // styles in two groups: the ancient & tribal set, then the loom-band set
  const AFRICA = ['ndebele', 'ndebelehouse', 'zulu', 'maasai', 'kenya'];
  const keys = Object.keys(STYLES).filter((k) => k !== 'any' && !AFRICA.includes(k)), cut = keys.indexOf('confetti');
  const opts = (ks) => ks.map((k) => `<option value="${k}">${esc(STYLES[k])}</option>`).join('');
  $('genStyle').innerHTML = `<optgroup label="Ancient & tribal">${opts(keys.slice(0, cut))}</optgroup><optgroup label="African beadwork">${opts(AFRICA)}</optgroup><optgroup label="Loom bands">${opts(keys.slice(cut))}</optgroup><option value="any">Mix of everything</option>`;
}
$('genForm').innerHTML = '<option value="any">Any kind</option>' + Object.entries(GEO_FORMS).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
const keepPal = () => ($('genKeep').checked ? A.doc.palette : null);
$('genLang').onclick = () => { const d = langDoc($('genStyle').value, undefined, keepPal()); d.bead = A.doc.bead; setDoc(d, 'Pattern language'); toast(d.name + ': its script is in the Layers tab.'); };
$('genEng').innerHTML = '<option value="any">Any engine</option>' + Object.entries(ENGINES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
$('genRun').onclick = runEngineDoc;
function runEngineDoc() { const d = engineDoc($('genEng').value, undefined, keepPal()); d.bead = A.doc.bead; setDoc(d, 'Pattern engine'); toast(d.name + ': its settings are in the Layers tab.'); }
// names, hidden messages, flags and teams
$('nameStyle').innerHTML = Object.entries(NAME_STYLES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('') + '<option value="any">Any style</option>';
$('msgCode').innerHTML = Object.entries(CODES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
const nameText = () => $('nameIn').value.trim() || 'Amani';
$('nameGo').onclick = () => { const d = nameDoc(nameText(), $('nameStyle').value, undefined, keepPal()); d.bead = A.doc.bead; setDoc(d, 'Name bracelet'); toast(d.name + ': change the name in the Layers tab.'); };
$('nameMany').onclick = () => showVariations('name', nameText(), 'Name bracelets for ' + nameText());
$('nameIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('nameGo').click(); });
$('msgGo').onclick = () => {
  const t = $('msgIn').value.trim() || 'I LOVE YOU', d = messageDoc(t, $('msgCode').value, undefined, keepPal()); d.bead = A.doc.bead;
  setDoc(d, 'Hidden message'); toast('Message hidden: the key is in the Layers tab.');
};
$('msgIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('msgGo').click(); });
const myTeams = () => store.get('bps:teams') || [];
// every set of team colours: flags, clubs, schools and the ones saved here
function teamList() {
  return [...FLAGS.map((f) => ({ key: 'f:' + f.id, g: 'Flags', n: f.n, cols: f.cols, flag: f.id })), ...TEAMS.map((t, i) => ({ key: 't:' + i, g: t.g, n: t.n, cols: t.cols })), ...myTeams().map((t, i) => ({ key: 'm:' + i, g: 'My teams', n: t.n, cols: t.cols }))];
}
function teamOptions(sel) {
  const list = teamList(), groups = [...new Set(list.map((t) => t.g))], v = sel.value;
  sel.innerHTML = groups.map((g) => `<optgroup label="${esc(g)}">${list.filter((t) => t.g === g).map((t) => `<option value="${t.key}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('');
  if (v && list.some((t) => t.key === v)) sel.value = v;
}
const teamOf = (key) => teamList().find((t) => t.key === key) || teamList()[0];
function flagLayouts() {
  const t = teamOf($('flagSel').value), v = $('flagLay').value;
  $('flagLay').innerHTML = (t.flag ? '<option value="flag">The flag</option>' : '') + Object.entries(TEAM_LAYOUTS).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
  if ([...$('flagLay').options].some((o) => o.value === v)) $('flagLay').value = v;
}
teamOptions($('flagSel')); flagLayouts();
$('flagSel').addEventListener('change', flagLayouts);
$('flagGo').onclick = () => {
  const t = teamOf($('flagSel').value), lay = $('flagLay').value;
  const d = lay === 'flag' && t.flag ? flagDoc(t.flag, Math.max(9, A.doc.w)) : teamDoc(t.cols, lay, $('nameIn').value, A.doc.w >= 7 ? A.doc.w : 11);
  d.bead = A.doc.bead; setDoc(d, 'Team band'); toast(d.name);
};
$('genGeo').onclick = () => { const d = geoDoc($('genForm').value, undefined, keepPal()); d.bead = A.doc.bead; setDoc(d, 'Random geometry'); toast(d.name + ': change it in the Layers tab.'); };

// ---------- variations grid: a dozen designs from one generator ----------
let genSet = null, ggJob = 0;
const selName = (id) => $(id).selectedOptions[0]?.textContent || '';
function showVariations(kind, key, label) {
  const seed0 = Math.floor(Math.random() * 1e9);
  const docs = kind === 'name' ? Array.from({ length: 12 }, (_, k) => nameDoc(key, 'any', (seed0 + k * 7919) % 1e9, keepPal())) : variations(kind, key, 12, keepPal());
  genSet = { kind, key, label, docs };
  renderGenGrid();
}
$('genLangMany').onclick = () => showVariations('lang', $('genStyle').value, selName('genStyle'));
$('genGeoMany').onclick = () => showVariations('geo', $('genForm').value, selName('genForm'));
$('genEngMany').onclick = () => showVariations('engine', $('genEng').value, selName('genEng'));
function renderGenGrid() {
  const host = $('genGrid'), job = ++ggJob;
  host.hidden = false;
  host.innerHTML = `<div class="gghead"><b>${esc(genSet.label)}: pick one</b><button class="btn sm" data-gg="more">12 more</button><button class="btn sm" data-gg="sheet" title="All twelve side by side on one picture">Save as sheet</button><button class="btn sm" data-gg="close" aria-label="Close the ideas">×</button></div>`
    + '<div class="recipes">' + genSet.docs.map((d, k) => `<button class="recipe" data-gk="${k}"><canvas></canvas><b>${esc(d.name)}</b><small>${d.w} × ${d.h} · ${esc(d.stitch)}</small></button>`).join('') + '</div>';
  // engines can take a moment each: draw the thumbnails one per frame
  const btns = [...host.querySelectorAll('[data-gk]')];
  const step = (k) => {
    if (job !== ggJob || k >= btns.length) return;
    const d = genSet.docs[k];
    drawStrip(btns[k].querySelector('canvas'), d, renderLayers(d, geom(d)), d.palette, 150, 34);
    requestAnimationFrame(() => step(k + 1));
  };
  step(0);
}
$('genGrid').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || !genSet) return;
  if (b.dataset.gk) {
    const d = deserialize(serialize(genSet.docs[+b.dataset.gk]));
    d.bead = A.doc.bead;
    setDoc(d, 'Pick an idea');
    $('genGrid').querySelectorAll('[data-gk]').forEach((x) => x.classList.toggle('on', x === b));
    toast(d.name + ' loaded. Change it in the Layers tab.');
  }
  if (b.dataset.gg === 'more') showVariations(genSet.kind, genSet.key, genSet.label);
  if (b.dataset.gg === 'sheet') saveSheet(genSet.docs, genSet.label);
  if (b.dataset.gg === 'close') { $('genGrid').hidden = true; genSet = null; ggJob++; }
});

$('addType').innerHTML = Object.entries(LAYERS).filter(([k]) => k !== 'raster').map(([k, t]) => `<option value="${k}">${t.n}</option>`).join('');
$('addType').value = 'motifs';
$('addLayer').onclick = () => {
  const t = $('addType').value, l = makeLayer(t);
  if (t === 'motifs') { l.size = Math.max(3, A.doc.w - 2); }
  const np = A.doc.palette.length;
  if (t === 'border' || t === 'scatter' || t === 'text' || t === 'tile' || t === 'code') l.colors = [Math.min(2, np - 1)];
  if (t === 'gradient') l.colors = [0, 1, 2, 3].filter((k) => k < np);
  if (t === 'weave') l.colors = [1, 0].filter((k) => k < np);
  if (t === 'sym') { l.colors = [1, 2, 3].filter((k) => k < np); l.colors2 = [Math.min(np - 1, 4)]; }
  if (t === 'engine') { l.colors = [0, 1, 2, 3, 4].filter((k) => k < np); l.colors2 = [Math.min(1, np - 1)]; }
  if (t === 'tilegrid') { l.tw = Math.min(12, Math.max(4, A.doc.w)); l.th = A.doc.w; l.g = starterTile(l.tw, l.th, A.prim, A.sec === A.prim ? Math.min(np - 1, A.prim + 1) : A.sec); l.gw = l.tw; l.gh = l.th; }
  if (t === 'lang') { l.style = A.lastStyle || 'sampler'; l.script = writeScript(l.style, Math.floor(Math.random() * 1e5), A.doc.w, np); }
  A.doc.layers.push(l);
  layersChanged(); commit('Add layer'); renderLayersPanel(); refresh();
};
const COLOR_LABEL = { fill: 'Colour', split: 'First, then second', stripes: 'Colours in order', geo: 'Colours in order', noise: 'Colours', motifs: 'Colours', text: 'Colour', scatter: 'Colours', border: 'Colours', gradient: 'Colours in order', weave: 'Colours', tile: 'Colour', code: 'Dots and 1s', sym: 'Colours in bands' };
const ENGINE_COLS = { wfc: ['Sample colours (. B C D…)', ''], rd: ['Colours from low to high', ''], knot: ['Areas', 'Lines'], marble: ['Water, then inks', ''], patch: ['Blocks', 'Seams'], glass: ['Glass', 'Lead lines'], contour: ['Ground, then levels', 'Lines (one per level)'], frost: ['Ground, then oldest to newest', ''], life: ['Dead, then alive (first born to last)', ''], vine: ['Ground, stem, leaves, flowers', ''], ripple: ['Colours from low to high', ''], cords: ['Ground, then cords', 'Outline'], sand: ['0, 1, 2 and 3 grains', ''], sashiko: ['Areas', 'Stitches'], maze: ['Walls, then paths', 'Longest route'] };
const COLOR2_LABEL = { motifs: 'Accent colours', text: 'Outline', tile: 'Accent', code: 'Dashes and 0s', sym: 'Outline' };
function slotsHtml(list, vals, [min, max], none, label) {
  const pal = A.doc.palette;
  const s = vals.map((v, k) => {
    const p = pal[v];
    return `<button class="sw${v < 0 || !p ? ' none' : ''}" data-list="${list}" data-slot="${k}" style="${p ? `--c:${p.c}` : ''}" title="${p ? esc(p.n) : 'None'}" aria-label="${p ? esc(p.n) : 'No colour'}"></button>`;
  }).join('');
  const add = vals.length < max ? `<button class="sw add" data-list="${list}" data-slot="add" aria-label="Add a colour">+</button>` : '';
  return `<div class="lrow"><span>${label}</span><div class="slots">${s}${add}</div></div>`;
}
function paramHtml(p, l) {
  const v = l[p.k];
  if (p.t === 'range') return `<label class="pr"><span>${p.n}</span><input type="range" data-k="${p.k}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${v}"><output>${fmt(+v, 1)}${p.u || ''}</output></label>`;
  if (p.t === 'select') return `<div class="lrow"><span>${p.n}</span><select data-k="${p.k}">${Object.entries(p.o).map(([k, n]) => `<option value="${k}"${String(v) === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
  if (p.t === 'check') return `<div class="lrow"><label class="chip"><input type="checkbox" data-k="${p.k}"${v ? ' checked' : ''}> ${p.n}</label></div>`;
  if (p.t === 'text') return `<div class="lrow"><span>${p.n}</span><input type="text" data-k="${p.k}" value="${esc(v ?? '')}" maxlength="60"></div>`;
  if (p.t === 'script') return `<div class="lscript"><span>${p.n}</span><textarea data-k="${p.k}" spellcheck="false" autocapitalize="off" rows="${Math.min(12, Math.max(5, String(v || '').split('\n').length + 1))}" aria-label="${p.n}">${esc(v ?? '')}</textarea><p class="hint lerr${langErrors(l, A.doc).length ? " bad" : ""}" data-err>${esc(errText(l))}</p><div class="lsrow"><button class="btn sm acc" data-act="write">Write a new one</button><details class="lhelp"><summary>How to write</summary><pre>${esc(LANG_HELP)}</pre></details></div></div>`;
  if (p.t === 'tilegrid') return tileEditorHtml(l);
  if (p.t === 'motif') return `<div class="lrow"><span>${p.n}</span><button class="motifbtn" data-mk="${p.k}"><canvas data-th="${esc(v)}"></canvas><span>${esc(motifName(v, A.doc))}</span></button></div>`;
  return '';
}
function errText(l) {
  const e = langErrors(l, A.doc);
  return e.length ? e.slice(0, 3).map((x) => (x.line ? `Line ${x.line}: ` : '') + x.msg).join(' · ') : 'Letters are colours: A is the first colour in your palette.';
}
function layerCard(l, k) {
  const T = LAYERS[l.type], info = layerInfo(l, A.doc), n = A.doc.layers.length;
  const closed = A.closed.has(l.id);
  let body = '';
  const ec = l.type === 'engine' ? ENGINE_COLS[l.engine] || ENGINE_COLS.marble : null;
  if (T.colors[1] > 0) body += slotsHtml('colors', l.colors, T.colors, T.none, ec ? ec[0] : COLOR_LABEL[l.type] || 'Colours');
  if (T.colors2 && (!ec || ec[1])) body += slotsHtml('colors2', l.colors2 || [], T.colors2, true, ec ? ec[1] : COLOR2_LABEL[l.type] || 'Accent');
  if (ec) body += `<p class="hint">${esc(engineNote(l, A.doc))}</p>`;
  body += T.params.filter((p) => !p.show || p.show(l, info)).map((p) => paramHtml(p, l)).join('');
  if (l.type === 'raster') body += `<p class="hint">Picture, ${l.rw} × ${l.rh} beads.</p>`;
  if (l.type === 'code') body += codeNote(l);
  const m = A.doc.palette[l.mask];
  body += `<div class="lrow"><span>Only paint on</span><div class="slots"><button class="sw${m ? '' : ' none'}" data-list="mask" data-slot="0" style="${m ? `--c:${m.c}` : ''}" title="${m ? esc(m.n) : 'Anywhere'}" aria-label="Paint only on ${m ? esc(m.n) : 'any colour'}"></button><small>${m ? esc(m.n) : 'Anywhere'}</small></div></div>`;
  return `<div class="layer${l.on ? '' : ' off'}${closed ? ' closed' : ''}" data-id="${l.id}">
    <header>
      <button class="ib" data-act="vis" aria-pressed="false" title="${l.on ? 'Hide' : 'Show'} layer" aria-label="${l.on ? 'Hide' : 'Show'} layer">${l.on ? ICON.eye : ICON.eyeoff}</button>
      <b data-act="toggle">${esc(T.n)}${l.type === 'motifs' ? ' · ' + esc(motifName(l.motif, A.doc)) : T.params[0]?.t === 'select' ? ' · ' + esc(T.params[0].o[l[T.params[0].k]] || '') : l.type === 'code' ? ' · ' + esc(l.text || '') : ''}</b>
      ${T.seed ? `<button class="ib" data-act="dice" title="New random variation" aria-label="New random variation">${ICON.dice}</button>` : ''}
      <button class="ib" data-act="up" title="Move up" aria-label="Move layer up"${k === 0 ? ' disabled' : ''}>${ICON.up}</button>
      <button class="ib" data-act="down" title="Move down" aria-label="Move layer down"${k === n - 1 ? ' disabled' : ''}>${ICON.down}</button>
      <button class="ib" data-act="dup" title="Duplicate" aria-label="Duplicate layer">${ICON.dup}</button>
      <button class="ib" data-act="del" title="Delete" aria-label="Delete layer">${ICON.trash}</button>
    </header>
    <div class="lbody">${body}</div>
  </div>`;
}
function renderLayersPanel() {
  const host = $('layers');
  host.innerHTML = A.doc.layers.map(layerCard).join('') || '<p class="hint">No layers: the pattern is the first palette colour plus hand edits. Add one below.</p>';
  host.querySelectorAll('canvas[data-th]').forEach((c) => drawMotifThumb(c, c.dataset.th));
  host.querySelectorAll('[data-tg]').forEach(initTileEditor);
  renderHandEdits();
}
function rerenderCard(id) {
  const k = A.doc.layers.findIndex((l) => l.id === id), el = $('layers').querySelector(`[data-id="${id}"]`);
  if (k < 0 || !el) return renderLayersPanel();
  const tmp = document.createElement('div');
  tmp.innerHTML = layerCard(A.doc.layers[k], k);
  const card = tmp.firstElementChild;
  el.replaceWith(card);
  card.querySelectorAll('canvas[data-th]').forEach((c) => drawMotifThumb(c, c.dataset.th));
  card.querySelectorAll('[data-tg]').forEach(initTileEditor);
}
const layerOf = (el) => A.doc.layers.find((l) => l.id === el.closest('.layer')?.dataset.id);
$('layers').addEventListener('input', (e) => {
  const k = e.target.dataset.k, l = layerOf(e.target);
  if (!k || !l) return;
  const t = e.target;
  if (t.type === 'range') { l[k] = +t.value; const out = t.parentElement.querySelector('output'); const p = LAYERS[l.type].params.find((q) => q.k === k); out.textContent = fmt(+t.value, 1) + (p?.u || ''); }
  else if (t.type === 'text') l[k] = t.value;
  else if (t.tagName === 'TEXTAREA') { l[k] = t.value; clearTimeout(t.errT); t.errT = setTimeout(() => { const el = t.parentElement.querySelector('[data-err]'); if (el) { el.textContent = errText(l); el.classList.toggle('bad', langErrors(l, A.doc).length > 0); } }, 250); }
  else return;
  if (l.type === 'tilegrid' && (k === 'tw' || k === 'th')) { fitTile(l); const ed = t.closest('.layer').querySelector('[data-tg]'); if (ed) initTileEditor(ed); }
  // growth simulations are heavy: wait until the slider rests
  if (l.type === 'engine' && l.engine === 'rd') { clearTimeout(t.slowT); t.slowT = setTimeout(regenSoon, 220); return; }
  regenSoon();
});
$('layers').addEventListener('change', (e) => {
  const k = e.target.dataset.k, l = layerOf(e.target);
  if (!k || !l) return;
  const t = e.target;
  if (t.type === 'checkbox') l[k] = t.checked;
  else if (t.tagName === 'SELECT') l[k] = t.value;
  layersChanged(); refresh(); commit('Edit layer');
  if (t.tagName === 'SELECT' || t.type === 'checkbox') rerenderCard(l.id);
});
$('layers').addEventListener('click', (e) => {
  const b = e.target.closest('button, b[data-act]');
  if (!b) return;
  const l = layerOf(b);
  if (!l) return;
  const L = A.doc.layers, k = L.indexOf(l), T = LAYERS[l.type];
  const act = b.dataset.act;
  if (b.dataset.tgt || b.dataset.tgm || b.dataset.tga) return tileButton(b, l);
  const done = (label) => { layersChanged(); refresh(); commit(label); renderLayersPanel(); };
  if (act === 'toggle') { A.closed.has(l.id) ? A.closed.delete(l.id) : A.closed.add(l.id); b.closest('.layer').classList.toggle('closed'); return; }
  if (act === 'vis') { l.on = !l.on; return done(l.on ? 'Show layer' : 'Hide layer'); }
  if (act === 'write') { l.seed = 1 + Math.floor(Math.random() * 99999); l.script = writeScript(l.style || 'any', Math.floor(Math.random() * 1e5), A.doc.w, A.doc.palette.length); A.lastStyle = l.style; return done('Write a pattern'); }
  if (act === 'dice') { l.seed = 1 + Math.floor(Math.random() * 99999); return done('New variation'); }
  if (act === 'up' && k > 0) { [L[k - 1], L[k]] = [L[k], L[k - 1]]; return done('Move layer'); }
  if (act === 'down' && k < L.length - 1) { [L[k + 1], L[k]] = [L[k], L[k + 1]]; return done('Move layer'); }
  if (act === 'dup') { const c = JSON.parse(JSON.stringify({ ...l, data: undefined })); if (l.data) c.data = l.data.slice(); c.id = makeLayer('fill').id; L.splice(k + 1, 0, c); return done('Duplicate layer'); }
  if (act === 'del') { L.splice(k, 1); return done('Delete layer'); }
  if (b.dataset.mk) {
    const key = b.dataset.mk;
    return chooseMotif(b, l[key], key === 'motif2', (id) => { l[key] = id; if (key === 'motif' && id[0] === 'v' && !l.size) l.size = 7; layersChanged(); refresh(); commit('Motif'); rerenderCard(l.id); });
  }
  if (b.dataset.list) {
    const list = b.dataset.list, slot = b.dataset.slot;
    if (list === 'mask') return chooseColor(b, { current: l.mask, none: 'Anywhere', title: 'Paint this layer only on' }, (v) => { l.mask = v === 'rm' ? -1 : v; done('Layer mask'); });
    const arr = (l[list] ||= []), lim = list === 'colors' ? T.colors : T.colors2;
    if (slot === 'add') { arr.push(Math.min(arr.length ? arr[arr.length - 1] + 1 : 1, A.doc.palette.length - 1)); return done('Add colour'); }
    const idx = +slot;
    const allowNone = list === 'colors2' || T.none;
    chooseColor(b, { current: arr[idx], none: allowNone ? 'None (leave a gap)' : null, remove: arr.length > lim[0] }, (v) => {
      if (v === 'rm') arr.splice(idx, 1); else arr[idx] = v;
      done('Layer colour');
    });
  }
});
function renderHandEdits() {
  let n = 0;
  for (const v of A.doc.over) if (v >= 0) n++;
  $('handEdits').innerHTML = n
    ? `<span>${n.toLocaleString()} ${n === 1 ? 'bead' : 'beads'} drawn by hand.</span><button class="btn sm" id="clearEdits">Clear hand edits</button><button class="btn sm" id="flatten">Flatten into one layer</button>`
    : '<span>No hand edits yet. Draw on the chart to add some.</span><button class="btn sm" id="flatten">Flatten into one layer</button>';
}
$('handEdits').addEventListener('click', (e) => {
  if (e.target.id === 'clearEdits') { A.doc.over.fill(-1); compose(); refresh(); commit('Clear hand edits'); toast('Hand edits cleared'); }
  if (e.target.id === 'flatten') {
    A.doc.layers = [makeLayer('raster', { rw: A.doc.w, rh: A.doc.h, data: Uint8Array.from(A.cells), colors: [] })];
    A.doc.over.fill(-1);
    layersChanged(); refresh(); commit('Flatten'); renderLayersPanel(); toast('Flattened into one picture layer');
  }
});

// ---------- draw panel and toolbar ----------
function buildToolbar() {
  $('toolbar').innerHTML = TB_TOOLS.map((t) => `<button class="tool" data-tool="${t}" title="${TOOLS[t].n} (${TOOLS[t].k})" aria-label="${TOOLS[t].n}">${ICON[t]}</button>`).join('')
    + `<span class="sep"></span><div class="colors"><button class="c1" id="c1" title="1st colour" aria-label="Choose the 1st colour"></button><button class="c2" id="c2" title="2nd colour" aria-label="Choose the 2nd colour"></button></div>`
    + `<button class="tool" id="swapBtn" title="Swap colours (X)" aria-label="Swap colours">${ICON.swap}</button><span class="sep"></span>`
    + `<button class="tool" id="tbSymX" title="Mirror across the band" aria-label="Mirror across the band">${ICON.symX}</button><button class="tool" id="tbSymY" title="Mirror end to end" aria-label="Mirror end to end">${ICON.symY}</button>`
    + `<span class="spacer"></span><button class="tool" id="zOut" title="Zoom out (−)" aria-label="Zoom out">${ICON.zout}</button><button class="tool" id="zIn" title="Zoom in (+)" aria-label="Zoom in">${ICON.zin}</button><button class="tool" id="zFit" title="Fit (0); press F to see it all" aria-label="Fit to view">${ICON.fit}</button><button class="tool" id="orient" title="Turn the chart (V)" aria-label="Turn the chart">${ICON.orient}</button>`;
  $('toolGrid').innerHTML = ['pencil', 'eraser', 'restore', 'fill', 'line', 'rect', 'ellipse', 'picker', 'select', 'stamp', 'text', 'hand'].map((t) => `<button data-tool="${t}" title="${TOOLS[t].k ? 'Key ' + TOOLS[t].k : ''}">${ICON[t]}${TOOLS[t].n}</button>`).join('');
  $('stampStyle').innerHTML = Object.entries(VSTYLES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
}
function setTool(t) {
  A.tool = t; chart.preview = null;
  updTools(); chart.request(); savePrefs();
  $('status').textContent = TOOLS[t]?.h || '';
}
function updTools() {
  document.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === A.tool));
  $('toolHint').textContent = TOOLS[A.tool]?.h || '';
  $('tbSymX').setAttribute('aria-pressed', A.opts.symX); $('tbSymY').setAttribute('aria-pressed', A.opts.symY);
  $('symX').checked = A.opts.symX; $('symY').checked = A.opts.symY; $('repSync').checked = A.opts.repSync; $('shapeFill').checked = A.opts.shapeFill;
}
function updColors() {
  const p = A.doc.palette;
  $('c1').style.background = p[A.prim]?.c; $('c2').style.background = p[A.sec]?.c;
  $('c1').title = '1st colour: ' + (p[A.prim]?.n || ''); $('c2').title = '2nd colour: ' + (p[A.sec]?.n || '');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tool]');
  if (b && (b.closest('#toolbar') || b.closest('#toolGrid'))) setTool(b.dataset.tool);
});
$('toolbar').addEventListener('click', (e) => {
  const id = e.target.closest('button')?.id;
  const mid = () => [chart.wPx / 2, chart.hPx / 2];
  if (id === 'c1') chooseColor($('c1'), { current: A.prim, title: '1st colour' }, (v) => { A.prim = v; updColors(); renderPalette(); savePrefs(); });
  if (id === 'c2') chooseColor($('c2'), { current: A.sec, title: '2nd colour' }, (v) => { A.sec = v; updColors(); renderPalette(); savePrefs(); });
  if (id === 'swapBtn') swapColors();
  if (id === 'tbSymX') { A.opts.symX = !A.opts.symX; updTools(); savePrefs(); }
  if (id === 'tbSymY') { A.opts.symY = !A.opts.symY; updTools(); savePrefs(); }
  if (id === 'zIn') chart.zoomAt(1.3, ...mid());
  if (id === 'zOut') chart.zoomAt(1 / 1.3, ...mid());
  if (id === 'zFit') chart.fit();
  if (id === 'orient') toggleOrient();
});
function swapColors() { [A.prim, A.sec] = [A.sec, A.prim]; updColors(); renderPalette(); savePrefs(); }
function toggleOrient() { A.opts.orient = A.opts.orient === 'v' ? 'h' : 'v'; chart.sprites.clear(); chart.fit(); savePrefs(); }
for (const id of ['symX', 'symY', 'repSync', 'shapeFill']) $(id).addEventListener('change', (e) => { A.opts[id] = e.target.checked; updTools(); savePrefs(); });
function updStampBtn() {
  const s = A.stamp, kind = s.motif[0];
  const b = $('stampMotif');
  b.innerHTML = `<canvas></canvas><span>${esc(motifName(s.motif, A.doc))}</span>`;
  drawMotifThumb(b.querySelector('canvas'), s.motif);
  $('stampSize').closest('.pr').hidden = kind !== 'v' && kind !== 'g';
  $('stampStyle').closest('.field').hidden = kind !== 'v';
  $('stampScale').closest('.pr').hidden = kind === 'v' || kind === 'g';
  $('stampSize').value = s.size; $('stampScale').value = s.scale; $('stampStyle').value = s.style; $('stampRot').value = s.rot;
  $('stampAccent').checked = s.accent; $('stampText').value = s.text; $('stampFont').value = s.font;
  syncOutputs($('side'));
}
$('stampMotif').onclick = (e) => chooseMotif(e.currentTarget, A.stamp.motif, false, (id) => { A.stamp.motif = id; updStampBtn(); setTool('stamp'); savePrefs(); });
const stampInputs = { stampSize: ['size', Number], stampScale: ['scale', Number], stampStyle: ['style', String], stampRot: ['rot', Number], stampText: ['text', String], stampFont: ['font', String] };
for (const [id, [k, f]] of Object.entries(stampInputs)) $(id).addEventListener('input', (e) => { A.stamp[k] = f(e.target.value); syncOutputs($('side')); if (id === 'stampText' || id === 'stampFont') setTool('text'); savePrefs(); });
$('stampAccent').addEventListener('change', (e) => { A.stamp.accent = e.target.checked; savePrefs(); });
function syncOutputs(root) { root.querySelectorAll('output[for]').forEach((o) => { const i = $(o.htmlFor); if (i) o.textContent = i.value; }); }

// selection operations
function selBox() {
  const s = A.sel;
  if (!s) return null;
  return { c0: Math.min(s.c0, s.c1), c1: Math.max(s.c0, s.c1), r0: Math.min(s.r0, s.r1), r1: Math.max(s.r0, s.r1) };
}
function updSelButtons() {
  const has = !!A.sel;
  document.querySelectorAll('#selBtns button').forEach((b) => (b.disabled = b.dataset.sel === 'paste' ? !A.clip : !has));
  const s = selBox();
  $('selHint').textContent = s ? `Selected ${s.c1 - s.c0 + 1} × ${s.r1 - s.r0 + 1} beads (columns ${s.c0 + 1}–${s.c1 + 1}, rows ${s.r0 + 1}–${s.r1 + 1}).` : 'Drag with the Select tool to pick an area. Ctrl+C, Ctrl+X and Ctrl+V work too.';
}
function selOp(op) {
  const W = A.G.W, s = selBox();
  if (op === 'paste') { if (A.clip) { setTool('paste'); toast('Click the chart to paste'); } return; }
  if (!s) return;
  const pairs = [];
  const each = (fn) => { for (let r = s.r0; r <= s.r1; r++) for (let c = s.c0; c <= s.c1; c++) fn(c, r, r * W + c); };
  if (op === 'copy' || op === 'cut') {
    const w = s.c1 - s.c0 + 1, h = s.r1 - s.r0 + 1, d = new Int16Array(w * h);
    each((c, r, i) => (d[(r - s.r0) * w + (c - s.c0)] = A.cells[i]));
    A.clip = { w, h, d };
    if (op === 'copy') { toast('Copied ' + w + ' × ' + h + ' beads'); updSelButtons(); return; }
    each((c, r, i) => pairs.push(i, A.sec));
  }
  if (op === 'clear') each((c, r, i) => pairs.push(i, A.sec));
  if (op === 'flipA') each((c, r, i) => pairs.push(i, A.cells[(s.r0 + s.r1 - r) * W + c]));
  if (op === 'flipX') each((c, r, i) => pairs.push(i, A.cells[r * W + (s.c0 + s.c1 - c)]));
  if (op === 'repeat') {
    const h = s.r1 - s.r0 + 1;
    for (let r = 0; r < A.G.H; r++) {
      if (r >= s.r0 && r <= s.r1) continue;
      const src = s.r0 + (((r - s.r0) % h) + h) % h;
      for (let c = s.c0; c <= s.c1; c++) pairs.push(r * W + c, A.cells[src * W + c]);
    }
  }
  if (op === 'motif') {
    const w = s.r1 - s.r0 + 1, h = s.c1 - s.c0 + 1, d = new Array(w * h);
    const tally = {};
    each((c, r, i) => { if (c === s.c0 || c === s.c1 || r === s.r0 || r === s.r1) tally[A.cells[i]] = (tally[A.cells[i]] || 0) + 1; });
    const clear = +Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
    each((c, r, i) => (d[(s.c1 - c) * w + (r - s.r0)] = A.cells[i] === clear ? -1 : A.cells[i]));
    A.doc.custom.push({ n: 'My motif ' + (A.doc.custom.length + 1), w, h, d });
    A.stamp.motif = 'c:' + (A.doc.custom.length - 1);
    commit('Save motif'); updStampBtn(); toast('Saved as a motif. Use it with Stamp or in a Motif layer.');
    return;
  }
  if (pairs.length) { A.strokeBegin(); A.paintPairs(pairs, false); A.strokeEnd('Selection'); }
}
$('selBtns').addEventListener('click', (e) => { const b = e.target.closest('[data-sel]'); if (b) selOp(b.dataset.sel); });

// ---------- palette ----------
function counts() {
  const c = new Array(A.doc.palette.length).fill(0);
  for (const v of A.cells) c[v]++;
  return c;
}
function renderPalette() {
  const cnt = counts(), pal = A.doc.palette;
  $('palette').innerHTML = pal.map((p, i) => `<button class="pal${i === A.editI ? ' on' : ''}" data-i="${i}" title="Click: draw with it. Right-click: 2nd colour."><i style="--c:${p.c}"></i><span class="sym">${SYMBOLS[i]}</span><span class="nm">${esc(p.n)}</span><span class="tag">${cnt[i] ? cnt[i].toLocaleString() : 'unused'}</span>${i === A.prim ? '<span class="role">1st</span>' : i === A.sec ? '<span class="role r2">2nd</span>' : '<span></span>'}</button>`).join('');
  if (A.tab === 'draw' || true) updColors();
  renderPalEdit();
}
const SWATCHES = [...new Map(COLORWAYS.flatMap((c) => c.c).map((p) => [p.c, p])).values()];
function renderPalEdit() {
  const i = A.editI, p = A.doc.palette[i], el = $('palEdit');
  if (!p) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="crow"><input type="color" id="peColor" value="${p.c}" aria-label="Colour"><input type="text" id="peName" value="${esc(p.n)}" aria-label="Colour name" maxlength="40"></div>
    <div class="field"><span>Finish</span><select id="peFinish">${Object.entries(FINISHES).map(([k, n]) => `<option value="${k}"${p.f === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="field"><span>Hex</span><input id="peHex" value="${p.c}" maxlength="7" aria-label="Hex colour"></div>
    <div class="swatches" aria-label="Bead colours">${SWATCHES.map((s) => `<button data-sw="${s.c}" data-n="${esc(s.n)}" data-f="${s.f}" style="--c:${s.c}" title="${esc(s.n)}" aria-label="${esc(s.n)}"></button>`).join('')}</div>
    <div class="btnrow"><button class="btn sm" data-pe="up"${i === 0 ? ' disabled' : ''}>Move up</button><button class="btn sm" data-pe="down"${i === A.doc.palette.length - 1 ? ' disabled' : ''}>Move down</button><button class="btn sm" data-pe="del"${A.doc.palette.length < 2 ? ' disabled' : ''}>Delete colour</button></div>`;
}
$('palette').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  const i = +b.dataset.i;
  A.prim = i; A.editI = i; renderPalette(); savePrefs();
});
$('palette').addEventListener('contextmenu', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  e.preventDefault(); A.sec = +b.dataset.i; renderPalette(); savePrefs();
});
function paletteChanged(label, finishMayChange) {
  chart.request(); updColors();
  if (A.v3) { if (finishMayChange) sched3d(); else A.v3.recolor(null); }
  if (label) { commit(label); schedPanels(); }
}
$('palEdit').addEventListener('input', (e) => {
  const p = A.doc.palette[A.editI];
  if (!p) return;
  if (e.target.id === 'peColor') { p.c = e.target.value; $('peHex').value = p.c; }
  else if (e.target.id === 'peHex') { if (!/^#[0-9a-f]{6}$/i.test(e.target.value)) return; p.c = e.target.value.toLowerCase(); $('peColor').value = p.c; }
  else if (e.target.id === 'peName') { p.n = e.target.value.slice(0, 40) || 'Colour'; }
  else return;
  paletteChanged(null);
  const row = $('palette').querySelector(`[data-i="${A.editI}"]`);
  if (row) { row.querySelector('i').style.setProperty('--c', p.c); row.querySelector('.nm').textContent = p.n; }
});
$('palEdit').addEventListener('change', (e) => {
  const p = A.doc.palette[A.editI];
  if (!p) return;
  if (e.target.id === 'peFinish') { p.f = e.target.value; paletteChanged('Finish', true); return; }
  if (['peColor', 'peHex', 'peName'].includes(e.target.id)) { paletteChanged('Edit colour'); renderPalette(); }
});
$('palEdit').addEventListener('click', (e) => {
  const sw = e.target.closest('[data-sw]');
  const p = A.doc.palette[A.editI];
  if (sw && p) { p.c = sw.dataset.sw; p.n = sw.dataset.n; p.f = sw.dataset.f; paletteChanged('Bead colour', true); renderPalette(); return; }
  const act = e.target.closest('[data-pe]')?.dataset.pe;
  if (!act) return;
  const i = A.editI, n = A.doc.palette.length;
  if (act === 'up' || act === 'down') {
    const j = act === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= n) return;
    const map = [...Array(n).keys()]; map[i] = j; map[j] = i;
    remapAll(map);
    [A.doc.palette[i], A.doc.palette[j]] = [A.doc.palette[j], A.doc.palette[i]];
    A.editI = j; if (A.prim === i) A.prim = j; else if (A.prim === j) A.prim = i;
    if (A.sec === i) A.sec = j; else if (A.sec === j) A.sec = i;
  } else if (act === 'del') {
    if (n < 2) return;
    const map = [...Array(n).keys()].map((k) => (k < i ? k : k === i ? 0 : k - 1));
    if (i === 0) map[0] = 0;
    remapAll(map, i);
    A.doc.palette.splice(i, 1);
    A.editI = -1; A.prim = Math.min(A.prim, A.doc.palette.length - 1); A.sec = Math.min(A.sec, A.doc.palette.length - 1);
  }
  layersChanged(); refresh(); commit('Palette order'); renderAll();
});
// Point every reference to palette entry k at map[k] (layers, hand edits, saved motifs).
function remapAll(map, removed = -1) {
  remapLayerColors(A.doc.layers, map);
  const o = A.doc.over;
  for (let k = 0; k < o.length; k++) if (o[k] >= 0) o[k] = o[k] === removed ? -1 : map[o[k]] ?? -1;
  for (const m of A.doc.custom) m.d = m.d.map((v) => (v < 0 ? v : v === removed ? -1 : map[v] ?? -1));
}
$('palAdd').onclick = () => {
  if (A.doc.palette.length >= 32) return toast('Up to 32 colours');
  const used = new Set(A.doc.palette.map((p) => p.c));
  // the bead colour most unlike every colour already in the palette
  const cand = SWATCHES.filter((x) => !used.has(x.c)), labs = cand.map((x) => hexToLab(x.c));
  const s = cand.length ? cand[mostDifferent(cand.map((_, k) => k), labs, A.doc.palette.map((q) => hexToLab(q.c)), () => 0)] : { c: '#888888', n: 'Grey', f: 'glossy' };
  A.doc.palette.push({ ...s });
  A.editI = A.doc.palette.length - 1; A.prim = A.editI;
  commit('Add colour'); renderPalette(); renderLayersPanel();
};
$('palShuffle').onclick = () => {
  const p = A.doc.palette, rest = p.slice(1);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  A.doc.palette = [p[0], ...rest];
  paletteChanged('Shuffle colours', true); renderPalette(); renderLayersPanel();
};
$('palInvert').onclick = () => {
  const p = A.doc.palette, order = p.map((x, i) => i).sort((a, b) => luma(p[a].c) - luma(p[b].c));
  const out = p.slice();
  order.forEach((idx, k) => (out[idx] = { ...p[order[order.length - 1 - k]] }));
  A.doc.palette = out;
  paletteChanged('Swap light and dark', true); renderPalette(); renderLayersPanel();
};
$('palPrune').onclick = () => {
  const cnt = counts(), n = A.doc.palette.length, map = [], keep = [];
  for (let k = 0; k < n; k++) if (cnt[k] > 0 || k === 0) { map[k] = keep.length; keep.push(A.doc.palette[k]); }
  if (keep.length === n) return toast('Every colour is in use');
  for (let k = 0; k < n; k++) if (map[k] == null) map[k] = 0;
  remapAll(map);
  A.doc.palette = keep; A.editI = -1; A.prim = map[A.prim] ?? 0; A.sec = map[A.sec] ?? 0;
  layersChanged(); refresh(); commit('Remove unused'); renderAll();
  toast(`Removed ${n - keep.length} unused ${n - keep.length === 1 ? 'colour' : 'colours'}`);
};
let hueBase = null;
$('hueShift').addEventListener('input', (e) => {
  hueBase ||= A.doc.palette.map((p) => p.c);
  A.doc.palette.forEach((p, i) => (p.c = hueShift(hueBase[i], +e.target.value)));
  syncOutputs($('side')); paletteChanged(null);
});
$('hueShift').addEventListener('change', (e) => { hueBase = null; e.target.value = 0; syncOutputs($('side')); paletteChanged('Shift hues'); renderPalette(); renderLayersPanel(); });
function renderColorways() {
  renderHarmony();
  const host = $('colorways'), n = A.doc.palette.length;
  host.innerHTML = COLORWAYS.map((c, k) => `<button class="cway" data-cw="${k}"><canvas></canvas><span>${esc(c.n)}</span></button>`).join('');
  host.querySelectorAll('.cway').forEach((b) => {
    const cw = COLORWAYS[+b.dataset.cw];
    const pal = Array.from({ length: n }, (_, i) => cw.c[i % cw.c.length]);
    drawStrip(b.querySelector('canvas'), A.doc, A.cells, pal, 300, 28);
  });
}
$('colorways').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cw]');
  if (!b) return;
  const cw = COLORWAYS[+b.dataset.cw];
  A.doc.palette = A.doc.palette.map((_, i) => ({ ...cw.c[i % cw.c.length] }));
  paletteChanged('Colourway', true); renderPalette(); renderLayersPanel(); toast(cw.n);
});

// ---------- flags & team colours ----------
function usePalette(p, label) {
  A.doc.palette = Array.from({ length: Math.max(A.doc.palette.length, Math.min(p.length, 8)) }, (_, i) => ({ ...p[i % p.length] }));
  paletteChanged(label, true); renderPalette(); renderLayersPanel(); toast(label);
}
function renderTeam() {
  const t = teamOf($('teamSel').value);
  $('teamSw').innerHTML = t.cols.map(([c, n]) => `<span class="tchip"><i style="background:${c}"></i>${esc(n)}</span>`).join('');
  $('teamDel').hidden = !$('teamSel').value.startsWith('m:');
}
teamOptions($('teamSel')); renderTeam();
$('teamSel').addEventListener('change', renderTeam);
$('teamUse').onclick = () => { const t = teamOf($('teamSel').value); usePalette(paletteOf(t.cols), t.n + ' colours'); };
$('teamSave').onclick = () => {
  const n = $('teamName').value.trim() || 'My team', used = counts().map((k, i) => [k, i]).filter(([k]) => k > 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, i]) => i);
  const cols = (used.length ? used : [0, 1, 2]).map((i) => A.doc.palette[i]).filter(Boolean).map((p) => [p.c, p.n]);
  const all = myTeams().filter((t) => t.n !== n).concat([{ n, cols }]);
  store.set('bps:teams', all);
  teamOptions($('teamSel')); teamOptions($('flagSel')); $('teamSel').value = 'm:' + (all.length - 1); renderTeam(); toast(`Saved “${n}”: ${cols.map((c) => c[1]).join(', ')}`);
};
$('teamDel').onclick = () => {
  const i = +$('teamSel').value.slice(2), all = myTeams(), gone = all.splice(i, 1)[0];
  store.set('bps:teams', all); $('teamSel').value = ''; teamOptions($('teamSel')); teamOptions($('flagSel')); renderTeam(); if (gone) toast('Deleted ' + gone.n);
};

// ---------- colour rules of African beadwork ----------
$('tradSel').innerHTML = Object.entries(TRADITIONS).map(([k, t]) => `<option value="${k}">${esc(t.n)}</option>`).join('');
function renderTrad() {
  const T = TRADITIONS[$('tradSel').value], cw = COLORWAYS[T.cw].c;
  const mean = T.meanings ? `<div class="mean">${Object.entries(T.meanings).map(([n, m]) => { const p = cw.find((x) => x.n === n); return `<i style="--c:${p ? p.c : '#ccc'}"></i><b>${esc(n)}</b><span>${esc(m)}</span>`; }).join('')}</div>` : '';
  $('tradInfo').innerHTML = `<ul>${T.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>${mean ? '<b>Colour meanings, as often told</b>' + mean : ''}`;
  $('tradResult').innerHTML = '';
}
renderTrad();
$('tradSel').addEventListener('change', renderTrad);
$('tradUse').onclick = () => { const T = TRADITIONS[$('tradSel').value]; usePalette(COLORWAYS[T.cw].c, T.n + ' colours'); };
$('tradStart').onclick = () => { const T = TRADITIONS[$('tradSel').value], d = langDoc(T.style, undefined, COLORWAYS[T.cw].c.map((p) => ({ ...p }))); d.bead = A.doc.bead; setDoc(d, T.n + ' design'); toast(d.name + ': its script is in the Layers tab.'); };
$('tradCheck').onclick = () => {
  const k = $('tradSel').value, r = checkRules(k, A.cells, A.doc.w, A.doc.h, A.doc.palette);
  $('tradResult').innerHTML = r.map((x) => `<div class="${x.ok ? '' : 'no'}">${esc(x.text)}</div>`).join('') || '<div>Nothing to check.</div>';
};


// ---------- tile grid editor ----------
A.tg = { tool: 'pen', mx: false, my: false };
const TG_TOOLS = [['pen', 'Pen'], ['erase', 'Eraser'], ['fill', 'Fill'], ['line', 'Line'], ['rect', 'Box'], ['pick', 'Pick colour']];
const TG_ACTS = [['clear', 'Clear'], ['gaps', 'Fill gaps with 2nd'], ['random', 'Random motif'], ['fliph', 'Flip ⇆'], ['flipv', 'Flip ⇅'], ['turn', 'Turn'], ['sl', '←'], ['sr', '→'], ['su', '↑'], ['sd', '↓'], ['chart', 'Copy from chart']];
function tileEditorHtml(l) {
  const pal = A.doc.palette;
  return `<div class="tg" data-tg>
    <div class="tg-tools" role="toolbar" aria-label="Tile brushes">${TG_TOOLS.map(([k, n]) => `<button class="tgb${A.tg.tool === k ? ' on' : ''}" data-tgt="${k}" aria-pressed="${A.tg.tool === k}">${n}</button>`).join('')}
      <button class="tgb${A.tg.mx ? ' on' : ''}" data-tgm="mx" aria-pressed="${A.tg.mx}" title="Mirror left and right while painting">Mirror ⇆</button><button class="tgb${A.tg.my ? ' on' : ''}" data-tgm="my" aria-pressed="${A.tg.my}" title="Mirror top and bottom while painting">Mirror ⇅</button>
      <span class="tg-brush" title="Left button paints the 1st colour, right button the 2nd"><i style="--c:${pal[A.prim]?.c}"></i><i style="--c:${pal[A.sec]?.c}"></i></span></div>
    <canvas class="tg-cv" aria-label="Tile grid, ${l.tw} by ${l.th} beads"></canvas>
    <div class="tg-acts">${TG_ACTS.map(([k, n]) => `<button class="btn sm" data-tga="${k}">${n}</button>`).join('')}</div>
    <p class="hint">Left button paints the 1st colour, right button the 2nd. The tile repeats along the band as you paint.</p>
  </div>`;
}
function tgSize(el, l) {
  const w = Math.max(160, (el.clientWidth || 280) - 4);
  return Math.max(5, Math.min(26, Math.floor(w / l.tw), Math.floor(340 / l.th)));
}
function drawTile(el, l, preview) {
  const cv = el.querySelector('canvas'), cs = tgSize(el, l), d = Math.min(2, devicePixelRatio || 1);
  const W = l.tw * cs, H = l.th * cs;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'), pal = A.doc.palette, css = getComputedStyle(document.body);
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, W, H);
  const pv = preview ? new Map(preview.cells.map(([u, v]) => [v * l.tw + u, preview.val])) : null;
  for (let v = 0; v < l.th; v++) for (let u = 0; u < l.tw; u++) {
    const i = v * l.tw + u, val = pv?.has(i) ? pv.get(i) : l.g[i], x = u * cs, y = v * cs;
    if (val < 0 || !pal[val]) {
      g.fillStyle = (u + v) % 2 ? 'rgba(128,128,128,.10)' : 'rgba(128,128,128,.2)';
      g.fillRect(x, y, cs, cs);
    } else {
      g.fillStyle = pal[val].c;
      g.beginPath(); g.roundRect ? g.roundRect(x + 0.5, y + 0.5, cs - 1, cs - 1, Math.min(4, cs / 4)) : g.rect(x + 0.5, y + 0.5, cs - 1, cs - 1); g.fill();
    }
  }
  g.strokeStyle = css.getPropertyValue('--line') || 'rgba(128,128,128,.4)'; g.lineWidth = 1;
  g.globalAlpha = 0.5;
  for (let u = 1; u < l.tw; u++) { g.beginPath(); g.moveTo(u * cs + 0.5, 0); g.lineTo(u * cs + 0.5, H); g.stroke(); }
  for (let v = 1; v < l.th; v++) { g.beginPath(); g.moveTo(0, v * cs + 0.5); g.lineTo(W, v * cs + 0.5); g.stroke(); }
  g.globalAlpha = 1;
  if (A.tg.mx) { g.strokeStyle = '#d06030'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]); }
  if (A.tg.my) { g.strokeStyle = '#d06030'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.setLineDash([]); }
}
function tgMirror(l, pts) {
  let out = pts.slice();
  if (A.tg.mx) out = out.concat(out.map(([u, v]) => [l.tw - 1 - u, v]));
  if (A.tg.my) out = out.concat(out.map(([u, v]) => [u, l.th - 1 - v]));
  return out.filter(([u, v]) => u >= 0 && v >= 0 && u < l.tw && v < l.th);
}
function tgLine(a, b) {
  const out = []; let [x0, y0] = a; const [x1, y1] = b, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { out.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  return out;
}
function tgRect(a, b, fill) {
  const out = [], u0 = Math.min(a[0], b[0]), u1 = Math.max(a[0], b[0]), v0 = Math.min(a[1], b[1]), v1 = Math.max(a[1], b[1]);
  for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) if (fill || u === u0 || u === u1 || v === v0 || v === v1) out.push([u, v]);
  return out;
}
function tgFlood(l, u, v, val) {
  const from = l.g[v * l.tw + u];
  if (from === val) return;
  const st = [[u, v]];
  while (st.length) {
    const [x, y] = st.pop();
    if (x < 0 || y < 0 || x >= l.tw || y >= l.th || l.g[y * l.tw + x] !== from) continue;
    l.g[y * l.tw + x] = val;
    st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}
function initTileEditor(el) {
  const l = layerOf(el);
  if (!l) return;
  fitTile(l);
  const cv = el.querySelector('canvas');
  drawTile(el, l);
  if (cv.dataset.bound) return;
  cv.dataset.bound = '1';
  let st = null;
  const cellAt = (e) => { const L = layerOf(el), r = cv.getBoundingClientRect(), cs = r.width / L.tw; return [Math.floor((e.clientX - r.left) / cs), Math.floor((e.clientY - r.top) / cs)]; };
  const put = (L, pts, val) => { for (const [u, v] of tgMirror(L, pts)) L.g[v * L.tw + u] = val; };
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    const L = layerOf(el); if (!L) return;
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const c = cellAt(e), second = e.button === 2 || e.shiftKey && A.tg.tool === 'pick', tool = A.tg.tool;
    const val = tool === 'erase' ? -1 : e.button === 2 ? A.sec : A.prim;
    if (c[0] < 0 || c[1] < 0 || c[0] >= L.tw || c[1] >= L.th) return;
    if (tool === 'pick') {
      const got = L.g[c[1] * L.tw + c[0]];
      if (got >= 0) { if (second) A.sec = got; else A.prim = got; updColors(); renderPalette(); savePrefs(); }
      A.tg.tool = 'pen'; rerenderCard(L.id); return;
    }
    if (tool === 'fill') { for (const [u, v] of tgMirror(L, [c])) tgFlood(L, u, v, val); drawTile(el, L); regenSoon(); commit('Fill tile'); return; }
    st = { a: c, last: c, val, tool };
    if (tool === 'pen' || tool === 'erase') { put(L, [c], val); drawTile(el, L); regenSoon(); }
    else drawTile(el, L, { cells: tgMirror(L, [c]), val });
  });
  cv.addEventListener('pointermove', (e) => {
    if (!st) return;
    const L = layerOf(el), c = cellAt(e).map((x, k) => Math.max(0, Math.min(k ? L.th - 1 : L.tw - 1, x)));
    if (st.tool === 'pen' || st.tool === 'erase') {
      if (c[0] === st.last[0] && c[1] === st.last[1]) return;
      put(L, tgLine(st.last, c), st.val); st.last = c; drawTile(el, L); regenSoon();
    } else {
      st.last = c;
      const pts = st.tool === 'line' ? tgLine(st.a, c) : tgRect(st.a, c, A.opts.shapeFill);
      drawTile(el, L, { cells: tgMirror(L, pts), val: st.val });
    }
  });
  const end = (e, cancel) => {
    if (!st) return;
    const L = layerOf(el), s0 = st; st = null;
    if (cancel) { drawTile(el, L); return; }
    if (s0.tool === 'line' || s0.tool === 'rect') put(L, s0.tool === 'line' ? tgLine(s0.a, s0.last) : tgRect(s0.a, s0.last, A.opts.shapeFill), s0.val);
    drawTile(el, L); layersChanged(); refresh(); commit('Paint tile');
  };
  cv.addEventListener('pointerup', (e) => end(e));
  cv.addEventListener('pointercancel', (e) => end(e, true));
}
function tileButton(b, l) {
  const el = b.closest('[data-tg]');
  if (b.dataset.tgt) { A.tg.tool = b.dataset.tgt; el.querySelectorAll('[data-tgt]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); return; }
  if (b.dataset.tgm) { const k = b.dataset.tgm; A.tg[k] = !A.tg[k]; b.classList.toggle('on', A.tg[k]); b.setAttribute('aria-pressed', A.tg[k]); drawTile(el, l); return; }
  fitTile(l);
  const tw = l.tw, th = l.th, g = l.g, at = (u, v) => g[pmod(v, th) * tw + pmod(u, tw)];
  const remap = (f) => { const n = new Array(tw * th); for (let v = 0; v < th; v++) for (let u = 0; u < tw; u++) n[v * tw + u] = f(u, v); l.g = n; };
  const a = b.dataset.tga;
  if (a === 'clear') l.g = new Array(tw * th).fill(-1);
  if (a === 'gaps') l.g = g.map((v) => (v < 0 ? A.sec : v));
  if (a === 'fliph') remap((u, v) => at(tw - 1 - u, v));
  if (a === 'flipv') remap((u, v) => at(u, th - 1 - v));
  if (a === 'turn') {
    if (tw === th) remap((u, v) => at(v, tw - 1 - u)); else remap((u, v) => at(tw - 1 - u, th - 1 - v));
  }
  if (a === 'sl') remap((u, v) => at(u + 1, v));
  if (a === 'sr') remap((u, v) => at(u - 1, v));
  if (a === 'su') remap((u, v) => at(u, v + 1));
  if (a === 'sd') remap((u, v) => at(u, v - 1));
  if (a === 'random') {
    // a symmetric little motif from the 1st and 2nd colours plus one contrasting extra
    const pal = A.doc.palette, labs = pal.map((p) => hexToLab(p.c)), others = pal.map((_, k) => k).filter((k) => k !== A.prim && k !== A.sec);
    const third = others.length ? mostDifferent(others, labs, [labs[A.prim], labs[A.sec]]) : A.prim;
    const cols = [A.prim, A.prim, A.sec, third], R = Math.random, hw = Math.ceil(tw / 2), hh = Math.ceil(th / 2), q = [];
    for (let v = 0; v < hh; v++) { q.push([]); for (let u = 0; u < hw; u++) q[v].push(R() < 0.45 ? cols[Math.floor(R() * cols.length)] : -1); }
    remap((u, v) => q[Math.min(v, th - 1 - v)][Math.min(u, tw - 1 - u)]);
  }
  if (a === 'chart') {
    const W = A.doc.w, y0 = l.place === 'top' ? 0 : l.place === 'bottom' ? W - th : Math.floor((W - th) / 2);
    remap((u, v) => { const c = W - 1 - (y0 + v); return c >= 0 && c < W && u < A.doc.h ? A.cells[u * W + c] : -1; });
  }
  drawTile(el, l); layersChanged(); refresh(); commit('Tile: ' + b.textContent);
}
const pmod = (a, n) => ((a % n) + n) % n;

// ---------- colour harmony picker (OKLCH) ----------
A.ok = null;
$('harmRule').innerHTML = Object.entries(HARMONIES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
function okFromHex(hex) { const [L, C, h] = hexToLch(hex); A.ok = { L, C, h: C < 0.02 && A.ok ? A.ok.h : h }; }
function okHex() { return lchToHex([A.ok.L, A.ok.C, A.ok.h]); }
function drawOkPlane() {
  const cv = $('okPlane'), w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.createImageData(w, h), hue = A.ok.h, CM = 0.37;
  for (let y = 0; y < h; y++) {
    const L = 1 - y / (h - 1);
    for (let x = 0; x < w; x++) {
      const C = (x / (w - 1)) * CM, rgb = oklabToRgb(lchToLab([L, C, hue])), k = (y * w + x) * 4;
      const ok = rgb.every((v) => v >= -0.001 && v <= 1.001);
      if (ok) { img.data[k] = rgb[0] * 255; img.data[k + 1] = rgb[1] * 255; img.data[k + 2] = rgb[2] * 255; img.data[k + 3] = 255; }
      else { const c = ((x >> 3) + (y >> 3)) % 2 ? 128 : 150; img.data[k] = img.data[k + 1] = img.data[k + 2] = c; img.data[k + 3] = 60; }
    }
  }
  g.putImageData(img, 0, 0);
  const mx = (A.ok.C / CM) * (w - 1), my = (1 - A.ok.L) * (h - 1);
  g.lineWidth = 2; g.strokeStyle = A.ok.L > 0.6 ? '#000' : '#fff'; g.beginPath(); g.arc(mx, my, 6, 0, Math.PI * 2); g.stroke();
}
function okHueBar() {
  const stops = [];
  for (let k = 0; k <= 12; k++) stops.push(lchToHex([0.72, maxChroma(0.72, k * 30) * 0.95, k * 30]));
  $('okHue').style.background = `linear-gradient(90deg, ${stops.join(',')})`;
}
function harmPalette() {
  const n = +$('harmN').value, gm = $('harmGround').value;
  const seed = A.harmSeed || 1; let s = seed; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const h = harmony(okHex(), $('harmRule').value, Math.max(1, n - 1), { spread: +$('harmSpread').value, rand: R, ground: gm === 'auto' ? undefined : gm });
  const list = [h.ground, ...h.colours].slice(0, n);
  if (!$('harmSmart').checked) return list;
  // place colours where they matter: pairs of slots that touch in the pattern get the most contrast
  const np = A.doc.palette.length, m = Math.max(np, n), adj = adjacency(A.cells, A.doc.w, A.doc.h, m);
  const cnt = counts(), tot = A.cells.length || 1, share = Array.from({ length: n }, (_, i) => (cnt[i] || 0) / tot);
  const oldLs = Array.from({ length: n }, (_, i) => (A.doc.palette[i] ? hexToLab(A.doc.palette[i].c)[0] : null));
  const o = assignColours(list, adj, share, oldLs);
  return o.map((k) => list[k]);
}
function harmNewPalette() {
  const list = harmPalette(), old = A.doc.palette;
  const out = list.map((c, i) => ({ c, n: colourName(c), f: old[i]?.f || 'glossy' }));
  for (let i = list.length; i < old.length; i++) out.push({ ...old[i] });
  return out;
}
function renderHarmony() {
  if (!A.ok) okFromHex(A.doc.palette[A.prim]?.c || '#c04040');
  const hex = okHex();
  $('okHue').value = Math.round(A.ok.h); $('okHex').value = hex; $('okSw').style.background = hex; $('okName').textContent = colourName(hex) + ' · L ' + Math.round(A.ok.L * 100) + ' C ' + A.ok.C.toFixed(2) + ' h ' + Math.round(A.ok.h);
  if (!$('harmN').dataset.set) { $('harmN').value = Math.min(10, Math.max(2, A.doc.palette.length)); $('harmN').dataset.set = '1'; }
  syncOutputs($('harmCard'));
  drawOkPlane();
  const pal = harmNewPalette();
  $('harmChips').innerHTML = pal.slice(0, +$('harmN').value).map((p, i) => `<span class="hchip" style="--c:${p.c}" title="${esc(p.n)} ${p.c}"><b>${SYMBOLS[i]}</b></span>`).join('');
  drawStrip($('harmPrev'), A.doc, A.cells, pal, Math.min(320, $('harmCard').clientWidth || 300), 30);
  harmInfo();
}
function harmInfo() {
  const n = A.doc.palette.length, adj = adjacency(A.cells, A.doc.w, A.doc.h, n), w = weakestPair(A.doc.palette.map((p) => p.c), adj);
  $('harmInfo').textContent = w ? `Weakest touching pair now: ${A.doc.palette[w.i].n} and ${A.doc.palette[w.j].n}, contrast ${Math.round(w.d)}${w.d < 12 ? ' (hard to tell apart)' : w.d < 22 ? ' (soft)' : ' (clear)'}.` : '';
}
let okDrag = false;
const okSet = (e) => {
  const cv = $('okPlane'), r = cv.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  A.ok.L = 1 - y; A.ok.C = Math.min(x * 0.37, maxChroma(A.ok.L, A.ok.h));
  renderHarmony();
};
$('okPlane').addEventListener('pointerdown', (e) => { okDrag = true; $('okPlane').setPointerCapture(e.pointerId); okSet(e); });
$('okPlane').addEventListener('pointermove', (e) => { if (okDrag) okSet(e); });
$('okPlane').addEventListener('pointerup', () => { okDrag = false; });
$('okPlane').addEventListener('keydown', (e) => {
  const d = { ArrowUp: [0.02, 0], ArrowDown: [-0.02, 0], ArrowRight: [0, 0.01], ArrowLeft: [0, -0.01] }[e.key];
  if (!d) return;
  e.preventDefault(); e.stopPropagation();
  A.ok.L = Math.min(1, Math.max(0, A.ok.L + d[0])); A.ok.C = Math.max(0, Math.min(A.ok.C + d[1], maxChroma(A.ok.L, A.ok.h)));
  renderHarmony();
});
$('okHue').addEventListener('input', (e) => { A.ok.h = +e.target.value; A.ok.C = Math.min(A.ok.C, maxChroma(A.ok.L, A.ok.h)); renderHarmony(); });
$('okHex').addEventListener('change', (e) => { const v = e.target.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) { okFromHex(v[0] === '#' ? v : '#' + v); renderHarmony(); } else toast('Use a hex colour like #c04040'); });
$('harmCard').addEventListener('input', (e) => { if (['harmN', 'harmSpread'].includes(e.target.id)) renderHarmony(); });
$('harmCard').addEventListener('change', (e) => { if (['harmRule', 'harmGround', 'harmSmart'].includes(e.target.id)) renderHarmony(); });
$('harmFrom').onclick = () => { okFromHex(A.doc.palette[A.prim]?.c || '#c04040'); renderHarmony(); };
$('harmRandom').onclick = () => {
  if (!A.ok) okFromHex(A.doc.palette[A.prim]?.c || '#c04040');
  const rules = Object.keys(HARMONIES); $('harmRule').value = rules[Math.floor(Math.random() * rules.length)];
  A.ok.h = Math.random() * 360; A.ok.L = 0.45 + Math.random() * 0.3; A.ok.C = maxChroma(A.ok.L, A.ok.h) * (0.5 + Math.random() * 0.45);
  A.harmSeed = 1 + Math.floor(Math.random() * 1e6);
  renderHarmony();
};
$('harmApply').onclick = applyHarmony;
function applyHarmony() {
  A.doc.palette = harmNewPalette();
  paletteChanged('Colour harmony', true); renderPalette(); renderLayersPanel(); renderColorways();
  toast(HARMONIES[$('harmRule').value] + ' colours applied');
}
$('harmFix').onclick = () => {
  const pal = A.doc.palette, adj = adjacency(A.cells, A.doc.w, A.doc.h, pal.length), before = weakestPair(pal.map((p) => p.c), adj);
  if (!before) return toast('No colours touch yet');
  const fixed = fixContrast(pal.map((p) => p.c), adj, 24);
  pal.forEach((p, i) => { if (p.c !== fixed[i]) { p.c = fixed[i]; } });
  const after = weakestPair(pal.map((p) => p.c), adj);
  paletteChanged('Fix contrast', true); renderPalette(); renderColorways();
  toast(`Weakest touching pair: contrast ${Math.round(before.d)} → ${Math.round(after.d)}`);
};
okHueBar();

// ---------- image import ----------
const imgDrop = $('imgDrop');
$('imgFile').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) loadImage(f); e.target.value = ''; });
for (const ev of ['dragenter', 'dragover']) imgDrop.addEventListener(ev, (e) => { e.preventDefault(); imgDrop.classList.add('over'); });
for (const ev of ['dragleave', 'drop']) imgDrop.addEventListener(ev, () => imgDrop.classList.remove('over'));
document.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.items || [])].some((i) => i.type.startsWith('image/'))) e.preventDefault(); });
document.addEventListener('drop', (e) => {
  const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
  if (!f) return;
  e.preventDefault(); setTab('image'); loadImage(f);
});
function loadImage(file) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { A.img = img; $('imgDropText').textContent = file.name.slice(0, 50) + ' · choose another'; processImage(); };
  img.onerror = () => toast('That picture could not be read');
  img.src = url;
}
for (const id of ['imgK', 'imgPal', 'imgDither', 'imgLen', 'imgRot']) $(id).addEventListener('input', () => { syncOutputs($('side')); if (A.img) processImage(); });
function processImage() {
  const img = A.img, G = A.G, W = A.doc.w, rot = $('imgRot').value === '90';
  const iw = rot ? img.naturalHeight : img.naturalWidth, ih = rot ? img.naturalWidth : img.naturalHeight;
  const k = G.ch / G.cw;
  const H = $('imgLen').value === 'keep' ? A.doc.h : clamp(Math.round((W * (iw / ih)) / k), 4, 1500);
  const ss = 4, cv = document.createElement('canvas');
  cv.width = H * ss; cv.height = W * ss;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  let dw = cv.width, dh = cv.height;
  if ($('imgLen').value === 'keep') { const s = Math.min(cv.width / (iw * k), cv.height / ih); dw = iw * k * s; dh = ih * s; }
  g.save(); g.translate(cv.width / 2, cv.height / 2);
  if (rot) { g.rotate(Math.PI / 2); g.drawImage(img, -dh / 2, -dw / 2, dh, dw); } else g.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  g.restore();
  const px = g.getImageData(0, 0, cv.width, cv.height).data;
  const n = W * H, rgb = new Float32Array(n * 3), opaque = new Uint8Array(n);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    let R = 0, Gs = 0, B = 0, Al = 0;
    const py0 = (W - 1 - c) * ss, px0 = r * ss;
    for (let y = 0; y < ss; y++) for (let x = 0; x < ss; x++) {
      const o = ((py0 + y) * cv.width + px0 + x) * 4, a = px[o + 3];
      R += px[o] * a; Gs += px[o + 1] * a; B += px[o + 2] * a; Al += a;
    }
    const i = r * W + c;
    if (Al > 0) { rgb[i * 3] = R / Al; rgb[i * 3 + 1] = Gs / Al; rgb[i * 3 + 2] = B / Al; }
    opaque[i] = Al / (ss * ss) > 128 ? 1 : 0;
  }
  // palette
  let colors;
  if ($('imgPal').value === 'current') colors = A.doc.palette.map((p) => hexRgb(p.c));
  else colors = kmeans(rgb, opaque, +$('imgK').value);
  const labs = colors.map(rgbLab);
  const nearest = (r, g2, b) => { const L = rgbLab([r, g2, b]); let best = 0, bd = Infinity; labs.forEach((q, j) => { const d = (L[0] - q[0]) ** 2 + (L[1] - q[1]) ** 2 + (L[2] - q[2]) ** 2; if (d < bd) { bd = d; best = j; } }); return best; };
  const data = new Uint8Array(n).fill(255), dither = $('imgDither').value, work = Float32Array.from(rgb);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = r * W + c;
    if (!opaque[i]) continue;
    let R = work[i * 3], Gs = work[i * 3 + 1], B = work[i * 3 + 2];
    if (dither === 'ordered') { const t = (BAYER4[(r & 3) * 4 + (c & 3)] - 0.5) * 56; R += t; Gs += t; B += t; }
    const j = nearest(clamp(R, 0, 255), clamp(Gs, 0, 255), clamp(B, 0, 255));
    data[i] = j;
    if (dither === 'fs') {
      const e = [R - colors[j][0], Gs - colors[j][1], B - colors[j][2]];
      const spread = (cc, rr, f) => { if (cc < 0 || cc >= W || rr >= H) return; const q = rr * W + cc; if (!opaque[q]) return; for (let k2 = 0; k2 < 3; k2++) work[q * 3 + k2] += e[k2] * f; };
      spread(c + 1, r, 7 / 16); spread(c - 1, r + 1, 3 / 16); spread(c, r + 1, 5 / 16); spread(c + 1, r + 1, 1 / 16);
    }
  }
  // order new colours dark to light so the ground tends to be colour A
  let pal = colors.map((c, j) => ({ c: rgbHex(...c), n: 'Picture colour ' + (j + 1), f: 'glossy' }));
  if ($('imgPal').value !== 'current') {
    const use = new Array(pal.length).fill(0);
    for (const v of data) if (v !== 255) use[v]++;
    const order = pal.map((_, j) => j).sort((a, b) => use[b] - use[a]);
    const map = []; order.forEach((j, k2) => (map[j] = k2));
    for (let i = 0; i < n; i++) if (data[i] !== 255) data[i] = map[data[i]];
    pal = order.map((j, k2) => ({ ...pal[j], n: k2 === 0 ? 'Picture ground' : 'Picture colour ' + (k2 + 1) }));
  } else pal = A.doc.palette.map((p) => ({ ...p }));
  A.imgRes = { W, H, data, pal, mode: $('imgPal').value };
  const preview = Uint8Array.from(data, (v) => (v === 255 ? 0 : v));
  drawStrip($('imgPrev'), { ...A.doc, h: H }, preview, pal, $('imgPrev').clientWidth || 300, Math.max(40, Math.min(110, ($('imgPrev').clientWidth || 300) * (G.width / (H * G.ch)))));
  $('imgApply').disabled = false; $('imgAdd').disabled = false;
}
function kmeans(rgb, opaque, K) {
  const pts = [];
  for (let i = 0; i < opaque.length; i++) if (opaque[i]) pts.push([rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]]);
  if (!pts.length) return [[255, 255, 255]];
  const sample = pts.length > 6000 ? pts.filter((_, i) => i % Math.ceil(pts.length / 6000) === 0) : pts;
  const L = sample.map(rgbLab);
  const cent = [L[Math.floor(sample.length / 2)]];
  while (cent.length < Math.min(K, sample.length)) {
    let far = 0, fd = -1;
    L.forEach((p, i) => { const d = Math.min(...cent.map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2)); if (d > fd) { fd = d; far = i; } });
    if (fd <= 1) break;
    cent.push(L[far]);
  }
  let assign = new Int32Array(L.length);
  for (let it = 0; it < 12; it++) {
    L.forEach((p, i) => { let b = 0, bd = Infinity; cent.forEach((q, j) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < bd) { bd = d; b = j; } }); assign[i] = b; });
    const sum = cent.map(() => [0, 0, 0, 0]);
    L.forEach((p, i) => { const s = sum[assign[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    sum.forEach((s, j) => { if (s[3]) cent[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  // back to RGB: average the sample colours in each cluster
  const acc = cent.map(() => [0, 0, 0, 0]);
  sample.forEach((p, i) => { const a = acc[assign[i]]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; });
  return acc.filter((a) => a[3]).map((a) => [a[0] / a[3], a[1] / a[3], a[2] / a[3]]);
}
$('imgApply').onclick = () => {
  const R = A.imgRes;
  if (!R) return;
  const d = newDoc({ ...A.doc, name: A.doc.name, w: R.W, h: R.H, palette: R.pal, custom: A.doc.custom, layers: [makeLayer('fill', { colors: [0] }), makeLayer('raster', { rw: R.W, rh: R.H, data: R.data.slice(), colors: [] })] });
  setDoc(d, 'Picture');
  toast('Picture turned into beads');
};
$('imgAdd').onclick = () => {
  const R = A.imgRes;
  if (!R) return;
  const data = R.data.slice();
  if (R.mode !== 'current') {
    const map = R.pal.map((p) => {
      let k = A.doc.palette.findIndex((q) => q.c === p.c);
      if (k < 0 && A.doc.palette.length < 32) { A.doc.palette.push({ ...p }); k = A.doc.palette.length - 1; }
      if (k < 0) { const L0 = rgbLab(hexRgb(p.c)); let bd = Infinity; A.doc.palette.forEach((q, j) => { const L1 = rgbLab(hexRgb(q.c)); const dd = (L0[0] - L1[0]) ** 2 + (L0[1] - L1[1]) ** 2 + (L0[2] - L1[2]) ** 2; if (dd < bd) { bd = dd; k = j; } }); }
      return k;
    });
    for (let i = 0; i < data.length; i++) if (data[i] !== 255) data[i] = map[data[i]];
  }
  A.doc.layers.push(makeLayer('raster', { rw: R.W, rh: R.H, data, colors: [] }));
  layersChanged(); refresh(); commit('Picture layer'); renderAll(); toast('Added as a picture layer');
};

// ---------- setup ----------
$('stitchSel').innerHTML = Object.entries(STITCHES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
$('beadSel').innerHTML = Object.entries(BEADS).map(([k, b]) => `<option value="${k}">${b.name} (${b.D} × ${b.L} mm)</option>`).join('');
function renderSetup() {
  const d = A.doc;
  $('wIn').value = d.w; $('hIn').value = d.h; $('stitchSel').value = d.stitch; $('beadSel').value = d.bead; $('repeatIn').value = d.repeat || 0;
  $('lookSel').value = A.opts.look; $('symChk').checked = A.opts.symbols; $('gridChk').checked = A.opts.grid; $('centerChk').checked = A.opts.center;
  renderFit();
}
$('itemSel').innerHTML = Object.entries(ITEMS).map(([k, it]) => `<option value="${k}">${esc(it.n)}</option>`).join('');
const inUnit = () => ($('unitSel').value === 'in' ? 2.54 : 1);
function setItem(k, first) {
  const it = ITEMS[k] || ITEMS.bracelet, u = inUnit();
  $('measLbl').textContent = `${it.what} (${$('unitSel').value})`; $('easeLbl').textContent = `Ease (${$('unitSel').value})`; $('widthLbl').textContent = `Band width (${$('unitSel').value})`;
  if (!first) { const dp = u > 1 ? 2 : 1; $('wristIn').value = fmt(it.def / u, dp); $('easeIn').value = fmt(it.ease / u, dp); $('widthIn').value = fmt(it.width / u, dp); }
}
function fitTarget() {
  const u = inUnit(), clasp = A.view3.ends === 'clasp' ? 2.5 : 0;
  const s = sizeCalc({ cm: (+$('wristIn').value || 16) * u, ease: (+$('easeIn').value || 0) * u, widthCm: (+$('widthIn').value || 1.8) * u, bead: A.doc.bead, stitch: A.doc.stitch, clasp });
  return { ...s, cm: s.len, clasp };
}
function renderFit() {
  const t = fitTarget(), u = inUnit(), un = $('unitSel').value, now = A.G.length / 10;
  $('fitText').innerHTML = `Beading length <b>${fmt(t.cm / u)} ${un}</b> = <b>${t.rows} rows</b>; width ${fmt(t.widthCm / u)} ${un} = <b>${t.cols} beads across</b> (${t.beads.toLocaleString()} beads).<br>Now: ${A.doc.w} × ${A.doc.h}, ${fmt(now / u)} ${un} long.${t.clasp ? ' Leaves 2.5 cm for the clasp.' : ''}`;
}
$('itemSel').addEventListener('change', (e) => { setItem(e.target.value); renderFit(); });
$('unitSel').addEventListener('change', () => { const f = $('unitSel').value === 'in' ? 1 / 2.54 : 2.54; for (const id of ['wristIn', 'easeIn', 'widthIn']) $(id).value = fmt((+$(id).value || 0) * f, f < 1 ? 2 : 1); setItem($('itemSel').value, true); renderFit(); });
$('widthIn').addEventListener('input', renderFit);
setItem('bracelet', true);
$('sizeBtn').onclick = () => { const t = fitTarget(); resizeDoc(t.cols, t.rows); toast(`Size set to ${t.cols} × ${t.rows}`); };
function resizeDoc(w, h) {
  w = clamp(w | 0, 1, 120); h = clamp(h | 0, 1, 1500);
  const d = A.doc;
  if (w === d.w && h === d.h) return;
  const o = new Int8Array(w * h).fill(-1);
  for (let r = 0; r < Math.min(h, d.h); r++) for (let c = 0; c < Math.min(w, d.w); c++) o[r * w + c] = d.over[r * d.w + c];
  d.w = w; d.h = h; d.over = o;
  layersChanged(); commit('Resize'); chart.fit(); refresh(); renderSetup();
  A.v3?.set({});
}
$('wIn').addEventListener('change', (e) => resizeDoc(+e.target.value, A.doc.h));
$('hIn').addEventListener('change', (e) => resizeDoc(A.doc.w, +e.target.value));
$('side').addEventListener('click', (e) => {
  const s = e.target.closest('[data-step]')?.dataset.step;
  if (!s) return;
  const [k, d] = s.split(':');
  if (k === 'w') resizeDoc(A.doc.w + +d, A.doc.h); else resizeDoc(A.doc.w, A.doc.h + +d);
});
$('stitchSel').addEventListener('change', (e) => { A.doc.stitch = e.target.value; layersChanged(); commit('Stitch'); chart.sprites.clear(); chart.fit(); refresh(); renderSetup(); });
$('beadSel').addEventListener('change', (e) => { A.doc.bead = e.target.value; layersChanged(); commit('Bead size'); chart.sprites.clear(); chart.fit(); refresh(); renderSetup(); });
for (const id of ['wristIn', 'easeIn']) $(id).addEventListener('input', renderFit);
$('fitBtn').onclick = () => { const t = fitTarget(); resizeDoc(A.doc.w, t.rows); toast(`Length set to ${t.rows} rows`); };
$('repeatIn').addEventListener('change', (e) => { A.doc.repeat = clamp(+e.target.value | 0, 0, 400); commit('Repeat'); chart.request(); });
$('lookSel').addEventListener('change', (e) => { A.opts.look = e.target.value; chart.draw(); savePrefs(); });
$('symChk').addEventListener('change', (e) => { A.opts.symbols = e.target.checked; chart.draw(); savePrefs(); });
$('gridChk').addEventListener('change', (e) => { A.opts.grid = e.target.checked; chart.draw(); savePrefs(); });
$('centerChk').addEventListener('change', (e) => { A.opts.center = e.target.checked; chart.draw(); savePrefs(); });

// ---------- materials ----------
$('packSel').innerHTML = Object.entries(PACKS).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
const shopOpts = () => ({ spare: clamp(+$('spareIn').value || 0, 0, 100), qty: clamp(+$('qtyIn').value | 0 || 1, 1, 500), pack: +$('packSel').value || 0 });
{
  const s = store.get('bps:shop');
  if (s) { $('spareIn').value = s.spare; $('qtyIn').value = s.qty; $('packSel').value = String(s.pack); }
  for (const id of ['spareIn', 'qtyIn', 'packSel']) $(id).addEventListener('input', () => { store.set('bps:shop', shopOpts()); renderInfo(); });
}
// the key for a hidden message, and what the finished chart reads as
function codeNote(l) {
  const key = codeText(l.text, l.code), got = A.cells ? readMessage(A.cells, A.doc.w, A.doc.h, l) : '';
  const want = String(l.text || '').toUpperCase().trim(), ok = got === want || (l.code === 'morse' && got === want.replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' '));
  return `<p class="hint codekey"><b>Key:</b> ${esc(key) || '–'}<br><b>Reads back as:</b> ${got ? esc(got) : '<i>nothing yet</i>'} ${ok ? '✓' : '<span class="warn">– make the band longer or the code beads stand out</span>'}</p>`;
}
function renderInfo() {
  renderJoin();
  const G = A.G, d = A.doc, b = G.bead, cnt = counts(), total = G.n;
  const wcm = G.width / 10, lcm = G.length / 10;
  $('sizeInfo').innerHTML = `<div><b>${d.w} × ${d.h}</b><small>beads across × rows</small></div><div><b>${fmt(lcm)} cm</b><small>${fmt(lcm / 2.54)} in long, ${fmt(wcm)} cm wide</small></div><div><b>${total.toLocaleString()}</b><small>beads, about ${fmt(total / b.perGram)} g</small></div>`;
  const max = Math.max(...cnt, 1), o = shopOpts(), list = shopping(cnt, d.palette, d.bead, o);
  $('counts').innerHTML = list.map((r) => {
    const i = r.i, p = r.p;
    return `<div class="crow2"><i style="--c:${p.c}"></i><span class="nm">${SYMBOLS[i]} · ${esc(p.n)}</span><span class="n" title="${r.exact.toLocaleString()} in the pattern${o.qty > 1 ? ' (all ' + o.qty + ')' : ''}">buy ${r.need.toLocaleString()} · ${fmt(r.grams)} g${o.pack ? ` · ${r.packs} × ${o.pack} g` : ''}</span><div class="bar"><span style="width:${((cnt[i] / max) * 100).toFixed(1)}%"></span></div></div>`;
  }).join('') + `<p class="extra">${o.qty > 1 ? `For ${o.qty} bracelets, ` : ''}${o.spare}% spare included. ${threadText()} ${b.name} runs near ${b.perGram} beads per gram.</p>`;
}
function threadText() {
  const G = A.G, lcm = G.length / 10;
  if (A.doc.stitch === 'loom') return `Loom: ${A.doc.w + 1} warp threads of about ${Math.round(lcm + 60)} cm each.`;
  return `Thread: about ${fmt((G.n * 0.7) / 100 + 1, 1)} m in total, in workable lengths.`;
}
function shoppingList() {
  const d = A.doc, G = A.G, b = G.bead, o = shopOpts();
  const lines = [`${d.name}`, `${d.w} × ${d.h} beads · ${STITCHES[d.stitch]} · ${b.name} · ${fmt(G.length / 10)} × ${fmt(G.width / 10)} cm`, `Making ${o.qty} · ${o.spare}% spare included`, ''];
  for (const r of shopping(counts(), d.palette, d.bead, o)) lines.push(`${SYMBOLS[r.i]}  ${r.p.n} (${FINISHES[r.p.f]?.toLowerCase() || r.p.f}, ${r.p.c}): buy ${r.need} beads, about ${fmt(r.grams)} g${o.pack ? `, ${r.packs} × ${o.pack} g` : ''} (${r.exact} in the pattern)`);
  lines.push('', threadText());
  return lines.join('\n');
}
$('csvList').onclick = () => { const o = shopOpts(); saveFile(fileBase() + '-shopping.csv', new Blob([shoppingCsv(shopping(counts(), A.doc.palette, A.doc.bead, o), o.pack)], { type: 'text/csv' }), 'text'); };

// ---------- how it joins around the wrist ----------
function renderJoin() {
  const d = A.doc, W = d.w, H = d.h, j = joinCheck(A.cells, W, H), cv = $('joinCv');
  const k = Math.min(12, Math.floor(H / 2)), dpr = Math.min(2, devicePixelRatio || 1), cw = cv.clientWidth || 300, chh = cv.clientHeight || 96;
  cv.width = cw * dpr; cv.height = chh * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, chh);
  // the last k rows, the join, then the first k rows, read left to right
  const s = Math.min((cw - 24) / (2 * k), (chh - 16) / W), x0 = (cw - 2 * k * s) / 2, y0 = (chh - W * s) / 2;
  const rows = [...Array(k)].map((_, q) => H - k + q).concat([...Array(k)].map((_, q) => q));
  rows.forEach((r, q) => { for (let c = 0; c < W; c++) { const v = A.cells[r * W + c]; g.fillStyle = v >= 0 ? d.palette[v].c : '#ffffff'; g.fillRect(x0 + q * s + 0.5, y0 + (W - 1 - c) * s + 0.5, s - 1, s - 1); } });
  g.strokeStyle = j.clean ? '#2a8c4a' : '#c62026'; g.lineWidth = 2; g.setLineDash([4, 3]);
  g.beginPath(); g.moveTo(x0 + k * s, y0 - 6); g.lineTo(x0 + k * s, y0 + W * s + 6); g.stroke(); g.setLineDash([]);
  let t;
  if (j.period && j.whole) t = `Joins cleanly: the pattern repeats every <b>${j.period}</b> rows and fits exactly ${j.fits} times.`;
  else if (j.period) t = `The pattern repeats every <b>${j.period}</b> rows but fits ${fmt(j.fits, 2)} times, so a repeat is cut at the join. ${j.lo} or ${j.hi} rows would join cleanly.`;
  else if (j.clean) t = 'Joins smoothly: the last row flows into the first like any other row.';
  else t = `${j.seam} of ${W} beads change at the join (about ${fmt(j.usual)} change between other rows). Fine for a clasp or ties; for a seamless loop, try a design that repeats.`;
  $('joinText').innerHTML = t + ' <small>Left of the line: the end of the band. Right: the start.</small>';
  const fix = $('joinFix');
  fix.hidden = !(j.period && !j.whole);
  if (!fix.hidden) { const to = Math.abs(j.lo - H) <= Math.abs(j.hi - H) && j.lo >= 4 ? j.lo : j.hi; fix.textContent = `Make it join (${to} rows)`; fix.dataset.rows = to; }
}
$('joinFix').onclick = (e) => { const to = +e.currentTarget.dataset.rows; if (to) { resizeDoc(A.doc.w, to); toast(`Length set to ${to} rows: the repeat now joins`); } };
async function copyText(t, what) {
  try { await navigator.clipboard.writeText(t); toast(what + ' copied'); }
  catch { showText(what, t); }
}
$('copyList').onclick = () => copyText(shoppingList(), 'Shopping list');

// ---------- bead along ----------
function setupTrack() {
  const T = A.track;
  T.passes = passes(A.doc);
  T.passOf = new Int32Array(A.G.n);
  T.passes.forEach((p, k) => p.cells.forEach((i) => (T.passOf[i] = k)));
  const saved = store.get('bps:track') || {};
  if (T.key !== A.doc.name) { T.key = A.doc.name; T.cur = saved[A.doc.name] ?? 0; }
  T.cur = clamp(T.cur, 0, T.passes.length);
}
function runsOf(pass) {
  const out = [];
  for (const i of pass.cells) { const k = A.cells[i]; if (out.length && out[out.length - 1].k === k) out[out.length - 1].n++; else out.push({ k, n: 1 }); }
  return out;
}
function passWords(p) { return runsOf(p).map((r) => `${r.n} ${SYMBOLS[r.k]}`).join(', '); }
function startText(p) {
  if (A.doc.stitch === 'peyote' && p.label.startsWith('Rows 1')) return 'string all of these, from column 1';
  const first = p.cells[0] % A.G.W;
  return 'from column ' + (first + 1);
}
function renderAlongNow() {
  const T = A.track, p = T.passes[T.cur], total = T.passes.length;
  const pct = total ? (T.cur / total) * 100 : 0;
  if (!p) { $('alongNow').innerHTML = `<div class="big">All ${total} rows done</div><div class="prog"><span style="width:100%"></span></div><small>Well done. Start over to bead it again.</small>`; return; }
  $('alongNow').innerHTML = `<div class="big">${esc(p.label)} <small style="font-weight:600;color:var(--muted)">of ${total}</small></div><div class="prog"><span style="width:${pct.toFixed(1)}%"></span></div><small>${p.cells.length} beads, ${startText(p)}</small><div class="runs">${runsOf(p).map((r) => `<span class="run"><i style="--c:${A.doc.palette[r.k].c}"></i>${r.n} × ${esc(A.doc.palette[r.k].n)}</span>`).join('')}</div>`;
}
function renderAlong() {
  const T = A.track;
  renderAlongNow();
  $('alongList').innerHTML = T.passes.map((p, k) => `<div data-p="${k}" class="${k < T.cur ? 'done' : k === T.cur ? 'cur' : ''}"><b>${esc(p.label)}</b><span>${passWords(p)}</span></div>`).join('');
  $('trackOn').checked = T.on;
}
function goPass(k, reveal = true) {
  const T = A.track;
  T.cur = clamp(k, 0, T.passes.length);
  const saved = store.get('bps:track') || {};
  saved[A.doc.name] = T.cur; store.set('bps:track', saved);
  renderAlongNow();
  $('alongList').querySelectorAll('div[data-p]').forEach((el) => { const j = +el.dataset.p; el.className = j < T.cur ? 'done' : j === T.cur ? 'cur' : ''; });
  $('alongList').querySelector('.cur')?.scrollIntoView({ block: 'nearest' });
  const p = T.passes[T.cur];
  if (T.on && p && reveal) chart.reveal(p.cells[0]);
  chart.request();
}
$('nextRow').onclick = () => { if (!A.track.on) { A.track.on = true; $('trackOn').checked = true; savePrefs(); } goPass(A.track.cur + 1); };
$('prevRow').onclick = () => goPass(A.track.cur - 1);
$('resetRows').onclick = () => goPass(0);
$('trackOn').addEventListener('change', (e) => { A.track.on = e.target.checked; chart.request(); savePrefs(); if (A.track.on) goPass(A.track.cur); });
$('alongList').addEventListener('click', (e) => { const el = e.target.closest('[data-p]'); if (el) { if (!A.track.on) { A.track.on = true; $('trackOn').checked = true; } goPass(+el.dataset.p); } });
function wordChart() {
  const d = A.doc, b = A.G.bead;
  const key = d.palette.map((p, i) => `${SYMBOLS[i]} = ${p.n}`).join(', ');
  return [`${d.name}`, `${d.w} beads × ${d.h} rows · ${STITCHES[d.stitch]} · ${b.name}`, `Key: ${key}`, '', ...A.track.passes.map((p) => `${p.label} (${startText(p)}): ${passWords(p)}`)].join('\n');
}
$('copyWords').onclick = () => copyText(wordChart(), 'Word chart');
function checklist() {
  const d = A.doc, b = A.G.bead, cnt = counts();
  const key = d.palette.map((p, i) => (cnt[i] ? `  ${SYMBOLS[i]} = ${p.n} (${cnt[i]} beads)` : null)).filter(Boolean);
  let n = 0;
  const lines = A.track.passes.map((p) => {
    const runs = runsOf(p).map((r) => `${r.n}×${SYMBOLS[r.k]}`).join(' ');
    const from = n + 1; n += p.cells.length;
    return `[ ] ${p.label.padEnd(10)} beads ${String(from).padStart(5)}–${String(n).padEnd(5)} ${startText(p)}:  ${runs}`;
  });
  return [`${d.name} — bead-by-bead checklist`, `${d.w} beads × ${d.h} rows · ${STITCHES[d.stitch]} · ${b.name} · ${A.G.n.toLocaleString()} beads`, '', 'Colour key:', ...key, '', 'Tick each row as you finish it. “3×A” means three A beads in a row.', '', ...lines, '', 'Finished! Weave in the ends and add the clasp or ties.'].join('\n');
}

// ---------- 3D ----------
function render3dCtl() {
  const v = A.view3;
  document.querySelectorAll('#shapeSeg button').forEach((b) => { b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', b.dataset.shape === v.shape); });
  $('wrist3d').value = v.wrist; $('ends3d').value = v.ends; $('spin3d').checked = v.spin; $('form3d').checked = v.form; $('paint3d').checked = v.paint;
  $('wrist3d').nextElementSibling.textContent = v.wrist / 10 + ' cm';
  $('ends3d').closest('.field').hidden = v.shape === 'bangle';
}
function set3d(o) { Object.assign(A.view3, o); render3dCtl(); A.v3?.set(o); savePrefs(); if ('ends' in o) renderFit(); }
$('shapeSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-shape]'); if (b) set3d({ shape: b.dataset.shape }); });
$('wrist3d').addEventListener('input', (e) => { A.view3.wrist = +e.target.value; e.target.nextElementSibling.textContent = A.view3.wrist / 10 + ' cm'; clearTimeout(set3d.t); set3d.t = setTimeout(() => set3d({ wrist: A.view3.wrist }), 80); });
$('ends3d').addEventListener('change', (e) => set3d({ ends: e.target.value }));
$('spin3d').addEventListener('change', (e) => set3d({ spin: e.target.checked }));
$('form3d').addEventListener('change', (e) => set3d({ form: e.target.checked }));
$('paint3d').addEventListener('change', (e) => { set3d({ paint: e.target.checked }); if (e.target.checked) toast('Paint with the 1st colour. Right-drag turns the model.'); });
$('reset3d').onclick = () => A.v3?.resetView();
$('snap3d').onclick = async () => {
  if (!A.v3) return toast('The 3D view is not ready');
  const blob = await A.v3.snapshot();
  if (blob) saveFile(fileBase() + '-3d.png', blob, 'image');
};
function load3d() {
  import('./view3d.js').then(({ View3D }) => {
    A.v3 = new View3D($('c3d'), A);
    A.v3.set({ ...A.view3 });
    $('v3dMsg').textContent = '';
  }).catch((e) => { console.warn(e); $('v3dMsg').textContent = 'The 3D preview could not load. It needs three.js from the internet; the chart works without it.'; });
}

// ---------- export, files, library ----------
const fileBase = () => (A.doc.name || 'bead-pattern').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'bead-pattern';
async function saveFile(name, data, kind) {
  const dl = A.dl;
  if (dl) {
    try { await dl.save({ filename: name, data }); toast('Saved ' + name); return; }
    catch (e) {
      if (e?.code === 'declined') return;
      if (e?.code === 'rate_limited') return toast('Another save is open. Try again in a moment.');
      if (e?.code === 'host_unavailable') return toast('Saving files is not possible here. Open the page in a browser.');
    }
  }
  if (kind === 'image') showImage(name, data); else showText(name, typeof data === 'string' ? data : await data.text());
}
const dlg = $('dlg'), dform = $('dlgForm');
function showDialog(html, bind) { dform.innerHTML = html; bind?.(dform); if (!dlg.open) dlg.showModal(); }
function showImage(name, blob) {
  const url = URL.createObjectURL(blob);
  showDialog(`<div class="dlgtop"><h2>${esc(name)}</h2><button class="ib" value="close" aria-label="Close">✕</button></div><p class="hint">Right-click or long-press the picture to save it.</p><img class="full" src="${url}" alt="${esc(name)}">`);
}
function showText(name, text) {
  showDialog(`<div class="dlgtop"><h2>${esc(name)}</h2><button class="ib" value="close" aria-label="Close">✕</button></div><textarea readonly id="dlgText"></textarea><div class="btnrow"><button type="button" class="btn acc" id="dlgCopy">Copy</button></div>`, (f) => {
    f.querySelector('#dlgText').value = text;
    f.querySelector('#dlgCopy').onclick = async () => { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { f.querySelector('#dlgText').select(); toast('Press Ctrl+C to copy'); } };
  });
}
function openExport(anchor) {
  const items = [
    ['sheet', 'Chart sheet (PNG)', 'Numbered chart with letters and a colour key, ready to print'],
    ['words', 'Word chart (text)', 'Row by row bead counts'],
    ['check', 'Bead-by-bead checklist (text)', 'Every row with tick boxes and colour runs, to print and cross off'],
    ['json', 'Pattern file (JSON)', 'Open it again later from the Library'],
    ['shot', '3D picture (PNG)', 'The bracelet as shown in the 3D preview'],
    ['collection', 'Collection sheet (PNG)', 'This design and 11 more like it, in your colours, side by side'],
    ['code', 'Copy share code', 'A short code anyone can paste into the Library'],
  ];
  openPop(anchor, `<div class="menu">${items.map(([k, n, s]) => `<button data-x="${k}">${n}<small>${s}</small></button>`).join('')}</div>`, (b) => { runExport(b.dataset.x); });
}
async function runExport(k) {
  if (k === 'sheet') { const cv = chartSheet(); cv.toBlob((blob) => saveFile(fileBase() + '-chart.png', blob, 'image'), 'image/png'); }
  if (k === 'words') saveFile(fileBase() + '-word-chart.txt', wordChart(), 'text');
  if (k === 'check') saveFile(fileBase() + '-checklist.txt', checklist(), 'text');
  if (k === 'json') saveFile(fileBase() + '.json', serialize(A.doc), 'text');
  if (k === 'shot') $('snap3d').click();
  if (k === 'collection') {
    // eleven more from the same generator as this design, all in this design's colours
    const l = A.doc.layers.find((x) => x.on && (x.type === 'lang' || x.type === 'engine' || x.type === 'sym'));
    const [kind, key, label] = !l ? ['lang', 'any', 'Pattern ideas'] : l.type === 'engine' ? ['engine', l.engine, ENGINES[l.engine]] : l.type === 'sym' ? ['geo', l.form, GEO_FORMS[l.form]] : ['lang', l.style || 'any', STYLES[l.style] || 'Pattern ideas'];
    saveSheet([A.doc, ...variations(kind, key, 11, A.doc.palette)], label || 'Pattern ideas');
  }
  if (k === 'code') copyText(await toCode(A.doc), 'Share code');
}
// A picture of many designs side by side, like a page of pattern ideas.
function collectionSheet(docs, title) {
  const items = docs.map((d) => { const G = geom(d); return { d, G, cells: renderLayers(d, G) }; });
  const maxL = Math.max(...items.map((x) => x.G.length)), maxW = Math.max(...items.map((x) => x.G.width));
  const z = clamp(1100 / maxL, 2, 9), colW = maxW * z, gap = Math.max(16, colW * 0.42), M = 56, top = M + 64;
  const rowW = items.length * colW + (items.length - 1) * gap, Wd = Math.max(760, Math.round(M * 2 + rowW)), Hd = Math.round(top + maxL * z + 170);
  const cv = document.createElement('canvas');
  cv.width = Wd; cv.height = Hd;
  const g = cv.getContext('2d');
  // linen ground
  g.fillStyle = '#e9e2d5'; g.fillRect(0, 0, Wd, Hd);
  for (let y = 0; y < Hd; y += 3) { g.fillStyle = y % 6 ? 'rgba(120,100,70,.05)' : 'rgba(255,255,255,.18)'; g.fillRect(0, y, Wd, 1); }
  for (let x = 0; x < Wd; x += 3) { g.fillStyle = 'rgba(120,100,70,.035)'; g.fillRect(x, 0, 1, Hd); }
  g.fillStyle = '#3b3631'; g.textAlign = 'center'; g.textBaseline = 'top';
  g.font = 'italic 600 34px Georgia, serif';
  g.fillText(title, Wd / 2, M - 8);
  const x0 = (Wd - rowW) / 2;
  items.forEach(({ d, G, cells }, i) => {
    const ox = x0 + i * (colW + gap) + (colW - G.width * z) / 2, oy = top + (maxL - G.length) * z / 2;
    g.save(); g.shadowColor = 'rgba(40,30,20,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 2; g.shadowOffsetY = 4;
    g.fillStyle = '#222'; g.fillRect(ox, oy, G.width * z, G.length * z); g.restore();
    const pad = z > 4 ? 0.6 : 0.3;
    for (let r = 0; r < G.H; r++) for (let c = 0; c < G.W; c++) {
      const col = d.palette[cells[r * G.W + c]]?.c || '#888', x = ox + G.x0(c, r) * z, y = oy + G.y0(c, r) * z, w = G.cw * z, h = G.ch * z;
      g.fillStyle = col; g.fillRect(x + pad, y + pad, w - 2 * pad, h - 2 * pad);
      if (z > 3) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + pad, y + pad, w * 0.28, h - 2 * pad); }
    }
  });
  // details under the bands
  const same = (f) => items.every((x) => f(x) === f(items[0])), range = (f) => { const v = items.map(f); const a = Math.min(...v), b = Math.max(...v); return a === b ? String(a) : `${a}–${b}`; };
  const cols = new Set(); items.forEach(({ d, cells }) => cells.forEach((k) => cols.add(d.palette[k]?.c)));
  const G0 = items[0].G, lines = [
    `TYPE: ${same((x) => x.d.stitch) ? items[0].d.stitch.toUpperCase() : 'MIXED'}  ·  WIDTH: ${range((x) => x.d.w)}  ·  HEIGHT: ${range((x) => x.d.h)}`,
    same((x) => x.G.width + 'x' + x.G.length) ? `FINISHED SIZE: ${fmt(G0.width / 10)} × ${fmt(G0.length / 10)} CM  ·  BEADS EACH: ${G0.n.toLocaleString()}` : '',
    same((x) => x.d.palette.map((p) => p.c).join()) ? `JUST ${cols.size} COLOURS FOR ALL ${items.length} DESIGNS` : `${items.length} DESIGNS · ${cols.size} COLOURS`,
  ].filter(Boolean);
  g.font = '700 17px Figtree, system-ui, sans-serif'; g.fillStyle = '#3b3631';
  lines.forEach((t, k) => g.fillText(t, Wd / 2, top + maxL * z + 34 + k * 30));
  return cv;
}
A.collectionSheet = collectionSheet; // used by tools/showcase/sheets.mjs
function saveSheet(docs, title) {
  const cv = collectionSheet(docs, title);
  cv.toBlob((blob) => saveFile(fileBase() + '-collection.png', blob, 'image'), 'image/png');
}
function chartSheet() {
  const d = A.doc, G = A.G, cells = A.cells, pal = d.palette, v = A.opts.orient === 'v';
  const z = 18 / Math.min(G.cw, G.ch), M = 40;
  const seg = clamp(Math.round((v ? 900 : 1500) / (G.ch * z)), 10, G.H);
  const ns = Math.ceil(G.H / seg);
  const bandW = G.width * z, segLen = seg * G.ch * z + G.ch * z;
  const cellW = v ? bandW + 46 : segLen + 46, cellH = v ? segLen + 30 : bandW + 40;
  const perLine = v ? Math.min(ns, 6) : 1, lines = Math.ceil(ns / perLine);
  const used = counts().map((n, i) => [n, i]).filter(([n]) => n);
  const keyRows = Math.ceil(used.length / 3);
  const Wd = Math.max(720, M * 2 + perLine * cellW), Hd = M * 2 + 86 + lines * (cellH + 20) + 40 + keyRows * 30;
  const cv = document.createElement('canvas');
  cv.width = Wd; cv.height = Hd;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, Wd, Hd);
  g.fillStyle = '#1b1a19'; g.font = '800 28px Figtree, system-ui, sans-serif'; g.textBaseline = 'top';
  g.fillText(d.name, M, M);
  g.font = '500 15px Figtree, system-ui, sans-serif'; g.fillStyle = '#555';
  g.fillText(`${d.w} beads × ${d.h} rows · ${STITCHES[d.stitch]} · ${G.bead.name} · ${fmt(G.length / 10)} × ${fmt(G.width / 10)} cm · ${G.n.toLocaleString()} beads`, M, M + 38);
  const top = M + 86;
  for (let s = 0; s < ns; s++) {
    const r0 = s * seg, r1 = Math.min(G.H, r0 + seg);
    const ox = M + (s % perLine) * cellW + (v ? 40 : 40), oy = top + Math.floor(s / perLine) * (cellH + 20) + (v ? 20 : 26);
    g.font = '600 11px Figtree, system-ui, sans-serif';
    for (let r = r0; r < r1; r++) for (let c = 0; c < G.W; c++) {
      const yy = (G.y0(c, r) - r0 * G.ch) * z, xx = G.x0(c, r) * z;
      const [x, y, w, h] = v ? [ox + xx, oy + yy, G.cw * z, G.ch * z] : [ox + yy, oy + bandW - xx - G.cw * z, G.ch * z, G.cw * z];
      const k = cells[r * G.W + c];
      g.fillStyle = pal[k].c; g.fillRect(x, y, w, h);
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      g.fillStyle = luma(pal[k].c) > 0.55 ? 'rgba(0,0,0,.7)' : 'rgba(255,255,255,.85)';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SYMBOLS[k], x + w / 2, y + h / 2 + 0.5);
    }
    g.fillStyle = '#333'; g.font = '600 12px Figtree, system-ui, sans-serif';
    for (let r = r0; r < r1; r++) {
      if ((r + 1) % 5 && r !== r0) continue;
      const p = (r - r0 + 0.5) * G.ch * z;
      if (v) { g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(String(r + 1), ox - 6, oy + p); }
      else { g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(String(r + 1), ox + p, oy - 5); }
    }
    g.fillStyle = '#888';
    for (let c = 0; c < G.W; c++) {
      const p = (c + 0.5) * G.cw * z;
      if (v) { g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(String(c + 1), ox + p, oy - 4); }
      else { g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(String(c + 1), ox - 6, oy + bandW - p); }
    }
  }
  let ky = top + lines * (cellH + 20) + 10;
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 16px Figtree, system-ui, sans-serif'; g.fillStyle = '#1b1a19';
  g.fillText('Colour key', M, ky); ky += 26;
  g.font = '500 14px Figtree, system-ui, sans-serif';
  const colW = (Wd - M * 2) / 3;
  used.forEach(([n, i], j) => {
    const x = M + (j % 3) * colW, y = ky + Math.floor(j / 3) * 30, p = pal[i];
    g.fillStyle = p.c; g.fillRect(x, y - 10, 26, 20); g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeRect(x + 0.5, y - 9.5, 25, 19);
    g.fillStyle = luma(p.c) > 0.55 ? '#000' : '#fff'; g.textAlign = 'center'; g.fillText(SYMBOLS[i], x + 13, y + 1);
    g.fillStyle = '#1b1a19'; g.textAlign = 'left'; g.fillText(`${p.n} · ${n.toLocaleString()} beads`, x + 34, y + 1);
  });
  return cv;
}
// library (this browser only)
function loadLib() { return store.get('bps:lib') || []; }
function thumbURL() {
  const cv = document.createElement('canvas');
  drawStrip(cv, A.doc, A.cells, A.doc.palette, 220, 44);
  return cv.toDataURL('image/png');
}
function saveToLib() {
  const lib = loadLib(), entry = { name: A.doc.name, t: Date.now(), json: serialize(A.doc), thumb: thumbURL(), info: `${A.doc.w} × ${A.doc.h} ${A.doc.stitch}` };
  const k = lib.findIndex((x) => x.name === entry.name);
  if (k >= 0) lib[k] = entry; else lib.unshift(entry);
  if (store.set('bps:lib', lib.slice(0, 60))) { toast('Saved “' + A.doc.name + '” to the library'); return true; }
  toast('The browser storage is full'); return false;
}
function openLibrary() {
  const lib = loadLib();
  const items = lib.length ? lib.map((it, k) => `<div class="libitem"><img src="${it.thumb?.startsWith('data:image/png') ? it.thumb : ''}" alt=""><div><b>${esc(it.name)}</b><small>${esc(it.info || '')} · saved ${esc(new Date(it.t).toLocaleDateString())}</small></div><div class="btnrow"><button type="button" class="btn sm" data-lo="${k}">Open</button><button type="button" class="btn sm" data-ld="${k}">Delete</button></div></div>`).join('') : '<p class="hint">Nothing saved yet. Designs you save here stay in this browser.</p>';
  showDialog(`<div class="dlgtop"><h2>Library</h2><button class="ib" value="close" aria-label="Close">✕</button></div>
    <div class="btnrow"><button type="button" class="btn acc" data-l="save">Save “${esc(A.doc.name)}”</button><button type="button" class="btn" data-l="new">New blank pattern</button><label class="btn" style="display:inline-flex;align-items:center;position:relative">Open a file<input type="file" accept=".json,application/json,text/plain" id="libFile" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>
    <div class="lib">${items}</div>
    <h3>Share code</h3><p class="hint">Paste a code to open a pattern someone sent you.</p>
    <textarea id="codeBox" placeholder="BEADS1:…" aria-label="Share code"></textarea>
    <div class="btnrow"><button type="button" class="btn" data-l="code">Open this code</button><button type="button" class="btn" data-l="copy">Copy this pattern's code</button></div>`, (f) => {
    f.querySelector('#libFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try { setDoc(deserialize(await file.text()), 'Open file'); dlg.close(); toast('Opened ' + file.name); } catch { toast('That file is not a bead pattern'); }
    });
  });
}
dform.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const lib = loadLib();
  if (b.dataset.lo != null) { try { setDoc(deserialize(lib[+b.dataset.lo].json), 'Open'); dlg.close(); } catch { toast('Could not open that design'); } }
  if (b.dataset.ld != null) {
    if (b.dataset.sure) { lib.splice(+b.dataset.ld, 1); store.set('bps:lib', lib); openLibrary(); toast('Deleted'); }
    else { b.dataset.sure = '1'; b.textContent = 'Delete for good'; }
  }
  const l = b.dataset.l;
  if (l === 'save') { if (saveToLib()) openLibrary(); }
  if (l === 'new') {
    const d = newDoc({ name: 'New pattern', w: A.doc.w, h: A.doc.h, stitch: A.doc.stitch, bead: A.doc.bead, palette: A.doc.palette.map((p) => ({ ...p })), layers: [makeLayer('fill', { colors: [0] })] });
    setDoc(d, 'New'); dlg.close(); setTab('draw'); setTool('pencil');
  }
  if (l === 'code') {
    try { setDoc(await fromCode(dform.querySelector('#codeBox').value), 'Open code'); dlg.close(); toast('Pattern opened'); } catch { toast('That code could not be read'); }
  }
  if (l === 'copy') copyText(await toCode(A.doc), 'Share code');
});

// ---------- keyboard ----------
addEventListener('keydown', (e) => {
  if (dlg.open || A.makerOpen) return;
  const t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !['checkbox', 'range', 'radio', 'color'].includes(t.type);
  const mod = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
  if (mod && key === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && key === 'y' && !typing) { e.preventDefault(); redo(); return; }
  if (mod && !e.shiftKey && !e.altKey && key === 's') { e.preventDefault(); saveToLib(); return; }
  if (mod && !e.shiftKey && !e.altKey && key === 'o') { e.preventDefault(); openLibrary(); return; }
  if (mod && !e.shiftKey && !e.altKey && key === 'e') { e.preventDefault(); openExport($('exportBtn')); return; }
  if (typing) return;
  if (e.altKey && !mod && /^Digit[1-6]$/.test(e.code)) { e.preventDefault(); setTab(TABS[+e.code.slice(5) - 1]); return; }
  if (e.key === '?' || (e.shiftKey && e.code === 'Slash')) { e.preventDefault(); showKeys(); return; }
  if (!mod && !e.altKey && e.key.startsWith('Arrow') && t.tagName !== 'INPUT' && t.tagName !== 'CANVAS' && !(t.closest && t.closest('[role=tablist], select, .seg, dialog'))) {
    const st = e.shiftKey ? 0.8 : 0.25, dx = { ArrowLeft: 1, ArrowRight: -1 }[e.key] || 0, dy = { ArrowUp: 1, ArrowDown: -1 }[e.key] || 0;
    if (t !== document.body && t.tagName === 'BUTTON' && dy) return;
    e.preventDefault(); chart.ox += dx * chart.wPx * st; chart.oy += dy * chart.hPx * st; chart.clampPan(); chart.draw(); return;
  }
  if (!mod && !e.altKey && (e.key === '[' || e.key === ']' || e.key === '{' || e.key === '}')) {
    const n = A.doc.palette.length, d = e.key === ']' || e.key === '}' ? 1 : -1;
    if (e.shiftKey) A.sec = (A.sec + d + n) % n; else A.prim = (A.prim + d + n) % n;
    updColors(); renderPalette(); savePrefs(); toast((e.shiftKey ? '2nd' : '1st') + ' colour: ' + A.doc.palette[e.shiftKey ? A.sec : A.prim].n); return;
  }
  if (!mod && !e.altKey && e.shiftKey) {
    if (key === 'h') { e.preventDefault(); $('harmRandom').click(); applyHarmony(); return; }
    if (key === 'c') { e.preventDefault(); $('harmFix').click(); return; }
  }
  if (mod && key === 'c' && A.sel) { e.preventDefault(); selOp('copy'); return; }
  if (mod && key === 'x' && A.sel) { e.preventDefault(); selOp('cut'); return; }
  if (mod && key === 'v' && A.clip) { e.preventDefault(); selOp('paste'); return; }
  if (mod || e.altKey) return;
  if (e.key === ' ') { chart.space = true; chart.cv.style.cursor = 'grab'; e.preventDefault(); return; }
  if (e.key === 'Escape') { if (!pop.hidden) return closePop(); if (A.tool === 'paste') setTool('pencil'); A.setSel(null); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && A.sel) { selOp('clear'); return; }
  const tool = Object.entries(TOOLS).find(([, v]) => v.k && v.k.toLowerCase() === key);
  if (tool) { setTool(tool[0]); return; }
  if (key === 'x') swapColors();
  else if (key === 'k') maker.show();
  else if (key === 'q') $('surpriseBtn').click();
  else if (key === 'w') $('genLang').click();
  else if (key === 'j') $('genGeo').click();
  else if (key === 'd') runEngineDoc();
  else if (key === 'c') { const sh = ['flat', 'cuff', 'bangle', 'wrap'], i = sh.indexOf(A.view3.shape); set3d({ shape: sh[(i + 1) % sh.length] }); toast('3D shape: ' + sh[(i + 1) % sh.length]); }
  else if (key === 'a') { $('spin3d').click(); }
  else if (key === '+' || key === '=') chart.zoomAt(1.25, chart.wPx / 2, chart.hPx / 2);
  else if (key === '-') chart.zoomAt(0.8, chart.wPx / 2, chart.hPx / 2);
  else if (key === '0') chart.fit();
  else if (key === 'f') chart.fit(true);
  else if (key === 'v') toggleOrient();
  else if (key === 'n') $('nextRow').click();
  else if (key === 'b') $('prevRow').click();
  else if (/^[1-9]$/.test(key) && +key <= A.doc.palette.length) { A.prim = +key - 1; updColors(); renderPalette(); }
});
const TABS = ['designs', 'layers', 'draw', 'colors', 'image', 'setup'];
const KEYS = [
  ['Pattern', [['Make it bead by bead', 'K'], ['Surprise me', 'Q'], ['Write an ancient or tribal pattern', 'W'], ['Random geometry', 'J'], ['Run a pattern engine', 'D'], ['Undo / redo', 'Ctrl Z / Ctrl Y'], ['Save to the library', 'Ctrl S'], ['Open the library', 'Ctrl O'], ['Export', 'Ctrl E']]],
  ['Drawing tools', Object.values(TOOLS).filter((t) => t.k).map((t) => [t.n, t.k]).concat([['Copy / cut / paste a selection', 'Ctrl C / X / V'], ['Clear the selection', 'Delete'], ['Stop pasting, deselect', 'Esc']])],
  ['Colours', [['1st colour from the palette', '1 – 9'], ['Previous / next 1st colour', '[ / ]'], ['Previous / next 2nd colour', 'Shift [ / ]'], ['Swap 1st and 2nd colours', 'X'], ['Random colour harmony', 'Shift H'], ['Fix low contrast', 'Shift C'], ['Paint the 2nd colour', 'Right button']]],
  ['View', [['Zoom in / out', '+ / −'], ['Fit the width / everything', '0 / F'], ['Move around', 'Arrows (Shift: faster)'], ['Move with any tool', 'Hold Space'], ['Turn the chart', 'V'], ['Next / previous row to work', 'N / B'], ['Next 3D shape', 'C'], ['Spin the 3D view', 'A'], ['Switch tabs', 'Alt 1 – 6'], ['This sheet', '?']]],
  ['Make it (bead by bead)', [['Next bead', 'Space, Enter or →'], ['Back a bead', '←'], ['Next row', 'R'], ['Auto play', 'P'], ['Close', 'Esc']]],
];
function showKeys() {
  const kb = (s) => s.split(' / ').map((x) => `<kbd>${esc(x)}</kbd>`).join(' / ');
  showDialog(`<div class="dlgtop"><h2>Keyboard shortcuts</h2><button class="ib" value="close" aria-label="Close">✕</button></div>
    <div class="keys">${KEYS.map(([h, rows]) => `<h3>${esc(h)}</h3>` + rows.map(([n, k]) => `<div><span>${esc(n)}</span><span>${kb(k)}</span></div>`).join('')).join('')}</div>`);
}
$('keysBtn').onclick = showKeys;
addEventListener('keyup', (e) => { if (e.key === ' ') { chart.space = false; chart.cv.style.cursor = ''; } });

// ---------- render everything ----------
function renderAll() {
  $('docName').value = A.doc.name;
  renderLayersPanel(); renderPalette(); renderSetup(); updStampBtn(); updTools(); updColors(); updSelButtons();
  renderInfo(); setupTrack(); renderAlong(); render3dCtl(); updUndo();
  if (A.tab === 'colors') renderColorways();
}

function start(data) {
  readTheme();
  const pr = store.get('bps:prefs');
  if (pr) {
    Object.assign(A.opts, pr.opts || {}); Object.assign(A.view3, pr.view3 || {}); Object.assign(A.stamp, pr.stamp || {});
    if (pr.tab) A.tab = pr.tab;
    A.prim = pr.prim ?? A.prim; A.sec = pr.sec ?? A.sec; A.track.on = !!pr.track;
  }
  A.view3.paint = false;
  let doc = null;
  try { if (data?.doc) doc = deserialize(data.doc); } catch { doc = null; }
  if (!doc) { try { const s = store.get('bps:doc'); if (s) doc = deserialize(s); } catch { doc = null; } }
  if (!doc) doc = recipeDoc('starry');
  A.doc = doc;
  A.prim = clamp(A.prim, 0, doc.palette.length - 1); A.sec = clamp(A.sec, 0, doc.palette.length - 1);
  buildToolbar();
  layersChanged(); commit(null);
  renderAll(); setTab(A.tab); renderRecipes();
  syncOutputs(document);
  const ro = new ResizeObserver(() => { const first = !chart.wPx || chart.wPx < 2; chart.resize(); if (first || !chart.fitted) { chart.fit(); chart.fitted = true; } });
  ro.observe($('chart').parentElement);
  $('status').textContent = TOOLS[A.tool]?.h || '';
  load3d();
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ doc: serialize(A.doc) }));
  window.claude?.use?.('downloads').then((d) => (A.dl = d)).catch(() => (A.dl = null));
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
