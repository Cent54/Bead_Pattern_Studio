// core.js: bead types, colourways, document model, grid geometry, encoding, randomness.

export const BEADS = {
  cyl11: { name: 'Cylinder 11/0', D: 1.6, L: 1.3, perGram: 200, shape: 'cyl' },
  cyl10: { name: 'Cylinder 10/0', D: 2.2, L: 1.7, perGram: 108, shape: 'cyl' },
  seed15: { name: 'Seed 15/0', D: 1.5, L: 1.0, perGram: 250, shape: 'seed' },
  seed11: { name: 'Seed 11/0', D: 2.0, L: 1.4, perGram: 110, shape: 'seed' },
  seed8: { name: 'Seed 8/0', D: 3.0, L: 2.2, perGram: 36, shape: 'seed' },
};

export const STITCHES = {
  loom: 'Loom / square stitch',
  peyote: 'Peyote (offset columns)',
  brick: 'Brick (offset rows)',
};

export const FINISHES = { glossy: 'Glossy', matte: 'Matte', metallic: 'Metallic', pearl: 'Pearl', glass: 'Transparent' };

const P = (c, n, f = 'glossy') => ({ c, n, f });

// Colourways keep colour roles in order: 0 ground, 1 main, 2 accent, 3+ extras.
export const COLORWAYS = [
  { n: 'Ink & snow', c: [P('#f3f2ee', 'Opaque white'), P('#17171a', 'Opaque black'), P('#b4b8bd', 'Silver', 'metallic'), P('#5d6066', 'Gunmetal', 'metallic'), P('#d8d3c7', 'Bone', 'matte'), P('#8b8d91', 'Grey'), P('#2c2c30', 'Matte black', 'matte'), P('#ffffff', 'Chalk', 'matte')] },
  { n: 'Desert night', c: [P('#151515', 'Matte black', 'matte'), P('#3cc4b4', 'Turquoise'), P('#c9a254', 'Gold', 'metallic'), P('#ece4d2', 'Ivory'), P('#1d6e72', 'Deep teal'), P('#9a6a3a', 'Bronze', 'metallic'), P('#d9573b', 'Coral'), P('#6e7b7c', 'Slate', 'matte')] },
  { n: 'Rose cuff', c: [P('#f4efef', 'Pearl white', 'pearl'), P('#7b2a43', 'Burgundy'), P('#e7b3c0', 'Blush'), P('#b9aeb3', 'Silver lilac', 'metallic'), P('#c25d7b', 'Rose'), P('#3d1f2a', 'Plum black', 'matte'), P('#f7d9df', 'Petal', 'matte'), P('#8f6a77', 'Mauve', 'matte')] },
  { n: 'Lagoon', c: [P('#f5f6f4', 'Opaque white'), P('#14a39f', 'Teal'), P('#b8bcc0', 'Silver', 'metallic'), P('#8ad6cf', 'Aqua'), P('#0b5d63', 'Deep sea'), P('#e6f2ef', 'Mint white', 'matte'), P('#2d7f9b', 'Lake blue'), P('#7c8a8d', 'Pewter', 'metallic')] },
  { n: 'Rainbow', c: [P('#141414', 'Opaque black'), P('#e63946', 'Red'), P('#f3802a', 'Orange'), P('#ffd23f', 'Yellow'), P('#2dbf6f', 'Green'), P('#3a86ff', 'Blue'), P('#9b5de5', 'Violet'), P('#f6f6f2', 'White')] },
  { n: 'Meadow', c: [P('#161616', 'Opaque black'), P('#ffd23f', 'Sun yellow'), P('#2b9be3', 'Sky blue'), P('#f4f4ef', 'White'), P('#e0453a', 'Poppy red'), P('#6a9e4f', 'Leaf green', 'matte'), P('#f29ac0', 'Pink'), P('#8c5a3c', 'Bark', 'matte')] },
  { n: 'Moonlight', c: [P('#262b40', 'Midnight iris', 'pearl'), P('#f2efe6', 'Moon white', 'pearl'), P('#7f86a3', 'Dusk', 'metallic'), P('#c9c3b3', 'Ash', 'matte'), P('#3f4766', 'Slate blue'), P('#e6c46a', 'Starlight gold', 'metallic'), P('#11131c', 'Night', 'matte'), P('#a8b4d6', 'Haze')] },
  { n: 'Lavender', c: [P('#f7f3f8', 'Opaque white'), P('#8a5aa6', 'Amethyst'), P('#cfb2de', 'Lilac'), P('#2a2130', 'Aubergine', 'matte'), P('#b6afbb', 'Silver', 'metallic'), P('#5e3b73', 'Grape'), P('#e9dcef', 'Mist', 'matte'), P('#9e8aa8', 'Heather', 'matte')] },
  { n: 'Sunset', c: [P('#2a1c2b', 'Plum'), P('#f26b38', 'Tangerine'), P('#fbb13c', 'Marigold'), P('#f7e8d0', 'Cream', 'matte'), P('#c3423f', 'Brick red'), P('#d4a373', 'Sand', 'matte'), P('#8e3b5f', 'Berry'), P('#f4d58d', 'Butter')] },
  { n: 'Forest & gold', c: [P('#1d2a22', 'Pine', 'matte'), P('#d1a94f', 'Gold', 'metallic'), P('#7fb069', 'Fern'), P('#ece7d9', 'Linen', 'matte'), P('#3e6b48', 'Moss'), P('#8c5e3c', 'Walnut', 'matte'), P('#c95d43', 'Rust'), P('#a3b9a5', 'Sage', 'matte')] },
  { n: 'Ocean blues', c: [P('#0f2340', 'Navy'), P('#f2f4f7', 'White'), P('#3f88c5', 'Cobalt'), P('#9ad1e6', 'Sky'), P('#c0c6cc', 'Silver', 'metallic'), P('#1b4f72', 'Denim', 'matte'), P('#5fbfb9', 'Seafoam'), P('#e0b04f', 'Gold', 'metallic')] },
  { n: 'Candy', c: [P('#fff7fb', 'White'), P('#ff5d8f', 'Bubblegum'), P('#7bdff2', 'Ice blue'), P('#ffd166', 'Lemon'), P('#b388eb', 'Lavender'), P('#06d6a0', 'Mint'), P('#ef476f', 'Cherry'), P('#2b2d42', 'Ink', 'matte')] },
  { n: 'Embers', c: [P('#121212', 'Opaque black'), P('#e2361f', 'Flame red'), P('#f36a1d', 'Orange'), P('#f7a21b', 'Amber'), P('#f4d23a', 'Yellow'), P('#8f1d14', 'Deep red', 'matte'), P('#c99a3c', 'Gold', 'metallic'), P('#f2ede4', 'Cream')] },
  { n: 'Terracotta & gold', c: [P('#151313', 'Matte black', 'matte'), P('#f1ece4', 'Chalk white'), P('#c0503d', 'Terracotta'), P('#7e2a24', 'Oxblood', 'matte'), P('#d9a777', 'Rose gold', 'metallic'), P('#e58a6a', 'Coral'), P('#b8873b', 'Antique gold', 'metallic'), P('#5a4a42', 'Umber', 'matte')] },
  { n: 'Bright blocks', c: [P('#f6f4ee', 'Opaque white'), P('#151515', 'Opaque black'), P('#e23b2e', 'Red'), P('#f5c518', 'Yellow'), P('#1f6fd1', 'Royal blue'), P('#2d9b4e', 'Green'), P('#8e3fb0', 'Purple'), P('#f08a24', 'Orange')] },
  { n: 'Folk red', c: [P('#f4f1ea', 'Opaque white'), P('#c8102e', 'Red'), P('#1a1a1a', 'Opaque black'), P('#c9a227', 'Gold', 'metallic'), P('#8a1c2b', 'Deep red'), P('#e98a9a', 'Rose pink'), P('#2f5d3a', 'Forest green'), P('#f2c14e', 'Yellow')] },
  { n: 'Trade beads', c: [P('#f2efe6', 'Chalk white'), P('#d62828', 'Red'), P('#f77f00', 'Orange'), P('#fcbf49', 'Yellow'), P('#1d1d1d', 'Opaque black'), P('#2ec4b6', 'Turquoise'), P('#1d4e89', 'Cobalt'), P('#8d5524', 'Brown', 'matte')] },
  { n: 'Black & gold', c: [P('#111111', 'Opaque black'), P('#d4af37', 'Gold', 'metallic'), P('#a08c7a', 'Taupe', 'matte'), P('#f5f3ee', 'Opaque white'), P('#9a9a9a', 'Silver', 'metallic'), P('#5a4636', 'Bronze', 'metallic'), P('#e8d9b5', 'Champagne', 'pearl'), P('#3a3a3a', 'Charcoal', 'matte')] },
  { n: 'Violet night', c: [P('#141014', 'Matte black', 'matte'), P('#c04fc0', 'Orchid'), P('#8e1f4f', 'Wine'), P('#e07ad0', 'Pink'), P('#4b4b4b', 'Grey', 'matte'), P('#6a2c91', 'Purple'), P('#ff9ec7', 'Light pink'), P('#d4af37', 'Gold', 'metallic')] },
  { n: 'Teal & gold', c: [P('#7fd6cc', 'Aqua'), P('#151515', 'Opaque black'), P('#e8cf6a', 'Gold', 'metallic'), P('#ffffff', 'White'), P('#2a8a80', 'Teal'), P('#c0392b', 'Red'), P('#f4a259', 'Peach'), P('#3d5a80', 'Blue')] },
  { n: 'Lilac & fern', c: [P('#f6f2f7', 'Opaque white'), P('#b48ad6', 'Lilac'), P('#1f6b4f', 'Fern green'), P('#c9a227', 'Gold', 'metallic'), P('#e7d8f2', 'Pale lilac', 'pearl'), P('#7d4fa5', 'Purple'), P('#9ccf9a', 'Mint'), P('#5c4033', 'Brown', 'matte')] },
  { n: 'Maasai', c: [P('#f4f1ea', 'Opaque white'), P('#c62026', 'Red'), P('#1f4e9c', 'Royal blue'), P('#1f7a3e', 'Green'), P('#e8771e', 'Orange'), P('#f2c230', 'Yellow'), P('#151515', 'Black'), P('#5fb3e6', 'Sky blue')] },
  { n: 'Kenya flag', c: [P('#f7f7f4', 'White'), P('#141414', 'Black'), P('#b5121b', 'Flag red'), P('#006b2d', 'Flag green'), P('#7a0a0a', 'Dark red'), P('#3c9a4c', 'Leaf green'), P('#c9c9c4', 'Silver', 'metallic'), P('#efe6d2', 'Cream')] },
  { n: 'Ndebele brights', c: [P('#f6f4ee', 'Opaque white'), P('#121212', 'Black'), P('#d7262e', 'Red'), P('#f6c719', 'Yellow'), P('#1d5fb8', 'Blue'), P('#2a8c4a', 'Green'), P('#e05b9c', 'Pink'), P('#6cc3e8', 'Light blue')] },
  { n: 'Zulu love letter', c: [P('#f5f3ee', 'White'), P('#151515', 'Black'), P('#c81e2b', 'Red'), P('#1e55a5', 'Blue'), P('#f0c419', 'Yellow'), P('#2e8b46', 'Green'), P('#e7779f', 'Pink'), P('#6e3b23', 'Brown', 'matte')] },
];

