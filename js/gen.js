// gen.js: motif library, pixel fonts, procedural layers, ready-made designs.
import { rng, hash2, fbm, BAYER4, clamp, newDoc, paletteFrom, COLORWAYS, BEADS } from './core.js';
import { runEngine, ENGINES, ENGINE_NOTES, SAMPLES, RD, MARBLES, FILLS, GLASS, CONTOURS, FROSTS, LIFE, VINES, RIPPLES, CORDS, SANDS, SASHIKO, MAZES } from './engines.js';
import { UNITS, runScript, geoCells, writeScript, STYLES, SYMS, GEO_FORMS, CA_RULES } from './lang.js';

// ---------- pixel motifs ----------
// Rows run top to bottom as seen when the band lies horizontally (rows of the chart run left to right).
// '1' = main colour, '2' = accent colour, '.' = transparent.
export const PIX = {
  heart: { n: 'Heart', b: ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'] },
  'heart-s': { n: 'Little heart', b: ['11.11', '11111', '.111.', '..1..'] },
  'star-s': { n: 'Little star', b: ['..1..', '.111.', '11111', '.111.', '.1.1.'] },
  flower: { n: 'Flower', b: ['..1..', '.111.', '11211', '.111.', '..1..'] },
  'flower-4': { n: 'Four petals', b: ['.1.1.', '11.11', '..2..', '11.11', '.1.1.'] },
  'flower-3': { n: 'Tiny flower', b: ['.1.', '121', '.1.'] },
  'ring-3': { n: 'Square ring', b: ['111', '1.1', '111'] },
  'ring-4': { n: 'Round ring', b: ['.11.', '1..1', '1..1', '.11.'] },
  medal: { n: 'Square medallion', b: ['11111', '1...1', '1.2.1', '1...1', '11111'] },
  'diamond-p': { n: 'Jewel', b: ['...1...', '..121..', '.12221.', '1222221', '.12221.', '..121..', '...1...'] },
  'diamond-o': { n: 'Open diamond', b: ['...1...', '..1.1..', '.1.2.1.', '1.222.1', '.1.2.1.', '..1.1..', '...1...'] },
  eye: { n: 'Eye medallion', b: ['..11111..', '.1.....1.', '1..222..1', '.1.....1.', '..11111..'] },
  plus: { n: 'Cross', b: ['..1..', '..1..', '11111', '..1..', '..1..'] },
  x: { n: 'Kiss', b: ['1...1', '.1.1.', '..1..', '.1.1.', '1...1'] },
  arrow: { n: 'Arrow', b: ['..1..', '...1.', '11111', '...1.', '..1..'] },
  tri: { n: 'Triangle', b: ['...1...', '..111..', '.11111.', '1111111'] },
  bowtie: { n: 'Bow', b: ['1.....1', '11...11', '1112111', '11...11', '1.....1'] },
  butterfly: { n: 'Butterfly', b: ['11...11', '111.111', '.11211.', '111.111', '11...11'] },
  smiley: { n: 'Smiley', b: ['.11111.', '1111111', '11.1.11', '1111111', '1.111.1', '11...11', '.11111.'] },
  cat: { n: 'Cat', b: ['1.....1', '11...11', '1111111', '1.111.1', '1111111', '.11211.'] },
  bar: { n: 'Bar', b: ['11', '11', '11'] },
  // Kenyan & Maasai motif library
  'k-shield': { n: 'Maasai shield', g: 'Kenyan & Maasai', b: ['..11111..', '.1122211.', '111111111', '.1122211.', '..11111..'] },
  'k-shield-l': { n: 'Large Maasai shield', g: 'Kenyan & Maasai', b: ['....11111....', '..112222211..', '.12212221221.', '1111111111111', '.12212221221.', '..112222211..', '....11111....'] },
  'k-acacia': { n: 'Acacia tree', g: 'Kenyan & Maasai', b: ['.1111111.', '111111111', '.1.111.1.', '..1.1.1..', '...111...', '....1....', '....1....'] },
  'k-cow': { n: 'Cow', g: 'Kenyan & Maasai', b: ['1.1......', '.11111111', '112111211', '.11111111', '.1.1..1.1', '.1.1..1.1'] },
  'k-mountain': { n: 'Snow-capped mountain', g: 'Kenyan & Maasai', b: ['.....2.....', '....222....', '...12221...', '..1111111..', '.111111111.', '11111111111'] },
  'k-sun': { n: 'Savanna sun', g: 'Kenyan & Maasai', b: ['1..1..1', '.1.1.1.', '..222..', '1122211', '..222..', '.1.1.1.', '1..1..1'] },
  'k-hut': { n: 'Round hut (manyatta)', g: 'Kenyan & Maasai', b: ['...111...', '.1111111.', '111111111', '112222211', '112212211', '112212211'] },
  'k-collar': { n: 'Beaded collar', g: 'Kenyan & Maasai', b: ['..11111..', '.1222221.', '121111121', '121222121', '121212121', '121222121', '121111121', '.1222221.', '..11111..'] },
  'k-ladder': { n: 'Ladder band', g: 'Kenyan & Maasai', b: ['1111111', '1.1.1.1', '1111111'] },
  'k-eye': { n: 'Diamond eye', g: 'Kenyan & Maasai', b: ['...1...', '.11211.', '1122211', '.11211.', '...1...'] },
  dot: { n: 'Dot', b: ['1'] },
  pair: { n: 'Dot pair', b: ['1', '.', '1'] },
  'heart-o': { n: 'Heart, outlined', b: ['.11.11.', '1221221', '1222221', '.12221.', '..121..', '...1...'] },
  sparkle: { n: 'Sparkle', b: ['...1...', '...1...', '..111..', '1111111', '..111..', '...1...', '...1...'] },
  sun: { n: 'Sun', b: ['...1...', '.1...1.', '..111..', '1.121.1', '..111..', '.1...1.', '...1...'] },
  snowflake: { n: 'Snowflake', b: ['.1.1.1.', '..111..', '1.1.1.1', '1112111', '1.1.1.1', '..111..', '.1.1.1.'] },
  paw: { n: 'Paw print', b: ['..1.1..', '1.1.1.1', '1.....1', '..111..', '.11111.', '1111111', '.11.11.'] },
  mushroom: { n: 'Mushroom', b: ['..111..', '.12121.', '1211121', '1111111', '..222..', '..222..'] },
  cherry: { n: 'Cherries', b: ['...2...', '..2.2..', '.2...2.', '.1...1.', '111.111', '111.111', '.1...1.'] },
  strawberry: { n: 'Strawberry', b: ['.2.2.2.', '..222..', '.11111.', '11.1.11', '1111111', '.11.11.', '..111..', '...1...'] },
  leaf: { n: 'Leaf', b: ['...111..', '.111111.', '22222211', '.111111.', '...111..'] },
  clover: { n: 'Lucky clover', b: ['.11.11.', '1111111', '1112111', '.12221.', '1112111', '1111111', '.11.11.'] },
  cactus: { n: 'Cactus', b: ['...11...', '.1.11...', '.1.11.1.', '.1111.1.', '...1111.', '...11...', '.222222.', '..2222..'] },
  fish: { n: 'Fish', b: ['..111...', '.11111.1', '12111111', '.11111.1', '..111...'] },
  owl: { n: 'Owl', b: ['1.....1', '1111111', '1.111.1', '12.1.21', '1111111', '.11111.', '.1...1.'] },
  ghost: { n: 'Ghost', b: ['..111..', '.11111.', '1121121', '1111111', '1111111', '1111111', '1.1.1.1'] },
  skull: { n: 'Skull', b: ['.11111.', '1111111', '1..1..1', '1111111', '.11.11.', '.11111.', '.1.1.1.'] },
  anchor: { n: 'Anchor', b: ['..111..', '..1.1..', '..111..', '...1...', '.11111.', '...1...', '1..1..1', '.11111.'] },
  crown: { n: 'Crown', b: ['1..1..1', '11.1.11', '1111111', '1212121', '1111111'] },
  note: { n: 'Music notes', b: ['..11111', '..1...1', '..1...1', '111.111', '111.111'] },
  bolt: { n: 'Lightning', b: ['...11', '..11.', '.11..', '11111', '..11.', '.11..', '11...'] },
  eyebead: { n: 'Eye bead', b: ['..111..', '.11111.', '1122211', '1122211', '1122211', '.11111.', '..111..'] },
  infinity: { n: 'Infinity', b: ['.11...11.', '1..1.1..1', '1...1...1', '1..1.1..1', '.11...11.'] },
  key: { n: 'Key', b: ['.111.....', '1...1....', '1...11111', '1...1.1.1', '.111.....'] },
  chev: { n: 'Chevron mark', b: ['1..', '.1.', '..1', '.1.', '1..'] },
  ankh: { n: 'Ankh', b: ['..111..', '.1...1.', '.1...1.', '..1.1..', '1111111', '...1...', '...1...', '...1...'] },
  lotus: { n: 'Lotus', b: ['...1...', '..121..', '1.121.1', '11.1.11', '.11211.', '..111..', '1111111'] },
  ramshorn: { n: "Ram's horns", b: ['.11.11.', '1..1..1', '1.121.1', '.1.1.1.', '...1...'] },
  berber: { n: 'Berber star', b: ['1...1', '.1.1.', '11211', '.1.1.', '1...1'] },
  sunwheel: { n: 'Sun wheel', b: ['..111..', '.1.1.1.', '1..1..1', '1112111', '1..1..1', '.1.1.1.', '..111..'] },
  pyramid: { n: 'Pyramid', b: ['...1...', '..121..', '.12221.', '1222221'] },
};

// ---------- ancient & tribal shapes drawn to any size (from the pattern language) ----------
export const GENM = {
  meander: { n: 'Greek key', u: 'meander', w: [] },
  key4: { n: 'Four keys', u: 'key', w: [] },
  spiral: { n: 'Square spiral', u: 'spiral', w: [] },
  star8: { n: 'Eight-point star', u: 'star8', w: [] },
  cross: { n: 'Budded cross', u: 'cross', w: [] },
  hooked: { n: 'Hooked diamond', u: 'diamond', w: ['hooks'] },
  dcross: { n: 'Diamond & cross', u: 'diamond', w: ['cross'] },
  stepd: { n: 'Stepped diamond', u: 'stepd', w: ['nest'] },
  bigx: { n: 'Darning X', u: 'x', w: ['hooks'] },
  hourglass: { n: 'Hourglass', u: 'hourglass', w: ['nest'] },
  tree: { n: 'Tree of life', u: 'tree', w: [] },
  sun: { n: 'Sun rosette', u: 'sun', w: [] },
  flame: { n: 'Flame leaf', u: 'flame', w: [] },
  steps: { n: 'Stepped pyramid', u: 'steps', w: ['up'] },
  frame: { n: 'Framed block', u: 'frame', w: [] },
};
function genBitmap(key, size) {
  const g = GENM[key], b = UNITS[g.u].g(Math.max(3, Math.round(size)), g.w, []);
  const d = new Int16Array(b.d.length);
  for (let i = 0; i < d.length; i++) d[i] = b.d[i] === 3 ? 1 : b.d[i];
  return { w: b.w, h: b.h, d };
}

// ---------- vector motifs (signed distance, scale to any size) ----------
function sdStar(x, y, r, n, m) {
  const an = Math.PI / n, en = Math.PI / m;
  const acx = Math.cos(an), acy = Math.sin(an), ecx = Math.cos(en), ecy = Math.sin(en);
  const a = Math.atan2(x, y), per = 2 * an;
  const bn = (((a % per) + per) % per) - an;
  const len = Math.hypot(x, y);
  let px = len * Math.cos(bn) - r * acx, py = len * Math.abs(Math.sin(bn)) - r * acy;
  const h = clamp(-(px * ecx + py * ecy), 0, (r * acy) / ecy);
  px += ecx * h; py += ecy * h;
  return Math.hypot(px, py) * Math.sign(px);
}
function sdHeart(x, y) {
  x = Math.abs(x);
  if (y + x > 1) return Math.hypot(x - 0.25, y - 0.75) - Math.SQRT2 / 4;
  const t = 0.5 * Math.max(x + y, 0);
  return Math.sqrt(Math.min(x * x + (y - 1) ** 2, (x - t) ** 2 + (y - t) ** 2)) * Math.sign(x - y);
}
function sdHex(x, y, r) {
  const kx = -0.866025404, ky = 0.5, kz = 0.577350269;
  x = Math.abs(x); y = Math.abs(y);
  const d = 2 * Math.min(kx * x + ky * y, 0);
  x -= d * kx; y -= d * ky;
  x -= clamp(x, -kz * r, kz * r); y -= r;
  return Math.hypot(x, y) * Math.sign(y);
}
function sdTri(x, y, r) {
  const k = Math.sqrt(3);
  x = Math.abs(x) - r; y = y + r / k;
  if (x + k * y > 0) { const nx = (x - k * y) / 2, ny = (-k * x - y) / 2; x = nx; y = ny; }
  x -= clamp(x, -2 * r, 0);
  return -Math.hypot(x, y) * Math.sign(y);
}
function sdBox(x, y, bx, by) {
  const dx = Math.abs(x) - bx, dy = Math.abs(y) - by;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
}
// u runs along the band, v runs across it (downwards on screen), both in [-1, 1].
export const VEC = {
  star6: { n: 'Star, six points', f: (u, v) => sdStar(u, -v, 0.98, 6, 3) },
  star5: { n: 'Star, five points', f: (u, v) => sdStar(u, -v + 0.08, 1.0, 5, 2.5) },
  heart: { n: 'Heart', f: (u, v) => sdHeart(u * 0.605, 0.552 - v * 0.552) / 0.58 },
  circle: { n: 'Circle', f: (u, v) => Math.hypot(u, v) - 0.94 },
  diamond: { n: 'Diamond', f: (u, v) => (Math.abs(u) + Math.abs(v) - 0.98) * 0.7071 },
  lozenge: { n: 'Lozenge', asp: 1.7, f: (u, v) => (Math.abs(u) + Math.abs(v) - 0.98) * 0.7071 },
  oval: { n: 'Oval', asp: 1.7, f: (u, v) => Math.hypot(u, v) - 0.94 },
  hexagon: { n: 'Hexagon', f: (u, v) => sdHex(u, v, 0.84) },
  flower: { n: 'Flower', f: (u, v) => { const a = Math.atan2(v, u); return Math.hypot(u, v) - (0.6 + 0.36 * Math.cos(5 * a + Math.PI / 2)); } },
  crescent: { n: 'Crescent', f: (u, v) => Math.max(Math.hypot(u, v) - 0.95, -(Math.hypot(u - 0.42, v + 0.12) - 0.78)) },
  moon: { n: 'Moon phases', f: (u, v) => Math.hypot(u, v) - 0.95 },
  cross: { n: 'Plus', f: (u, v) => Math.min(sdBox(u, v, 0.95, 0.32), sdBox(u, v, 0.32, 0.95)) },
  square: { n: 'Square', f: (u, v) => sdBox(u, v, 0.9, 0.9) },
  triangle: { n: 'Triangle', f: (u, v) => sdTri(u, -v - 0.27, 0.95) },
  sparkle: { n: 'Sparkle', f: (u, v) => sdStar(u, -v, 0.99, 4, 3.4) },
  star8: { n: 'Star, eight points', f: (u, v) => sdStar(u, -v, 0.98, 8, 4.2) },
  leaf: { n: 'Leaf', asp: 1.7, f: (u, v) => (Math.max(Math.hypot(u * 1.6, v - 0.87), Math.hypot(u * 1.6, v + 0.87)) - 1.82) / 1.3 },
  quatrefoil: { n: 'Quatrefoil', f: (u, v) => Math.min(Math.hypot(u, v - 0.5), Math.hypot(u, v + 0.5), Math.hypot(u - 0.5, v), Math.hypot(u + 0.5, v)) - 0.46 },
};
export const VSTYLES = { fill: 'Filled', outline: 'Outline', twotone: 'Outline + fill', nested: 'Nested rings', halo: 'With halo' };

function moonLit(u, v, ph) {
  const xt = Math.sqrt(Math.max(0, 0.9025 - v * v));
  return ph < 0.5 ? u > xt * Math.cos(2 * Math.PI * ph) : u < xt * Math.cos(2 * Math.PI * (ph - 0.5));
}
function vecTone(id, u, v, style, tn, ph) {
  const m = VEC[id];
  const d = m.f(u, v);
  if (id === 'moon') return d >= 0 ? 0 : moonLit(u, v, ph) ? 1 : 2;
  switch (style) {
    case 'outline': return d < 0 && d >= -tn ? 1 : 0;
    case 'twotone': return d < -tn ? 2 : d < 0 ? 1 : 0;
    case 'nested': return d >= 0 ? 0 : Math.floor(-d / tn) % 2 === 0 ? 1 : 2;
    case 'halo': return d < 0 ? 1 : d < tn ? 2 : 0;
    default: return d < 0 ? 1 : 0;
  }
}

export function motifList(doc) {
  const out = [];
  for (const [id, m] of Object.entries(VEC)) out.push({ id: 'v:' + id, n: m.n, kind: 'vec', group: 'Shapes (any size)' });
  for (const [id, m] of Object.entries(GENM)) out.push({ id: 'g:' + id, n: m.n, kind: 'gen', group: 'Ancient & tribal (any size)' });
  const pix = Object.entries(PIX).map(([id, m]) => ({ id: 'p:' + id, n: m.n, kind: 'pix', group: m.g || 'Pixel motifs' }));
  out.push(...pix.filter((m) => m.group === 'Pixel motifs'), ...pix.filter((m) => m.group !== 'Pixel motifs'));
  (doc?.custom || []).forEach((m, i) => out.push({ id: 'c:' + i, n: m.n || 'My motif ' + (i + 1), kind: 'custom', group: 'My motifs' }));
  return out;
}
export function motifName(id, doc) {
  const [k, key] = String(id).split(':');
  if (k === 'v') return VEC[key]?.n || id;
  if (k === 'p') return PIX[key]?.n || id;
  if (k === 'g') return GENM[key]?.n || id;
  if (k === 'c') return doc?.custom?.[key]?.n || 'My motif';
  return 'None';
}

// ---------- bitmaps ----------
// A bitmap is {w, h, d, raw}: w columns along the band, h rows across it.
// Without raw, d holds tones (0 clear, 1 main, 2 accent); with raw, d holds palette indices (-1 clear).
export function pixBitmap(rows) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const d = new Int16Array(w * h);
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) d[y * w + x] = row[x] === '1' ? 1 : row[x] === '2' ? 2 : 0; });
  return { w, h, d };
}
export function rotBm(bm, rot) {
  rot = ((rot % 360) + 360) % 360;
  if (!rot) return bm;
  const { w, h, d } = bm, clear = bm.raw ? -1 : 0;
  if (rot === 180) { const o = new Int16Array(w * h).fill(clear); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[(h - 1 - y) * w + (w - 1 - x)] = d[y * w + x]; return { ...bm, d: o }; }
  const o = new Int16Array(w * h).fill(clear), nw = h, nh = w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = d[y * w + x];
    if (rot === 90) o[x * nw + (h - 1 - y)] = v; else o[(w - 1 - x) * nw + y] = v;
  }
  return { ...bm, w: nw, h: nh, d: o };
}
export function flipBm(bm, axis) {
  const { w, h, d } = bm, o = new Int16Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = axis === 'x' ? d[y * w + (w - 1 - x)] : d[(h - 1 - y) * w + x];
  return { ...bm, d: o };
}
export function scaleBm(bm, k) {
  if (k <= 1) return bm;
  const w = bm.w * k, h = bm.h * k, d = new Int16Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = bm.d[((y / k) | 0) * bm.w + ((x / k) | 0)];
  return { ...bm, w, h, d };
}
// Raster a vector motif into cells. aspect = cell height / cell width (row pitch / column pitch).
export function vecBitmap(id, size, style, thick, aspect, ph = 0.25) {
  const m = VEC[id], asp = m.asp || 1;
  const h = Math.max(1, Math.round(size)), w = Math.max(1, Math.round((size * asp) / aspect));
  const d = new Int16Array(w * h), tn = thick / (size / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = ((x + 0.5 - w / 2) * aspect) / ((size * asp) / 2), v = (y + 0.5 - h / 2) / (size / 2);
    d[y * w + x] = vecTone(id, u, v, style, tn, ph);
  }
  return { w, h, d };
}
export function motifBitmap(id, o, doc) {
  const [k, key] = String(id).split(':');
  let bm;
  if (k === 'v' && VEC[key]) bm = vecBitmap(key, o.size || 7, o.style || 'fill', o.thick || 1, o.aspect || 1, o.phase ?? 0.3);
  else if (k === 'p' && PIX[key]) bm = scaleBm(pixBitmap(PIX[key].b), o.scale || 1);
  else if (k === 'g' && GENM[key]) bm = genBitmap(key, o.size || 9);
  else if (k === 'c' && doc?.custom?.[key]) { const c = doc.custom[key]; bm = scaleBm({ w: c.w, h: c.h, d: Int16Array.from(c.d), raw: true }, o.scale || 1); }
  else bm = { w: 1, h: 1, d: new Int16Array([1]) };
  return rotBm(bm, o.rot || 0);
}

