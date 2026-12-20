// extras.js: name bracelets, flags and team colours, hidden messages (and reading them back), the join check,
// the size calculator, colour rules for African beadwork traditions, and the shopping list maths.
import { BEADS, COLORWAYS, newDoc, paletteFrom, rng, geom } from './core.js';
import { makeLayer, RECIPES, RECIPE_TAGS, renderLayers } from './gen.js';
import { hexToLab, deltaE } from './color.js';

const P = (c, n, f = 'glossy') => ({ c, n, f });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LETTERS = 'ABCDEFGH';

// ---------- flags, club and school colours ----------
// bands: [colour index, weight] from one edge of the band to the other; across: the stripes run across the band instead.
export const FLAGS = [
  { id: 'kenya', n: 'Kenya', cols: [['#141414', 'Black'], ['#f7f7f4', 'White'], ['#b5121b', 'Red'], ['#006b2d', 'Green']], bands: [[0, 6], [1, 1], [2, 6], [1, 1], [3, 6]], emblem: 'shield:A/B/C' },
  { id: 'uganda', n: 'Uganda', cols: [['#141414', 'Black'], ['#fcdc04', 'Yellow'], ['#d90000', 'Red'], ['#f7f7f4', 'White']], bands: [[0, 1], [1, 1], [2, 1], [0, 1], [1, 1], [2, 1]] },
  { id: 'tanzania', n: 'Tanzania', cols: [['#1eb53a', 'Green'], ['#fcd116', 'Yellow'], ['#141414', 'Black'], ['#00a3dd', 'Blue']], bands: [[0, 4], [1, 1], [2, 4], [1, 1], [3, 4]] },
  { id: 'rwanda', n: 'Rwanda', cols: [['#00a1de', 'Blue'], ['#fad201', 'Yellow'], ['#20603d', 'Green'], ['#e5be01', 'Gold']], bands: [[0, 2], [1, 1], [2, 1]], emblem: 'sun:D' },
  { id: 'ethiopia', n: 'Ethiopia', cols: [['#078930', 'Green'], ['#fcdd09', 'Yellow'], ['#da121a', 'Red'], ['#0f47af', 'Blue']], bands: [[0, 1], [1, 1], [2, 1]], emblem: 'star8:D' },
  { id: 'southafrica', n: 'South Africa', cols: [['#e03c31', 'Red'], ['#f7f7f4', 'White'], ['#007749', 'Green'], ['#001489', 'Blue'], ['#ffb81c', 'Gold'], ['#141414', 'Black']], bands: [[0, 3], [1, 1], [2, 2], [4, 1], [5, 1], [4, 1], [2, 2], [1, 1], [3, 3]] },
  { id: 'ghana', n: 'Ghana', cols: [['#ce1126', 'Red'], ['#fcd116', 'Gold'], ['#006b3f', 'Green'], ['#141414', 'Black']], bands: [[0, 1], [1, 1], [2, 1]], emblem: 'star8:D' },
  { id: 'nigeria', n: 'Nigeria', cols: [['#008751', 'Green'], ['#f7f7f4', 'White']], bands: [[0, 1], [1, 1], [0, 1]], across: true },
  { id: 'southsudan', n: 'South Sudan', cols: [['#141414', 'Black'], ['#f7f7f4', 'White'], ['#da121a', 'Red'], ['#078930', 'Green'], ['#0f47af', 'Blue'], ['#fcdd09', 'Yellow']], bands: [[0, 5], [1, 1], [2, 5], [1, 1], [3, 5]], emblem: 'star8:F' },
  { id: 'jamaica', n: 'Jamaica', cols: [['#009b3a', 'Green'], ['#fed100', 'Gold'], ['#141414', 'Black']], bands: [[0, 3], [1, 1], [2, 3], [1, 1], [0, 3]] },
];
// plain colour pairs and threes, named by their colours so any club or school can use them
const team = (g, n, cols) => ({ g, n, cols });
export const TEAMS = [
  team('Club colours', 'Green & white', [['#0b6b3a', 'Green'], ['#f7f7f4', 'White'], ['#141414', 'Black']]),
  team('Club colours', 'Blue & white', [['#1e4fa3', 'Blue'], ['#f7f7f4', 'White'], ['#0b1f4a', 'Navy']]),
  team('Club colours', 'Red & white', [['#c8102e', 'Red'], ['#f7f7f4', 'White'], ['#141414', 'Black']]),
  team('Club colours', 'Black & white stripes', [['#141414', 'Black'], ['#f7f7f4', 'White'], ['#9a9a9a', 'Grey']]),
  team('Club colours', 'Claret & sky blue', [['#7a263a', 'Claret'], ['#8fc7e8', 'Sky blue'], ['#f7f7f4', 'White']]),
  team('Club colours', 'Red & black', [['#c8102e', 'Red'], ['#141414', 'Black'], ['#f7f7f4', 'White']]),
  team('Club colours', 'Yellow & green', [['#f5d000', 'Yellow'], ['#0b6b3a', 'Green'], ['#f7f7f4', 'White']]),
  team('Club colours', 'Orange & black', [['#f07c00', 'Orange'], ['#141414', 'Black'], ['#f7f7f4', 'White']]),
  team('School colours', 'Maroon & gold', [['#6d1a2a', 'Maroon'], ['#d4a92a', 'Gold'], ['#f7f7f4', 'White']]),
  team('School colours', 'Navy & sky blue', [['#14264f', 'Navy'], ['#8fc7e8', 'Sky blue'], ['#f7f7f4', 'White']]),
  team('School colours', 'Bottle green & yellow', [['#0a4d2c', 'Bottle green'], ['#f5d000', 'Yellow'], ['#f7f7f4', 'White']]),
  team('School colours', 'Purple & white', [['#5b2a86', 'Purple'], ['#f7f7f4', 'White'], ['#c9b3e0', 'Lilac']]),
  team('School colours', 'Red & grey', [['#b0182f', 'Red'], ['#8a8d91', 'Grey'], ['#f7f7f4', 'White']]),
  team('School colours', 'Brown & cream', [['#5c3a21', 'Brown'], ['#efe3c8', 'Cream'], ['#c9a227', 'Gold']]),
  team('School colours', 'Royal blue & gold', [['#1d3fa8', 'Royal blue'], ['#d4a92a', 'Gold'], ['#f7f7f4', 'White']]),
  team('School colours', 'Black & red', [['#141414', 'Black'], ['#c8102e', 'Red'], ['#d9d9d9', 'Silver']]),
];
// A full 8-colour palette that starts with these colours and is padded with neutrals.
export function paletteOf(cols) {
  const pad = [['#f7f7f4', 'White'], ['#141414', 'Black'], ['#9a9a9a', 'Grey'], ['#c9a227', 'Gold'], ['#efe6d2', 'Cream'], ['#5d6066', 'Gunmetal'], ['#d8d3c7', 'Bone'], ['#7a0a0a', 'Dark red']];
  const out = cols.map(([c, n]) => P(c, n));
  for (const [c, n] of pad) { if (out.length >= 8) break; if (!out.some((p) => deltaE(hexToLab(p.c), hexToLab(c)) < 8)) out.push(P(c, n)); }
  return out.slice(0, 8);
}

