// lang.js: a small pattern language for borders and bands, a script writer for ancient and
// tribal styles, and a random symmetric geometry generator.
//
// A script is read line by line. Colours are palette letters (A is the first colour).
//
//   ground A                  fill the whole band
//   edge teeth:B/C 2          a border strip on both long edges (stack several, outermost first)
//   margin 1                  empty beads between the edges and the middle field
//   field D                   fill the middle field
//   leaf = flame:B,C,D        a rule: a name for a sequence; use "|" to choose at random
//   repeat meander:B gap(1) leaf
//   middle star8:C/D          one piece in the very middle of the band
//
// Items: unit, unit(args), [group], rule. After an item: :B/C/D colours (main/accent/third,
// "B,C,D" cycles through colours on each use), *3 repeat, ~ mirror end to end,
// ^ flip top to bottom, @top / @bot to line up with an edge.
import { rng, hash2 } from './core.js';

// ---------- bitmaps (w along the band, h across it; tones 0 clear, 1 main, 2 accent, 3 third) ----------
const bm = (w, h) => ({ w: Math.max(1, w), h: Math.max(1, h), d: new Int16Array(Math.max(1, w) * Math.max(1, h)) });
const set = (b, x, y, v = 1) => { if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = v; };
const get = (b, x, y) => (x >= 0 && y >= 0 && x < b.w && y < b.h ? b.d[y * b.w + x] : -1);
const odd = (h) => Math.max(1, h % 2 ? h : h - 1);
const each = (b, f) => { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const v = f(x, y); if (v) b.d[y * b.w + x] = v; } return b; };
function flip(b, axis) {
  const o = bm(b.w, b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) o.d[y * b.w + x] = axis === 'x' ? b.d[y * b.w + (b.w - 1 - x)] : b.d[(b.h - 1 - y) * b.w + x];
  return o;
}
// Cells that are filled and touch an empty cell (4-neighbours): a stepped outline.
function edgeOf(b, tone = 1) {
  const o = bm(b.w, b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!get(b, x, y)) continue;
    const out = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(b, x + dx, y + dy) <= 0);
    if (out) set(o, x, y, tone);
  }
  return o;
}
// Walk a square spiral: go straight while the cell two ahead is free, else turn.
function spiral(b, sx, sy, dir, box, cw = true) {
  const D = cw ? [[0, -1], [1, 0], [0, 1], [-1, 0]] : [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const inBox = (x, y) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];
  let x = sx, y = sy, d = dir, turns = 0;
  set(b, x, y);
  for (let n = 0; n < 4000; n++) {
    const [dx, dy] = D[d], nx = x + dx, ny = y + dy;
    const ok = inBox(nx, ny) && !get(b, nx, ny) && !(get(b, nx + dx, ny + dy) > 0);
    if (ok) { x = nx; y = ny; set(b, x, y); turns = 0; } else { d = (d + 1) % 4; if (++turns > 1) break; }
  }
}
const has = (w, k) => w.includes(k);