// ---------- pixel fonts: columns, lowest bit is the top row ----------
const F57 = {
  A: [0x7c, 0x12, 0x11, 0x12, 0x7c], B: [0x7f, 0x49, 0x49, 0x49, 0x36], C: [0x3e, 0x41, 0x41, 0x41, 0x22], D: [0x7f, 0x41, 0x41, 0x22, 0x1c],
  E: [0x7f, 0x49, 0x49, 0x49, 0x41], F: [0x7f, 0x09, 0x09, 0x09, 0x01], G: [0x3e, 0x41, 0x49, 0x49, 0x7a], H: [0x7f, 0x08, 0x08, 0x08, 0x7f],
  I: [0x41, 0x7f, 0x41], J: [0x20, 0x40, 0x41, 0x3f, 0x01], K: [0x7f, 0x08, 0x14, 0x22, 0x41], L: [0x7f, 0x40, 0x40, 0x40, 0x40],
  M: [0x7f, 0x02, 0x0c, 0x02, 0x7f], N: [0x7f, 0x04, 0x08, 0x10, 0x7f], O: [0x3e, 0x41, 0x41, 0x41, 0x3e], P: [0x7f, 0x09, 0x09, 0x09, 0x06],
  Q: [0x3e, 0x41, 0x51, 0x21, 0x5e], R: [0x7f, 0x09, 0x19, 0x29, 0x46], S: [0x26, 0x49, 0x49, 0x49, 0x32], T: [0x01, 0x01, 0x7f, 0x01, 0x01],
  U: [0x3f, 0x40, 0x40, 0x40, 0x3f], V: [0x1f, 0x20, 0x40, 0x20, 0x1f], W: [0x3f, 0x40, 0x38, 0x40, 0x3f], X: [0x63, 0x14, 0x08, 0x14, 0x63],
  Y: [0x07, 0x08, 0x70, 0x08, 0x07], Z: [0x61, 0x51, 0x49, 0x45, 0x43],
  0: [0x3e, 0x51, 0x49, 0x45, 0x3e], 1: [0x42, 0x7f, 0x40], 2: [0x42, 0x61, 0x51, 0x49, 0x46], 3: [0x22, 0x41, 0x49, 0x49, 0x36],
  4: [0x18, 0x14, 0x12, 0x7f, 0x10], 5: [0x27, 0x45, 0x45, 0x45, 0x39], 6: [0x3c, 0x4a, 0x49, 0x49, 0x30], 7: [0x01, 0x71, 0x09, 0x05, 0x03],
  8: [0x36, 0x49, 0x49, 0x49, 0x36], 9: [0x06, 0x49, 0x49, 0x29, 0x1e],
  ' ': [0, 0, 0], '!': [0x5f], '?': [0x02, 0x01, 0x51, 0x09, 0x06], '.': [0x60, 0x60], ',': [0x50, 0x30], '-': [0x08, 0x08, 0x08, 0x08],
  '+': [0x08, 0x08, 0x3e, 0x08, 0x08], '&': [0x36, 0x49, 0x55, 0x22, 0x50], "'": [0x05, 0x03], ':': [0x36, 0x36], '/': [0x20, 0x10, 0x08, 0x04, 0x02],
  '#': [0x14, 0x7f, 0x14, 0x7f, 0x14], '*': [0x14, 0x08, 0x3e, 0x08, 0x14], '♥': [0x0c, 0x1e, 0x3c, 0x1e, 0x0c], '★': [0x14, 0x1c, 0x7f, 0x1c, 0x14],
};
const F35 = {
  A: [0x1e, 0x05, 0x1e], B: [0x1f, 0x15, 0x0a], C: [0x0e, 0x11, 0x11], D: [0x1f, 0x11, 0x0e], E: [0x1f, 0x15, 0x11], F: [0x1f, 0x05, 0x01],
  G: [0x0e, 0x11, 0x1d], H: [0x1f, 0x04, 0x1f], I: [0x11, 0x1f, 0x11], J: [0x08, 0x10, 0x0f], K: [0x1f, 0x04, 0x1b], L: [0x1f, 0x10, 0x10],
  M: [0x1f, 0x06, 0x1f], N: [0x1f, 0x01, 0x1f], O: [0x0e, 0x11, 0x0e], P: [0x1f, 0x05, 0x02], Q: [0x0e, 0x19, 0x16], R: [0x1f, 0x05, 0x1a],
  S: [0x12, 0x15, 0x09], T: [0x01, 0x1f, 0x01], U: [0x1f, 0x10, 0x1f], V: [0x0f, 0x10, 0x0f], W: [0x1f, 0x0c, 0x1f], X: [0x1b, 0x04, 0x1b],
  Y: [0x03, 0x1c, 0x03], Z: [0x19, 0x15, 0x13],
  0: [0x1f, 0x11, 0x1f], 1: [0x12, 0x1f, 0x10], 2: [0x1d, 0x15, 0x17], 3: [0x15, 0x15, 0x1f], 4: [0x07, 0x04, 0x1f], 5: [0x17, 0x15, 0x1d],
  6: [0x1f, 0x15, 0x1d], 7: [0x01, 0x01, 0x1f], 8: [0x1f, 0x15, 0x1f], 9: [0x17, 0x15, 0x1f],
  ' ': [0, 0], '!': [0x17], '?': [0x01, 0x15, 0x07], '.': [0x10], ',': [0x10, 0x08], '-': [0x04, 0x04, 0x04], '+': [0x04, 0x0e, 0x04],
  "'": [0x03], ':': [0x0a], '/': [0x18, 0x04, 0x03], '*': [0x0a, 0x04, 0x0a], '♥': [0x06, 0x0c, 0x06], '&': [0x0a, 0x15, 0x1a], '★': [0x0a, 0x04, 0x0a],
};
export function textBitmap(str, font = 'large', spacing = 1, stacked = false) {
  const tbl = font === 'small' ? F35 : F57, gh = font === 'small' ? 5 : 7;
  const glyphs = [...String(str || '').toUpperCase()].map((ch) => tbl[ch] || tbl['?']);
  const parts = glyphs.map((cols) => {
    const bm = { w: cols.length, h: gh, d: new Int16Array(cols.length * gh) };
    cols.forEach((bits, x) => { for (let y = 0; y < gh; y++) if ((bits >> y) & 1) bm.d[y * bm.w + x] = 1; });
    return stacked ? rotBm(bm, 270) : bm;
  });
  const h = Math.max(1, ...parts.map((p) => p.h));
  const w = Math.max(1, parts.reduce((s, p) => s + p.w, 0) + Math.max(0, parts.length - 1) * spacing);
  const d = new Int16Array(w * h);
  let ox = 0;
  for (const p of parts) {
    const oy = Math.floor((h - p.h) / 2);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) d[(y + oy) * w + ox + x] = 1;
    ox += p.w + spacing;
  }
  return { w, h, d };
}
// Grow a tone bitmap by one cell and mark the new ring with tone 2 (outline).
export function outlineBm(bm) {
  const w = bm.w + 2, h = bm.h + 2, d = new Int16Array(w * h);
  for (let y = 0; y < bm.h; y++) for (let x = 0; x < bm.w; x++) if (bm.d[y * bm.w + x]) d[(y + 1) * w + x + 1] = bm.d[y * bm.w + x];
  const o = Int16Array.from(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[y * w + x]) continue;
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && d[yy * w + xx] === 1) { near = true; break; }
    }
    if (near) o[y * w + x] = 2;
  }
  return { w, h, d: o };
}

// Place a bitmap centred on cell (cC, rC). Calls fn(index, value) for each covered cell.
export function placeBm(bm, cC, rC, W, H, fn) {
  const cT = cC + Math.floor((bm.h - 1) / 2), rL = rC - Math.floor((bm.w - 1) / 2);
  const clear = bm.raw ? -1 : 0;
  for (let y = 0; y < bm.h; y++) for (let x = 0; x < bm.w; x++) {
    const v = bm.d[y * bm.w + x];
    if (v === clear) continue;
    const c = cT - y, r = rL + x;
    if (c >= 0 && c < W && r >= 0 && r < H) fn(r * W + c, v);
  }
}

// ---------- tile patterns (same orientation as pixel motifs) ----------
export const TILES = {
  greek: { n: 'Greek key', b: ['11111.', '1...1.', '1.1.1.', '1.111.', '1.....', '111111'] },
  steps: { n: 'Stepped pyramids', b: ['....11....', '...1221...', '..122221..', '.12222221.', '1222222221'] },
  waves: { n: 'Ocean waves', b: ['..1111..', '.1....1.', '1..11..1', '1.1..1..', '1.11.1..', '11111111'] },
  diamonds: { n: 'Diamond chain', b: ['...1...', '..1.1..', '.1.2.1.', '1.222.1', '.1.2.1.', '..1.1..', '...1...'] },
  saw: { n: 'Sawtooth', b: ['1.......', '11.....2', '111...22', '1111.222'] },
  xo: { n: 'Hugs & kisses', b: ['1...1..111..', '.1.1..1...1.', '..1...1...1.', '.1.1..1...1.', '1...1..111..'] },
  crosses: { n: 'Little crosses', b: ['.1..', '111.', '.1..', '....'] },
  hearts: { n: 'Little hearts', b: ['11.11.', '11111.', '.111..', '..1...', '......'] },
  bricks: { n: 'Brick wall', b: ['1111', '1...', '1111', '..1.'] },
  keys: { n: 'Interlocking T', b: ['11111.', '..1...', '..1.1.', '....1.', '.11111', '......'] },
};
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };

// ---------- layer types ----------
const R = (k, n, min, max, d, extra = {}) => ({ k, n, t: 'range', min, max, d, ...extra });
const S = (k, n, o, d, extra = {}) => ({ k, n, t: 'select', o, d, ...extra });
const ALIGN = { center: 'Centre', top: 'Top edge', bottom: 'Bottom edge', alternate: 'Alternate edges', wave: 'Wave', random: 'Random' };
const ROT = { 0: 'Upright', 90: 'Turned right', 180: 'Upside down', 270: 'Turned left' };