// Flag band: the flag's stripes along the band, the emblem repeated down the middle stripe.
export function flagDoc(id, w = 13, h = 120) {
  const f = FLAGS.find((x) => x.id === id) || FLAGS[0], palette = paletteOf(f.cols);
  const tot = f.bands.reduce((a, b) => a + b[1], 0), layers = [];
  if (f.across) {
    // stripes across: a block of each colour in turn, the length of the band width
    const seq = f.bands.flatMap(([k, wt]) => Array(Math.max(1, Math.round((wt / tot) * w * 1.5))).fill(k));
    layers.push(makeLayer('raster', { rw: w, rh: seq.length, tile: true, data: Array.from({ length: w * seq.length }, (_, i) => seq[Math.floor(i / w)]) }));
  } else {
    // share the width out by weight, largest remainders first, so every band keeps at least one bead
    const raw = f.bands.map(([, wt]) => (wt / tot) * w), n = raw.map((x) => Math.max(1, Math.floor(x)));
    let left = w - n.reduce((a, b) => a + b, 0);
    const order = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0; left > 0; k = (k + 1) % order.length, left--) n[order[k][1]]++;
    while (n.reduce((a, b) => a + b, 0) > w) { const i = n.indexOf(Math.max(...n)); n[i]--; }
    const row = f.bands.flatMap(([k], i) => Array(n[i]).fill(k));
    layers.push(makeLayer('raster', { rw: w, rh: 1, tile: true, data: row }));
  }
  if (f.emblem && w >= 9) layers.push(makeLayer('lang', { style: 'any', seed: 1, script: `# ${f.n}: the emblem, repeated\nrepeat ${f.emblem} gap(${Math.round(w * 0.9)})` }));
  return newDoc({ name: f.n + ' flag band', w, h, stitch: 'loom', palette, layers });
}
// Team band in the given colours: hoops, stripes, chevrons or checks, with an optional name.
export const TEAM_LAYOUTS = { hoops: 'Hoops (stripes across)', stripes: 'Stripes along', chevrons: 'Chevrons', checks: 'Checks', diamonds: 'Diamonds' };
export function teamDoc(cols, layout = 'hoops', name = '', w = 11, h = 120) {
  const palette = paletteOf(cols), n = Math.min(3, cols.length);
  const k = (i) => LETTERS[i % n];
  const body = {
    hoops: `repeat bar(4):${k(0)} bar(4):${k(1)}${n > 2 ? ` bar(1):${k(2)}` : ''}`,
    stripes: `ground ${k(0)}\nedge solid:${k(1)} 2${n > 2 ? `\nedge solid:${k(2)} 1` : ''}`,
    chevrons: `ground ${k(1)}\nrepeat chev:${k(0)} gap(1)`,
    checks: `repeat checks(6, 2):${k(0)}/${k(1)}`,
    diamonds: `ground ${k(1)}\nedge solid:${k(0)} 1\nrepeat diamond(solid):${k(0)} gap(1)${n > 2 ? ` diamond(dot):${k(0)}/${k(2)} gap(1)` : ''}`,
  }[layout] || '';
  const layers = [makeLayer('lang', { style: 'any', seed: 1, script: `# Team colours: ${cols.map((c) => c[1]).join(', ')}\n${body}` })];
  if (name.trim()) layers.push(makeLayer('text', { text: name.trim().toUpperCase(), colors: [n > 2 ? 2 : 1], colors2: [0], font: 'auto', start: 50 }));
  return newDoc({ name: (name.trim() || cols.map((c) => c[1]).join(' & ')) + ' band', w, h, stitch: 'loom', palette, layers });
}