// ---------- units ----------
// Each unit: (h, words, nums, named) => bitmap. h is the room across the band.
export const UNITS = {
  diamond: { n: 'Diamond', args: 'solid | open | nest | dot | cross | steps | hooks, corners', g(h, w0) {
    const w = w0.filter((k) => k !== 'corners').length ? w0 : ['nest', ...w0], s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    each(b, (x, y) => {
      const dx = Math.abs(x - r), dy = Math.abs(y - r), m = dx + dy;
      if (m > r) return has(w, 'corners') && m >= r + 2 ? 3 : 0;
      if (has(w, 'solid')) return 1;
      if (has(w, 'nest')) return (r - m) % 2 ? 0 : ((r - m) / 2) % 2 ? 2 : 1;
      if (has(w, 'steps')) return m >= r - 1 ? 1 : r >= 5 && m <= r - 4 ? 2 : 0;
      if (m === r) return 1;
      if (has(w, 'dot')) return m <= Math.max(0, Math.floor(r / 3)) ? 2 : 0;
      if (has(w, 'cross')) { const a = Math.max(dx, dy), p = Math.min(dx, dy); return r >= 4 && ((p === 0 && a <= r - 2) || (p === 1 && a === r - 3)) ? 2 : 0; }
      if (has(w, 'hooks')) return m <= r - 3 ? 2 : 0;
      return 0;
    });
    if (has(w, 'hooks') && r >= 3) for (const sx of [1, -1]) for (const sy of [1, -1]) {
      const tx = sx > 0 ? 0 : s - 1, x1 = tx + (sx > 0 ? 1 : -1);
      set(b, tx, r - sy); set(b, tx, r - 2 * sy); set(b, x1, r - 2 * sy);
    }
    return b;
  } },
  stepd: { n: 'Stepped diamond', args: 'solid | open | nest', g(h, w, nums) {
    const s = odd(h), r = (s - 1) / 2, st = Math.max(1, nums[0] || 2), b = bm(s, s);
    each(b, (x, y) => { const dx = Math.abs(x - r), dy = Math.abs(y - r); return dx <= r - st * Math.ceil(dy / st) || (dy === 0 && dx <= r) ? 1 : 0; });
    if (has(w, 'solid')) return b;
    const o = edgeOf(b);
    if (has(w, 'nest') && r >= 4) { const inner = UNITS.stepd.g(s - 4, ['nest'], nums); for (let y = 0; y < inner.h; y++) for (let x = 0; x < inner.w; x++) if (inner.d[y * inner.w + x]) set(o, x + 2, y + 2, inner.d[y * inner.w + x] === 1 ? 2 : 1); }
    else if (!has(w, 'open') && r >= 3) set(o, r, r, 2);
    return o;
  } },
  x: { n: 'Big X', args: 'hooks | open, thickness', g(h, w, nums) {
    const s = odd(h), r = (s - 1) / 2, t = Math.max(1, nums[0] || 1), b = bm(s, s);
    each(b, (x, y) => { const dx = Math.abs(x - r), dy = Math.abs(y - r); if (has(w, 'open') && dx + dy <= 1) return 0; return Math.abs(dx - dy) < t ? (dx + dy <= 1 ? 2 : 1) : 0; });
    if (has(w, 'hooks') && s >= 7) for (const [cx, sx] of [[0, 1], [s - 1, -1]]) for (const cy of [0, s - 1]) { set(b, cx, cy + (cy ? -1 : 1)); set(b, cx, cy + (cy ? -2 : 2)); set(b, cx + sx, cy + (cy ? -2 : 2), 2); }
    return b;
  } },
  hourglass: { n: 'Hourglass', args: 'solid | open | nest', g(h, w) {
    const s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    return each(b, (x, y) => { const dx = Math.abs(x - r), dy = Math.abs(y - r); if (dx > dy) return 0; if (has(w, 'open')) return dx === dy || dy === r ? 1 : 0; if (has(w, 'nest')) { const k = (dy - dx) % 3; return k === 0 ? 1 : k === 2 ? 2 : 0; } return 1; });
  } },
  bowtie: { n: 'Bow tie', args: 'solid | open | nest', g(h, w) {
    const s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    return each(b, (x, y) => { const dx = Math.abs(x - r), dy = Math.abs(y - r); if (dy > dx) return 0; if (has(w, 'open')) return dx === dy || dx === r ? 1 : 0; if (has(w, 'nest')) { const k = (dx - dy) % 3; return k === 0 ? 1 : k === 2 ? 2 : 0; } return 1; });
  } },
  tri: { n: 'Triangle', args: 'up | down, solid | open | nest', g(h, w) {
    const L = 2 * h - 1, b = bm(L, h), c = h - 1;
    each(b, (x, y) => { const yy = has(w, 'down') ? h - 1 - y : y, dx = Math.abs(x - c); if (dx > yy) return 0; if (has(w, 'open')) return dx === yy || yy === h - 1 ? 1 : 0; if (has(w, 'nest')) return (yy - dx) % 2 ? 0 : ((yy - dx) / 2) % 2 ? 2 : 1; return 1; });
    return b;
  } },
  tris: { n: 'Interlocking triangles', args: 'solid | open | nest | steps', g(h, w) {
    const P = 2 * Math.max(1, h - 1), c = P / 2, b = bm(P, h), stp = has(w, 'steps');
    return each(b, (x, y) => {
      const a = Math.abs(x - c), dx = stp ? 2 * Math.ceil(a / 2) : a, up = dx <= y;
      if (has(w, 'open')) return (up && (dx === y || (stp && dx >= y - 1))) || y === 0 || y === h - 1 ? 1 : 0;
      if (has(w, 'nest')) { const k = up ? y - dx : dx - y - 1; return up ? (k % 3 === 0 ? 1 : 0) : k % 3 === 1 ? 2 : 0; }
      return up ? 1 : 2;
    });
  } },
  steps: { n: 'Stepped pyramid', args: 'up | down, solid | open | nest, step', g(h, w, nums) {
    const st = Math.max(1, nums[0] || 2), L = 2 * h - 1, c = h - 1, b = bm(L, h);
    each(b, (x, y) => { const k = has(w, 'down') ? y : h - 1 - y, hw = c - st * Math.ceil(k / st); return hw >= 0 && Math.abs(x - c) <= hw ? 1 : 0; });
    if (has(w, 'open')) return edgeOf(b);
    if (has(w, 'nest')) {
      const o = edgeOf(b), in1 = each(bm(L, h), (x, y) => (get(b, x, y) > 0 && !get(o, x, y) ? 1 : 0));
      const o2 = edgeOf(in1), in2 = each(bm(L, h), (x, y) => (get(in1, x, y) > 0 && !get(o2, x, y) ? 1 : 0));
      const o3 = edgeOf(in2);
      return each(o, (x, y) => (get(o3, x, y) > 0 ? 2 : 0));
    }
    return b;
  } },
  meander: { n: 'Greek key (meander)', args: 'width', g(h, w, nums) {
    const kw = Math.max(4, nums[0] || h), b = bm(kw + 1, h);
    for (let x = 0; x <= kw; x++) set(b, x, h - 1);
    spiral(b, 0, h - 1, 0, [0, 0, kw - 1, h - 1]);
    return b;
  } },
  spiral: { n: 'Square spiral', args: '', g(h) {
    const s = Math.max(3, h), b = bm(s, s);
    spiral(b, 0, s - 1, 0, [0, 0, s - 1, s - 1]);
    return b;
  } },
  key: { n: 'Four keys', args: '', g(h) {
    const q = Math.max(2, Math.floor((odd(h) - 1) / 2)), s = 2 * q + 1, Q = bm(q, q);
    set(Q, q - 1, 0);
    if (q >= 3) spiral(Q, q - 1, 0, 1, [0, 0, q - 2, q - 2], false);
    const b = bm(s, s);
    for (let i = 0; i < s; i++) { set(b, i, q); set(b, q, i); }
    for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) if (Q.d[y * q + x]) { set(b, x, y); set(b, s - 1 - x, y); set(b, x, s - 1 - y); set(b, s - 1 - x, s - 1 - y); }
    set(b, q, q, 2);
    return b;
  } },
  star8: { n: 'Eight-point star', args: 'solid | open', g(h, w) {
    const s = odd(h), r = (s - 1) / 2, a = Math.round(r * 0.62), b = bm(s, s);
    each(b, (x, y) => { const dx = Math.abs(x - r), dy = Math.abs(y - r); return dx + dy <= r || Math.max(dx, dy) <= a ? 1 : 0; });
    if (has(w, 'solid')) return b;
    if (has(w, 'open')) return edgeOf(b);
    return each(b, (x, y) => (Math.abs(x - r) + Math.abs(y - r) <= Math.max(0, Math.floor(r / 2) - (r > 4 ? 1 : 0)) ? 2 : 0));
  } },
  cross: { n: 'Budded cross', args: 'plain | thick', g(h, w) {
    const s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    return each(b, (x, y) => {
      const dx = Math.abs(x - r), dy = Math.abs(y - r), a = Math.max(dx, dy), p = Math.min(dx, dy), th = has(w, 'thick') ? 1 : 0;
      if (p <= th && a <= (has(w, 'plain') ? r : r - 1)) return a === 0 ? (r > 2 ? 2 : 1) : 1;
      if (!has(w, 'plain') && r >= 3 && ((a === r && p === 0) || (a === r - 1 && p === 1 + th))) return 1;
      return 0;
    });
  } },
  chev: { n: 'Arrow chevron', args: 'thickness', g(h, w, nums) {
    const s = odd(h), r = (s - 1) / 2, t = Math.max(1, nums[0] || 2), b = bm(r + t, s);
    return each(b, (x, y) => { const k = x - Math.abs(y - r); return k >= 0 && k < t ? 1 : 0; });
  } },
  zig: { n: 'Zigzag line', args: 'period, thickness', g(h, w, nums) {
    const A = Math.max(1, h - 1), P = Math.max(2, nums[0] || 2 * A), t = Math.max(1, nums[1] || 1), b = bm(P, h);
    for (let x = 0; x < P; x++) { const ph = (x / P) * 2, yc = Math.round(A * (ph < 1 ? ph : 2 - ph)); for (let k = 0; k < t; k++) set(b, x, Math.min(h - 1, yc + k)); }
    return b;
  } },
  wave: { n: 'Wave line', args: 'period', g(h, w, nums) {
    const P = Math.max(4, nums[0] || 2 * h), b = bm(P, h);
    for (let x = 0; x < P; x++) set(b, x, Math.round(((h - 1) / 2) * (1 - Math.cos((2 * Math.PI * x) / P))));
    return b;
  } },
  tree: { n: 'Tree of life', args: '', g(h) {
    const s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    return each(b, (x, y) => {
      const dx = Math.abs(x - r);
      if (y === s - 1) return dx <= 1 ? 2 : 0;
      if (dx === 0) return 1;
      return dx <= Math.ceil(y * 0.55) && (y - dx) % 3 === 0 && y < s - 2 ? 1 : 0;
    });
  } },
  sun: { n: 'Sun rosette', args: '', g(h) {
    const s = odd(h), r = (s - 1) / 2, b = bm(s, s);
    return each(b, (x, y) => {
      const dx = x - r, dy = y - r, dd = Math.hypot(dx, dy);
      if (dd <= r * 0.25 + 0.3) return 2;
      if (Math.abs(dd - r * 0.55) < 0.6) return 1;
      if ((dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) && dd >= r * 0.8 && dd <= r + 0.5) return 1;
      return 0;
    });
  } },
  flame: { n: 'Flame leaf', args: 'length', g(h, w, nums) {
    const L = Math.max(4, nums[0] || Math.round(h * 1.6)), b = bm(L, h);
    return each(b, (x, y) => {
      const t = (x + 0.5) / L, v = Math.abs((y + 0.5 - h / 2) / (h / 2)), wd = Math.sin(Math.PI * Math.pow(t, 0.65)) * 0.98;
      if (v > wd) return 0;
      return v <= wd * 0.42 && t > 0.12 && t < 0.86 ? 2 : 1;
    });
  } },
  leaf: { n: 'Leaf', args: 'length', g(h, w, nums) {
    const L = Math.max(3, nums[0] || h + 2), b = bm(L, h), mid = (h - 1) / 2;
    return each(b, (x, y) => { const u = (x + 0.5) / L * 2 - 1, v = Math.abs((y + 0.5 - h / 2) / (h / 2)); if (v > 1 - Math.abs(u) ** 1.6) return 0; return Math.abs(y - mid) < 0.6 ? 2 : 1; });
  } },
  frame: { n: 'Framed block', args: 'length', g(h, w, nums) {
    const L = Math.max(3, nums[0] || h), b = bm(L, h);
    return each(b, (x, y) => {
      const e = Math.min(x, y, L - 1 - x, h - 1 - y);
      return e === 0 ? 1 : e === 1 ? 2 : e === 2 ? 1 : 3;
    });
  } },
  bar: { n: 'Bar', args: 'length, across', g(h, w, nums) {
    const L = Math.max(1, nums[0] || 2), a = Math.max(1, Math.min(h, nums[1] || h)), b = bm(L, a);
    return each(b, () => 1);
  } },
  line: { n: 'Line across', args: 'thickness', g(h, w, nums) { const b = bm(Math.max(1, nums[0] || 1), h); return each(b, () => 1); } },
  dashes: { n: 'Dashed line', args: '', g(h) { const b = bm(1, h); return each(b, (x, y) => (y % 2 ? 0 : 1)); } },
  dot: { n: 'Dot', args: 'size', g(h, w, nums) { const k = Math.max(1, nums[0] || 1); return each(bm(k, k), () => 1); } },
  checks: { n: 'Checks', args: 'length, size', g(h, w, nums) { const L = Math.max(1, nums[0] || 4), q = Math.max(1, nums[1] || 1); return each(bm(L, h), (x, y) => ((Math.floor(x / q) + Math.floor(y / q)) % 2 ? 2 : 1)); } },
  gap: { n: 'Gap', args: 'length (negative overlaps)', g(h, w, nums) { return { w: nums[0] ?? 1, h: 0, d: new Int16Array(0), gap: true }; } },
};
const ALIAS = { space: 'gap', eye: 'diamond', meandre: 'meander', greek: 'meander', star: 'star8', arrow: 'chev', triangles: 'tris', pyramid: 'steps' };