export const LAYERS = {
  fill: { n: 'Solid fill', colors: [1, 1], params: [] },
  split: {
    n: 'Split & fade', colors: [2, 2], seed: true, params: [
      R('pos', 'Split position', 0, 100, 50, { u: '%' }),
      S('edge', 'Edge', { straight: 'Straight', diagonal: 'Diagonal', zigzag: 'Zigzag', wave: 'Wave', steps: 'Steps' }, 'straight'),
      R('amp', 'Edge depth', 0, 30, 6, { show: (p) => p.edge !== 'straight' }),
      R('fade', 'Fade length', 0, 80, 0),
      S('dither', 'Fade texture', { ordered: 'Even dots', random: 'Random', lines: 'Lines' }, 'ordered', { show: (p) => p.fade > 0 }),
    ],
  },
  stripes: {
    n: 'Stripes', colors: [1, 8], none: true, seed: true, params: [
      S('dir', 'Direction', { across: 'Across the band', along: 'Along the band' }, 'across'),
      { k: 'widths', n: 'Stripe widths (beads, comma separated)', t: 'text', d: '2' },
      R('gap', 'Gap between stripes', 0, 30, 2),
      R('random', 'Barcode randomness', 0, 100, 0, { u: '%' }),
      { k: 'sym', n: 'Mirror from the centre', t: 'check', d: false },
    ],
  },
  geo: {
    n: 'Geometric', colors: [1, 8], none: true, params: [
      S('form', 'Form', { zigzag: 'Zigzag', wave: 'Wave', chevron: 'Chevron', diagonal: 'Diagonal stripes', diamonds: 'Nested diamonds', lattice: 'Diamond lattice', checker: 'Checker', triangles: 'Triangles', squares: 'Square rings', rings: 'Round rings', scales: 'Fish scales', honeycomb: 'Honeycomb' }, 'zigzag'),
      R('period', 'Repeat length', 2, 60, 12, { show: (p) => !['chevron', 'diagonal', 'checker'].includes(p.form) }),
      R('amp', 'Depth', 0, 30, 4, { show: (p) => ['zigzag', 'wave', 'chevron', 'diagonal', 'triangles'].includes(p.form) }),
      R('across', 'Diamonds across', 1, 4, 1, { show: (p) => p.form === 'lattice' }),
      R('band', 'Band width', 0.5, 12, 1.5, { step: 0.5 }),
      R('phase', 'Shift', 0, 100, 0, { u: '%' }),
    ],
  },
  noise: {
    n: 'Texture', colors: [1, 6], none: true, seed: true, params: [
      S('form', 'Texture', { camo: 'Camouflage', leopard: 'Leopard', speckle: 'Speckle', marble: 'Marble', mosaic: 'Stained glass' }, 'camo'),
      R('scale', 'Scale', 1, 24, 5, { step: 0.5 }),
      R('amount', 'Coverage', 0, 100, 55, { u: '%' }),
    ],
  },
  motifs: {
    n: 'Motif repeat', colors: [1, 8], colors2: [0, 8], seed: true, params: [
      { k: 'motif', n: 'Motif', t: 'motif', d: 'v:star6' },
      { k: 'motif2', n: 'Alternate with', t: 'motif', d: 'none', none: true },
      R('size', 'Size (beads across)', 2, 60, 7, { step: 0.5, show: (p, L) => L.motifKinds.has('vec') || L.motifKinds.has('gen') }),
      S('style', 'Style', VSTYLES, 'fill', { show: (p, L) => L.motifKinds.has('vec') }),
      R('thick', 'Line thickness', 0.5, 6, 1, { step: 0.5, show: (p, L) => L.motifKinds.has('vec') && p.style !== 'fill' }),
      R('scale', 'Pixel scale', 1, 4, 1, { show: (p, L) => L.motifKinds.has('pix') || L.motifKinds.has('custom') }),
      R('gap', 'Gap between', 0, 40, 3, { step: 0.5 }),
      S('colorMode', 'Colour order', { cycle: 'Cycle', random: 'Random', contrast: 'Contrast with ground' }, 'cycle'),
      S('align', 'Placement', ALIGN, 'center'),
      S('rot', 'Turn', ROT, '0'),
      R('count', 'How many (0 = fill)', 0, 60, 0),
      R('start', 'Position', 0, 100, 50, { u: '%' }),
    ],
  },
  text: {
    n: 'Text', colors: [1, 1], colors2: [0, 1], params: [
      { k: 'text', n: 'Text', t: 'text', d: 'BEADS' },
      S('font', 'Letter size', { auto: 'Fit the band', small: 'Small (5 tall)', large: 'Large (7 tall)', large2: 'Extra large (14 tall)' }, 'auto'),
      S('layout', 'Reads', { along: 'Along the band', stacked: 'Down the band (stacked)' }, 'along'),
      R('spacing', 'Letter spacing', 0, 4, 1),
      R('start', 'Position', 0, 100, 50, { u: '%' }),
      { k: 'repeat', n: 'Repeat along the band', t: 'check', d: false },
      R('gap', 'Gap between repeats', 1, 40, 6, { show: (p) => p.repeat }),
    ],
  },
  scatter: {
    n: 'Scatter', colors: [1, 6], seed: true, params: [
      S('shape', 'Shape', { dot: 'Single bead', pair: 'Pair', plus: 'Little cross', x: 'Little x' }, 'dot'),
      R('spacing', 'Spacing', 1, 12, 3),
      R('density', 'Density', 0, 100, 60, { u: '%' }),
    ],
  },
  border: {
    n: 'Border', colors: [1, 3], none: true, params: [
      S('style', 'Style', { solid: 'Solid', dashed: 'Dashed', dotted: 'Dotted', ticks: 'With ticks' }, 'solid'),
      R('thick', 'Lines', 1, 4, 1),
      R('inset', 'Inset from edge', 0, 10, 0),
      R('dash', 'Dash length', 1, 20, 3, { show: (p) => p.style === 'dashed' || p.style === 'ticks' }),
      S('sides', 'Sides', { both: 'Both edges', top: 'Top edge', bottom: 'Bottom edge' }, 'both'),
      { k: 'ends', n: 'Also across the ends', t: 'check', d: false },
    ],
  },
  gradient: {
    n: 'Gradient (ombré)', colors: [2, 8], params: [
      S('dir', 'Direction', { along: 'End to end', across: 'Edge to edge', centre: 'From the middle out' }, 'along'),
      R('cycles', 'Repeats', 1, 8, 1, { show: (p) => p.dir !== 'across' }),
      R('soft', 'Blend width', 0, 100, 70, { u: '%' }),
      S('dither', 'Blend texture', { ordered: 'Even dots', random: 'Random', lines: 'Lines' }, 'ordered', { show: (p) => p.soft > 0 }),
      { k: 'loop', n: 'Blend back to the first colour', t: 'check', d: false },
    ],
  },
  weave: {
    n: 'Woven look', colors: [1, 6], none: true, params: [
      S('form', 'Weave', { houndstooth: 'Houndstooth', plaid: 'Tartan plaid', gingham: 'Gingham', checker: 'Checkerboard', herringbone: 'Herringbone', basket: 'Basket weave', twill: 'Twill' }, 'houndstooth'),
      R('size', 'Size', 1, 6, 1),
      R('phase', 'Shift', 0, 100, 0, { u: '%' }),
    ],
  },
  tile: {
    n: 'Tile pattern', colors: [1, 1], colors2: [0, 1], params: [
      S('tile', 'Pattern', Object.fromEntries(Object.entries(TILES).map(([k, t]) => [k, t.n])), 'greek'),
      S('place', 'Placement', { centre: 'One row in the middle', repeat: 'Fill the band', edges: 'Along both edges' }, 'centre'),
      R('scale', 'Pixel scale', 1, 4, 1),
      R('gap', 'Gap between', 0, 20, 0),
      { k: 'drop', n: 'Offset every other row', t: 'check', d: false, show: (p) => p.place === 'repeat' },
      R('shift', 'Shift along', 0, 100, 0, { u: '%' }),
    ],
  },
  code: {
    n: 'Secret message', colors: [1, 1], colors2: [0, 1], params: [
      { k: 'text', n: 'Message', t: 'text', d: 'LOVE' },
      S('code', 'Code', { morse: 'Morse code', bin5: 'Letter numbers in binary (A = 1)', bin8: 'Computer binary (8 bits)' }, 'morse'),
      R('thick', 'Line thickness', 1, 12, 1, { show: (p) => p.code === 'morse' }),
      R('spacing', 'Rows between letters', 0, 6, 1, { show: (p) => p.code !== 'morse' }),
      R('start', 'Position', 0, 100, 50, { u: '%' }),
      { k: 'repeat', n: 'Repeat along the band', t: 'check', d: false },
      R('gap', 'Gap between repeats', 1, 40, 8, { show: (p) => p.repeat }),
    ],
  },
  mirror: {
    n: 'Mirror & repeat', colors: [0, 0], params: [
      S('mode', 'Copy', { along: 'First half onto the second', across: 'Top half onto the bottom', both: 'Mirror both ways', turn: 'Turn the first half round', repeat: 'Repeat the first rows' }, 'along'),
      R('rows', 'Rows to repeat', 2, 200, 20, { show: (p) => p.mode === 'repeat' }),
    ],
  },
  lang: {
    n: 'Pattern language', colors: [0, 0], seed: true, params: [
      S('style', 'Style', STYLES, 'sampler'),
      { k: 'script', n: 'Pattern script', t: 'script', d: '' },
    ],
  },
  sym: {
    n: 'Random geometry', colors: [1, 6], colors2: [0, 1], none: true, seed: true, params: [
      S('form', 'Generator', GEO_FORMS, 'frieze'),
      S('sym', 'Symmetry', SYMS, 'mirror2', { show: (p) => p.form !== 'automaton' }),
      S('rule', 'Rule', CA_RULES, '90', { show: (p) => p.form === 'automaton' }),
      S('start', 'Start from', { one: 'One bead in the middle', random: 'A random row' }, 'one', { show: (p) => p.form === 'automaton' }),
      R('len', 'Repeat length', 2, 60, 12),
      R('density', 'Density', 5, 95, 50, { u: '%', show: (p) => !(p.form === 'automaton' && p.start !== 'random') }),
      R('smooth', 'Smoothing', 0, 4, 1, { show: (p) => ['frieze', 'blobs', 'sprites'].includes(p.form) }),
      R('tsize', 'Triangle size', 2, 8, 3, { show: (p) => p.form === 'shards' }),
      R('cell', 'Block size (beads)', 1, 4, 1),
      { k: 'vary', n: 'Different every repeat', t: 'check', d: false, show: (p) => p.form !== 'automaton' },
      { k: 'outline', n: 'Outline in the accent colour', t: 'check', d: false },
    ],
  },
  tilegrid: {
    n: 'Tile grid (paint your own)', colors: [0, 0], params: [
      { k: 'g', n: 'Tile', t: 'tilegrid' },
      R('tw', 'Tile length (beads along)', 1, 48, 8),
      R('th', 'Tile height (beads across)', 1, 40, 7),
      S('mode', 'Repeat', { straight: 'Straight', mirror: 'Mirror every other', flip: 'Flip every other', turn: 'Half turn every other', kaleido: 'Mirror both ways (kaleidoscope)', drop: 'Half drop', brick: 'Brick offset' }, 'straight'),
      S('place', 'Across the band', { tile: 'Repeat across too', centre: 'Once, centred', top: 'Along the top edge', bottom: 'Along the bottom edge' }, 'tile'),
      R('gap', 'Gap between tiles', 0, 24, 0),
      R('shift', 'Shift along', 0, 100, 0, { u: '%' }),
    ],
  },
  engine: {
    n: 'Pattern engine', colors: [1, 8], colors2: [0, 3], none: true, seed: true, params: [
      S('engine', 'Engine', ENGINES, 'marble'),
      S('sample', 'Learn from', { tile: 'My tile grid layer', ...Object.fromEntries(Object.entries(SAMPLES).map(([k, v]) => [k, v.n])) }, 'kilim', { show: (p) => p.engine === 'wfc' }),
      S('n', 'Patch size', { 2: '2 × 2 (looser)', 3: '3 × 3 (closer to the sample)', 4: '4 × 4 (very close)' }, '3', { show: (p) => p.engine === 'wfc' }),
      S('aug', 'Also learn', { none: 'Only as drawn', mirror: 'Mirror images', all: 'Mirrors and turns' }, 'mirror', { show: (p) => p.engine === 'wfc' }),
      S('rd', 'Growth', Object.fromEntries(Object.entries(RD).map(([k, v]) => [k, v[2]])), 'coral', { show: (p) => p.engine === 'rd' }),
      R('scale', 'Feature size', 0.4, 2, 0.6, { step: 0.1, show: (p) => ['rd', 'contour', 'ripple'].includes(p.engine) }),
      R('iters', 'Growth time', 500, 5000, 1500, { step: 250, show: (p) => p.engine === 'rd' }),
      S('knot', 'Tiles', { arcs: 'Arcs (Truchet)', diag: 'Diagonals (maze)', knot: 'Knotwork (over and under)', cross: 'Woven grid' }, 'arcs', { show: (p) => p.engine === 'knot' }),
      R('tsize', 'Tile size', 2, 12, 5, { show: (p) => p.engine === 'knot' }),
      R('thick', 'Line thickness', 1, 3, 1, { show: (p) => p.engine === 'knot' }),
      S('marble', 'Marbling', MARBLES, 'combed', { show: (p) => p.engine === 'marble' }),
      R('drops', 'Ink drops', 3, 90, 26, { show: (p) => p.engine === 'marble' }),
      R('dsize', 'Drop size', 1, 10, 3.5, { step: 0.5, show: (p) => p.engine === 'marble' }),
      R('comb', 'Comb spacing', 2, 16, 5, { show: (p) => p.engine === 'marble' && p.marble !== 'stones' }),
      S('fills', 'Block fills', FILLS, 'mixed', { show: (p) => p.engine === 'patch' }),
      R('minb', 'Smallest block', 1, 10, 3, { show: (p) => p.engine === 'patch' }),
      { k: 'seams', n: 'Seam lines in the line colour', t: 'check', d: false, show: (p) => p.engine === 'patch' },
      S('glass', 'Style', GLASS, 'glass', { show: (p) => p.engine === 'glass' }),
      R('csize', 'Pane size', 2, 12, 5, { show: (p) => p.engine === 'glass' }),
      S('contour', 'Style', CONTOURS, 'lines', { show: (p) => p.engine === 'contour' }),
      R('levels', 'Levels', 2, 14, 6, { show: (p) => p.engine === 'contour' }),
      S('frost', 'Grows from', FROSTS, 'frost', { show: (p) => p.engine === 'frost' }),
      S('life', 'Rule', LIFE, 'maze', { show: (p) => p.engine === 'life' }),
      R('gens', 'Generations', 1, 200, 40, { show: (p) => p.engine === 'life' }),
      S('lcol', 'Colour by', { age: 'When each bead was born', regions: 'Areas (graph colouring)' }, 'age', { show: (p) => p.engine === 'life' }),
      R('fill', 'How full', 5, 70, 30, { u: '%', show: (p) => ['frost', 'life'].includes(p.engine) }),
      S('vine', 'Vine', VINES, 'leafy', { show: (p) => p.engine === 'vine' }),
      R('vwave', 'Wave length', 6, 60, 22, { show: (p) => p.engine === 'vine' }),
      S('ripple', 'Waves', RIPPLES, 'rings', { show: (p) => p.engine === 'ripple' }),
      S('cords', 'Cords', CORDS, 'twist', { show: (p) => p.engine === 'cords' }),
      R('ncords', 'How many cords', 2, 6, 3, { show: (p) => p.engine === 'cords' && p.cords !== 'braid' }),
      R('cwidth', 'Cord width', 1, 5, 2, { show: (p) => p.engine === 'cords' }),
      R('turns', 'One twist every', 4, 60, 18, { u: ' rows', show: (p) => p.engine === 'cords' }),
      S('sand', 'Pile', SANDS, 'drops', { show: (p) => p.engine === 'sand' }),
      R('grains', 'Grains per drop', 50, 5000, 800, { step: 50, show: (p) => p.engine === 'sand' && p.sand !== 'identity' }),
      S('sashiko', 'Stitch rows', SASHIKO, 'random', { show: (p) => p.engine === 'sashiko' }),
      R('ssize', 'Stitch length', 2, 5, 3, { show: (p) => p.engine === 'sashiko' }),
      R('odds', 'Rows starting with a stitch', 0, 100, 50, { u: '%', show: (p) => p.engine === 'sashiko' && p.sashiko === 'random' }),
      S('maze', 'Maze', MAZES, 'backtrack', { show: (p) => p.engine === 'maze' }),
      R('corr', 'Path width', 1, 3, 1, { show: (p) => p.engine === 'maze' }),
      S('cfield', 'Colour algorithm', { smooth: 'Smooth blend (error diffusion)', bands: 'Hard bands', dots: 'Even dots (ordered dither)', edge: 'Shapes with outlines' }, 'bands', { show: (p) => ['rd', 'ripple'].includes(p.engine) }),
      { k: 'lsort', n: 'Order the colours from dark to light', t: 'check', d: true, show: (p) => ['rd', 'ripple', 'contour'].includes(p.engine) },
      S('cregion', 'Colour algorithm', { contrast: 'Most contrast (graph colouring)', gentle: 'Gentle neighbours', cycle: 'In order', random: 'Random' }, 'contrast', { show: (p) => ['knot', 'marble', 'patch', 'glass', 'sashiko'].includes(p.engine) || (p.engine === 'life' && p.lcol === 'regions') }),
      S('sym', 'Symmetry', { none: 'None', across: 'Mirror top to bottom', along: 'Mirror each repeat end to end', both: 'Mirror both ways' }, 'none', { show: (p) => p.engine !== 'wfc' }),
      R('len', 'Repeat length (0 = automatic)', 0, 200, 0),
    ],
  },
  raster: {
    n: 'Image', colors: [0, 0], params: [
      R('shift', 'Shift along', -200, 200, 0),
      { k: 'tile', n: 'Repeat along the band', t: 'check', d: false },
    ],
  },
};