// ---------- name bracelets ----------
export const NAME_STYLES = { hearts: 'Name with hearts', stars: 'Name with stars and a border', classic: 'Name on plain', repeat: 'Name all the way round', stacked: 'Letters down the band', kenyan: 'Name in Kenyan colours', maasai: 'Name between Maasai blocks' };
// The palette letters a design needs: A ground, B border, C letters, D decoration.
export function nameDoc(name, style = 'hearts', seed = Math.floor(Math.random() * 1e9), pal = null) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)];
  const txt = String(name || 'NAME').toUpperCase().replace(/[^A-Z0-9 !?&+.'-]/g, '').trim().slice(0, 24) || 'NAME';
  if (style === 'any') style = pick(Object.keys(NAME_STYLES));
  const stacked = style === 'stacked', w = stacked ? pick([7, 9]) : pick([9, 11, 11, 13]);
  const cwPick = { kenyan: [22], maasai: [21] }[style] || [0, 1, 2, 3, 10, 13, 15, 16, 17, 18, 19, 20];
  const palette = pal ? pal.map((p) => ({ ...p })) : style === 'kenyan' ? paletteFrom(22, 8) : paletteFrom(pick(cwPick), 8);
  const deco = { hearts: 'motif(heart-s)', stars: 'motif(star-s)', classic: 'dot', kenyan: 'shield', maasai: 'bar(2)' }[style] || 'dot';
  const lines = [`# ${NAME_STYLES[style] || 'Name'}: "${txt}"`];
  if (style === 'kenyan') lines.push('ground C', 'edge solid:B 1', 'edge solid:A 1', 'repeat shield:B/A/C gap(2) dot:D gap(2)');
  else if (style === 'maasai') lines.push('ground A', 'edge solid:B 1', 'repeat bar(2):B line:A bar(2):C line:A bar(2):D line:A bar(2):E line:A');
  else if (style === 'repeat') lines.push('ground A', 'edge dots:B/A 1');
  else if (style === 'stacked') lines.push('ground A', 'edge solid:B 1');
  else lines.push('ground A', style === 'stars' ? 'edge solid:B 1' : style === 'classic' ? '' : 'edge dashes:B 1', `repeat ${deco}:D gap(4)`);
  const layers = [makeLayer('lang', { style: 'any', seed: 1, script: lines.filter(Boolean).join('\n') })];
  // the letters sit on a plain patch, so the decoration never runs into them
  const letterCol = style === 'kenyan' ? 1 : 2, back = style === 'kenyan' ? 0 : 0;
  layers.push(makeLayer('text', { text: txt, colors: [letterCol], colors2: style === 'kenyan' || style === 'maasai' ? [back] : [], font: 'auto', layout: stacked ? 'stacked' : 'along', spacing: 1, start: 50, repeat: style === 'repeat', gap: 8 }));
  return newDoc({ name: txt.charAt(0) + txt.slice(1).toLowerCase() + ' bracelet', w, h: 120, stitch: 'loom', palette, layers });
}

// ---------- hidden messages ----------
export const CODES = { morse: 'Morse code', bin5: 'Letter numbers in binary (A = 1)', bin8: 'Computer binary (8 bits)' };
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const FROM_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
// The code written out as text, for the key printed next to the chart.
export function codeText(text, code) {
  const t = String(text || '').toUpperCase();
  if (code === 'morse') return t.split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => MORSE[c] || '').filter(Boolean).join(' ')).join(' / ');
  const bits = code === 'bin5' ? 5 : 8;
  return [...t].map((c) => (bits === 5 ? (c === ' ' ? 0 : c.charCodeAt(0) - 64) : c.charCodeAt(0) & 255)).filter((v) => v >= 0 && v < 2 ** bits).map((v) => v.toString(2).padStart(bits, '0')).join(' ');
}
export function messageDoc(text, code = 'morse', seed = Math.floor(Math.random() * 1e9), pal = null) {
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)];
  const w = code === 'morse' ? pick([7, 9, 11]) : code === 'bin5' ? pick([9, 11]) : pick([11, 12, 13]);
  const palette = pal ? pal.map((p) => ({ ...p })) : paletteFrom(pick([0, 1, 9, 10, 13, 19]), 8);
  const layers = [
    makeLayer('fill', { colors: [0] }),
    makeLayer('border', { colors: [3], style: code === 'morse' ? 'dotted' : 'solid' }),
    makeLayer('code', { text: String(text || 'LOVE').toUpperCase(), code, colors: [1], colors2: [2], thick: code === 'morse' ? Math.max(1, w - 4) : 1, spacing: 1, start: 50, repeat: true, gap: 10 }),
  ];
  const d = newDoc({ name: 'Hidden message', w, h: 120, stitch: 'loom', palette, layers }), want = String(text || 'LOVE').toUpperCase().trim();
  // a long message needs a longer band: grow it until the whole message can be read back
  for (let h = 120; h <= 600; h += 20) { d.h = h; if (readMessage(renderLayers(d, geom(d)), d.w, h, layers[2]) === want) break; }
  return d;
}
// Read a message back from the finished chart, as someone holding the bracelet would. l is the code layer.
export function readMessage(cells, W, H, l) {
  const one = l.colors[0] ?? 1, two = (l.colors2 || [])[0] ?? -1;
  // Split the band into pieces at the long gaps between repeats, read each, and keep the reading seen most often.
  // Pieces touching either end of the band may be cut short, so they only count when nothing else was read.
  const best = (pieces) => {
    const inner = pieces.filter((p) => !p.edge && p.text), use = inner.length ? inner : pieces.filter((p) => p.text);
    const tally = new Map();
    for (const p of use) tally.set(p.text, (tally.get(p.text) || 0) + 1);
    return [...tally.entries()].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0]?.[0] || '';
  };
  if (l.code === 'morse') {
    const thick = clamp(l.thick | 0 || 1, 1, W), c = Math.floor((W - thick) / 2) + Math.floor(thick / 2);
    const on = (r) => { const v = cells[r * W + c]; return v === one || (two >= 0 && v === two); };
    const runs = [];
    for (let r = 0; r < H; r++) { const v = on(r); if (runs.length && runs[runs.length - 1][0] === v) runs[runs.length - 1][1]++; else runs.push([v, 1]); }
    const pieces = [];
    let cur = { text: '', edge: true }, sym = '';
    const flush = () => { if (sym) { cur.text += FROM_MORSE[sym] ?? '?'; sym = ''; } };
    runs.forEach(([v, n], k) => {
      if (v) { sym += n >= 2 ? '-' : '.'; return; }
      if (n > 7) { flush(); cur.text = cur.text.trim(); pieces.push(cur); cur = { text: '', edge: false }; }
      else if (n >= 5) { flush(); cur.text += ' '; }
      else if (n >= 3) flush();
    });
    flush(); cur.text = cur.text.trim(); cur.edge = true; pieces.push(cur);
    return best(pieces);
  }
  const bits = l.code === 'bin5' ? 5 : 8, across = W >= bits, b0 = Math.floor((W - bits) / 2);
  const ch = (v) => (bits === 5 ? (v === 0 ? ' ' : String.fromCharCode(64 + v)) : String.fromCharCode(v));
  // tokens: a letter value, or the number of plain rows between letters
  const toks = [];
  const gap = () => { if (typeof toks[toks.length - 1] === 'object') toks[toks.length - 1].g++; else toks.push({ g: 1 }); };
  if (across) {
    for (let r = 0; r < H; r++) {
      let v = 0, coded = true, any = false;
      for (let b = 0; b < bits; b++) {
        const x = cells[r * W + (W - 1 - b0 - b)], isOne = x === one, isTwo = two >= 0 ? x === two : x !== one;
        if (!isOne && !isTwo) coded = false;
        if (isOne) any = true;
        v = v * 2 + (isOne ? 1 : 0);
      }
      if (coded && (two >= 0 || any)) toks.push(v); else gap();
    }
  } else {
    const c = Math.floor(W / 2);
    let cur = [];
    for (let r = 0; r < H; r++) {
      const x = cells[r * W + c];
      if (x === one) cur.push(1); else if (two >= 0 && x === two) cur.push(0);
      else { if (cur.length === bits) toks.push(cur.reduce((a, b) => a * 2 + b, 0)); else if (cur.length) toks.push(-1); cur = []; gap(); }
    }
    if (cur.length) toks.push(-1);
  }
  // letters are parted by 'spacing' plain rows (plus one when read down the band); a longer run parts the repeats
  const part = (l.spacing | 0) + (across ? 0 : 1) + 1, pieces = [];
  let cur = { text: '', edge: true, bad: false };
  for (const t of toks) {
    if (typeof t === 'object') { if (t.g > part && (cur.text || cur.bad)) { pieces.push(cur); cur = { text: '', edge: false, bad: false }; } continue; }
    if (t < 0) cur.bad = true; else cur.text += ch(t);
  }
  cur.edge = true; pieces.push(cur);
  pieces.forEach((p) => { if (p.bad) p.edge = true; p.text = p.text.trim(); });
  if (pieces.length) pieces[0].edge = true;
  return best(pieces);
}

