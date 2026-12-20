// color.js: perceptual colour maths (OKLab / OKLCH), harmony rules, colour names, and the
// colour-assignment algorithms the pattern engines use.

// ---------- conversions ----------
const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export function hexToRgb01(h) {
  const n = parseInt(String(h).slice(1, 7), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export function rgb01ToHex([r, g, b]) {
  const c = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function rgbToOklab([r, g, b]) {
  r = toLin(r); g = toLin(g); b = toLin(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
// Linear-light RGB (may fall outside 0..1).
function oklabToLin([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export const oklabToRgb = (lab) => oklabToLin(lab).map(toGam);
export const hexToLab = (h) => rgbToOklab(hexToRgb01(h));
export function labToLch([L, a, b]) { return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]; }
export function lchToLab([L, C, h]) { const r = (h * Math.PI) / 180; return [L, C * Math.cos(r), C * Math.sin(r)]; }
export const hexToLch = (h) => labToLch(hexToLab(h));
export function inGamut(lch) { return oklabToLin(lchToLab(lch)).every((v) => v >= -1e-4 && v <= 1 + 1e-4); }
// Keep lightness and hue; lower chroma until the colour can be shown in sRGB.
export function lchToHex([L, C, h]) {
  L = Math.min(1, Math.max(0, L));
  if (!inGamut([L, C, h])) { let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inGamut([L, m, h])) lo = m; else hi = m; } C = lo; }
  return rgb01ToHex(oklabToRgb(lchToLab([L, C, h])));
}
export function maxChroma(L, h) { let lo = 0, hi = 0.4; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (inGamut([L, m, h])) lo = m; else hi = m; } return lo; }
// Perceptual difference (OKLab distance × 100: about 2 is just noticeable).
export function deltaE(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100; }

// ---------- colour names ----------
const HUES = [[0, 'pink'], [12, 'rose'], [25, 'red'], [45, 'coral'], [60, 'orange'], [75, 'amber'], [90, 'gold'], [105, 'yellow'], [125, 'lime'], [145, 'green'], [165, 'emerald'], [185, 'teal'], [205, 'turquoise'], [225, 'sky'], [250, 'blue'], [270, 'cobalt'], [290, 'violet'], [310, 'purple'], [330, 'magenta'], [350, 'pink']];
export function colourName(hex) {
  const [L, C, h] = hexToLch(hex);
  if (C < 0.025) return L > 0.93 ? 'White' : L > 0.8 ? 'Pale grey' : L > 0.6 ? 'Silver grey' : L > 0.4 ? 'Grey' : L > 0.25 ? 'Charcoal' : 'Black';
  let name = 'red', best = 999;
  for (const [hh, n] of HUES) { const d = Math.min(Math.abs(h - hh), 360 - Math.abs(h - hh)); if (d < best) { best = d; name = n; } }
  if (name === 'orange' && L < 0.55) name = 'brown';
  if (name === 'amber' && L < 0.5) name = 'bronze';
  if (name === 'gold' && L < 0.5) name = 'olive';
  const adj = L > 0.88 ? 'Pale ' : L > 0.76 ? (C < 0.08 ? 'Soft ' : 'Light ') : L < 0.35 ? 'Deep ' : L < 0.5 ? 'Dark ' : C < 0.07 ? 'Dusty ' : C > 0.2 ? 'Bright ' : '';
  return (adj + name).replace(/^./, (c) => c.toUpperCase());
}

// ---------- harmony rules ----------
export const HARMONIES = {
  complementary: 'Complementary',
  split: 'Split complementary',
  triadic: 'Triadic',
  tetradic: 'Four corners',
  analogous: 'Analogous',
  monochrome: 'One hue, many shades',
  warmcool: 'Warm and cool',
  earth: 'Earth tones',
  jewel: 'Jewel tones',
  pastel: 'Pastels',
};
// Returns {ground, colours[]} as hex. Lightness steps are spread so neighbours stay distinct.
export function harmony(baseHex, rule, n, opts = {}) {
  const [L0, C0, h0] = hexToLch(baseHex);
  const spread = opts.spread ?? 30, R = opts.rand || Math.random;
  const C = Math.max(0.05, C0);
  let hues;
  switch (rule) {
    case 'complementary': hues = [h0, h0 + 180]; break;
    case 'split': hues = [h0, h0 + 180 - spread, h0 + 180 + spread]; break;
    case 'triadic': hues = [h0, h0 + 120, h0 + 240]; break;
    case 'tetradic': hues = [h0, h0 + 90, h0 + 180, h0 + 270]; break;
    case 'analogous': hues = [h0 - spread, h0, h0 + spread, h0 + 2 * spread]; break;
    case 'monochrome': hues = [h0]; break;
    case 'warmcool': hues = [h0, h0 + 160, h0 + 20, h0 + 200]; break;
    case 'earth': hues = [40, 60, 80, 25, 100].map((x) => x + (h0 % 20) - 10); break;
    case 'jewel': hues = [h0, h0 + 72, h0 + 144, h0 + 216, h0 + 288]; break;
    case 'pastel': hues = [h0, h0 + 60, h0 + 150, h0 + 220, h0 + 300]; break;
    default: hues = [h0];
  }
  const out = [];
  // lightness ladder: alternate around the base so adjacent entries contrast
  // ladder centred on a mid lightness, so a very pale or very dark base still gives a usable spread
  const Lc = Math.min(0.74, Math.max(0.36, L0));
  const ladder = rule === 'pastel' ? [0.86, 0.8, 0.9, 0.76, 0.84] : rule === 'jewel' ? [0.5, 0.42, 0.58, 0.36, 0.64] : [Lc, Lc + 0.2, Lc - 0.2, Lc + 0.1, Lc - 0.1, Lc + 0.28, Lc - 0.28];
  const keepBase = !['earth', 'pastel', 'jewel', 'monochrome', 'analogous'].includes(rule);
  for (let i = 0; i < n; i++) {
    const h = (((hues[i % hues.length] + (i >= hues.length ? (R() - 0.5) * 8 : 0)) % 360) + 360) % 360;
    let L = ladder[Math.floor(i / hues.length) % ladder.length];
    if (rule === 'monochrome') L = 0.25 + (0.7 * i) / Math.max(1, n - 1);
    L = Math.min(0.95, Math.max(0.2, L));
    let c = rule === 'pastel' ? 0.07 : rule === 'earth' ? Math.min(C, 0.1) * (0.7 + 0.3 * R()) : rule === 'jewel' ? 0.16 : rule === 'monochrome' ? C * (0.5 + 0.5 * Math.sin((i / n) * Math.PI)) : C;
    c = Math.min(c, maxChroma(L, h) * 0.98);
    out.push(i === 0 && keepBase ? lchToHex([L0, C0, h0]) : lchToHex([L, c, h]));
  }
  // ground: a near-neutral that contrasts with everything
  const avgL = out.reduce((s, x) => s + hexToLch(x)[0], 0) / out.length;
  const gMode = opts.ground || (avgL > 0.6 ? 'dark' : 'light');
  const ground = gMode === 'dark' ? lchToHex([0.18, 0.015, h0]) : gMode === 'light' ? lchToHex([0.96, 0.012, h0]) : out.shift();
  if (gMode === 'harmony') out.push(lchToHex([1 - L0, C * 0.6, h0 + 180]));
  // order by contrast with the ground, most contrast first (B is usually the main pattern colour)
  const gl = hexToLab(ground);
  out.sort((a, b) => deltaE(hexToLab(b), gl) - deltaE(hexToLab(a), gl));
  return { ground, colours: out };
}

// ---------- colour assignment ----------
// DSatur graph colouring that also maximises how different neighbouring areas look.
// adj: array of Sets (region → neighbour regions). cands: palette indices. labs: palette Lab values.
// mode: 'contrast' (neighbours as different as possible), 'gentle' (neighbours close but never equal),
// 'cycle', 'random'. weight: optional area per region, used to balance how much of each colour is used.
export function colourRegions(adj, cands, labs, mode = 'contrast', R = Math.random, weight = null) {
  const n = adj.length, out = new Int16Array(n).fill(-1);
  if (!cands.length) return out;
  if (mode === 'cycle') { for (let i = 0; i < n; i++) out[i] = cands[i % cands.length]; return out; }
  if (mode === 'random') { for (let i = 0; i < n; i++) { let c, k = 0; do c = cands[Math.floor(R() * cands.length)]; while (k++ < 6 && [...adj[i]].some((j) => out[j] === c)); out[i] = c; } return out; }
  const used = new Map(cands.map((c) => [c, 0])), sat = adj.map(() => new Set());
  const order = [];
  for (let step = 0; step < n; step++) {
    // pick the uncoloured region with the most distinct neighbour colours, then the most neighbours
    let best = -1, bs = -1, bd = -1;
    for (let i = 0; i < n; i++) {
      if (out[i] >= 0) continue;
      const s = sat[i].size, d = adj[i].size;
      if (s > bs || (s === bs && d > bd) || (s === bs && d === bd && R() < 0.3)) { best = i; bs = s; bd = d; }
    }
    order.push(best);
    let pick = cands[0], score = -Infinity;
    for (const c of cands) {
      let near = Infinity, clash = 0;
      for (const j of adj[best]) if (out[j] >= 0) { const e = deltaE(labs[c], labs[out[j]]); near = Math.min(near, e); if (out[j] === c) clash++; }
      if (near === Infinity) near = 50;
      const balance = (used.get(c) || 0) / (1 + step);
      let s = mode === 'gentle' ? (clash ? -1000 : -Math.abs(near - 14)) : near - clash * 1000;
      s -= balance * 18 + R() * 2;
      if (s > score) { score = s; pick = c; }
    }
    out[best] = pick;
    used.set(pick, (used.get(pick) || 0) + (weight ? weight[best] : 1));
    for (const j of adj[best]) sat[j].add(pick);
  }
  return out;
}
// The candidate most different from every colour in `avoid` (Lab list).
export function mostDifferent(cands, labs, avoid, R = Math.random) {
  let pick = cands[0], best = -1;
  for (const c of cands) { let m = Infinity; for (const a of avoid) m = Math.min(m, deltaE(labs[c], a)); if (m === Infinity) m = 50; m += R() * 3; if (m > best) { best = m; pick = c; } }
  return pick;
}
// Map a scalar field (0..1) onto a ramp of palette indices.
// mode: 'smooth' (Floyd–Steinberg error diffusion), 'bands', 'dots' (ordered 4 × 4), 'edge' (two colours with outlines).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export function fieldToRamp(f, W, H, ramp, mode = 'smooth') {
  const n = ramp.length, out = new Int16Array(W * H);
  if (n === 1) { out.fill(ramp[0]); return out; }
  if (mode === 'bands') { for (let i = 0; i < f.length; i++) out[i] = ramp[Math.min(n - 1, Math.floor(f[i] * n))]; return out; }
  if (mode === 'dots') { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const i = r * W + c, v = f[i] * (n - 1), k = Math.floor(v); out[i] = ramp[Math.min(n - 1, k + (v - k > BAYER[(r & 3) * 4 + (c & 3)] ? 1 : 0))]; } return out; }
  if (mode === 'edge') {
    const on = (i) => f[i] >= 0.5;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const i = r * W + c;
      if (!on(i)) { out[i] = ramp[0]; continue; }
      const edge = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && rr < H && cc >= 0 && cc < W && !on(rr * W + cc); });
      out[i] = edge ? ramp[n - 1] : ramp[Math.min(n - 2, 1)];
    }
    return out;
  }
  // error diffusion along the band, serpentine
  const e = Float32Array.from(f, (v) => v * (n - 1));
  for (let r = 0; r < H; r++) {
    const rev = r & 1;
    for (let k = 0; k < W; k++) {
      const c = rev ? W - 1 - k : k, i = r * W + c, v = e[i], q = Math.max(0, Math.min(n - 1, Math.round(v))), err = v - q, dc = rev ? -1 : 1;
      out[i] = ramp[q];
      if (c + dc >= 0 && c + dc < W) e[i + dc] += (err * 7) / 16;
      if (r + 1 < H) { if (c - dc >= 0 && c - dc < W) e[i + W - dc] += (err * 3) / 16; e[i + W] += (err * 5) / 16; if (c + dc >= 0 && c + dc < W) e[i + W + dc] += err / 16; }
    }
  }
  return out;
}
// Rank-normalise a field to 0..1 so every colour gets a fair share.
export function equalise(f) {
  const idx = Array.from(f.keys()).sort((a, b) => f[a] - f[b]), o = new Float32Array(f.length);
  idx.forEach((k, j) => (o[k] = j / Math.max(1, f.length - 1)));
  return o;
}
export function sortByLightness(cands, labs) { return cands.slice().sort((a, b) => labs[a][0] - labs[b][0]); }