let layerSeq = 1;
export function makeLayer(type, props = {}) {
  const T = LAYERS[type];
  const l = { id: 'L' + Date.now().toString(36) + layerSeq++, type, on: true, mask: -1, colors: [], colors2: [] };
  for (const p of T.params) l[p.k] = p.d;
  if (T.seed) l.seed = 1 + Math.floor(Math.random() * 99999);
  l.colors = type === 'fill' ? [0] : type === 'split' ? [0, 1] : [1];
  Object.assign(l, props);
  return l;
}
export function layerInfo(l, doc) {
  const kinds = new Set();
  for (const id of [l.motif, l.motif2]) if (id && id !== 'none') kinds.add(id[0] === 'v' ? 'vec' : id[0] === 'g' ? 'gen' : id[0] === 'p' ? 'pix' : 'custom');
  return { motifKinds: kinds, doc };
}

// ---------- rendering ----------
const tri01 = (t) => 1 - Math.abs(2 * (t - Math.floor(t)) - 1);
const pmod = (a, n) => ((a % n) + n) % n;

export function renderLayers(doc, G) {
  const { W, H, cw, ch } = G, N = W * H;
  const base = new Uint8Array(N);
  const X = new Float32Array(N), Y = new Float32Array(N);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = r * W + c;
    X[i] = (G.x0(c, r) + cw / 2) / cw;
    Y[i] = (G.y0(c, r) + ch / 2) / cw;
  }
  const ctx = { doc, G, W, H, N, X, Y, base, Wu: G.width / cw, Lu: G.length / cw, k: ch / cw, np: doc.palette.length };
  for (const l of doc.layers) {
    if (!l.on || !RENDER[l.type]) continue;
    const mask = l.mask ?? -1;
    const ok = (c) => c != null && c >= 0 && c < ctx.np;
    ctx.put = (i, col) => { if (ok(col) && (mask < 0 || base[i] === mask)) base[i] = col; };
    try { RENDER[l.type](l, ctx); } catch (e) { console.warn('layer failed', l.type, e); }
  }
  return base;
}

// Distance from (x, y) to the edge of its nearest cell, given candidate centres [cx, cy, ...].
function edgeDist(x, y, cs) {
  let bi = 0, bd = Infinity;
  cs.forEach((c, k) => { const d = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (d < bd) { bd = d; bi = k; } });
  const a = cs[bi];
  let e = Infinity;
  cs.forEach((c, k) => {
    if (k === bi) return;
    const sep = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (sep < 1e-6) return;
    e = Math.min(e, ((x - c[0]) ** 2 + (y - c[1]) ** 2 - bd) / (2 * sep));
  });
  return { d: e, c: a };
}
const dith = (mode, c, r, seed) => (mode === 'random' ? hash2(c, r, seed || 1) : mode === 'lines' ? ((r & 3) + 0.5) / 4 : BAYER4[(r & 3) * 4 + (c & 3)]);