// ---------- how the pattern joins around the wrist ----------
export function joinCheck(cells, W, H) {
  const diff = (a, b) => { let n = 0; for (let c = 0; c < W; c++) if (cells[a * W + c] !== cells[b * W + c]) n++; return n; };
  let tot = 0;
  for (let r = 0; r < H - 1; r++) tot += diff(r, r + 1);
  const usual = H > 1 ? tot / (H - 1) : 0, seam = diff(H - 1, 0);
  // the repeat: the shortest step after which (nearly) every row comes back
  let period = 0;
  for (let p = 1; p <= Math.floor(H / 2) && !period; p++) {
    let bad = 0;
    for (let r = 0; r + p < H; r++) bad += diff(r, r + p);
    if (bad <= (H - p) * W * 0.01) period = p;
  }
  // with a repeat the join is clean when the length holds a whole number of repeats
  const whole = period > 0 && H % period === 0, lo = period ? Math.floor(H / period) * period : 0;
  const clean = period ? whole || seam <= Math.max(0.5, usual * 1.2) : seam <= Math.max(0.5, usual * 1.3);
  return { period, usual, seam, clean, whole, fits: period ? H / period : 0, lo, hi: lo + period };
}

// ---------- size calculator ----------
export const ITEMS = {
  bracelet: { n: 'Bracelet (wrist)', what: 'Wrist', ease: 1.5, def: 16, width: 1.8 },
  cuff: { n: 'Wide cuff (wrist)', what: 'Wrist', ease: 1, def: 16, width: 4 },
  anklet: { n: 'Anklet (ankle)', what: 'Ankle', ease: 1.5, def: 23, width: 1.2 },
  choker: { n: 'Choker (neck)', what: 'Neck', ease: 1, def: 34, width: 2 },
  collar: { n: 'Collar or necklace (neck)', what: 'Neck', ease: 6, def: 36, width: 3 },
  headband: { n: 'Headband (head)', what: 'Head', ease: -2, def: 55, width: 2.5 },
  ring: { n: 'Ring (finger)', what: 'Finger', ease: 0.2, def: 6, width: 0.8 },
  belt: { n: 'Belt (waist)', what: 'Waist', ease: 12, def: 80, width: 3.5 },
  keyring: { n: 'Keyring or lanyard tab', what: 'Length', ease: 0, def: 10, width: 2.5 },
};
// cm: body measurement; ease: extra length; widthCm: band width wanted; clasp: length the clasp adds.
export function sizeCalc({ cm, ease = 0, widthCm = 2, bead = 'cyl11', stitch = 'loom', clasp = 0 }) {
  const b = BEADS[bead] || BEADS.cyl11, brick = stitch === 'brick', pey = stitch === 'peyote';
  const cw = brick ? b.D : b.L, ch = brick ? b.L : b.D, len = Math.max(1, cm + ease - clasp);
  const rows = Math.max(4, Math.round((len * 10 - (pey ? ch / 2 : 0)) / ch)), cols = Math.max(1, Math.round((widthCm * 10 - (brick ? cw / 2 : 0)) / cw));
  return { rows, cols, len, lengthCm: (rows * ch + (pey ? ch / 2 : 0)) / 10, widthCm: (cols * cw + (brick ? cw / 2 : 0)) / 10, beads: rows * cols };
}