export const clone = (o) => JSON.parse(JSON.stringify(o));
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function paletteFrom(cwIndex, count = 8) {
  const cw = COLORWAYS[cwIndex] || COLORWAYS[0];
  return Array.from({ length: count }, (_, i) => ({ ...cw.c[i % cw.c.length] }));
}

export function newDoc(o = {}) {
  const d = {
    v: 1, name: 'Untitled bracelet', w: 9, h: 120, stitch: 'loom', bead: 'cyl11',
    palette: paletteFrom(0, 6), layers: [], custom: [], repeat: 0, ...o,
  };
  d.over = new Int8Array(d.w * d.h).fill(-1);
  return d;
}

// ---------- geometry: cell positions in millimetres ----------
// x runs across the band's width (column c), y runs along its length (row r).
export function geom(doc) {
  const b = BEADS[doc.bead] || BEADS.cyl11;
  const brick = doc.stitch === 'brick', pey = doc.stitch === 'peyote';
  const cw = brick ? b.D : b.L, ch = brick ? b.L : b.D;
  const W = doc.w, H = doc.h;
  const G = {
    cw, ch, W, H, pey, brick, bead: b, n: W * H,
    width: W * cw + (brick && H > 1 ? cw / 2 : 0),
    length: H * ch + (pey && W > 1 ? ch / 2 : 0),
  };
  G.x0 = (c, r) => c * cw + (brick && (r & 1) ? cw / 2 : 0);
  G.y0 = (c, r) => r * ch + (pey && (c & 1) ? ch / 2 : 0);
  G.hit = (x, y) => {
    let c, r;
    if (brick) { r = Math.floor(y / ch); c = Math.floor((x - (r & 1 ? cw / 2 : 0)) / cw); }
    else if (pey) { c = Math.floor(x / cw); r = Math.floor((y - (c & 1 ? ch / 2 : 0)) / ch); }
    else { c = Math.floor(x / cw); r = Math.floor(y / ch); }
    return c >= 0 && c < W && r >= 0 && r < H ? r * W + c : -1;
  };
  G.nb = (i) => {
    const c = i % W, r = (i / W) | 0, out = [];
    const add = (cc, rr) => { if (cc >= 0 && cc < W && rr >= 0 && rr < H) out.push(rr * W + cc); };
    if (brick) {
      add(c - 1, r); add(c + 1, r);
      const d = r & 1 ? 0 : -1;
      for (const rr of [r - 1, r + 1]) { add(c + d, rr); add(c + d + 1, rr); }
    } else {
      add(c, r - 1); add(c, r + 1);
      if (pey) { const d = c & 1 ? 0 : -1; for (const cc of [c - 1, c + 1]) { add(cc, r + d); add(cc, r + d + 1); } }
      else { add(c - 1, r); add(c + 1, r); }
    }
    return out;
  };
  return G;
}