const RENDER = {
  fill(l, { N, put }) { const c = l.colors[0] ?? 0; for (let i = 0; i < N; i++) put(i, c); },

  split(l, { N, W, X, Y, Wu, Lu, put }) {
    const A = l.colors[0] ?? 0, B = l.colors[1] ?? A, pos = (l.pos / 100) * Lu, amp = +l.amp || 0, fade = +l.fade || 0;
    for (let i = 0; i < N; i++) {
      const s = X[i] / Wu, c = i % W, r = (i / W) | 0;
      let e = 0;
      switch (l.edge) {
        case 'diagonal': e = amp * (s - 0.5); break;
        case 'zigzag': e = amp * (tri01(s * 2) - 0.5); break;
        case 'wave': e = amp * 0.5 * Math.sin(2 * Math.PI * s); break;
        case 'steps': e = amp * (Math.min(3, Math.floor(s * 4)) / 3 - 0.5); break;
      }
      const d = Y[i] - (pos + e);
      if (fade <= 0) { put(i, d < 0 ? A : B); continue; }
      const t = clamp(d / fade + 0.5, 0, 1);
      const thr = l.dither === 'random' ? hash2(c, r, l.seed || 1) : l.dither === 'lines' ? ((r & 3) + 0.5) / 4 : BAYER4[(r & 3) * 4 + (c & 3)];
      put(i, t > thr ? B : A);
    }
  },

  stripes(l, { W, H, put }) {
    const along = l.dir === 'along', n = along ? W : H;
    const widths = String(l.widths || '2').split(/[^0-9.]+/).map(Number).filter((v) => v > 0).map((v) => Math.max(1, Math.round(v)));
    if (!widths.length) widths.push(2);
    const cols = l.colors.length ? l.colors : [1], R = rng(l.seed || 7), rnd = (l.random || 0) / 100, gap = l.gap | 0;
    const maxW = Math.max(...widths);
    const seq = new Int16Array(n).fill(-1);
    const span = l.sym ? Math.ceil(n / 2) : n;
    let p = 0, k = 0;
    while (p < span && k < 10000) {
      let w = widths[k % widths.length];
      let col = cols[k % cols.length];
      if (rnd > 0 && R() < rnd) { w = 1 + Math.floor(R() * (maxW + 2)); col = cols[Math.floor(R() * cols.length)]; }
      for (let j = 0; j < w && p < span; j++) seq[p++] = col;
      const g = rnd > 0 && R() < rnd ? Math.floor(R() * (gap + 2)) : gap;
      p += g; k++;
    }
    if (l.sym) {
      // stripes start at the centre and mirror outwards
      const half = Array.from(seq.slice(0, span));
      seq.fill(-1);
      const mid = (n - 1) / 2;
      for (let q = 0; q < n; q++) { const d = Math.floor(Math.abs(q - mid)); seq[q] = half[d] ?? -1; }
    }
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) put(r * W + c, seq[along ? c : r]);
  },

  geo(l, { N, X, Y, Wu, put }) {
    const cols = l.colors.length ? l.colors : [1], nc = cols.length;
    const P = Math.max(1, +l.period || 12), A = +l.amp || 0, B = Math.max(0.25, +l.band || 1), ph = (+l.phase || 0) / 100;
    const xc = Wu / 2;
    const pick = (idx) => cols[pmod(idx, nc)];
    if (l.form === 'lattice') {
      const m = ((l.across || 1) * P) / (2 * Wu), nrm = Math.sqrt(1 + m * m);
      for (let i = 0; i < N; i++) {
        const s1 = (Y[i] + X[i] * m) / P + ph, s2 = (Y[i] - X[i] * m) / P + ph;
        const f1 = s1 - Math.floor(s1), f2 = s2 - Math.floor(s2);
        const dl = (Math.min(f1, 1 - f1, f2, 1 - f2) * P) / nrm;
        if (dl < B / 2) put(i, cols[0]);
        else if (nc > 1) put(i, cols[1 + pmod(Math.floor((dl - B / 2) / B), nc - 1)]);
      }
      return;
    }
    if (l.form === 'squares' || l.form === 'rings') {
      for (let i = 0; i < N; i++) {
        const dy = pmod(Y[i] + ph * P, P) - P / 2, dx = X[i] - xc;
        const t = l.form === 'rings' ? Math.hypot(dx, dy) : Math.max(Math.abs(dx), Math.abs(dy));
        put(i, pick(Math.floor(t / B)));
      }
      return;
    }
    if (l.form === 'honeycomb') {
      const hx = P * 0.8660254;
      for (let i = 0; i < N; i++) {
        const x = X[i], y = Y[i] + ph * P, j0 = Math.round(x / hx), cs = [];
        for (let j = j0 - 1; j <= j0 + 1; j++) {
          const off = j & 1 ? P / 2 : 0, k0 = Math.round((y - off) / P);
          for (let k = k0 - 1; k <= k0 + 1; k++) cs.push([j * hx, k * P + off, j, k]);
        }
        const e = edgeDist(x, y, cs);
        if (e.d < B / 2) put(i, cols[0]);
        else if (nc > 1) put(i, cols[1 + Math.floor(hash2(e.c[2], e.c[3], 17) * (nc - 1))]);
      }
      return;
    }
    if (l.form === 'scales') {
      const rowP = P / 2, Rr = P * 0.56;
      for (let i = 0; i < N; i++) {
        const x = X[i], y = Y[i] + ph * P;
        for (let j = Math.floor((y + Rr) / rowP); j >= Math.floor((y - Rr) / rowP); j--) {
          const off = j & 1 ? P / 2 : 0, k = Math.round((x - off) / P), d = Math.hypot(x - (k * P + off), y - j * rowP);
          if (d >= Rr) continue;
          if (Rr - d < B / 2) put(i, cols[0]); else if (nc > 1) put(i, cols[1 + pmod(j, nc - 1)]);
          break;
        }
      }
      return;
    }
    if (l.form === 'triangles') {
      for (let i = 0; i < N; i++) {
        const lo = A * tri01(Y[i] / P + ph), hi = Wu - A * tri01(Y[i] / P + ph + 0.5);
        if (X[i] < lo) put(i, cols[0]); else if (X[i] > hi) put(i, cols[1 % nc]); else if (nc > 2) put(i, cols[2]);
      }
      return;
    }
    for (let i = 0; i < N; i++) {
      const x = X[i], y = Y[i];
      let t;
      switch (l.form) {
        case 'wave': t = x + A * Math.sin(2 * Math.PI * (y / P + ph)); break;
        case 'chevron': t = y + (A / Math.max(0.5, xc)) * Math.abs(x - xc) * 2 + ph * B * nc; break;
        case 'diagonal': t = y + x * (A / Math.max(1, Wu)) * 2 + ph * B * nc; break;
        case 'diamonds': { const dy = Math.abs((y / P + ph) - Math.floor(y / P + ph) - 0.5) * P; t = (Math.abs(x - xc) * (P / 2)) / Math.max(0.5, xc) + dy; break; }
        case 'checker': t = (Math.floor(x / B) + Math.floor(y / B + ph * 2)) * B; break;
        default: t = x + A * (2 * tri01(y / P + ph) - 1);
      }
      put(i, pick(Math.floor(t / B)));
    }
  },

  noise(l, { N, W, X, Y, put }) {
    const cols = l.colors.length ? l.colors : [1], nc = cols.length, sc = Math.max(0.5, +l.scale || 5), amt = clamp((+l.amount || 0) / 100, 0, 1), seed = l.seed || 3;
    for (let i = 0; i < N; i++) {
      const x = X[i], y = Y[i], c = i % W, r = (i / W) | 0;
      if (l.form === 'mosaic') {
        const gx = x / sc, gy = y / sc, ix = Math.floor(gx), iy = Math.floor(gy), cs = [];
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const cx = ix + a, cy = iy + b;
          cs.push([cx + 0.15 + 0.7 * hash2(cx, cy, seed), cy + 0.15 + 0.7 * hash2(cx, cy, seed + 13), cx, cy]);
        }
        const e = edgeDist(gx, gy, cs);
        if (e.d * sc < 0.55) put(i, cols[0]);
        else if (nc > 1 && hash2(e.c[2], e.c[3], seed + 5) < amt) put(i, cols[1 + Math.floor(hash2(e.c[2], e.c[3], seed + 9) * (nc - 1))]);
      } else if (l.form === 'speckle') {
        if (hash2(c, r, seed) < amt * 0.5) put(i, cols[Math.floor(hash2(c, r, seed + 7) * nc)]);
      } else if (l.form === 'marble') {
        const t = y / (sc * 1.5) + 2.6 * fbm(x / sc, y / sc, seed, 3);
        if (t - Math.floor(t) < amt * 0.6) put(i, cols[pmod(Math.floor(t), nc)]);
      } else if (l.form === 'leopard') {
        const gx = x / sc, gy = y / sc, ix = Math.floor(gx), iy = Math.floor(gy);
        let best = 9, bid = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const cx = ix + a, cy = iy + b;
          const px = cx + 0.2 + 0.6 * hash2(cx, cy, seed), py = cy + 0.2 + 0.6 * hash2(cx, cy, seed + 13);
          const d = Math.hypot(gx - px, gy - py);
          if (d < best) { best = d; bid = hash2(cx, cy, seed + 29); }
        }
        if (bid > amt) continue;
        const rad = 0.28 + 0.14 * bid / Math.max(amt, 0.01);
        if (best < rad * 0.55) { if (nc > 1) put(i, cols[1]); }
        else if (best < rad && hash2(c, r, seed + 41) > 0.18) put(i, cols[0]);
      } else {
        const n = clamp((fbm(x / sc, y / sc, seed, 3) - 0.22) / 0.56, 0, 0.9999);
        if (n >= 1 - amt) put(i, cols[Math.min(nc - 1, Math.floor(((n - (1 - amt)) / Math.max(amt, 1e-3)) * nc))]);
      }
    }
  },

  motifs(l, ctx) {
    const { doc, G, W, H, X, Y, Wu, Lu, k, base, put } = ctx;
    const cols = l.colors.length ? l.colors : [1], acc = l.colors2 || [];
    const ids = [l.motif || 'v:star6'];
    if (l.motif2 && l.motif2 !== 'none') ids.push(l.motif2);
    const R = rng(l.seed || 11), rot = +l.rot || 0, gap = +l.gap || 0, swap = rot === 90 || rot === 270;
    const size = +l.size || 7, style = l.style || 'fill', thick = +l.thick || 1, scale = +l.scale || 1;
    const shapes = ids.map((id) => {
      const [kind, key] = id.split(':');
      if (kind === 'v' && VEC[key]) {
        const asp = VEC[key].asp || 1, margin = style === 'halo' ? thick : 0;
        let len = size * asp + margin * 2, wid = size + margin * 2;
        if (swap) [len, wid] = [wid, len];
        return { kind: 'v', key, asp, len, wid };
      }
      const bm = motifBitmap(id, { scale, rot, size }, doc);
      return { kind: 'b', bm, len: bm.w * k, wid: bm.h };
    });
    // instance positions along the band (units of one bead width)
    const inst = [];
    const count = l.count | 0;
    if (count > 0) {
      let total = 0;
      for (let i = 0; i < count; i++) total += shapes[i % shapes.length].len + (i ? gap : 0);
      let y = (l.start / 100) * Lu - total / 2;
      for (let i = 0; i < count; i++) { const s = shapes[i % shapes.length]; inst.push({ s, y: y + s.len / 2, i }); y += s.len + gap; }
    } else {
      let total = 0, n = 0;
      while (n < 2000) { const s = shapes[n % shapes.length]; const add = s.len + (n ? gap : 0); if (total + add > Lu + 1e-6 && n > 0) break; total += add; n++; if (total > Lu) break; }
      const pitch0 = shapes[0].len + gap;
      const shift = ((l.start - 50) / 100) * pitch0 * 2;
      let y = (Lu - total) / 2 + shift;
      // extra instances on both sides so a shifted run still fills the band
      const extra = shift !== 0 ? 2 : 0;
      for (let i = -extra; i < n + extra; i++) {
        const s = shapes[pmod(i, shapes.length)];
        if (i < 0) continue;
        inst.push({ s, y: y + s.len / 2, i });
        y += s.len + gap;
      }
      if (extra) {
        let yb = (Lu - total) / 2 + shift;
        for (let i = -1; i >= -extra; i--) { const s = shapes[pmod(i, shapes.length)]; yb -= s.len + gap; inst.push({ s, y: yb + s.len / 2, i }); }
      }
    }
    const seq = inst.slice().sort((a, b) => a.i - b.i);
    const nInst = seq.length;
    for (const it of seq) {
      const { s, i } = it;
      const room = Math.max(0, (Wu - s.wid) / 2);
      let xc = Wu / 2;
      switch (l.align) {
        case 'top': xc = Wu - s.wid / 2; break;
        case 'bottom': xc = s.wid / 2; break;
        case 'alternate': xc = Wu / 2 + (pmod(i, 2) ? -room : room); break;
        case 'wave': xc = Wu / 2 + room * Math.sin((i * Math.PI) / 2); break;
        case 'random': xc = Wu / 2 + (R() * 2 - 1) * room; break;
      }
      let main = cols[pmod(i, cols.length)];
      if (l.colorMode === 'random') main = cols[Math.floor(R() * cols.length)];
      const accent = acc.length ? acc[pmod(i, acc.length)] : -1;
      const colorFor = (idx, tone) => {
        if (tone === 2) return accent;
        if (l.colorMode === 'contrast') return base[idx] === cols[0] ? cols[1 % cols.length] : cols[0];
        return main;
      };
      if (s.kind === 'v') {
        const halfL = s.len / 2, halfW = s.wid / 2;
        const r0 = clamp(Math.floor(((it.y - halfL) * 1) / k) - 1, 0, H), r1 = clamp(Math.ceil((it.y + halfL) / k) + 1, 0, H);
        const ph = s.key === 'moon' ? (pmod(i, Math.max(nInst, 1)) + 1) / (Math.max(nInst, 1) + 1) : 0;
        const tn = thick / (size / 2);
        const pending = [];
        for (let r = r0; r < r1; r++) for (let c = 0; c < W; c++) {
          const idx = r * W + c;
          let dy = Y[idx] - it.y, dv = -(X[idx] - xc);
          if (Math.abs(dy) > halfL || Math.abs(dv) > halfW) continue;
          // undo the turn, then normalise by the unturned extents
          if (rot === 90) [dy, dv] = [dv, -dy]; else if (rot === 180) { dy = -dy; dv = -dv; } else if (rot === 270) [dy, dv] = [-dv, dy];
          const u = dy / ((size * s.asp) / 2), v = dv / (size / 2);
          const tone = vecTone(s.key, u, v, style, tn, ph);
          if (tone) pending.push(idx, colorFor(idx, tone));
        }
        for (let q = 0; q < pending.length; q += 2) put(pending[q], pending[q + 1]);
      } else {
        const rC = Math.round(it.y / k - 0.5), cC = Math.round(xc - 0.5);
        const pending = [];
        placeBm(s.bm, cC, rC, W, H, (idx, v) => pending.push(idx, s.bm.raw ? v : colorFor(idx, v)));
        for (let q = 0; q < pending.length; q += 2) put(pending[q], pending[q + 1]);
      }
    }
  },

  text(l, { W, H, Lu, k, put }) {
    let font = l.font || 'auto', scale = 1;
    const room = l.layout === 'stacked' ? Infinity : W;
    if (font === 'auto') font = W >= 16 && room >= 16 ? 'large2' : W >= 7 ? 'large' : 'small';
    if (font === 'large2') { font = 'large'; scale = 2; }
    let bm = scaleBm(textBitmap(l.text, font, +l.spacing || 0, l.layout === 'stacked'), scale);
    const outline = (l.colors2 || [])[0];
    if (outline != null && outline >= 0) bm = outlineBm(bm);
    const main = l.colors[0] ?? 1;
    const cC = Math.round(W / 2 - 0.5);
    const centres = [];
    const lenRows = bm.w;
    if (l.repeat) {
      const pitch = lenRows + Math.max(1, l.gap | 0);
      const first = Math.round((l.start / 100) * (Lu / k)) % pitch;
      for (let r = first - pitch; r < H + pitch; r += pitch) centres.push(r);
    } else centres.push(Math.round((l.start / 100) * (Lu / k) - 0.5));
    for (const rC of centres) placeBm(bm, cC, rC, W, H, (idx, v) => put(idx, v === 2 ? outline : main));
  },

  scatter(l, { W, H, k, put }) {
    const cols = l.colors.length ? l.colors : [1], sp = Math.max(1, l.spacing | 0), seed = l.seed || 5, dens = (l.density || 0) / 100;
    const sr = Math.max(1, Math.round(sp / k));
    const shapes = { dot: [[0, 0]], pair: [[0, 0], [0, 1]], plus: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], x: [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]] };
    const shp = shapes[l.shape] || shapes.dot;
    for (let gy = 0; gy * sr < H; gy++) for (let gx = 0; gx * sp < W; gx++) {
      if (hash2(gx, gy, seed) >= dens) continue;
      const c = gx * sp + Math.floor(hash2(gx, gy, seed + 3) * sp), r = gy * sr + Math.floor(hash2(gx, gy, seed + 5) * sr);
      const col = cols[Math.floor(hash2(gx, gy, seed + 9) * cols.length)];
      for (const [dc, dr] of shp) { const cc = c + dc, rr = r + dr; if (cc >= 0 && cc < W && rr >= 0 && rr < H) put(rr * W + cc, col); }
    }
  },

  border(l, { W, H, put }) {
    const cols = l.colors.length ? l.colors : [1], nc = cols.length, th = Math.max(1, l.thick | 0), inset = l.inset | 0, dash = Math.max(1, l.dash | 0);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      let d = Infinity, along = r;
      if (l.sides !== 'bottom') d = Math.min(d, W - 1 - c);
      if (l.sides !== 'top') d = Math.min(d, c);
      if (l.ends) { const e = Math.min(r, H - 1 - r); if (e < d) { d = e; along = c; } }
      const q = d - inset;
      if (q < 0) continue;
      const i = r * W + c;
      if (l.style === 'ticks') {
        if (q < th) put(i, cols[0]);
        else if (q === th && along % dash === 0) put(i, cols[1 % nc]);
        continue;
      }
      if (q >= th) continue;
      if (l.style === 'dashed') put(i, nc > 1 ? cols[Math.floor(along / dash) % nc] : Math.floor(along / dash) % 2 ? -1 : cols[0]);
      else if (l.style === 'dotted') put(i, nc > 1 ? cols[along % nc] : along % 2 ? -1 : cols[0]);
      else put(i, cols[q % nc]);
    }
  },

  gradient(l, { N, W, X, Y, Wu, Lu, put }) {
    const cols = l.colors.length ? l.colors : [0, 1], n = cols.length, cyc = Math.max(1, l.cycles | 0), soft = clamp((+l.soft || 0) / 100, 0, 1), loop = !!l.loop, hw = soft / 2;
    for (let i = 0; i < N; i++) {
      const c = i % W, r = (i / W) | 0;
      let f;
      if (l.dir === 'across') f = X[i] / Wu;
      else if (l.dir === 'centre') f = Math.abs(Y[i] / Lu - 0.5) * 2 * cyc;
      else f = (Y[i] / Lu) * cyc;
      const fr = cyc > 1 || loop ? f - Math.floor(f) : clamp(f, 0, 0.99999);
      const p = fr * n, b = Math.min(n - 1, Math.floor(p)), q = p - b;
      let other = -1, amt = 0;
      if (soft > 0 && q > 1 - hw && (loop || b < n - 1)) { other = (b + 1) % n; amt = (q - (1 - hw)) / soft; }
      else if (soft > 0 && q < hw && (loop || b > 0)) { other = (b - 1 + n) % n; amt = (hw - q) / soft; }
      put(i, other >= 0 && amt > dith(l.dither, c, r, 3) ? cols[other] : cols[b]);
    }
  },

  weave(l, { W, H, put }) {
    const cols = l.colors.length ? l.colors : [1], nc = cols.length, s = Math.max(1, l.size | 0);
    const A0 = cols[0], B0 = nc > 1 ? cols[1] : -1, ph = Math.round(((+l.phase || 0) / 100) * 8 * s);
    let sett = null;
    if (l.form === 'plaid') {
      const fw = [];
      cols.forEach((col, k) => { const w = k === 0 ? 3 * s : k % 2 ? s : 2 * s; for (let j = 0; j < w; j++) fw.push(col); });
      if (nc === 1) for (let j = 0; j < 2 * s; j++) fw.push(-1);
      sett = fw.concat(fw.slice(1, -1).reverse());
    }
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const x = c, y = r + ph;
      let col = -1;
      switch (l.form) {
        case 'plaid': col = pmod(x + y, 4) < 2 ? sett[pmod(x, sett.length)] : sett[pmod(y, sett.length)]; break;
        case 'gingham': { const a = pmod(Math.floor(x / s), 2) === 0, b = pmod(Math.floor(y / s), 2) === 0; col = a && b ? A0 : a || b ? B0 : nc > 2 ? cols[2] : -1; break; }
        case 'herringbone': { const d = pmod(Math.floor(y / (3 * s)), 2) ? 1 : -1; col = pmod(Math.floor((x + d * y) / s), 3) ? B0 : A0; break; }
        case 'basket': { const bx = Math.floor(x / (2 * s)), by = Math.floor(y / (2 * s)); const k = pmod(bx + by, 2) ? Math.floor(pmod(y, 2 * s) / s) : Math.floor(pmod(x, 2 * s) / s); col = k ? B0 : A0; break; }
        case 'checker': col = pmod(Math.floor(x / s) + Math.floor(y / s), 2) ? B0 : A0; break;
        case 'twill': col = cols[pmod(Math.floor((x + y) / s), nc)]; break;
        default: { const X1 = Math.floor(x / s), Y1 = Math.floor(y / s); const warpUp = pmod(X1 + Y1, 4) < 2; col = (warpUp ? pmod(X1, 8) < 4 : pmod(Y1, 8) < 4) ? A0 : B0; }
      }
      put(r * W + c, col);
    }
  },

  tile(l, { W, H, put }) {
    const T = TILES[l.tile] || TILES.greek, bm = pixBitmap(T.b), k = Math.max(1, l.scale | 0);
    const th = bm.h * k, tw = bm.w * k, pitch = tw + Math.max(0, l.gap | 0);
    const main = l.colors[0] ?? 1, acc = (l.colors2 || [])[0] ?? main;
    const shift = Math.round(((+l.shift || 0) / 100) * pitch), off0 = Math.floor(pmod(W, th) / 2), offC = Math.floor((W - th) / 2);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const top = W - 1 - c;
      let yy, row = 0;
      if (l.place === 'repeat') { yy = pmod(top - off0, th); row = Math.floor((top - off0) / th); }
      else if (l.place === 'edges') { if (top < th) yy = top; else if (c < th) { yy = c; row = 1; } else continue; }
      else { yy = top - offC; if (yy < 0 || yy >= th) continue; }
      const xx = pmod(r + shift + ((l.place === 'repeat' && l.drop) || l.place === 'edges' ? (row & 1) * Math.floor(pitch / 2) : 0), pitch);
      if (xx >= tw) continue;
      const v = bm.d[Math.floor(yy / k) * bm.w + Math.floor(xx / k)];
      if (v === 1) put(r * W + c, main); else if (v === 2) put(r * W + c, acc);
    }
  },

  code(l, { W, H, Lu, k, put }) {
    const txt = String(l.text || '').toUpperCase(), one = l.colors[0] ?? 1, two = (l.colors2 || [])[0];
    const seq = [];
    let across = false, bits = 0;
    if (l.code === 'morse') {
      txt.split(/\s+/).filter(Boolean).forEach((word, wi) => {
        if (wi) for (let j = 0; j < 7; j++) seq.push(0);
        [...word].forEach((ch, li) => {
          const m = MORSE[ch];
          if (!m) return;
          if (li) for (let j = 0; j < 3; j++) seq.push(0);
          [...m].forEach((sym, si) => { if (si) seq.push(0); if (sym === '.') seq.push(1); else seq.push(2, 2, 2); });
        });
      });
    } else {
      bits = l.code === 'bin5' ? 5 : 8;
      across = W >= bits;
      const vals = [...txt].map((ch) => (bits === 5 ? (ch === ' ' ? 0 : ch.charCodeAt(0) - 64) : ch.charCodeAt(0) & 255)).filter((v) => v >= 0 && v < 2 ** bits);
      const sp = Math.max(0, l.spacing | 0);
      vals.forEach((v, j) => {
        if (j) for (let q = 0; q < sp; q++) seq.push(null);
        if (across) seq.push(v);
        else { for (let b = bits - 1; b >= 0; b--) seq.push((v >> b) & 1 ? 1 : 3); seq.push(null); }
      });
    }
    if (!seq.length) return;
    const starts = [];
    if (l.repeat) { const pitch = seq.length + Math.max(1, l.gap | 0); const first = pmod(Math.round((l.start / 100) * (Lu / k)), pitch); for (let r = first - pitch; r < H; r += pitch) starts.push(r); }
    else starts.push(Math.round((l.start / 100) * (Lu / k) - seq.length / 2));
    const thick = clamp(l.thick | 0 || 1, 1, W), c0 = Math.floor((W - thick) / 2), b0 = Math.floor((W - bits) / 2);
    for (const r0 of starts) seq.forEach((v, j) => {
      const r = r0 + j;
      if (r < 0 || r >= H || v == null) return;
      if (across) { for (let b = 0; b < bits; b++) { const on = (v >> (bits - 1 - b)) & 1; const col = on ? one : two; if (col != null && col >= 0) put(r * W + (W - 1 - b0 - b), col); } return; }
      if (l.code === 'morse') { if (!v) return; const col = v === 1 ? one : two != null && two >= 0 ? two : one; for (let c = c0; c < c0 + thick; c++) put(r * W + c, col); return; }
      const col = v === 1 ? one : two;
      if (col != null && col >= 0) for (let c = c0; c < c0 + thick; c++) put(r * W + c, col);
    });
  },

  mirror(l, { W, H, base, put }) {
    const snap = base.slice(), hw = Math.floor(W / 2), hh = Math.ceil(H / 2), P = clamp(l.rows | 0, 1, H);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      let sc = c, sr = r;
      if (l.mode === 'across' || l.mode === 'both') { if (c < hw) sc = W - 1 - c; }
      if (l.mode === 'along' || l.mode === 'both') { if (r >= hh) sr = H - 1 - r; }
      if (l.mode === 'turn' && r >= hh) { sr = H - 1 - r; sc = W - 1 - c; }
      if (l.mode === 'repeat') sr = r % P;
      if (sc !== c || sr !== r) put(r * W + c, snap[sr * W + sc]);
    }
  },

  lang(l, { W, H, np, doc, put }) {
    const res = runScript(l.script || '', langOpts(l, W, H, doc));
    for (let i = 0; i < res.cells.length; i++) { const v = res.cells[i]; if (v >= 0) put(i, Math.min(v, np - 1)); }
  },

  sym(l, { W, H, put }) {
    const cols = l.colors.length ? l.colors : [1], oc = (l.colors2 || [])[0];
    const out = geoCells(l, W, H, cols.length);
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      if (v === 100) { if (oc != null && oc >= 0) put(i, oc); }
      else if (v >= 0) { const c = cols[v]; if (c != null && c >= 0) put(i, c); }
    }
  },

  tilegrid(l, { W, H, put }) {
    fitTile(l);
    const tw = l.tw, th = l.th, g = l.g, pitch = tw + Math.max(0, l.gap | 0), mode = l.mode || 'straight', place = l.place || 'tile';
    const shift = Math.round(((+l.shift || 0) / 100) * pitch), y0 = place === 'top' ? 0 : place === 'bottom' ? W - th : Math.floor((W - th) / 2);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      let yy = W - 1 - c - y0, j = 0;
      if (place === 'tile') { j = Math.floor(yy / th); yy = pmod(yy, th); } else if (yy < 0 || yy >= th) continue;
      let xs = r + shift;
      if (mode === 'brick' && j & 1) xs += Math.floor(pitch / 2);
      const k = Math.floor(xs / pitch);
      let u = pmod(xs, pitch), v = yy;
      if (u >= tw) continue;
      if (k & 1) {
        if (mode === 'mirror' || mode === 'turn' || mode === 'kaleido') u = tw - 1 - u;
        if (mode === 'flip' || mode === 'turn') v = th - 1 - v;
        if (mode === 'drop') { v += Math.floor(th / 2); if (place === 'tile') v = pmod(v, th); else if (v >= th) continue; }
      }
      if (mode === 'kaleido' && j & 1) v = th - 1 - v;
      const val = g[v * tw + u];
      if (val >= 0) put(r * W + c, val);
    }
  },

  engine(l, { W, H, doc, put }) {
    const res = runEngine(l, W, H, doc.palette.map((p) => p.c), tileOf(doc));
    for (let i = 0; i < res.cells.length; i++) if (res.cells[i] >= 0) put(i, res.cells[i]);
  },

  raster(l, { W, H, put }) {
    const rw = l.rw | 0, rh = l.rh | 0, data = l.data;
    if (!rw || !rh || !data) return;
    const shift = l.shift | 0;
    for (let r = 0; r < H; r++) {
      let rr = r - shift;
      if (l.tile) rr = pmod(rr, rh);
      if (rr < 0 || rr >= rh) continue;
      for (let c = 0; c < Math.min(W, rw); c++) put(r * W + c, data[rr * rw + c]);
    }
  },
};