// ---------- shopping maths ----------
export const PACKS = { 0: 'Loose (by weight)', 5: '5 g bags', 7.5: '7.5 g tubes', 10: '10 g bags', 50: '50 g bags' };
export function shopping(counts, palette, bead, { spare = 10, qty = 1, pack = 0 } = {}) {
  const b = BEADS[bead] || BEADS.cyl11;
  return counts.map((n, i) => {
    if (!n) return null;
    const need = Math.ceil(n * qty * (1 + spare / 100)), grams = need / b.perGram;
    return { i, p: palette[i], exact: n * qty, need, grams, packs: pack > 0 ? Math.ceil(grams / pack) : 0 };
  }).filter(Boolean).sort((a, c) => c.need - a.need);
}
export function shoppingCsv(rows, pack) {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const head = ['Colour', 'Finish', 'Hex', 'Beads in pattern', 'Beads to buy', 'Grams', ...(pack > 0 ? ['Packs of ' + pack + ' g'] : [])];
  return [head.map(q).join(','), ...rows.map((r) => [r.p.n, r.p.f, r.p.c, r.exact, r.need, r.grams.toFixed(1), ...(pack > 0 ? [r.packs] : [])].map(q).join(','))].join('\r\n');
}

// ---------- African beadwork: colour rules ----------
// Meanings vary between families, regions and generations; these are the ones most often given.
export const TRADITIONS = {
  maasai: {
    n: 'Maasai', cw: 21, style: 'maasai',
    rules: ['Red leads: it is usually the main colour.', 'Blocks of strong colour are parted by rows of white.', 'Shapes are kept simple: blocks, bars, triangles, checks and the shield.', 'Patterns are mirrored so both sides match.'],
    meanings: { Red: 'bravery, strength and unity', 'Royal blue': 'energy, and the sky that sends rain', Green: 'the land, health and growth', Orange: 'hospitality and warmth', Yellow: 'hospitality, the sun and fertility', 'Opaque white': 'purity and health, like milk', Black: 'the people, and the hardships they share' },
    check: 'maasai',
  },
  kenya: {
    n: 'Kenyan flag', cw: 22, style: 'kenya',
    rules: ['Use the flag colours: black, red, green and white.', 'White lines part the black, red and green.', 'The shield and spears stand for defending freedom; the shield goes in the middle.'],
    meanings: { Black: 'the people of Kenya', 'Flag red': 'the struggle for independence', 'Flag green': 'the land and its farms', White: 'peace' },
    check: 'kenya',
  },
  ndebele: {
    n: 'Ndebele', cw: 23, style: 'ndebelehouse',
    rules: ['Every shape is outlined in black.', 'Fills are bright and flat, with no blends.', 'A white ground lets the colours stand out.', 'Layouts are symmetrical: houses, steps and razor-blade shapes are favourites.'],
    meanings: null, check: 'ndebele',
  },
  zulu: {
    n: 'Zulu', cw: 24, style: 'zulu',
    rules: ['Seven colours, each with a good and a bad meaning; the shapes and neighbours tell which is meant.', 'Shapes carry the message: often a triangle pointing down for an unmarried man, pointing up for an unmarried woman, a diamond for a married woman and an hourglass for a married man.', 'White is the ground; white (love) is never read as bad.'],
    meanings: { White: 'love and purity', Black: 'marriage and rebirth · or grief', Red: 'love and strong feeling · or anger', Blue: 'faithfulness · or hostility', Yellow: 'wealth and a home · or withering', Green: 'contentment and new growth · or illness', Pink: 'a promise · or laziness' },
    check: 'zulu',
  },
};
// Which palette slot is closest to a named colour of the tradition (null if nothing is close).
function slotFor(palette, hex) {
  const t = hexToLab(hex);
  let best = null, bd = 18;
  palette.forEach((p, i) => { const d = deltaE(hexToLab(p.c), t); if (d < bd) { bd = d; best = i; } });
  return best;
}
// Check a design against a tradition's rules; returns [{ok, text}].
export function checkRules(key, cells, W, H, palette) {
  const T = TRADITIONS[key], cw = COLORWAYS[T.cw].c, out = [];
  const count = new Map();
  for (const v of cells) if (v >= 0) count.set(v, (count.get(v) || 0) + 1);
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]), total = cells.length;
  const white = slotFor(palette, cw[0].c), black = slotFor(palette, key === 'maasai' ? cw[6].c : cw[1].c);
  if (key === 'ndebele' || key === 'zulu' || key === 'maasai') out.push({ ok: white != null && (count.get(white) || 0) / total > ({ zulu: 0.25, maasai: 0.12 }[key] ?? 0.08), text: white == null ? 'There is no white in the palette for the ground.' : `White makes up ${Math.round(((count.get(white) || 0) / total) * 100)}% of the beads.` });
  if (key === 'ndebele') {
    let bad = 0, edges = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const v = cells[r * W + c];
      if (v < 0 || v === white || v === black) continue;
      // a colour may touch other colours inside a shape, but never the white ground directly
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= H || cc < 0 || cc >= W) continue; const u = cells[rr * W + cc]; if (u !== white && u !== black) continue; edges++; if (u === white) bad++; }
    }
    out.push({ ok: edges > 0 && bad / edges < 0.1, text: edges ? `${Math.round((1 - bad / edges) * 100)}% of the shape edges are outlined in black.` : 'No coloured shapes found.' });
  }
  if (key === 'maasai') {
    const red = slotFor(palette, cw[1].c), lead = ranked.filter((v) => v !== white)[0];
    out.push({ ok: red != null && lead === red, text: red == null ? 'There is no red in the palette.' : lead === red ? 'Red is the main colour.' : 'Red is not the main colour yet.' });
  }
  if (key === 'kenya' || key === 'zulu') {
    const allowed = (key === 'kenya' ? cw.slice(0, 4) : cw.slice(0, 7)).map((p) => slotFor(palette, p.c)).filter((v) => v != null);
    const off = [...count.keys()].filter((v) => !allowed.includes(v));
    out.push({ ok: !off.length, text: off.length ? `${off.length} colour${off.length > 1 ? 's are' : ' is'} not one of the ${key === 'kenya' ? 'flag' : 'seven'} colours: ${off.map((v) => palette[v]?.n).join(', ')}.` : `Only the ${key === 'kenya' ? 'flag' : 'seven'} colours are used.` });
  }
  if (key === 'kenya' || key === 'maasai') {
    // mirrored: the band reads the same from either edge
    let same = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (cells[r * W + c] === cells[r * W + (W - 1 - c)]) same++;
    out.push({ ok: same / total > 0.9, text: `${Math.round((same / total) * 100)}% of beads match their mirror across the band.` });
  }
  return out;
}