export const EDGES = {
  solid: 'Solid', teeth: 'Teeth', steps: 'Steps', dashes: 'Dashes', dots: 'Dots', zigzag: 'Zigzag line', checks: 'Checks', ladder: 'Ladder', wave: 'Wave',
};
function edgeTone(style, r, j, d) {
  switch (style) {
    case 'solid': return 1;
    case 'teeth': { const p = 2 * d, dist = Math.abs((((r % p) + p) % p) - d); return j < d - dist ? 1 : 2; }
    case 'steps': { const p = 4 * d, dist = Math.floor(Math.abs((((r % p) + p) % p) - 2 * d) / 2); return j < d - dist ? 1 : 2; }
    case 'dashes': return (((r % 4) + 4) % 4) < 2 ? 1 : 2;
    case 'dots': return j === Math.floor((d - 1) / 2) && r % 2 === 0 ? 1 : 2;
    case 'zigzag': { if (d < 2) return 1; const p = 2 * (d - 1), t = (((r % p) + p) % p); return j === (t <= d - 1 ? t : p - t) ? 1 : 2; }
    case 'checks': return (r + j) % 2 ? 2 : 1;
    case 'ladder': return j === 0 || j === d - 1 || r % 3 === 0 ? 1 : 2;
    case 'wave': return j === Math.round(((d - 1) / 2) * (1 - Math.cos((2 * Math.PI * r) / (4 * d)))) ? 1 : 2;
  }
  return 1;
}