// Tile-grid data always matches its size: grow or crop from the top-left corner.
export function fitTile(l) {
  const tw = Math.max(1, l.tw | 0), th = Math.max(1, l.th | 0);
  l.tw = tw; l.th = th;
  if (Array.isArray(l.g) && l.gw === tw && l.gh === th && l.g.length === tw * th) return l;
  const old = Array.isArray(l.g) ? l.g : [], ow = l.gw | 0, oh = l.gh | 0, g = new Array(tw * th).fill(-1);
  for (let v = 0; v < Math.min(th, oh); v++) for (let u = 0; u < Math.min(tw, ow); u++) g[v * tw + u] = old[v * ow + u] ?? -1;
  l.g = g; l.gw = tw; l.gh = th;
  return l;
}
function tileOf(doc) {
  const t = doc.layers.find((x) => x.type === 'tilegrid');
  if (!t) return null;
  fitTile(t);
  return { w: t.tw, h: t.th, g: t.g };
}
// What an engine layer does, and whether it had to fall back.
export function engineNote(l, doc) {
  const res = runEngine(l, doc.w, doc.h, doc.palette.map((p) => p.c), tileOf(doc));
  return (ENGINE_NOTES[l.engine] || '') + (res.note ? ' ' + res.note : '') + (l.engine === 'wfc' && l.sample === 'tile' && !tileOf(doc) ? ' Add a Tile grid layer to learn from your own drawing.' : '');
}
// A starter tile: a small diamond with a centre bead.
export function starterTile(tw, th, a = 1, b = 2) {
  const g = new Array(tw * th).fill(-1), cx = (tw - 1) / 2, cy = (th - 1) / 2, r = Math.max(1, Math.min(cx, cy));
  for (let v = 0; v < th; v++) for (let u = 0; u < tw; u++) { const m = Math.abs(u - cx) + Math.abs(v - cy); if (m <= r + 0.01) g[v * tw + u] = m < 1 ? b : Math.round(m) % 2 ? a : -1; }
  return g;
}

function langOpts(l, W, H, doc) {
  return {
    W, H, seed: l.seed || 1,
    motif: (name, h, sc) => {
      if (GENM[name]) return genBitmap(name, h);
      if (PIX[name]) return scaleBm(pixBitmap(PIX[name].b), Math.max(1, sc | 0));
      if (VEC[name]) return vecBitmap(name, h, 'fill', 1, 1);
      return null;
    },
    text: (str, h) => textBitmap(str, h >= 7 ? 'large' : 'small'),
  };
}
// Problems in a pattern-language layer, for the editor: [{line, msg}].
export function langErrors(l, doc) { return runScript(l.script || '', langOpts(l, doc.w, Math.min(doc.h, 400), doc)).errors; }
export { writeScript, STYLES, GEO_FORMS, ENGINES };

// Every place a layer refers to a palette entry, so colours can be reordered or removed.
export function remapLayerColors(layers, map) {
  const f = (v) => (v == null || v < 0 ? v : map[v] ?? 0);
  for (const l of layers) {
    l.colors = (l.colors || []).map(f);
    l.colors2 = (l.colors2 || []).map(f);
    if (l.mask >= 0) l.mask = map[l.mask] ?? -1;
    if (l.type === 'tilegrid' && Array.isArray(l.g)) l.g = l.g.map((v) => (v < 0 ? v : map[v] ?? -1));
    if (l.type === 'raster' && l.data) for (let i = 0; i < l.data.length; i++) if (l.data[i] !== 255) l.data[i] = Math.max(0, map[l.data[i]] ?? 0);
  }
}