// ---------- palette placement and contrast repair ----------
// adjacency(cells, W, H, n): how often each pair of palette colours touch in the pattern (normalised to sum 1).
export function adjacency(cells, W, H, n) {
  const m = Array.from({ length: n }, () => new Float64Array(n));
  let tot = 0;
  const add = (a, b) => { if (a !== b && a >= 0 && b >= 0 && a < n && b < n) { m[a][b]++; m[b][a]++; tot++; } };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const i = r * W + c; if (c + 1 < W) add(cells[i], cells[i + 1]); if (r + 1 < H) add(cells[i], cells[i + W]); }
  if (tot) for (const row of m) for (let j = 0; j < n; j++) row[j] /= tot;
  return m;
}
// Place new colours on the pattern's slots: colours that touch most get the most contrast,
// and big areas keep roughly their old lightness (a light background stays light).
// Returns order: order[slot] = index into colours.
export function assignColours(colours, adj, share, oldLs) {
  const n = colours.length, labs = colours.map(hexToLab), cap = 45;
  const D = labs.map((a) => labs.map((b) => Math.min(cap, deltaE(a, b))));
  const score = (o) => {
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s += (adj[i]?.[j] || 0) * D[o[i]][o[j]];
    for (let i = 0; i < n; i++) if (oldLs[i] != null) s -= (share[i] || 0) * Math.abs(labs[o[i]][0] - oldLs[i]) * 60;
    return s;
  };
  let o = colours.map((_, i) => i), best = score(o);
  for (let pass = 0; pass < 20; pass++) {
    let better = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      [o[i], o[j]] = [o[j], o[i]];
      const s = score(o);
      if (s > best + 1e-9) { best = s; better = true; } else [o[i], o[j]] = [o[j], o[i]];
    }
    if (!better) break;
  }
  return o;
}
// Weakest touching pair: {i, j, d} or null.
export function weakestPair(hexes, adj, min = 0.004) {
  const labs = hexes.map(hexToLab);
  let w = null;
  for (let i = 0; i < hexes.length; i++) for (let j = i + 1; j < hexes.length; j++) {
    if ((adj[i]?.[j] || 0) < min) continue;
    const d = deltaE(labs[i], labs[j]);
    if (!w || d < w.d) w = { i, j, d };
  }
  return w;
}
// Push apart the lightness of colours that touch but are too alike; hue stays, chroma is clipped to the gamut.
export function fixContrast(hexes, adj, target = 24, min = 0.004) {
  const lch = hexes.map(hexToLch), n = hexes.length;
  for (let it = 0; it < 120; it++) {
    let moved = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if ((adj[i]?.[j] || 0) < min) continue;
      const d = deltaE(lchToLab(lch[i]), lchToLab(lch[j]));
      if (d >= target) continue;
      const dir = lch[i][0] === lch[j][0] ? (i < j ? 1 : -1) : Math.sign(lch[i][0] - lch[j][0]), step = Math.min(0.03, ((target - d) / 100) * 0.5);
      // the colour covering less of the pattern moves more
      const wi = (adj[i].reduce((a, b) => a + b, 0)) || 1e-6, wj = (adj[j].reduce((a, b) => a + b, 0)) || 1e-6, fi = wj / (wi + wj);
      lch[i][0] = Math.min(0.97, Math.max(0.1, lch[i][0] + dir * step * 2 * fi));
      lch[j][0] = Math.min(0.97, Math.max(0.1, lch[j][0] - dir * step * 2 * (1 - fi)));
      moved = true;
    }
    for (const c of lch) c[1] = Math.min(c[1], maxChroma(c[0], c[2]));
    if (!moved) break;
  }
  return lch.map(lchToHex);
}