// Stitching order: loom rows; peyote passes (rows 1 & 2 strung together); brick rows.
export function passes(doc) {
  const W = doc.w, H = doc.h, out = [];
  if (doc.stitch === 'peyote') {
    const first = [];
    for (let c = 0; c < W; c++) first.push(c);
    out.push({ label: 'Rows 1 & 2', dir: 1, cells: first });
    for (let p = 2; p < H * 2; p++) {
      const q = p & 1, r = p >> 1, cells = [];
      for (let c = q; c < W; c += 2) cells.push(r * W + c);
      const dir = p % 2 === 0 ? -1 : 1;
      if (dir < 0) cells.reverse();
      out.push({ label: 'Row ' + (p + 1), dir, cells });
    }
  } else {
    for (let r = 0; r < H; r++) {
      const cells = [];
      for (let c = 0; c < W; c++) cells.push(r * W + c);
      const dir = doc.stitch === 'brick' && r % 2 ? -1 : 1;
      if (dir < 0) cells.reverse();
      out.push({ label: 'Row ' + (r + 1), dir, cells });
    }
  }
  return out;
}

// ---------- randomness ----------
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash2(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1103515245)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, s, oct = 3) {
  let sum = 0, amp = 0.5, f = 1, n = 0;
  for (let k = 0; k < oct; k++) { sum += amp * vnoise(x * f, y * f, s + k * 101); n += amp; amp *= 0.5; f *= 2; }
  return sum / n;
}
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// ---------- colour helpers ----------
export function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbHex(r, g, b) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
export function luma(h) { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
export function rgbLab([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const R = f(r), G = f(g), B = f(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const g3 = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = g3(x); y = g3(y); z = g3(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function hueShift(hex, deg) {
  let [r, g, b] = hexRgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  h = (((h + deg / 360) % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const t2 = (t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return s === 0 ? rgbHex(l * 255, l * 255, l * 255) : rgbHex(t2(h + 1 / 3) * 255, t2(h) * 255, t2(h - 1 / 3) * 255);
}

// ---------- encoding ----------
export function rleEnc(arr) {
  const out = [];
  for (let i = 0; i < arr.length;) {
    const v = arr[i];
    let j = i + 1;
    while (j < arr.length && arr[j] === v) j++;
    out.push(v, j - i);
    i = j;
  }
  return out;
}
export function rleDec(list, n, Type = Int8Array, fill = -1) {
  const a = new Type(n).fill(fill);
  if (!Array.isArray(list)) return a;
  let p = 0;
  for (let k = 0; k + 1 < list.length && p < n; k += 2) {
    const v = list[k], len = list[k + 1];
    a.fill(v, p, Math.min(n, p + len));
    p += len;
  }
  return a;
}

export function serialize(doc) {
  const o = { ...doc, over: rleEnc(doc.over) };
  o.layers = doc.layers.map((l) => (l.type === 'raster' ? { ...l, data: rleEnc(l.data) } : l));
  return JSON.stringify(o);
}
export function deserialize(json) {
  const o = typeof json === 'string' ? JSON.parse(json) : json;
  if (!o || !o.w || !o.h || !Array.isArray(o.palette)) throw new Error('Not a bead pattern file');
  const d = newDoc({ ...o, over: undefined });
  d.w = clamp(o.w | 0, 1, 120); d.h = clamp(o.h | 0, 1, 1500);
  if (!BEADS[d.bead]) d.bead = 'cyl11';
  if (!STITCHES[d.stitch]) d.stitch = 'loom';
  d.palette = o.palette.slice(0, 32).map((p) => ({ c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#888888', n: String(p.n || 'Colour').slice(0, 40), f: FINISHES[p.f] ? p.f : 'glossy' }));
  d.over = rleDec(o.over, d.w * d.h, Int8Array, -1);
  d.layers = (o.layers || []).map((l) => (l.type === 'raster' ? { ...l, data: rleDec(l.data, (l.rw | 0) * (l.rh | 0), Uint8Array, 0) } : l));
  d.custom = Array.isArray(o.custom) ? o.custom : [];
  return d;
}

// Share codes: deflate + base64 where the browser supports it.
export async function toCode(doc) {
  const bytes = new TextEncoder().encode(serialize(doc));
  if (typeof CompressionStream === 'function') {
    const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const buf = new Uint8Array(await new Response(s).arrayBuffer());
    return 'BEADS1:' + b64(buf);
  }
  return 'BEADS0:' + b64(bytes);
}
export async function fromCode(code) {
  code = code.trim();
  const m = /^BEADS([01]):([A-Za-z0-9+/=_-]+)$/.exec(code.replace(/\s+/g, ''));
  if (!m) return deserialize(code);
  let bytes = unb64(m[2]);
  if (m[1] === '1') {
    const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(s).arrayBuffer());
  }
  return deserialize(new TextDecoder().decode(bytes));
}
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