// ---------- ready-made designs ----------
const L = makeLayer;
const LS = (style, script) => makeLayer('lang', { style, script, seed: 1 });
export const RECIPES = [
  { id: 'starry', n: 'Starry split', make: () => ({ w: 11, h: 150, stitch: 'peyote', cw: 0, layers: [
    L('split', { colors: [0, 1], pos: 50 }),
    L('motifs', { motif: 'v:star6', size: 7, gap: 5, count: 5, start: 22, colorMode: 'contrast', colors: [0, 1] }),
    L('motifs', { motif: 'v:star6', size: 7, gap: 5, count: 5, start: 78, colorMode: 'contrast', colors: [0, 1] }),
    L('motifs', { motif: 'v:star6', size: 11, style: 'nested', thick: 1, count: 1, start: 50, colorMode: 'contrast', colors: [0, 1], colors2: [2] }),
  ] }) },
  { id: 'hearts', n: 'Hearts in half', make: () => ({ w: 15, h: 70, stitch: 'loom', cw: 0, layers: [
    L('split', { colors: [0, 1], pos: 74, edge: 'steps', amp: 3 }),
    L('motifs', { motif: 'p:heart', gap: 3, count: 4, start: 42, colorMode: 'contrast', colors: [0, 1], rot: '0' }),
  ] }) },
  { id: 'candy', n: 'Candy squares', make: () => ({ w: 7, h: 120, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:ring-3', gap: 1, colors: [4, 1, 3, 5, 2, 7, 6] }),
  ] }) },
  { id: 'bars', n: 'Rainbow bars', make: () => ({ w: 5, h: 110, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:bar', gap: 2, colors: [1, 2, 3, 4, 5, 6] }),
  ] }) },
  { id: 'meadow', n: 'Meadow flowers', make: () => ({ w: 7, h: 120, stitch: 'loom', cw: 5, layers: [
    L('fill', { colors: [0] }),
    L('motifs', { motif: 'p:flower', motif2: 'p:dot', gap: 2, colors: [1, 2, 2, 1], colors2: [2, 1, 1, 2] }),
  ] }) },
  { id: 'zigzag', n: 'Desert zigzag', make: () => ({ w: 9, h: 160, stitch: 'loom', cw: 1, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'zigzag', period: 10, amp: 3, band: 1.5, colors: [0, 1, 0, 2] }),
  ] }) },
  { id: 'totem', n: 'Desert totems', make: () => ({ w: 11, h: 160, stitch: 'loom', cw: 1, layers: [
    L('fill', { colors: [0] }),
    L('motifs', { motif: 'v:diamond', motif2: 'v:oval', size: 9, style: 'nested', thick: 1, gap: 2, colors: [1], colors2: [2] }),
    L('border', { colors: [2], style: 'dashed', dash: 2 }),
  ] }) },
  { id: 'lattice', n: 'Lattice cuff', make: () => ({ w: 16, h: 130, stitch: 'peyote', cw: 2, layers: [
    L('fill', { colors: [0] }),
    L('geo', { form: 'lattice', period: 16, across: 1, band: 1, colors: [1, -1, 2, 2, -1] }),
    L('border', { colors: [1], inset: 1 }), L('border', { colors: [3], style: 'dotted' }),
  ] }) },
  { id: 'lagoon', n: 'Lagoon barcode', make: () => ({ w: 8, h: 150, stitch: 'loom', cw: 3, layers: [
    L('fill', { colors: [0] }), L('stripes', { widths: '2,1,3', gap: 2, random: 70, colors: [1, 2, 1, 3] }),
  ] }) },
  { id: 'moons', n: 'Moon phases', make: () => ({ w: 9, h: 115, stitch: 'loom', cw: 6, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'v:moon', size: 7.5, gap: 2.5, colors: [1], colors2: [] }),
  ] }) },
  { id: 'goldheart', n: 'Golden heart', make: () => ({ w: 7, h: 100, stitch: 'loom', cw: 1, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:heart-s', count: 1, start: 50, colors: [2] }),
  ] }) },
  { id: 'camo', n: 'Monochrome camo', make: () => ({ w: 9, h: 130, stitch: 'loom', cw: 0, layers: [
    L('fill', { colors: [0] }), L('noise', { form: 'camo', scale: 4, amount: 60, colors: [5, 1, 2] }),
  ] }) },
  { id: 'chevron', n: 'Chevron arrows', make: () => ({ w: 9, h: 130, stitch: 'loom', cw: 0, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'chevron', amp: 4, band: 2, colors: [1, -1, 2, -1] }),
  ] }) },
  { id: 'chain', n: 'Diamond chain', make: () => ({ w: 9, h: 140, stitch: 'loom', cw: 7, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'diamonds', period: 9, band: 1, colors: [1, 2, 4, -1] }), L('border', { colors: [3] }),
  ] }) },
  { id: 'dots', n: 'Polka dots', make: () => ({ w: 8, h: 140, stitch: 'loom', cw: 3, layers: [
    L('fill', { colors: [1] }), L('scatter', { spacing: 3, density: 70, colors: [0, 0, 2] }),
  ] }) },
  { id: 'leopard', n: 'Leopard', make: () => ({ w: 10, h: 130, stitch: 'loom', cw: 8, layers: [
    L('fill', { colors: [5] }), L('noise', { form: 'leopard', scale: 4.5, amount: 85, colors: [0, 1] }),
  ] }) },
  { id: 'name', n: 'Name band', make: () => ({ w: 9, h: 110, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }), L('text', { text: '★ SAM ★', colors: [1] }), L('border', { colors: [7], style: 'dotted' }),
  ] }) },
  { id: 'sunset', n: 'Sunset fade', make: () => ({ w: 12, h: 140, stitch: 'brick', cw: 8, layers: [
    L('split', { colors: [1, 0], pos: 35, fade: 40 }), L('split', { colors: [2, -1], pos: 15, fade: 22, mask: 1 }),
    L('motifs', { motif: 'v:circle', size: 7, count: 1, start: 30, colors: [7] }),
    L('geo', { form: 'triangles', period: 8, amp: 4, colors: [6, -1], mask: 0 }),
  ] }) },
  { id: 'evileye', n: 'Evil eye', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }),
    L('motifs', { motif: 'v:circle', size: 7, gap: 4, count: 10, colors: [2] }),
    L('motifs', { motif: 'v:circle', size: 5, gap: 6, count: 10, colors: [1] }),
    L('motifs', { motif: 'v:circle', size: 3, gap: 8, count: 10, colors: [3] }),
    L('motifs', { motif: 'v:circle', size: 1.2, gap: 9.8, count: 10, colors: [0] }),
  ] }) },
  { id: 'houndstooth', n: 'Houndstooth', make: () => ({ w: 16, h: 120, stitch: 'loom', cw: 0, layers: [
    L('fill', { colors: [0] }), L('weave', { form: 'houndstooth', colors: [1, 0] }), L('border', { colors: [2] }),
  ] }) },
  { id: 'tartan', n: 'Highland tartan', make: () => ({ w: 14, h: 130, stitch: 'loom', cw: 9, layers: [
    L('weave', { form: 'plaid', colors: [0, 6, 4, 1, 4] }),
  ] }) },
  { id: 'gingham', n: 'Picnic gingham', make: () => ({ w: 12, h: 120, stitch: 'loom', cw: 11, layers: [
    L('fill', { colors: [0] }), L('weave', { form: 'gingham', size: 2, colors: [6, 1] }),
  ] }) },
  { id: 'herring', n: 'Herringbone', make: () => ({ w: 12, h: 130, stitch: 'loom', cw: 1, layers: [
    L('weave', { form: 'herringbone', size: 2, colors: [2, 0] }), L('border', { colors: [1] }),
  ] }) },
  { id: 'greek', n: 'Greek key', make: () => ({ w: 10, h: 130, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }), L('tile', { tile: 'greek', place: 'centre', colors: [1] }), L('border', { colors: [7] }),
  ] }) },
  { id: 'aztec', n: 'Aztec steps', make: () => ({ w: 13, h: 130, stitch: 'loom', cw: 8, layers: [
    L('fill', { colors: [0] }), L('tile', { tile: 'steps', place: 'edges', colors: [1], colors2: [2] }),
    L('motifs', { motif: 'p:flower-3', gap: 3, colors: [3], colors2: [6] }),
  ] }) },
  { id: 'waves', n: 'Ocean waves', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }), L('tile', { tile: 'waves', place: 'centre', colors: [6] }), L('border', { colors: [1], style: 'dotted' }),
  ] }) },
  { id: 'xoxo', n: 'Hugs & kisses', make: () => ({ w: 7, h: 110, stitch: 'loom', cw: 2, layers: [
    L('fill', { colors: [0] }), L('tile', { tile: 'xo', place: 'centre', colors: [1] }), L('border', { colors: [4], style: 'dotted' }),
  ] }) },
  { id: 'scales', n: 'Mermaid scales', make: () => ({ w: 13, h: 140, stitch: 'peyote', cw: 3, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'scales', period: 9, band: 1, colors: [2, 4, 1, 6, 3] }),
  ] }) },
  { id: 'honey', n: 'Honeycomb', make: () => ({ w: 13, h: 130, stitch: 'peyote', cw: 8, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'honeycomb', period: 6, band: 1.2, colors: [0, 2, 7, 2, 1] }),
  ] }) },
  { id: 'squares', n: 'Square rings', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('geo', { form: 'squares', period: 10, band: 1, colors: [7, 0, 2, 0, 5] }),
  ] }) },
  { id: 'checker', n: 'Checkerboard', make: () => ({ w: 8, h: 120, stitch: 'loom', cw: 0, layers: [
    L('fill', { colors: [0] }), L('weave', { form: 'checker', size: 2, colors: [1, -1] }),
  ] }) },
  { id: 'friendship', n: 'Friendship chevrons', make: () => ({ w: 10, h: 130, stitch: 'loom', cw: 4, layers: [
    L('geo', { form: 'chevron', amp: 5, band: 1.5, colors: [1, 2, 3, 4, 5, 6] }),
  ] }) },
  { id: 'mosaic', n: 'Stained glass', make: () => ({ w: 12, h: 130, stitch: 'peyote', cw: 4, layers: [
    L('fill', { colors: [0] }), L('noise', { form: 'mosaic', scale: 4, amount: 100, colors: [0, 1, 2, 3, 4, 5, 6] }),
  ] }) },
  { id: 'ombre', n: 'Ocean ombré', make: () => ({ w: 8, h: 130, stitch: 'brick', cw: 10, layers: [
    L('gradient', { dir: 'along', soft: 80, colors: [0, 5, 2, 6, 3, 1] }),
  ] }) },
  { id: 'rainbowfade', n: 'Rainbow fade', make: () => ({ w: 9, h: 130, stitch: 'loom', cw: 4, layers: [
    L('gradient', { dir: 'along', cycles: 2, loop: true, soft: 60, colors: [1, 2, 3, 4, 5, 6] }), L('border', { colors: [0] }),
  ] }) },
  { id: 'kaleido', n: 'Kaleidoscope', make: () => ({ w: 14, h: 130, stitch: 'peyote', cw: 7, layers: [
    L('fill', { colors: [0] }), L('noise', { form: 'marble', scale: 4, amount: 70, colors: [1, 2, 3, 5] }), L('mirror', { mode: 'both' }),
  ] }) },
  { id: 'morse', n: 'Morse message', make: () => ({ w: 5, h: 110, stitch: 'loom', cw: 6, layers: [
    L('fill', { colors: [0] }), L('code', { text: 'I LOVE YOU', code: 'morse', colors: [5], colors2: [1] }), L('border', { colors: [2] }),
  ] }) },
  { id: 'paws', n: 'Paw prints', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 5, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:paw', gap: 3, rot: '90', align: 'alternate', colors: [1, 3, 6] }),
  ] }) },
  { id: 'mushrooms', n: 'Forest walk', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 9, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:mushroom', motif2: 'p:leaf', gap: 3, colors: [6, 2], colors2: [3, 4] }),
  ] }) },
  { id: 'cherries', n: 'Cherry pop', make: () => ({ w: 9, h: 110, stitch: 'loom', cw: 11, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:cherry', gap: 4, colors: [6], colors2: [5] }), L('border', { colors: [1], style: 'dotted' }),
  ] }) },
  { id: 'clovers', n: 'Lucky clovers', make: () => ({ w: 9, h: 115, stitch: 'loom', cw: 9, layers: [
    L('fill', { colors: [3] }), L('motifs', { motif: 'p:clover', gap: 3, colors: [2], colors2: [4] }),
  ] }) },
  { id: 'sparkle', n: 'Starlight', make: () => ({ w: 11, h: 130, stitch: 'peyote', cw: 6, layers: [
    L('fill', { colors: [0] }), L('scatter', { spacing: 4, density: 35, colors: [2] }),
    L('motifs', { motif: 'v:sparkle', size: 7, gap: 3, align: 'wave', colors: [5, 1, 7] }),
  ] }) },
  { id: 'snow', n: 'Snowfall', make: () => ({ w: 11, h: 125, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }), L('scatter', { spacing: 4, density: 30, colors: [3] }),
    L('motifs', { motif: 'p:snowflake', gap: 4, colors: [1], colors2: [3] }),
  ] }) },
  { id: 'spooky', n: 'Spooky', make: () => ({ w: 9, h: 115, stitch: 'loom', cw: 0, layers: [
    L('fill', { colors: [1] }), L('motifs', { motif: 'p:ghost', motif2: 'p:skull', gap: 3, colors: [0], colors2: [1] }),
  ] }) },
  { id: 'music', n: 'Music notes', make: () => ({ w: 7, h: 110, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('motifs', { motif: 'p:note', gap: 3, colors: [1, 2, 3, 4, 5, 6] }),
  ] }) },
  // ---- ancient & tribal (pattern language) ----
  { id: 'sampler', n: 'Sampler border', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 0, layers: [
    LS('sampler', 'ground A\nedge steps:B 2\nmargin 1\na = x(hooks):B\nb = diamond(cross):B | star8:B/A\nrepeat a gap(1) b gap(1)'),
  ] }) },
  { id: 'temple', n: 'Temple meander', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 9, layers: [
    LS('greek', 'ground A\nedge solid:B 1\nmargin 1\nrepeat meander:B*2 gap(1) star8:C/B gap(1)'),
  ] }) },
  { id: 'keycross', n: 'Keys & crosses', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 13, layers: [
    LS('keys', 'ground A\nk = key:E\nd = diamond(cross,corners):C/B/C\nrepeat k gap(1) d gap(1)'),
  ] }) },
  { id: 'arrowtri', n: 'Arrow triangles', make: () => ({ w: 9, h: 140, stitch: 'loom', cw: 13, layers: [
    LS('arrows', 'ground A\nrepeat tris(nest):C/D'),
  ] }) },
  { id: 'fireleaf', n: 'Fire leaves', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 12, layers: [
    LS('fire', 'ground A\nedge solid:B 1\nup = flame(15, h=7):B,C,D,C/E@top\ndown = flame(15, h=7)~:D,C,B,C/E@bot\nrepeat up gap(-7) down gap(1)'),
  ] }) },
  { id: 'baltic', n: 'Baltic stars', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 10, layers: [
    LS('baltic', 'ground A\nedge zigzag:B 2\ns = star8:B,D,C/A\nrepeat s gap(2) cross:D gap(2)'),
  ] }) },
  { id: 'kilim', n: 'Kilim', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 8, layers: [
    LS('kilim', 'ground A\nedge teeth:B/C 2\nm = diamond(hooks):D,B/C\nh = hourglass(nest):C/D\nrepeat m gap(1) h gap(1)'),
  ] }) },
  { id: 'andes', n: 'Andes steps', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 4, layers: [
    LS('andes', 'ground A\nedge checks:B/D 2\nrepeat stepd(nest):C,E/B gap(1)'),
  ] }) },
  { id: 'ndebele', n: 'Ndebele blocks', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 14, layers: [
    LS('ndebele', 'ground A\nedge solid:B 1\nrepeat frame(6):B/C/D gap(1) frame(4):B/E/D gap(1) frame(6):B/D/F gap(1) frame(4):B/C/E gap(1)'),
  ] }) },
  { id: 'piano', n: 'Piano keys', make: () => ({ w: 11, h: 120, stitch: 'loom', cw: 0, layers: [
    LS('any', '# two black keys, then three\nground A\nk = bar(2, 6):B@top\nrepeat k gap(2) k gap(4) k gap(2) k gap(2) k gap(4)'),
  ] }) },
  // ---- random geometry ----
  { id: 'symtiles', n: 'Mirror tiles', make: () => ({ w: 13, h: 130, stitch: 'loom', cw: 1, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'frieze', sym: 'mirror2', len: 12, density: 50, smooth: 0, colors: [1, 2, 3], seed: 7 }),
  ] }) },
  { id: 'charms', n: 'Little charms', make: () => ({ w: 11, h: 130, stitch: 'loom', cw: 5, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'sprites', sym: 'along', len: 11, density: 55, smooth: 0, vary: true, colors: [1, 2], seed: 3 }),
  ] }) },
  { id: 'maze', n: 'Maze lines', make: () => ({ w: 13, h: 130, stitch: 'loom', cw: 9, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'paths', sym: 'mirror2', len: 16, density: 55, colors: [1, 2], seed: 12 }),
  ] }) },
  { id: 'shards', n: 'Prism shards', make: () => ({ w: 12, h: 130, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'shards', sym: 'mirror2', len: 12, tsize: 4, density: 65, colors: [1, 2, 3, 4], seed: 5 }),
  ] }) },
  { id: 'targets', n: 'Rings & targets', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 18, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'rings', sym: 'mirror2', len: 15, density: 45, colors: [1, 2, 3, 4], seed: 2 }),
  ] }) },
  { id: 'starband', n: 'Star band', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 17, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'stars', sym: 'mirror2', len: 15, density: 55, colors: [3, 2, 1], seed: 4 }),
  ] }) },
  { id: 'wavy', n: 'Wavy stripes', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'waves', sym: 'none', len: 20, density: 45, colors: [1, 2, 3], seed: 3 }),
  ] }) },
  { id: 'chevrons2', n: 'Chevron stack', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 15, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'chevrons', sym: 'across', len: 16, density: 60, colors: [1, 2, 3, 4], seed: 2 }),
  ] }) },
  { id: 'argyle', n: 'Argyle', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 11, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'argyle', sym: 'mirror2', len: 18, density: 60, colors: [1, 2, 0], seed: 1 }),
  ] }) },
  { id: 'spiralband', n: 'Spirals', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 13, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'spirals', sym: 'rot', len: 15, density: 40, colors: [1, 2, 3], seed: 5 }),
  ] }) },
  { id: 'sett', n: 'Plaid sett', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 15, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'sett', sym: 'mirror2', len: 18, density: 70, colors: [1, 2, 3, 4], seed: 6 }),
  ] }) },
  { id: 'halftone', n: 'Halftone dots', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 19, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'halftone', sym: 'mirror2', len: 18, density: 60, colors: [1, 2, 3], seed: 2 }),
  ] }) },
  { id: 'carpet', n: 'Fractal carpet', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 16, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'fractal', sym: 'mirror2', len: 18, density: 60, colors: [1, 2, 3], seed: 1 }),
  ] }) },
  { id: 'fishscales', n: 'Fish scales', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 10, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'scales', sym: 'none', len: 18, density: 40, colors: [1, 2, 3], seed: 2 }),
  ] }) },
  { id: 'automaton', n: 'Rule 90 lace', make: () => ({ w: 15, h: 130, stitch: 'loom', cw: 6, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'automaton', rule: '90', len: 16, colors: [1, 2, 3], seed: 1 }),
  ] }) },
  { id: 'softglide', n: 'Glide blobs', make: () => ({ w: 11, h: 130, stitch: 'peyote', cw: 3, layers: [
    L('fill', { colors: [0] }), L('sym', { form: 'blobs', sym: 'glide', len: 14, density: 55, smooth: 1, colors: [1, 3, 4], seed: 9 }),
  ] }) },
  // ---- engines ----
  { id: 'wfcmaze', n: 'Grown maze', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 9, layers: [
    L('engine', { engine: 'wfc', sample: 'maze', n: '3', aug: 'all', colors: [0, 1], seed: 3 }),
  ] }) },
  { id: 'wfckilim', n: 'Grown kilim', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 13, layers: [
    L('engine', { engine: 'wfc', sample: 'kilim', n: '3', aug: 'all', colors: [0, 2, 4, 1], seed: 4 }),
  ] }) },
  { id: 'coral', n: 'Living coral', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 3, layers: [
    L('engine', { engine: 'rd', rd: 'coral', scale: 0.6, iters: 1500, colors: [0, 3, 1], cfield: 'bands', lsort: false, seed: 2 }),
  ] }) },
  { id: 'leopardrd', n: 'Grown spots', make: () => ({ w: 11, h: 120, stitch: 'peyote', cw: 8, layers: [
    L('engine', { engine: 'rd', rd: 'spots', scale: 0.6, iters: 1500, colors: [3, 1, 0], cfield: 'edge', lsort: false, seed: 5 }),
  ] }) },
  { id: 'truchet', n: 'Truchet arcs', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 1, layers: [
    L('engine', { engine: 'knot', knot: 'arcs', tsize: 5, thick: 1, colors: [0, 4, 7], colors2: [2], cregion: 'contrast', seed: 4 }),
  ] }) },
  { id: 'celtic', n: 'Knotwork', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 9, layers: [
    L('engine', { engine: 'knot', knot: 'knot', tsize: 6, thick: 1, colors: [0, 2], colors2: [1], cregion: 'contrast', seed: 4 }),
  ] }) },
  { id: 'marbled', n: 'Marbled paper', make: () => ({ w: 13, h: 120, stitch: 'peyote', cw: 8, layers: [
    L('engine', { engine: 'marble', marble: 'combed', drops: 30, dsize: 3.5, comb: 5, colors: [3, 0, 1, 2, 4], cregion: 'contrast', seed: 5 }),
  ] }) },
  { id: 'swirls', n: 'Marbled swirls', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 10, layers: [
    L('engine', { engine: 'marble', marble: 'swirl', drops: 40, dsize: 3, comb: 5, colors: [0, 1, 2, 3, 4], cregion: 'contrast', seed: 6 }),
  ] }) },
  { id: 'quilt', n: 'Patchwork quilt', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 11, layers: [
    L('engine', { engine: 'patch', minb: 3, fills: 'mixed', colors: [1, 2, 3, 4, 5], colors2: [0], seams: false, cregion: 'contrast', seed: 7 }),
  ] }) },
  { id: 'glassy', n: 'Stained glass', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 10, layers: [
    L('engine', { engine: 'glass', glass: 'glass', csize: 5, colors: [1, 2, 3, 4, 5], colors2: [0], cregion: 'contrast', seed: 3 }),
  ] }) },
  { id: 'topo', n: 'Contour map', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 3, layers: [
    L('engine', { engine: 'contour', contour: 'both', levels: 5, scale: 1.8, colors: [0, 2, 3, 4], colors2: [1], lsort: true, seed: 4 }),
  ] }) },
  { id: 'frosty', n: 'Hoar frost', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 9, layers: [
    L('engine', { engine: 'frost', frost: 'tree', fill: 30, colors: [0, 1, 2, 3], seed: 5 }),
  ] }) },
  { id: 'lifemaze', n: 'Life maze', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 13, layers: [
    L('engine', { engine: 'life', life: 'maze', gens: 60, fill: 40, lcol: 'age', colors: [0, 1, 2, 3], seed: 6 }),
  ] }) },
  { id: 'vines', n: 'Flowering vine', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 17, layers: [
    L('engine', { engine: 'vine', vine: 'flowering', vwave: 24, colors: [0, 1, 2, 3], seed: 2 }),
  ] }) },
  { id: 'quasi', n: 'Quasicrystal', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 18, layers: [
    L('engine', { engine: 'ripple', ripple: 'quasi5', scale: 1, colors: [0, 1, 2, 3], cfield: 'bands', lsort: true, seed: 8 }),
  ] }) },
  { id: 'rope', n: 'Twisted rope', make: () => ({ w: 11, h: 120, stitch: 'loom', cw: 15, layers: [
    L('engine', { engine: 'cords', cords: 'twist', ncords: 3, cwidth: 3, turns: 20, colors: [0, 1, 2, 3], colors2: [], seed: 1 }),
  ] }) },
  { id: 'sandpile', n: 'Sandpile mandalas', make: () => ({ w: 15, h: 120, stitch: 'loom', cw: 20, layers: [
    L('engine', { engine: 'sand', sand: 'drops', grains: 500, colors: [0, 1, 2, 3], seed: 1 }),
  ] }) },
  { id: 'hitomezashi', n: 'Hitomezashi', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 18, layers: [
    L('engine', { engine: 'sashiko', sashiko: 'diamonds', ssize: 2, colors: [0, 2], colors2: [1], cregion: 'contrast', seed: 1 }),
  ] }) },
  { id: 'labyrinth', n: 'Maze with its path', make: () => ({ w: 13, h: 120, stitch: 'loom', cw: 16, layers: [
    L('engine', { engine: 'maze', maze: 'backtrack', corr: 1, colors: [0, 1], colors2: [2], seed: 4 }),
  ] }) },
  { id: 'paintedtile', n: 'Painted tile', make: () => ({ w: 9, h: 120, stitch: 'loom', cw: 4, layers: [
    L('fill', { colors: [0] }),
    L('tilegrid', { tw: 9, th: 9, gw: 9, gh: 9, mode: 'straight', place: 'tile', g: starterTile(9, 9, 1, 3) }),
  ] }) },
];
// One ready-made design per loom-band style, written by its generator with a fixed seed.
const BAND_RECIPES = [
  ['bconfetti', 'Confetti night', 'confetti'], ['bchain', 'Diamond chain', 'chain'], ['bblossom', 'Little blossoms', 'blossom'], ['bmedallion', 'Aztec medallion', 'medallion'],
  ['bnordic', 'Snowflakes', 'nordic'], ['bplait', 'Herringbone plait', 'plait'], ['btartan', 'Tartan band', 'tartan', 7919], ['bscrolls', 'Scrolls', 'scrolls'],
  ['brainbow', 'Rainbow arrows', 'rainbow'], ['brickrack', 'Rickrack', 'rickrack'], ['brings', 'Ring chain', 'rings'], ['brosettes', 'Rosettes', 'rosettes'],
  ['bdaisies', 'Daisy chain', 'daisies'], ['bsquares', 'Squares & keys', 'squares'], ['bfeathers', 'Feather band', 'feathers'], ['bojo', "God's eyes", 'ojo'],
  ['bhoney', 'Hexagon chain', 'honeycomb'], ['bstairs', 'Staircase', 'staircase'], ['bfolk', 'Folk roses', 'folk'], ['btiny', 'Tiny loom band', 'tiny'],
];
BAND_RECIPES.forEach(([id, n, st, extra = 0], i) => RECIPES.push({ id, n, doc: () => langDoc(st, 1000 + i * 13 + extra) }));
const TAGS = {
  Motifs: ['starry', 'hearts', 'meadow', 'moons', 'goldheart', 'evileye', 'paws', 'mushrooms', 'cherries', 'clovers', 'sparkle', 'snow', 'spooky', 'music', 'candy', 'bars'],
  Geometric: ['zigzag', 'totem', 'lattice', 'chevron', 'chain', 'greek', 'aztec', 'waves', 'scales', 'honey', 'squares', 'checker', 'friendship'],
  Woven: ['houndstooth', 'tartan', 'gingham', 'herring', 'lagoon'],
  'Fades & textures': ['sunset', 'camo', 'leopard', 'dots', 'mosaic', 'ombre', 'rainbowfade', 'kaleido'],
  Words: ['name', 'morse', 'xoxo'],
  'Ancient & tribal': ['sampler', 'temple', 'keycross', 'arrowtri', 'fireleaf', 'baltic', 'kilim', 'andes', 'ndebele', 'piano'],
  Engines: ['wfcmaze', 'wfckilim', 'coral', 'leopardrd', 'truchet', 'celtic', 'marbled', 'swirls', 'quilt', 'glassy', 'topo', 'frosty', 'lifemaze', 'vines', 'quasi', 'rope', 'sandpile', 'hitomezashi', 'labyrinth', 'paintedtile'],
  'Random geometry': ['symtiles', 'charms', 'maze', 'shards', 'automaton', 'softglide', 'targets', 'starband', 'wavy', 'chevrons2', 'argyle', 'spiralband', 'sett', 'halftone', 'carpet', 'fishscales'],
  'Loom bands': BAND_RECIPES.map((r) => r[0]),
};
for (const [t, ids] of Object.entries(TAGS)) for (const id of ids) { const r = RECIPES.find((x) => x.id === id); if (r) r.tag = t; }
export const RECIPE_TAGS = Object.keys(TAGS);