// ---------- parser ----------
const TOK = /\s*(?:("[^"]*")|(-?\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z_0-9]*)|([()\[\]:\/,|=*~^@]))/y;
function lex(line) {
  const out = [];
  TOK.lastIndex = 0;
  const s = line.replace(/#.*$/, '');
  while (TOK.lastIndex < s.length) {
    const at = TOK.lastIndex, m = TOK.exec(s);
    if (!m) { if (/^\s*$/.test(s.slice(at))) break; throw new Error(`I don't understand "${s.slice(at).trim().slice(0, 12)}"`); }
    if (m[1]) out.push({ t: 'str', v: m[1].slice(1, -1) });
    else if (m[2]) out.push({ t: 'num', v: +m[2] });
    else if (m[3]) out.push({ t: 'id', v: m[3] });
    else if (m[4]) out.push({ t: m[4], v: m[4] });
  }
  return out;
}
const isColour = (v) => /^[A-Z]$/.test(v);
function parseColours(P) {
  // B,C/D/E  → [[1,2],[3],[4]]
  const slots = [[]];
  for (;;) {
    const t = P.peek();
    if (t?.t === 'id' && isColour(t.v)) { P.next(); slots[slots.length - 1].push(t.v.charCodeAt(0) - 65); }
    else if (t?.t === 'id' && t.v === '_') { P.next(); slots[slots.length - 1].push(-1); }
    else throw new Error('A colour is a capital letter, like B');
    if (P.peek()?.t === ',') { P.next(); continue; }
    if (P.peek()?.t === '/') { P.next(); slots.push([]); continue; }
    break;
  }
  return slots;
}
function parser(toks) {
  let i = 0;
  const P = { peek: () => toks[i], next: () => toks[i++], done: () => i >= toks.length };
  P.expect = (t) => { const x = toks[i++]; if (!x || x.t !== t) throw new Error(`Expected "${t}"`); return x; };
  return P;
}
function parseAlt(P, stop) {
  const alts = [parseSeq(P, stop)];
  while (P.peek()?.t === '|') { P.next(); alts.push(parseSeq(P, stop)); }
  return { k: 'alt', alts };
}
function parseSeq(P, stop) {
  const items = [];
  while (!P.done() && P.peek().t !== '|' && P.peek().t !== stop) items.push(parseItem(P));
  if (!items.length) throw new Error('Something is missing here');
  return items;
}
function parseItem(P) {
  const t = P.next();
  let node;
  if (t.t === '[') { node = { k: 'group', alt: parseAlt(P, ']') }; P.expect(']'); }
  else if (t.t === 'id') {
    if (isColour(t.v)) throw new Error(`"${t.v}" is a colour: write it after a colon, like diamond:${t.v}`);
    node = { k: 'name', name: t.v, words: [], nums: [], named: {}, str: null };
    if (P.peek()?.t === '(') {
      P.next();
      while (P.peek() && P.peek().t !== ')') {
        const a = P.next();
        if (a.t === 'num') node.nums.push(a.v);
        else if (a.t === 'str') node.str = a.v;
        else if (a.t === 'id' && P.peek()?.t === '=') { P.next(); const v = P.next(); if (!v || v.t !== 'num') throw new Error(`${a.v}= needs a number`); node.named[a.v] = v.v; }
        else if (a.t === 'id') node.words.push(a.v.toLowerCase());
        else if (a.t !== ',') throw new Error(`Unexpected "${a.v}" in brackets`);
      }
      P.expect(')');
    }
  } else throw new Error(`Unexpected "${t.v}"`);
  for (;;) {
    const p = P.peek();
    if (!p) break;
    if (p.t === ':') { P.next(); node.cols = parseColours(P); }
    else if (p.t === '*') { P.next(); const n = P.next(); if (!n || n.t !== 'num') throw new Error('* needs a number, like *3'); node.rep = Math.max(1, Math.min(40, n.v | 0)); }
    else if (p.t === '~') { P.next(); node.fx = !node.fx; }
    else if (p.t === '^') { P.next(); node.fy = !node.fy; }
    else if (p.t === '@') { P.next(); const a = P.next(); if (!a || !['top', 'bot', 'bottom', 'mid', 'middle'].includes(a.v)) throw new Error('Use @top, @bot or @mid'); node.align = a.v.slice(0, 3); }
    else break;
  }
  return node;
}

export function parseScript(src) {
  const prog = { ground: null, field: null, edges: [], margin: 0, rules: {}, repeat: null, middle: null, seed: 0, errors: [] };
  String(src || '').split(/\r?\n/).forEach((raw, li) => {
    try {
      const toks = lex(raw);
      if (!toks.length) return;
      const P = parser(toks), h = P.next();
      if (h.t !== 'id') throw new Error('A line starts with a word');
      const kw = h.v.toLowerCase();
      if (P.peek()?.t === '=') {
        P.next();
        if (UNITS[kw] || ALIAS[kw]) throw new Error(`"${h.v}" is already a shape name: pick another rule name`);
        prog.rules[h.v] = { alt: parseAlt(P), line: li + 1 };
        return;
      }
      if (kw === 'ground' || kw === 'field') { prog[kw] = parseColours(P)[0][0]; }
      else if (kw === 'edge' || kw === 'border') {
        const st = P.next();
        if (!st || st.t !== 'id' || !EDGES[st.v.toLowerCase()]) throw new Error('Edge styles: ' + Object.keys(EDGES).join(', '));
        let cols = [[1]];
        if (P.peek()?.t === ':') { P.next(); cols = parseColours(P); }
        const n = P.peek()?.t === 'num' ? P.next().v : st.v === 'solid' ? 1 : 2;
        prog.edges.push({ style: st.v.toLowerCase(), cols, d: Math.max(1, Math.min(12, n | 0)) });
      }
      else if (kw === 'margin') { const n = P.next(); prog.margin = Math.max(0, Math.min(10, n?.v | 0)); }
      else if (kw === 'seed') { const n = P.next(); prog.seed = n?.v | 0; }
      else if (kw === 'repeat' || kw === 'middle') { prog[kw] = parseAlt(P); }
      else throw new Error(`Lines start with ground, field, edge, margin, repeat, middle, seed, or "name = ..."`);
      if (!P.done()) throw new Error(`Unexpected "${P.peek().v}" at the end`);
    } catch (e) { prog.errors.push({ line: li + 1, msg: e.message }); }
  });
  return prog;
}

// ---------- running a script ----------
const cache = new Map();
function program(src) {
  let p = cache.get(src);
  if (!p) { p = parseScript(src); if (cache.size > 40) cache.clear(); cache.set(src, p); }
  return p;
}
export function scriptErrors(src) { return program(src).errors; }

// Expand an item into pieces: {node, cols, fx, fy, align}.
function expand(node, prog, R, inh, out, depth, errs) {
  if (depth > 14 || out.length > 4000) { if (depth > 14) errs.add('A rule uses itself too deeply'); return; }
  const reps = node.rep || 1;
  for (let k = 0; k < reps; k++) {
    let cols = inh.cols;
    if (node.cols) { node.n = (node.n || 0) + 1; cols = node.cols.map((slot) => slot[(node.n - 1) % slot.length]); }
    const st = { cols, fx: !!(inh.fx ^ !!node.fx), fy: !!(inh.fy ^ !!node.fy), align: node.align || inh.align };
    if (node.k === 'group') expandAlt(node.alt, prog, R, st, out, depth + 1, errs);
    else if (prog.rules[node.name]) expandAlt(prog.rules[node.name].alt, prog, R, st, out, depth + 1, errs);
    else {
      const name = node.name.toLowerCase(), u = UNITS[name] || UNITS[ALIAS[name]];
      if (!u && !(name === 'motif' || name === 'text')) { errs.add(`Unknown shape or rule "${node.name}"`); continue; }
      out.push({ node, unit: u ? (UNITS[name] ? name : ALIAS[name]) : name, ...st });
    }
  }
}
function expandAlt(alt, prog, R, st, out, depth, errs) {
  const seq = alt.alts.length > 1 ? alt.alts[Math.floor(R() * alt.alts.length)] : alt.alts[0];
  for (const it of seq) expand(it, prog, R, st, out, depth, errs);
}

// opts: {W, H, seed, motif(name, h) → bitmap|null, text(str, h) → bitmap}
// Returns {cells: Int16Array (palette index, -1 clear), errors}.
export function runScript(src, opts) {
  const { W, H } = opts, prog = program(src), errs = new Set();
  const cells = new Int16Array(W * H).fill(-1);
  const put = (r, c, v) => { if (v != null && v >= 0 && r >= 0 && r < H && c >= 0 && c < W) cells[r * W + c] = v; };
  // top-down rows across: y = 0 is the top edge (c = W - 1)
  const putY = (r, y, v) => put(r, W - 1 - y, v);
  if (prog.ground != null) for (let i = 0; i < cells.length; i++) cells[i] = prog.ground;
  let depth = 0;
  for (const e of prog.edges) {
    const c1 = e.cols[0]?.[0] ?? 1, c2 = e.cols[1]?.[0];
    for (let r = 0; r < H; r++) for (let j = 0; j < e.d; j++) {
      const t = edgeTone(e.style, r, j, e.d), col = t === 1 ? c1 : c2;
      if (col == null) continue;
      putY(r, depth + j, col); putY(r, W - 1 - depth - j, col);
    }
    depth += e.d;
  }
  const lo = Math.min(Math.floor(W / 2), depth + prog.margin), hi = Math.max(lo, W - 1 - depth - prog.margin), hIn = hi - lo + 1;
  if (prog.field != null) for (let r = 0; r < H; r++) for (let y = lo; y <= hi; y++) putY(r, y, prog.field);
  const R = rng((opts.seed | 0) * 7919 + prog.seed * 31 + 1);
  // reset colour cycle counters
  const resetN = (alt) => alt?.alts.forEach((s) => s.forEach(function walk(n) { n.n = 0; if (n.k === 'group') n.alt.alts.forEach((q) => q.forEach(walk)); }));
  resetN(prog.repeat); resetN(prog.middle); Object.values(prog.rules).forEach((r) => resetN(r.alt));
  const bmCache = new Map();
  const shape = (p) => {
    const nd = p.node, hh = Math.max(1, Math.min(hIn, nd.named.h || hIn));
    const key = p.unit + '|' + nd.words.join(',') + '|' + nd.nums.join(',') + '|' + (nd.str || '') + '|' + hh + '|' + (nd.named.len || '');
    let b = bmCache.get(key);
    if (!b) {
      if (p.unit === 'motif') b = opts.motif?.(nd.words[0] || 'heart', hh, nd.nums[0] || 1) || null;
      else if (p.unit === 'text') b = opts.text?.(nd.str ?? nd.words.join(' ').toUpperCase(), hh) || null;
      else { const nums = nd.nums.slice(); if (nd.named.len && nums.length === 0) nums.push(nd.named.len); b = UNITS[p.unit].g(hh, nd.words, nums, nd.named); }
      if (!b) { errs.add(`No motif called "${nd.words[0]}"`); b = { w: 0, h: 0, d: new Int16Array(0), gap: true }; }
      bmCache.set(key, b);
    }
    if (p.fx && !b.gap) b = flip(b, 'x');
    if (p.fy && !b.gap) b = flip(b, 'y');
    return b;
  };
  const draw = (p, b, r0) => {
    if (b.gap) return;
    const cols = p.cols || [1], t1 = cols[0] ?? 1, t2 = cols[1] ?? t1, t3 = cols[2] ?? t2;
    const y0 = p.align === 'top' ? lo : p.align === 'bot' ? hi - b.h + 1 : lo + Math.floor((hIn - b.h) / 2);
    for (let y = 0; y < b.h; y++) {
      const yy = y0 + y;
      if (yy < lo || yy > hi) continue;
      for (let x = 0; x < b.w; x++) {
        const v = b.d[y * b.w + x];
        if (v <= 0) continue;
        putY(r0 + x, yy, v === 1 ? t1 : v === 2 ? t2 : t3);
      }
    }
  };
  const layout = (alt) => {
    const out = [];
    expandAlt(alt, prog, R, { cols: null, fx: false, fy: false, align: null }, out, 0, errs);
    return out.map((p) => ({ p, b: shape(p) }));
  };
  if (prog.repeat) {
    let first = layout(prog.repeat), len = first.reduce((s, q) => s + q.b.w, 0);
    if (len <= 0) errs.add('The repeat has no length');
    else {
      // centre one repeat in the band, then fill outwards
      let start = Math.floor((H - len) / 2);
      start -= Math.ceil(start / len) * len;
      let cur = start, seq = first, guard = 0;
      while (cur < H && guard++ < 5000) {
        for (const q of seq) { draw(q.p, q.b, cur); cur += q.b.w; }
        seq = layout(prog.repeat);
        if (seq.reduce((s, q) => s + q.b.w, 0) <= 0) break;
      }
    }
  }
  if (prog.middle) {
    const seq = layout(prog.middle), len = seq.reduce((s, q) => s + q.b.w, 0);
    let cur = Math.floor((H - len) / 2);
    for (let r = cur - 1; r < cur + len + 1; r++) for (let y = lo; y <= hi; y++) {
      if (r < 0 || r >= H) continue;
      cells[r * W + (W - 1 - y)] = prog.field ?? prog.ground ?? -1;
    }
    for (const q of seq) { draw(q.p, q.b, cur); cur += q.b.w; }
  }
  return { cells, errors: [...prog.errors, ...[...errs].map((msg) => ({ line: 0, msg }))] };
}

// ---------- script writer: ancient and tribal styles ----------
export const STYLES = {
  greek: 'Greek key',
  sampler: 'Sampler border',
  baltic: 'Baltic stars',
  kilim: 'Kilim',
  andes: 'Andes steps',
  keys: 'Keys & crosses',
  arrows: 'Arrows & triangles',
  ndebele: 'Ndebele blocks',
  fire: 'Fire leaves',
  any: 'Mix of everything',
};
export function writeScript(style, seed, W, np = 8) {
  const R = rng(seed * 131 + 7), pick = (a) => a[Math.floor(R() * a.length)], chance = (p) => R() < p;
  const L = (k) => String.fromCharCode(65 + Math.min(np - 1, k));
  const A = L(0), B = L(1), C = L(2), D = L(3), E = L(4), F = L(5);
  if (style === 'any') style = pick(Object.keys(STYLES).filter((k) => k !== 'any'));
  const lines = ['# ' + STYLES[style] + ' · written by the pattern generator', `ground ${A}`];
  const wide = W >= 11, mid = W >= 9;
  const edge = (styles, cols, d) => { if (mid) lines.push(`edge ${pick(styles)}:${cols} ${d}`); };
  const g = (n) => `gap(${n})`;
  switch (style) {
    case 'greek': {
      if (mid) lines.push(`edge solid:${B} 1`);
      if (wide) lines.push('margin 1');
      const centre = pick(['', '', ` ${g(1)} star8:${C}/${D} ${g(1)}`, ` ${g(1)} diamond(dot):${C}/${D} ${g(1)}`, ` ${g(1)} sun:${C}/${D} ${g(1)}`, ` ${g(1)} cross:${C} ${g(1)}`]);
      lines.push(`repeat meander:${B}*${pick([1, 2, 3])}${centre}`);
      if (chance(0.4)) lines.push(`middle star8:${C}/${D}`);
      break;
    }
    case 'sampler': {
      edge(['teeth', 'dashes', 'steps', 'ladder'], `${B}`, wide ? 2 : 1);
      if (wide) lines.push('margin 1');
      lines.push(`a = x(${pick(['hooks', 'open', 'hooks'])}):${B}/${C}`);
      lines.push(`b = ${pick(['diamond(cross)', 'diamond(dot)', 'stepd(nest)', 'star8', 'diamond(steps)'])}:${B}/${C} | ${pick(['cross', 'sun', 'star8'])}:${B}/${C}`);
      lines.push(`c = ${pick(['dashes', 'dot', 'line', 'hourglass(open)'])}:${C}`);
      lines.push(`repeat a ${g(1)} b ${g(1)}${chance(0.5) ? ` c ${g(1)}` : ''}`);
      break;
    }
    case 'baltic': {
      edge(['zigzag', 'teeth', 'dots'], `${C}`, 2);
      lines.push(`s = star8:${B},${C},${D}/${E}`);
      lines.push(`d = ${pick(['diamond(nest)', 'cross', 'diamond(cross)', 'x'])}:${C}/${B}`);
      lines.push(`repeat s ${g(pick([1, 2]))}${chance(0.6) ? ` d ${g(pick([1, 2]))}` : ''}`);
      break;
    }
    case 'kilim': {
      edge(['teeth', 'checks', 'steps'], `${B}/${C}`, wide ? 2 : 1);
      lines.push(`m = diamond(hooks):${B},${D},${E}/${C} | stepd(nest):${B},${E}/${D}`);
      lines.push(`h = ${pick(['hourglass(nest)', 'bowtie(nest)', 'hourglass'])}:${C}/${F}`);
      lines.push(`repeat m ${g(1)} h ${g(1)}`);
      if (chance(0.5)) lines.push(`middle diamond(hooks):${D}/${B}`);
      break;
    }
    case 'andes': {
      edge(['checks', 'steps', 'teeth'], `${C}`, wide ? 2 : 1);
      const k = pick(['tris(steps)', 'stepd(nest)', 'steps(up,nest)']);
      if (k.startsWith('tris')) lines.push(`repeat tris(steps):${B}/${D}`);
      else if (k.startsWith('stepd')) lines.push(`repeat stepd(nest):${B},${D}/${C} ${g(1)} line:${C} ${g(1)}`);
      else lines.push(`repeat steps(up):${B} ${g(-Math.max(1, Math.floor(W / 3)))} steps(down):${D} ${g(-Math.max(1, Math.floor(W / 3)))}`);
      break;
    }
    case 'keys': {
      if (mid) lines.push(`edge solid:${C} 1`);
      lines.push(`k = key:${E}/${C}`);
      lines.push(`d = diamond(cross):${C}/${B} | stepd(nest):${C}/${B}`);
      lines.push(`repeat k ${g(1)} d ${g(1)}`);
      break;
    }
    case 'arrows': {
      edge(['solid', 'dashes', 'teeth'], `${C}`, 1);
      const k = pick(['tris', 'chev', 'tri']);
      if (k === 'tris') lines.push(`repeat tris(${pick(['open', 'nest', 'solid'])}):${B}/${C}`);
      else if (k === 'chev') lines.push(`repeat chev(2):${B},${C},${D} ${g(1)}`);
      else lines.push(`repeat tri(up,${pick(['open', 'nest'])}):${B}/${C} ${g(-(W - 3))} tri(down,${pick(['open', 'nest'])}):${C}/${B} ${g(-(W - 3))}`);
      break;
    }
    case 'ndebele': {
      lines[1] = `ground ${A}`;
      edge(['solid', 'ladder'], `${B}`, 1);
      lines.push(`f = frame(${pick([4, 5, 6])}):${B}/${C}/${D} | frame(${pick([3, 7, 8])}):${B}/${E}/${F} | frame(${pick([5, 6])}):${B}/${D}/${C}`);
      lines.push(`repeat f line:${B}`);
      break;
    }
    case 'fire': {
      if (mid) lines.push(`edge solid:${C} 1`);
      const hh = Math.max(3, Math.round((W - (mid ? 2 : 0)) * 0.62)), len = Math.max(5, Math.round(hh * 1.9)), ov = Math.round(len * 0.45);
      lines.push(`up = flame(${len}, h=${hh}):${B},${C},${D},${C}/${E}@top`);
      lines.push(`down = flame(${len}, h=${hh})~:${D},${C},${B},${C}/${E}@bot`);
      lines.push(`repeat up ${g(-ov)} down ${g(1)}`);
      break;
    }
  }
  if (chance(0.2) && !lines.some((l) => l.startsWith('middle'))) lines.push(`seed ${1 + Math.floor(R() * 99)}`);
  return lines.join('\n');
}

// ---------- random symmetric geometry ----------
export const SYMS = { mirror2: 'Mirror both ways', across: 'Mirror top to bottom', along: 'Mirror end to end', rot: 'Half turn', glide: 'Glide (step and flip)', none: 'No symmetry' };
export const GEO_FORMS = { frieze: 'Symmetric tiles', blobs: 'Soft shapes', sprites: 'Random little motifs', paths: 'Maze lines', shards: 'Triangles & diamonds', automaton: 'Cellular automaton' };
export const CA_RULES = { 90: 'Rule 90 · triangles', 150: 'Rule 150 · lace', 30: 'Rule 30 · wild', 45: 'Rule 45 · stripes', 73: 'Rule 73 · ladders', 105: 'Rule 105 · checks', 110: 'Rule 110 · webs', 126: 'Rule 126 · nests', 182: 'Rule 182 · knots' };

// l: {form, sym, len, density, smooth, cell, rule, vary, outline, seed}, cols: palette indices
// Returns Int16Array of colour slots (-1 clear, 0..n-1 colour slot, 100 = outline).
export function geoCells(l, W, H, ncol) {
  const q = Math.max(1, l.cell | 0 || 1), Hc = Math.ceil(W / q), Lc = Math.ceil(H / q);
  const out = new Int16Array(W * H).fill(-1), seed = l.seed | 0 || 1, dens = (l.density ?? 45) / 100;
  const grid = new Int16Array(Hc * Lc).fill(-1);
  const sym = l.sym || 'mirror2';
  if (l.form === 'automaton') {
    const rule = +l.rule || 90, R = rng(seed);
    let row = new Uint8Array(Hc);
    if (l.start !== 'random') row[Hc >> 1] = 1;
    else if (sym === 'none') for (let y = 0; y < Hc; y++) row[y] = R() < dens ? 1 : 0;
    else { for (let y = 0; y < Math.ceil(Hc / 2); y++) row[y] = row[Hc - 1 - y] = R() < dens ? 1 : 0; }
    if (!row.some(Boolean)) row[Hc >> 1] = 1;
    const band = Math.max(1, l.len | 0 || 12);
    for (let x = 0; x < Lc; x++) {
      for (let y = 0; y < Hc; y++) if (row[y]) grid[x * Hc + y] = Math.floor(x / band) % ncol;
      const nx = new Uint8Array(Hc);
      for (let y = 0; y < Hc; y++) { const k = (row[(y + Hc - 1) % Hc] << 2) | (row[y] << 1) | row[(y + 1) % Hc]; nx[y] = (rule >> k) & 1; }
      row = nx;
    }
  } else {
    let P = Math.max(2, l.len | 0 || 12);
    if (l.form === 'shards') { const s = Math.max(2, l.tsize | 0 || 3); P = Math.max(s, Math.round(P / s) * s); }
    if (sym === 'glide' && P % 2) P++;
    const pad = l.form === 'sprites' ? 1 : 0;
    // orbit representative of (x, y) in a P × Hc tile
    const rep = (x, y) => {
      const pts = [[x, y]];
      if (sym === 'across' || sym === 'mirror2') pts.push([x, Hc - 1 - y]);
      if (sym === 'along' || sym === 'mirror2') pts.push([P - 1 - x, y]);
      if (sym === 'mirror2' || sym === 'rot') pts.push([P - 1 - x, Hc - 1 - y]);
      if (sym === 'glide') pts.push([(x + P / 2) % P, Hc - 1 - y]);
      let best = pts[0];
      for (const p of pts) if (p[0] < best[0] || (p[0] === best[0] && p[1] < best[1])) best = p;
      return best;
    };
    const x0 = Math.floor(Lc / 2) - Math.floor(P / 2);
    const tiles = new Map();
    const tileFor = (t) => {
      const ts = l.vary ? seed + t * 977 : seed;
      if (tiles.has(ts)) return tiles.get(ts);
      const v = new Float32Array(P * Hc);
      const cx = (P - 1) / 2, cy = (Hc - 1) / 2;
      for (let x = 0; x < P; x++) for (let y = 0; y < Hc; y++) {
        const [rx, ry] = rep(x, y);
        let val;
        if (l.form === 'shards') {
          const s = Math.max(2, l.tsize | 0 || 3), u = rx + 0.5, w = ry + 0.5 - Hc / 2;
          const bx = Math.floor(u / s), by = Math.floor(w / s), fx = u - bx * s - s / 2, fy = w - by * s - s / 2;
          const tri = Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 0 : 1) : fy > 0 ? 2 : 3;
          val = hash2(bx * 4 + tri, by, ts);
        } else if (l.form === 'paths') {
          val = 0;
        } else val = hash2(rx, ry, ts);
        if (l.form === 'sprites') { const dd = Math.hypot((rx - cx) / (cx + 0.5), (ry - cy) / (cy + 0.5)); val = dd >= 1 ? -1 : val * (1 - dd * dd * 0.85); }
        v[x * Hc + y] = val;
      }
      let res = new Int16Array(P * Hc).fill(-1);
      if (l.form === 'paths') {
        // lattice nodes on even cells; an edge between two nodes is drawn when its midpoint's orbit says so
        for (let x = 0; x < P; x++) for (let y = 0; y < Hc; y++) {
          const ex = x % 2, ey = y % 2;
          if (ex && ey) continue;
          const [rx, ry] = rep(x, y);
          if (!ex && !ey) continue;
          if (hash2(rx, ry, ts) < dens) { res[x * Hc + y] = 0; }
        }
        for (let x = 0; x < P; x += 2) for (let y = 0; y < Hc; y += 2) {
          const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].some(([a, b]) => { const aa = (a + P) % P; return b >= 0 && b < Hc && res[aa * Hc + b] >= 0; });
          if (nb) res[x * Hc + y] = 0;
        }
        // colour each line by its distance from the middle
        for (let i = 0; i < res.length; i++) if (res[i] >= 0) { const y = i % Hc; res[i] = Math.min(ncol - 1, Math.floor((Math.abs(y - (Hc - 1) / 2) / (Hc / 2 + 0.01)) * ncol)); }
      } else {
        const sm = l.form === 'shards' ? 0 : l.form === 'blobs' ? Math.max(1, l.smooth | 0) + 1 : l.smooth | 0;
        let cur = v;
        for (let k = 0; k < sm; k++) {
          const nx = new Float32Array(P * Hc);
          for (let x = 0; x < P; x++) for (let y = 0; y < Hc; y++) {
            let s = 0, n = 0;
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= Hc) continue; s += cur[((x + dx + P) % P) * Hc + yy]; n++; }
            nx[x * Hc + y] = s / n;
          }
          cur = nx;
        }
        // rank-normalise so the density is exact, then cut into colour bands
        const idx = Array.from(cur.keys()).sort((a, b) => cur[a] - cur[b]), rank = new Float32Array(cur.length);
        idx.forEach((k, j) => (rank[k] = j / cur.length));
        // equal values share a rank so symmetric copies stay identical
        for (let j = 1; j < idx.length; j++) if (cur[idx[j]] === cur[idx[j - 1]]) rank[idx[j]] = rank[idx[j - 1]];
        for (let i = 0; i < res.length; i++) {
          const t = rank[i] - (1 - dens);
          if (t < 0) continue;
          res[i] = Math.min(ncol - 1, Math.floor((t / Math.max(dens, 1e-3)) * ncol));
        }
        if (pad) for (let x = 0; x < P; x++) for (let y = 0; y < Hc; y++) if (x === 0 || x === P - 1 || cur[x * Hc + y] < 0) res[x * Hc + y] = -1;
      }
      tiles.set(ts, res);
      return res;
    };
    for (let x = 0; x < Lc; x++) {
      const t = Math.floor((x - x0) / P), xx = (((x - x0) % P) + P) % P, tile = tileFor(t);
      for (let y = 0; y < Hc; y++) grid[x * Hc + y] = tile[xx * Hc + y];
    }
  }
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const y = Math.floor((W - 1 - c) / q), x = Math.floor(r / q);
    out[r * W + c] = grid[x * Hc + y];
  }
  if (l.outline) {
    const o = out.slice();
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (o[r * W + c] >= 0) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && rr < H && cc >= 0 && cc < W && o[rr * W + cc] >= 0 && o[rr * W + cc] !== 100; })) out[r * W + c] = 100;
    }
  }
  return out;
}

// Short syntax help, shown in the layer card.
export const HELP = `ground A · field B · margin 1
edge <style>:B/C <depth>   styles: ${Object.keys(EDGES).join(', ')}
name = shapes | other shapes        (a rule; | picks one at random)
repeat <shapes>   ·   middle <shapes>   ·   seed 7
Shapes: ${Object.keys(UNITS).join(', ')}, motif(heart), text("HI")
After a shape: (words, numbers, h=5) :B/C/D colours · :B,C,D cycles · *3 · ~ mirror · ^ flip · @top @bot`;