// ---------- Kenyan & African designs for the gallery ----------
const AFR = [
  ['amaasai', 'Maasai collar', () => { const d = newDoc({ name: 'Maasai collar', w: 13, h: 120, stitch: 'loom', palette: paletteFrom(21, 8), layers: [makeLayer('lang', { style: 'maasai', seed: 1, script: 'ground A\nedge solid:B 1\nedge checks:C/A 1\nb = bar(3):B | bar(3):C | bar(3):B | bar(3):D | bar(3):B | bar(3):E\nrepeat b line:A b line:A diamond(nest):B/C line:A b line:A' })] }); return d; }],
  ['akenya', 'Kenyan shields', () => newDoc({ name: 'Kenyan shields', w: 11, h: 120, stitch: 'loom', palette: paletteFrom(22, 8), layers: [makeLayer('lang', { style: 'kenya', seed: 1, script: 'ground C\nedge solid:B 1\nedge solid:A 1\nrepeat shield:B/A/C gap(1) diamond(solid):D gap(1)' })] })],
  ['aflag', 'Kenya flag band', () => flagDoc('kenya', 13)],
  ['andebele', 'Ndebele houses', () => newDoc({ name: 'Ndebele houses', w: 13, h: 120, stitch: 'loom', palette: paletteFrom(23, 8), layers: [makeLayer('lang', { style: 'ndebelehouse', seed: 1, script: 'ground A\nedge solid:B 1\nh = house:B/C/D | house:B/E/F | house:B/D/E | house:B/G/C\nr = razor:B/D/C | razor:B/E/G | frame:B/F/C\nrepeat h gap(1) r gap(1)' })] })],
  ['azulu', 'Zulu love letter', () => newDoc({ name: 'Zulu love letter', w: 11, h: 120, stitch: 'loom', palette: paletteFrom(24, 8), layers: [makeLayer('lang', { style: 'zulu', seed: 1, script: 'ground A\nedge dashes:B 1\nrepeat tri:C@top gap(-1) tri(down):D@bot gap(1) diamond(nest):E/D gap(1) hourglass:B/G gap(1)' })] })],
  ['aacacia', 'Acacia at sunset', () => newDoc({ name: 'Acacia at sunset', w: 13, h: 120, stitch: 'loom', palette: paletteFrom(21, 8), layers: [makeLayer('gradient', { colors: [5, 4, 1], dir: 'across' }), makeLayer('motifs', { motif: 'p:k-acacia', colors: [6], gap: 6, align: 'center' })] })],
  ['amani', 'Amani name bracelet', () => { const d = nameDoc('AMANI', 'kenyan', 7); d.name = 'Amani name bracelet'; return d; }],
  ['aupendo', 'Upendo in Morse', () => { const d = messageDoc('UPENDO', 'morse', 3, paletteFrom(21, 8)); d.name = 'Upendo in Morse'; return d; }],
  ['amotifs', 'Maasai motif sampler', () => newDoc({ name: 'Maasai motif sampler', w: 11, h: 120, stitch: 'loom', palette: paletteFrom(21, 8), layers: [makeLayer('fill', { colors: [0] }), makeLayer('border', { colors: [1] }), makeLayer('motifs', { motif: 'p:k-shield', motif2: 'p:k-collar', colors: [1, 2, 3], colors2: [5], gap: 3, align: 'center' })] })],
];
for (const [id, n, doc] of AFR) RECIPES.push({ id, n, doc, tag: 'Kenyan & African' });
if (!RECIPE_TAGS.includes('Kenyan & African')) RECIPE_TAGS.push('Kenyan & African');