export function recipeDoc(id) {
  const rc = RECIPES.find((r) => r.id === id) || RECIPES[0];
  if (rc.doc) { const d = rc.doc(); d.name = rc.n; return d; }
  const o = rc.make();
  const d = newDoc({ name: rc.n, w: o.w, h: o.h, stitch: o.stitch, bead: o.bead || 'cyl11', palette: paletteFrom(o.cw, 8), layers: o.layers });
  return d;
}

// ---------- generators ----------
// Colourways that suit each style (indices into COLORWAYS), and the band widths it is written for.
const STYLE_CW = {
  greek: [9, 1, 10], sampler: [0, 13], baltic: [10, 6], kilim: [8, 13, 4], andes: [4, 1], keys: [13], arrows: [13, 1], ndebele: [14, 23], fire: [12],
  maasai: [21], kenya: [22], ndebelehouse: [23], zulu: [24],
  confetti: [4, 5, 18, 12], chain: [1, 10, 19, 7], blossom: [17, 18, 2, 20], medallion: [13, 16, 12, 1], nordic: [10, 6, 0], plait: [10, 9, 13, 17],
  tartan: [9, 10, 12, 15], scrolls: [10, 19, 6, 17], rainbow: [4, 16, 8, 11], rickrack: [15, 20, 19, 7], rings: [19, 20, 1, 3], rosettes: [18, 15, 16],
  daisies: [18, 5, 11, 2], squares: [19, 1, 0], feathers: [16, 13, 12], ojo: [16, 4, 14], honeycomb: [10, 3, 1], staircase: [10, 3, 1, 14], folk: [15], tiny: [11, 2, 7, 3, 20],
};
const STYLE_W = { arrows: [7, 9, 11], confetti: [7, 9, 9, 11], chain: [7, 9, 9, 11], rickrack: [9, 9, 11], plait: [9, 11, 12], tartan: [12, 14, 16], staircase: [9, 10, 12], ojo: [9, 11, 13], rainbow: [9, 11, 13], tiny: [5, 5, 7] };
// pal: keep these colours instead of the style's colourway.
export function langDoc(style = 'any', seed = Math.floor(Math.random() * 1e9), pal = null) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)];
  const st = style === 'any' ? pick(Object.keys(STYLE_CW)) : style;
  const w = pick(STYLE_W[st] || [11, 13, 13, 15]);
  const cw = pick(STYLE_CW[st] || [Math.floor(R() * COLORWAYS.length)]);
  const palette = pal ? pal.map((p) => ({ ...p })) : paletteFrom(cw, 8);
  const script = writeScript(st, seed % 100000, w, palette.length);
  return newDoc({ name: STYLES[st] + ' #' + (seed % 1000), w, h: st === 'tiny' ? 100 : 120, stitch: 'loom', palette, layers: [makeLayer('lang', { style: st, script, seed: 1 + (seed % 997) })] });
}
// Many designs from one generator, for the variations grid and the collection sheet.
export function variations(kind, key, n = 12, pal = null, seed0 = Math.floor(Math.random() * 1e9)) {
  const make = kind === 'geo' ? geoDoc : kind === 'engine' ? engineDoc : langDoc;
  return Array.from({ length: n }, (_, k) => make(key, (seed0 + k * 7919) % 1e9, pal));
}
export function geoDoc(form = 'any', seed = Math.floor(Math.random() * 1e9), pal = null) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)], chance = (p) => R() < p;
  const f = form === 'any' ? pick(Object.keys(GEO_FORMS)) : form;
  const w = pick([9, 11, 11, 12, 13, 15]), cw = Math.floor(R() * COLORWAYS.length);
  const nc = f === 'paths' ? 2 : 2 + Math.floor(R() * 3);
  // the shape generators look best with symmetries that suit them, and a repeat about as long as the band is wide
  const SHAPE_SYMS = { rings: ['mirror2', 'mirror2', 'none'], stars: ['mirror2', 'none', 'rot'], waves: ['none', 'none', 'glide'], chevrons: ['across', 'none'], argyle: ['mirror2'], spirals: ['none', 'rot'], sett: ['none', 'mirror2'], halftone: ['mirror2', 'none'], fractal: ['mirror2', 'none'], scales: ['none'] };
  const shape = SHAPE_SYMS[f];
  const l = makeLayer('sym', {
    form: f, sym: pick(shape || (f === 'sprites' ? ['along', 'along', 'mirror2'] : Object.keys(SYMS).slice(0, 5))), rule: pick(Object.keys(CA_RULES)), start: chance(0.6) ? 'one' : 'random',
    len: f === 'automaton' ? pick([6, 10, 16, 24]) : shape ? Math.round(w * pick([1, 1.2, 1.5, 2])) : pick([8, 10, 12, 14, 16]), density: 40 + Math.floor(R() * 30), smooth: f === 'frieze' ? pick([0, 0, 1]) : pick([0, 1, 2]), tsize: pick([3, 4, 5]),
    cell: w >= 12 && chance(0.15) ? 2 : 1, vary: f === 'sprites' || chance(0.25), outline: f === 'sprites' && chance(0.4),
    colors: [1, 2, 3, 4, 5].slice(0, nc), colors2: [pick([6, 7])], seed: 1 + Math.floor(R() * 99999),
  });
  const layers = [L('fill', { colors: [0] }), l];
  if (chance(0.3)) layers.push(L('border', { colors: [pick([2, 3])], style: pick(['solid', 'dotted']) }));
  return newDoc({ name: GEO_FORMS[f] + ' #' + (seed % 1000), w, h: 120, stitch: R() < 0.75 ? 'loom' : 'peyote', palette: pal ? pal.map((p) => ({ ...p })) : paletteFrom(cw, 8), layers });
}

export function engineDoc(engine = 'any', seed = Math.floor(Math.random() * 1e9), pal = null) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)], chance = (p) => R() < p;
  const e = engine === 'any' ? pick(Object.keys(ENGINES)) : engine;
  const w = pick([11, 13, 13, 15]), cw = Math.floor(R() * COLORWAYS.length), sd = 1 + Math.floor(R() * 99999);
  const p = { engine: e, seed: sd };
  if (e === 'wfc') Object.assign(p, { sample: pick(Object.keys(SAMPLES)), n: pick(['3', '3', '2']), aug: pick(['mirror', 'all']), colors: [0, 1, 2, 3] });
  if (e === 'rd') Object.assign(p, { rd: pick(Object.keys(RD)), scale: pick([0.5, 0.6, 0.7, 0.8]), iters: 1500, colors: [0, 1, 2].slice(0, pick([2, 3])), cfield: pick(['bands', 'bands', 'edge', 'smooth']), lsort: true });
  if (e === 'knot') Object.assign(p, { knot: pick(['arcs', 'arcs', 'diag', 'knot', 'cross']), tsize: pick([4, 5, 6]), colors: [0, 2, 3, 4].slice(0, pick([2, 3, 4])), colors2: [1], cregion: pick(['contrast', 'contrast', 'gentle']), sym: pick(['none', 'across']) });
  if (e === 'marble') Object.assign(p, { marble: pick(Object.keys(MARBLES)), drops: 18 + Math.floor(R() * 40), dsize: pick([2.5, 3, 3.5, 4.5]), comb: pick([3, 4, 5, 7]), colors: [0, 1, 2, 3, 4].slice(0, pick([3, 4, 5])), cregion: pick(['contrast', 'contrast', 'cycle']), sym: chance(0.25) ? 'across' : 'none' });
  if (e === 'glass') Object.assign(p, { glass: pick(Object.keys(GLASS)), csize: pick([3, 4, 5, 6]), colors: [1, 2, 3, 4, 5].slice(0, pick([3, 4, 5])), colors2: [0], cregion: pick(['contrast', 'contrast', 'gentle']) });
  if (e === 'contour') Object.assign(p, { contour: pick(Object.keys(CONTOURS)), levels: pick([4, 5, 6, 8]), scale: pick([0.8, 1, 1.3]), colors: [0, 1, 2, 3, 4].slice(0, pick([3, 4, 5])), colors2: [pick([5, 6, 7])], lsort: true });
  if (e === 'frost') Object.assign(p, { frost: pick(Object.keys(FROSTS)), fill: pick([18, 22, 26, 30]), colors: [0, 1, 2, 3].slice(0, pick([2, 3, 4])) });
  if (e === 'life') Object.assign(p, { life: pick(Object.keys(LIFE)), gens: pick([20, 40, 60]), fill: pick([30, 40, 50]), lcol: chance(0.4) ? 'regions' : 'age', colors: [0, 1, 2, 3].slice(0, pick([2, 3, 4])) });
  if (e === 'vine') Object.assign(p, { vine: pick(Object.keys(VINES)), vwave: Math.round(w * (1.5 + R())), colors: [0, 1, 2, 3] });
  if (e === 'ripple') Object.assign(p, { ripple: pick(Object.keys(RIPPLES)), scale: pick([0.8, 1, 1.2]), colors: [0, 1, 2, 3].slice(0, pick([2, 3, 4])), cfield: pick(['bands', 'bands', 'edge', 'dots']), lsort: true });
  if (e === 'cords') Object.assign(p, { cords: pick(Object.keys(CORDS)), ncords: pick([2, 3, 3, 4]), cwidth: pick([2, 2, 3]), turns: pick([14, 18, 24, 30]), colors: [0, 1, 2, 3, 4], colors2: chance(0.5) ? [5] : [] });
  if (e === 'sand') Object.assign(p, { sand: pick(Object.keys(SANDS)), grains: pick([300, 600, 1000, 2000]), colors: [0, 1, 2, 3] });
  if (e === 'sashiko') Object.assign(p, { sashiko: pick(Object.keys(SASHIKO)), ssize: pick([2, 3, 3]), odds: 50, colors: [0, 2, 3].slice(0, pick([2, 2, 3])), colors2: [1], cregion: 'contrast' });
  if (e === 'maze') Object.assign(p, { maze: pick(Object.keys(MAZES)), corr: pick([1, 1, 2]), colors: [0, 1], colors2: chance(0.6) ? [2] : [] });
  if (e === 'patch') Object.assign(p, { minb: pick([2, 3, 3, 4]), fills: chance(0.6) ? 'mixed' : pick(Object.keys(FILLS)), colors: [1, 2, 3, 4, 5].slice(0, pick([3, 4, 5])), colors2: [0], seams: chance(0.3), cregion: pick(['contrast', 'contrast', 'gentle']), sym: chance(0.3) ? 'across' : 'none' });
  return newDoc({ name: ENGINES[e] + ' #' + (seed % 1000), w, h: 120, stitch: R() < 0.75 ? 'loom' : 'peyote', palette: pal ? pal.map((p) => ({ ...p })) : paletteFrom(cw, 8), layers: [makeLayer('engine', p)] });
}

// ---------- surprise designs ----------
export function surpriseDoc(seed = Math.floor(Math.random() * 1e9)) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)], chance = (p) => R() < p;
  const kind = R();
  if (kind < 0.14) { const d = langDoc('any', seed); d.name = 'Surprise #' + (seed % 10000); return d; }
  if (kind < 0.26) { const d = geoDoc('any', seed); d.name = 'Surprise #' + (seed % 10000); return d; }
  if (kind < 0.38) { const d = engineDoc('any', seed); d.name = 'Surprise #' + (seed % 10000); return d; }
  const w = pick([5, 7, 7, 9, 9, 9, 11, 12, 15]);
  const stitch = R() < 0.62 ? 'loom' : R() < 0.75 ? 'peyote' : 'brick';
  const h = Math.round(((165 + R() * 30) / (BEADS.cyl11.D)) / 5) * 5;
  const cwI = Math.floor(R() * COLORWAYS.length);
  const layers = [];
  const ground = pick(['fill', 'fill', 'fill', 'split', 'stripes', 'gradient']);
  let split = false;
  if (ground === 'split') { split = true; layers.push(L('split', { colors: [0, 1], pos: 25 + Math.floor(R() * 50), edge: pick(['straight', 'zigzag', 'steps', 'wave', 'diagonal']), amp: 2 + Math.floor(R() * 8), fade: chance(0.35) ? 10 + Math.floor(R() * 40) : 0 })); }
  else if (ground === 'stripes') { layers.push(L('fill', { colors: [0] })); layers.push(L('stripes', { widths: pick(['1', '2', '2,1', '3,1']), gap: 1 + Math.floor(R() * 6), random: chance(0.5) ? 60 : 0, colors: [3, 2].slice(0, 1 + Math.floor(R() * 2)) })); }
  else if (ground === 'gradient') { split = false; layers.push(L('gradient', { dir: pick(['along', 'along', 'centre']), cycles: 1 + Math.floor(R() * 2), soft: 40 + Math.floor(R() * 50), colors: [0, 3, 0].slice(0, 2 + Math.floor(R() * 2)) })); }
  else layers.push(L('fill', { colors: [0] }));
  const main = pick(['motifs', 'motifs', 'motifs', 'geo', 'geo', 'noise', 'scatter', 'text', 'weave', 'tile']);
  const accents = [2, 3, 4, 5, 6, 7];
  if (main === 'motifs') {
    const vec = chance(0.55);
    const motif = vec ? 'v:' + pick(Object.keys(VEC)) : 'p:' + pick(Object.keys(PIX).filter((k) => PIX[k].b.length <= w && PIX[k].b[0].length > 1));
    const size = Math.max(3, w - pick([0, 2, 2, 4]));
    const many = chance(0.4);
    layers.push(L('motifs', {
      motif, motif2: chance(0.3) ? 'p:' + pick(['dot', 'pair', 'flower-3', 'ring-3']) : 'none', size, style: pick(['fill', 'fill', 'outline', 'twotone', 'nested', 'halo']),
      thick: 1, gap: Math.floor(R() * 5), colorMode: split ? 'contrast' : many ? 'cycle' : 'cycle', colors: split ? [0, 1] : many ? [1, ...accents.slice(0, 2 + Math.floor(R() * 3))] : [1],
      colors2: [pick(accents)], align: pick(['center', 'center', 'center', 'alternate', 'wave']),
    }));
  } else if (main === 'geo') {
    const form = pick(['zigzag', 'wave', 'chevron', 'diagonal', 'diamonds', 'lattice', 'checker', 'triangles', 'squares', 'rings', 'scales', 'honeycomb']);
    layers.push(L('geo', { form, period: 6 + Math.floor(R() * 16), amp: 2 + Math.floor(R() * 5), band: pick([1, 1, 1.5, 2, 3]), across: 1 + Math.floor(R() * 2), colors: [1, -1, pick(accents), -1].slice(0, 2 + Math.floor(R() * 3)) }));
  } else if (main === 'noise') {
    layers.push(L('noise', { form: pick(['camo', 'leopard', 'marble', 'speckle', 'mosaic']), scale: 3 + R() * 5, amount: 40 + Math.floor(R() * 45), colors: [1, pick(accents), pick(accents)].slice(0, 1 + Math.floor(R() * 3)) }));
  } else if (main === 'weave') {
    layers.push(L('weave', { form: pick(['houndstooth', 'plaid', 'gingham', 'herringbone', 'basket', 'twill']), size: 1 + Math.floor(R() * 2), colors: [1, pick(accents), 0].slice(0, 2 + Math.floor(R() * 2)) }));
  } else if (main === 'tile') {
    const t = pick(Object.keys(TILES));
    layers.push(L('tile', { tile: t, place: TILES[t].b.length * 2 <= w ? pick(['centre', 'edges', 'repeat']) : 'centre', drop: chance(0.5), colors: [1], colors2: [pick(accents)] }));
  } else if (main === 'scatter') {
    layers.push(L('scatter', { shape: pick(['dot', 'plus', 'pair', 'x']), spacing: 2 + Math.floor(R() * 4), density: 50 + Math.floor(R() * 50), colors: [1, pick(accents)] }));
  } else {
    layers.push(L('text', { text: pick(['LOVE', 'HOPE', 'DREAM', 'JOY', 'BE KIND', 'HELLO', '♥ ♥ ♥']), repeat: true, gap: 8, colors: [1] }));
  }
  if (chance(0.15)) layers.push(L('mirror', { mode: pick(['along', 'both', 'turn']) }));
  if (chance(0.4)) layers.push(L('border', { colors: [pick(accents)], style: pick(['solid', 'dotted', 'dashed', 'ticks']), inset: chance(0.3) ? 1 : 0 }));
  return newDoc({ name: 'Surprise #' + (seed % 10000), w, h, stitch, palette: paletteFrom(cwI, 8), layers });
}
