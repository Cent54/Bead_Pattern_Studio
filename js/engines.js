// engines.js: fifteen pattern engines for more complex beadwork.
//   wfc    wave function collapse: learns which little neighbourhoods appear in a sample and grows new pattern
//   rd     reaction–diffusion (Gray–Scott): spots, mazes and coral that grow like living tissue
//   knot   Truchet and knotwork tiles: random tiles whose lines join up; areas coloured by graph colouring
//   marble paper marbling: ink drops pushed by combs, solved exactly backwards for each bead
//   patch  patchwork quilt: recursive block splits with quilt fills, coloured for contrast
//   glass, contour, frost, life, vine, ripple, cords, sand, sashiko, maze: described at each section below
// Every engine returns palette indices (-1 = clear) for a W × H band; cells are indexed r * W + c.
import { rng } from './core.js';
import { hexToLab, colourRegions, mostDifferent, fieldToRamp, sortByLightness, deltaE } from './color.js';

export const ENGINES = {
  wfc: 'Wave function collapse',
  rd: 'Reaction–diffusion',
  knot: 'Knotwork & Truchet',
  marble: 'Paper marbling',
  patch: 'Patchwork quilt',
  glass: 'Stained glass',
  contour: 'Contour lines',
  frost: 'Frost & lightning',
  life: 'Life-like automata',
  vine: 'Climbing vines',
  ripple: 'Ripples & quasicrystals',
  cords: 'Twisted cords',
  sand: 'Sandpiles',
  sashiko: 'Hitomezashi stitches',
  maze: 'Perfect maze',
};
export const ENGINE_NOTES = {
  wfc: 'Learns every small patch of the sample and grows a new band where every patch could have come from the sample.',
  rd: 'Two simulated chemicals spread and react; their balance draws spots, mazes or coral.',
  knot: 'Random tiles whose lines always join up. The areas between the lines are coloured so neighbours differ.',
  marble: 'Drops of ink spread on water, then combs drag them. Each bead is traced back to the drop it came from.',
  patch: 'The band is split again and again into blocks, each sewn with a quilt fill and coloured against its neighbours.',
  glass: 'Random points share out the band: every bead joins the nearest point (a Voronoi diagram), the points are evened out, and the panes are coloured so neighbours differ.',
  contour: 'A smooth random landscape that joins up end to end, cut into levels like a map; the lines are where the level changes.',
  frost: 'Beads wander at random until they touch the growing crystal and stick (diffusion-limited aggregation). Colours follow the order they stuck in.',
  life: 'Every bead lives or dies by how many of its eight neighbours are alive, as in the Game of Life; other rules grow mazes, coral or blobs.',
  vine: 'A wavy stem with branches that curl into each hollow and end in leaves, flowers or tendrils.',
  ripple: 'Waves are added together and cut into bands: rings from drops, the still lines of a vibrating plate, or the never-repeating waves of a quasicrystal.',
  cords: 'Cords wind around the bracelet; where they cross, the one nearer to you is drawn on top, so they twist and braid.',
  sand: 'Grains are piled up; any bead with four or more topples, giving one to each neighbour, until all settle (the abelian sandpile). 0 to 3 grains pick the colour.',
  sashiko: 'Japanese running-stitch rows: each row of stitches starts on or off, and the areas the stitches enclose always colour in two.',
  maze: 'A perfect maze (one route between any two places), joined end to end around the wrist. Its longest route can be traced in its own colour.',
};
export const SAMPLES = {
  kilim: { n: 'Kilim diamonds', rows: ['....B.......B...', '...BCB.....BCB..', '..BC.CB...BC.CB.', '.BC.D.CB.BC.D.CB', 'BC.DDD.CBC.DDD.C', '.BC.D.CB.BC.D.CB', '..BC.CB...BC.CB.', '...BCB.....BCB..'] },
  zigzag: { n: 'Zigzags', rows: ['B......B', '.B....B.', '..B..B..', '...BB...', '...CC...', '..C..C..', '.C....C.', 'C......C'] },
  maze: { n: 'Maze', rows: ['BBBBB.BBBB', 'B...B.B..B', 'B.B.B.B.BB', '..B...B...', 'BBB.BBBBB.', '....B.....', 'B.BBB.BBBB', 'B.....B..B'] },
  flowers: { n: 'Little flowers', rows: ['..........', '..C....C..', '.CDC..CDC.', '..C....C..', '..B....B..', '.BB....BB.', '..B....B..', '..........'] },
  bricks: { n: 'Bricks', rows: ['BBBBBBBB', 'B...B...', 'BBBBBBBB', '..B...B.', 'BBBBBBBB', 'C...C...', 'BBBBBBBB', '..C...C.'] },
  waves: { n: 'Waves', rows: ['..BBB...', '.B...B..', 'B..C..B.', '..C.C..B', '.C...C..', 'C.....CC', '........', 'DDDDDDDD'] },
};

const pmod = (a, n) => ((a % n) + n) % n;

// ---------- 1. wave function collapse (overlapping model) ----------
function wfcRun(S, N, aug, X, Y, R) {
  const pats = [], weights = [], index = new Map();
  const grab = (f) => { const p = new Int16Array(N * N); for (let dy = 0; dy < N; dy++) for (let dx = 0; dx < N; dx++) p[dy * N + dx] = f(dx, dy); return p; };
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    const base = grab((dx, dy) => S.d[((y + dy) % S.h) * S.w + ((x + dx) % S.w)]);
    const vs = [base];
    if (aug !== 'none') { vs.push(grab((dx, dy) => base[dy * N + (N - 1 - dx)]), grab((dx, dy) => base[(N - 1 - dy) * N + dx])); }
    if (aug === 'all') { let r = base; for (let k = 0; k < 3; k++) { const q = r; r = grab((dx, dy) => q[(N - 1 - dx) * N + dy]); vs.push(r); } }
    for (const v of vs) { const key = v.join(','); const at = index.get(key); if (at != null) weights[at]++; else { index.set(key, pats.length); pats.push(v); weights.push(1); } }
  }
  const T = pats.length, DX = [-1, 0, 1, 0], DY = [0, 1, 0, -1], OPP = [2, 3, 0, 1];
  const agree = (a, b, dx, dy) => {
    for (let y = Math.max(0, dy); y < Math.min(N, N + dy); y++) for (let x = Math.max(0, dx); x < Math.min(N, N + dx); x++) if (a[y * N + x] !== b[(y - dy) * N + (x - dx)]) return false;
    return true;
  };
  const prop = DX.map((dx, d) => pats.map((a) => { const l = []; pats.forEach((b, t2) => { if (agree(a, b, dx, DY[d])) l.push(t2); }); return Int32Array.from(l); }));
  const FX = X, FY = Math.max(1, Y - N + 1), cells = FX * FY;
  const logW = weights.map((w) => Math.log(w)), wl = weights.map((w, t) => w * logW[t]);
  const W0 = weights.reduce((a, b) => a + b, 0), WL0 = wl.reduce((a, b) => a + b, 0);
  for (let attempt = 0; attempt < 12; attempt++) {
    const wave = new Uint8Array(cells * T).fill(1), comp = new Int32Array(cells * T * 4);
    for (let i = 0; i < cells; i++) for (let t = 0; t < T; t++) for (let d = 0; d < 4; d++) comp[(i * T + t) * 4 + d] = prop[OPP[d]][t].length;
    const ones = new Int32Array(cells).fill(T), sw = new Float64Array(cells).fill(W0), swl = new Float64Array(cells).fill(WL0);
    const stack = []; let fail = false;
    const ban = (i, t) => {
      wave[i * T + t] = 0;
      for (let d = 0; d < 4; d++) comp[(i * T + t) * 4 + d] = 0;
      stack.push(i, t);
      ones[i]--; sw[i] -= weights[t]; swl[i] -= wl[t];
      if (ones[i] === 0) fail = true;
    };
    const propagate = () => {
      while (stack.length && !fail) {
        const t = stack.pop(), i = stack.pop(), x = i % FX, y = (i / FX) | 0;
        for (let d = 0; d < 4; d++) {
          const y2 = y + DY[d];
          if (y2 < 0 || y2 >= FY) continue;
          const i2 = y2 * FX + pmod(x + DX[d], FX), l = prop[d][t];
          for (let k = 0; k < l.length; k++) {
            const t2 = l[k], at = (i2 * T + t2) * 4 + d;
            if (--comp[at] === 0 && wave[i2 * T + t2]) ban(i2, t2);
          }
        }
      }
    };
    for (let step = 0; step < cells + 5 && !fail; step++) {
      let best = -1, be = Infinity;
      for (let i = 0; i < cells; i++) {
        if (ones[i] <= 1) continue;
        const e = Math.log(sw[i]) - swl[i] / sw[i] + R() * 1e-6;
        if (e < be) { be = e; best = i; }
      }
      if (best < 0) break;
      let r = R() * sw[best], pick = -1;
      for (let t = 0; t < T; t++) if (wave[best * T + t]) { r -= weights[t]; if (r <= 0) { pick = t; break; } }
      if (pick < 0) for (let t = T - 1; t >= 0; t--) if (wave[best * T + t]) { pick = t; break; }
      for (let t = 0; t < T; t++) if (t !== pick && wave[best * T + t]) ban(best, t);
      propagate();
    }
    if (fail) continue;
    const out = new Int16Array(X * Y);
    for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) {
      const fy = Math.min(y, FY - 1), oy = y - fy, i = fy * FX + x;
      let t = 0;
      for (let k = 0; k < T; k++) if (wave[i * T + k]) { t = k; break; }
      out[x * Y + y] = pats[t][oy * N];
    }
    return out;
  }
  return null;
}
function wfcEngine(l, W, Hs, ctx) {
  const cols = l.colors.length ? l.colors : [0, 1, 2, 3];
  let S;
  if (l.sample === 'tile' && ctx.tile) {
    const t = ctx.tile;
    S = { w: t.w, h: t.h, d: Int16Array.from(t.g, (v) => (v < 0 ? cols[0] ?? 0 : v)) };
  } else {
    const rows = (SAMPLES[l.sample] || SAMPLES.kilim).rows, w = rows[0].length, h = rows.length, d = new Int16Array(w * h);
    rows.forEach((row, y) => { for (let x = 0; x < w; x++) { const k = '.BCDEFGH'.indexOf(row[x]); d[y * w + x] = cols[Math.max(0, k) % cols.length]; } });
    S = { w, h, d };
  }
  const N = Math.max(2, Math.min(+l.n || 3, W, S.w, S.h));
  const R = rng(l.seed || 1);
  const res = wfcRun(S, N, l.aug || 'mirror', Hs, W, R);
  ctx.note = res ? '' : 'This sample could not be grown at this width; it is shown repeated instead. Try another seed, a looser pattern size, or a different sample.';
  const out = new Int16Array(W * Hs);
  for (let x = 0; x < Hs; x++) for (let y = 0; y < W; y++) out[x * W + (W - 1 - y)] = res ? res[x * W + y] : S.d[(y % S.h) * S.w + (x % S.w)];
  return out;
}

// ---------- 2. reaction–diffusion ----------
export const RD = { maze: [0.042, 0.06, 'Maze', 20], spots: [0.0367, 0.0649, 'Spots', 28], coral: [0.055, 0.062, 'Coral', 20], worms: [0.046, 0.064, 'Worms', 20], holes: [0.037, 0.058, 'Holes', 20], prints: [0.06, 0.062, 'Fingerprints', 20], dashes: [0.05, 0.064, 'Dots and dashes', 20] };
function rdEngine(l, W, Hs, ctx) {
  const [f, k] = RD[l.rd] || RD.maze, s = Math.max(0.4, +l.scale || 1), R = rng(l.seed || 1);
  const gw = Math.max(4, Math.round(W / s)), gh = Math.max(8, Math.round(Hs / s)), n = gw * gh;
  let A = new Float64Array(n).fill(1), B = new Float64Array(n), A2 = new Float64Array(n), B2 = new Float64Array(n);
  const mirror = l.sym === 'across' || l.sym === 'both';
  const seeds = Math.max(4, Math.round(n / (RD[l.rd]?.[3] || 28)));
  for (let q = 0; q < seeds; q++) {
    const cx = Math.floor(R() * gh), cy = Math.floor(R() * gw);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const x = pmod(cx + dx, gh), y = Math.min(gw - 1, Math.max(0, cy + dy));
      B[x * gw + y] = 0.25 + R() * 0.05; A[x * gw + y] = 0.5;
      if (mirror) { B[x * gw + (gw - 1 - y)] = B[x * gw + y]; A[x * gw + (gw - 1 - y)] = 0.5; }
    }
  }
  const iters = Math.max(200, Math.min(10000, l.iters | 0 || 3000));
  let best = null, bestSd = 0;
  for (let it = 0; it < iters; it++) {
    rdStep(A, B, A2, B2, gw, gh, f, k);
    [A, A2] = [A2, A]; [B, B2] = [B2, B];
    // narrow bands can settle into a flat state: keep the most patterned moment we see
    if ((it + 1) % 100 === 0 && it > iters * 0.3) {
      let m = 0, q = 0;
      for (let i = 0; i < n; i++) { m += B[i]; q += B[i] * B[i]; }
      const sd = Math.sqrt(Math.max(0, q / n - (m / n) ** 2));
      if (sd > bestSd * 1.02 || it + 1 === iters) { if (sd >= bestSd) { bestSd = sd; best = B.slice(); } }
    }
  }
  if (best) B = best;
  // sample back to beads (bilinear, periodic along)
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { if (B[i] < lo) lo = B[i]; if (B[i] > hi) hi = B[i]; }
  const fld = new Float32Array(W * Hs), span = hi - lo || 1;
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    const gx = (r + 0.5) / s - 0.5, gy = Math.min(gw - 1, Math.max(0, (c + 0.5) / s - 0.5)), x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const y1 = Math.min(gw - 1, y0 + 1), a0 = pmod(x0, gh) * gw, a1 = pmod(x0 + 1, gh) * gw;
    const v = (B[a0 + y0] * (1 - fy) + B[a0 + y1] * fy) * (1 - fx) + (B[a1 + y0] * (1 - fy) + B[a1 + y1] * fy) * fx;
    fld[r * W + c] = Math.min(0.9999, Math.max(0, (v - lo) / span));
  }
  let ramp = l.colors.length ? l.colors.filter((c) => c >= 0) : [0, 1];
  if (!ramp.length) ramp = [0, 1];
  if (l.lsort) ramp = sortByLightness(ramp, ctx.labs);
  return fieldToRamp(fld, W, Hs, ramp, l.cfield || 'smooth');
}

// One Gray–Scott step (kept in its own small function so the engine can optimise it).
function rdStep(A, B, A2, B2, gw, gh, f, k) {
  const kf = k + f;
  for (let x = 0; x < gh; x++) {
    const xm = (x === 0 ? gh - 1 : x - 1) * gw, x0 = x * gw, xp = (x === gh - 1 ? 0 : x + 1) * gw;
    for (let y = 0; y < gw; y++) {
      const ym = y > 0 ? y - 1 : 0, yp = y < gw - 1 ? y + 1 : gw - 1, i = x0 + y;
      const a = A[i], b = B[i];
      const la = 0.2 * (A[xm + y] + A[xp + y] + A[x0 + ym] + A[x0 + yp]) + 0.05 * (A[xm + ym] + A[xm + yp] + A[xp + ym] + A[xp + yp]) - a;
      const lb = 0.2 * (B[xm + y] + B[xp + y] + B[x0 + ym] + B[x0 + yp]) + 0.05 * (B[xm + ym] + B[xm + yp] + B[xp + ym] + B[xp + yp]) - b;
      const abb = a * b * b;
      A2[i] = a + 0.7 * la - abb + f * (1 - a);
      B2[i] = b + 0.35 * lb + abb - kf * b;
    }
  }
}

// ---------- regions and graph colouring, shared by the knot and patch engines ----------
// Label 4-connected runs of cells where open[i] is true. Periodic along the band.
function labelRegions(open, W, Hs) {
  const lab = new Int32Array(W * Hs).fill(-1), sizes = [];
  let n = 0;
  const q = new Int32Array(W * Hs);
  for (let s = 0; s < W * Hs; s++) {
    if (!open[s] || lab[s] >= 0) continue;
    let h = 0, t = 0; q[t++] = s; lab[s] = n; let size = 0;
    while (h < t) {
      const i = q[h++], r = (i / W) | 0, c = i % W; size++;
      const nb = [pmod(r - 1, Hs) * W + c, pmod(r + 1, Hs) * W + c, c > 0 ? i - 1 : -1, c < W - 1 ? i + 1 : -1];
      for (const j of nb) if (j >= 0 && open[j] && lab[j] < 0) { lab[j] = n; q[t++] = j; }
    }
    sizes.push(size); n++;
  }
  return { lab, n, sizes };
}

// ---------- 3. knotwork & Truchet tiles ----------
function knotEngine(l, W, Hs, ctx) {
  const s = Math.max(2, l.tsize | 0 || 5), th = Math.max(1, +l.thick || 1), R = rng(l.seed || 1), style = l.knot || 'arcs';
  const ny = Math.ceil(W / s), nx = Math.ceil(Hs / s), off = Math.floor((ny * s - W) / 2);
  const flip = Array.from({ length: nx * ny }, () => R() < 0.5);
  const line = new Uint8Array(W * Hs), hw = th * 0.5 + 0.2;
  for (let x = 0; x < Hs; x++) for (let y = 0; y < W; y++) {
    const yy = y + off, tx = Math.floor(x / s) % nx, ty = Math.floor(yy / s), u = x - Math.floor(x / s) * s + 0.5, v = yy - ty * s + 0.5, o = flip[tx * ny + ty];
    let on = false;
    if (style === 'arcs') {
      const [ax, ay, bx, by] = o ? [0, 0, s, s] : [s, 0, 0, s];
      on = Math.min(Math.abs(Math.hypot(u - ax, v - ay) - s / 2), Math.abs(Math.hypot(u - bx, v - by) - s / 2)) < hw;
    } else if (style === 'diag') {
      on = Math.abs(o ? u - v : u - (s - v)) / Math.SQRT2 < hw;
    } else {
      // knot: both diagonals (or both middle lines for "cross"); the line passing under breaks at the crossing
      const d1 = style === 'cross' ? Math.abs(u - s / 2) : Math.abs(u - v) / Math.SQRT2, d2 = style === 'cross' ? Math.abs(v - s / 2) : Math.abs(u - (s - v)) / Math.SQRT2;
      const under = (tx + ty) % 2 ? d1 : d2, over = (tx + ty) % 2 ? d2 : d1, nearC = Math.hypot(u - s / 2, v - s / 2) < th + 0.9;
      on = over < hw || (under < hw && !nearC);
    }
    line[x * W + (W - 1 - y)] = on ? 1 : 0;
  }
  return colourLinesAndRegions(l, W, Hs, ctx, line, R);
}
function colourLinesAndRegions(l, W, Hs, ctx, line, R) {
  const open = line.map((v) => (v ? 0 : 1)), { lab, n, sizes } = labelRegions(open, W, Hs);
  const adj = Array.from({ length: n }, () => new Set()), rad = Math.max(1, Math.ceil(+l.thick || 1));
  for (let i = 0; i < W * Hs; i++) {
    if (!line[i]) continue;
    const r = (i / W) | 0, c = i % W, ids = new Set();
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) { const cc = c + dc; if (cc < 0 || cc >= W) continue; const j = pmod(r + dr, Hs) * W + cc; if (lab[j] >= 0) ids.add(lab[j]); }
    const a = [...ids];
    for (let p = 0; p < a.length; p++) for (let q = p + 1; q < a.length; q++) { adj[a[p]].add(a[q]); adj[a[q]].add(a[p]); }
  }
  const cands = (l.colors.length ? l.colors : [0, 2]).filter((c) => c >= 0);
  const reg = colourRegions(adj, cands, ctx.labs, l.cregion || 'contrast', R, sizes);
  const lc = (l.colors2 || []).filter((c) => c >= 0);
  // strands: 8-connected line pieces, each takes the next line colour
  let strandOf = null;
  if (lc.length > 1) {
    strandOf = new Int32Array(W * Hs).fill(-1);
    let sN = 0;
    for (let s0 = 0; s0 < W * Hs; s0++) {
      if (!line[s0] || strandOf[s0] >= 0) continue;
      const st = [s0]; strandOf[s0] = sN;
      while (st.length) { const i = st.pop(), r = (i / W) | 0, c = i % W; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const cc = c + dc; if (cc < 0 || cc >= W) continue; const j = pmod(r + dr, Hs) * W + cc; if (line[j] && strandOf[j] < 0) { strandOf[j] = sN; st.push(j); } } }
      sN++;
    }
  }
  const out = new Int16Array(W * Hs);
  for (let i = 0; i < W * Hs; i++) out[i] = line[i] ? (lc.length ? lc[strandOf ? strandOf[i] % lc.length : 0] : -1) : lab[i] >= 0 ? reg[lab[i]] : -1;
  return out;
}

// ---------- 4. paper marbling ----------
export const MARBLES = { stones: 'Stone drops', combed: 'Combed', nonpareil: 'Nonpareil (fine comb)', chevron: 'Chevron', waves: 'Waves', swirl: 'Swirls' };
function marbleEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), P = Hs, labs = ctx.labs;
  const all = (l.colors.length ? l.colors : [0, 1, 2, 3]).filter((c) => c >= 0);
  const ground = all[0] ?? 0, cands = all.length > 1 ? all.slice(1) : all;
  const wrap = (dx) => dx - P * Math.round(dx / P);
  const ops = [];
  const evalAt = (x, y, upto) => {
    for (let k = upto - 1; k >= 0; k--) {
      const o = ops[k];
      if (o.t === 'drop') {
        const dx = wrap(x - o.x), dy = y - o.y, d2 = dx * dx + dy * dy;
        if (d2 < o.r2) return o.c;
        const f = Math.sqrt(1 - o.r2 / d2); x = o.x + dx * f; y = o.y + dy * f;
      } else if (o.t === 'combx') {
        const m = pmod(y - o.ph, o.sp), dist = Math.min(m, o.sp - m), idx = Math.round((y - o.ph) / o.sp);
        x -= (o.alt && idx % 2 ? -o.z : o.z) * Math.pow(o.u, dist);
      } else if (o.t === 'comby') {
        const m = pmod(x - o.ph, o.sp), dist = Math.min(m, o.sp - m);
        y -= o.z * Math.pow(o.u, dist);
      } else if (o.t === 'wave') {
        y -= o.a * Math.sin((2 * Math.PI * x) / o.len + o.ph);
      } else if (o.t === 'swirl') {
        const dx = wrap(x - o.x), dy = y - o.y, d = Math.hypot(dx, dy), th = -o.a * Math.exp(-d / o.rr), cs = Math.cos(th), sn = Math.sin(th);
        x = o.x + dx * cs - dy * sn; y = o.y + dx * sn + dy * cs;
      }
    }
    return ground;
  };
  const nd = Math.max(1, l.drops | 0 || 24), rs = Math.max(0.5, +l.dsize || 3.5), mode = l.cregion || 'contrast';
  let prev = ground;
  for (let k = 0; k < nd; k++) {
    const x = R() * P, y = R() * W, r = rs * (0.6 + 0.8 * R());
    let c;
    if (mode === 'cycle') c = cands[k % cands.length];
    else if (mode === 'random') c = cands[Math.floor(R() * cands.length)];
    else {
      const under = evalAt(x, y, ops.length), avoid = [labs[under], labs[prev]].filter(Boolean);
      if (mode === 'gentle') { let best = Infinity; c = cands[0]; for (const q of cands) { if (q === under) continue; const e = Math.min(...avoid.map((a) => deltaE(labs[q], a))) + R() * 3; if (e < best) { best = e; c = q; } } }
      else c = mostDifferent(cands, labs, avoid, R);
    }
    ops.push({ t: 'drop', x, y, r2: r * r, c }); prev = c;
  }
  const style = l.marble || 'combed', sp = Math.max(2, +l.comb || 5), u = Math.pow(0.5, 1 / Math.max(0.8, sp / 4));
  if (style === 'combed' || style === 'nonpareil') ops.push({ t: 'combx', sp, z: P / 14 + R() * 4, u, ph: R() * sp });
  if (style === 'nonpareil') { ops.push({ t: 'comby', sp: Math.max(2, sp / 2), z: W / 5, u: 0.6, ph: R() * sp }); ops.push({ t: 'combx', sp: Math.max(2, sp / 2), z: -P / 20, u: 0.6, ph: R() * sp }); }
  if (style === 'chevron') ops.push({ t: 'combx', sp, z: Math.max(4, sp * 1.5), u, ph: R() * sp, alt: true });
  if (style === 'waves') { const len = P / Math.max(1, Math.round(P / (sp * 4))); ops.push({ t: 'wave', a: W * 0.3, len, ph: R() * 6 }); ops.push({ t: 'combx', sp: sp * 1.5, z: sp, u, ph: R() * sp }); }
  if (style === 'swirl') for (let q = 0, m = Math.max(1, Math.round(P / (W * 1.5))); q < m; q++) ops.push({ t: 'swirl', x: ((q + R() * 0.5) * P) / m, y: W / 2 + (R() - 0.5) * W * 0.3, a: (R() < 0.5 ? -1 : 1) * (3 + R() * 3), rr: W * (0.3 + R() * 0.3) });
  const out = new Int16Array(W * Hs);
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) out[r * W + c] = evalAt(r + 0.5, c + 0.5, ops.length);
  return out;
}

// ---------- 5. patchwork quilt ----------
export const FILLS = { mixed: 'Mixed', solid: 'Plain blocks', triangles: 'Half-square triangles', stripes: 'Stripes', bullseye: "Bull's-eyes", checks: 'Checks', chevron: 'Chevrons' };
function patchEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), min = Math.max(1, l.minb | 0 || 3), leaves = [];
  const split = (x0, y0, x1, y1, depth) => {
    const w = x1 - x0, h = y1 - y0, canX = w >= 2 * min, canY = h >= 2 * min;
    if ((!canX && !canY) || depth > 6 || (depth > 1 && R() < 0.22)) { leaves.push({ x0, y0, w, h }); return; }
    const alongX = canX && (!canY || w * (0.6 + R() * 0.8) > h);
    if (alongX) { const cut = x0 + min + Math.floor(R() * (w - 2 * min + 1)); split(x0, y0, cut, y1, depth + 1); split(cut, y0, x1, y1, depth + 1); }
    else { const cut = y0 + min + Math.floor(R() * (h - 2 * min + 1)); split(x0, y0, x1, cut, depth + 1); split(x0, cut, x1, y1, depth + 1); }
  };
  for (let x = 0; x < Hs;) {
    let len = Math.max(min, Math.round(W * (0.8 + R() * 0.9)));
    if (Hs - (x + len) < min) len = Hs - x;
    split(x, 0, x + len, W, 0);
    x += len;
  }
  const id = new Int32Array(W * Hs);
  leaves.forEach((b, k) => { for (let x = b.x0; x < b.x0 + b.w; x++) for (let y = b.y0; y < b.y0 + b.h; y++) id[x * W + y] = k; });
  const adj = leaves.map(() => new Set());
  for (let x = 0; x < Hs; x++) for (let y = 0; y < W; y++) {
    const a = id[x * W + y], b = id[pmod(x + 1, Hs) * W + y];
    if (a !== b) { adj[a].add(b); adj[b].add(a); }
    if (y + 1 < W) { const c = id[x * W + y + 1]; if (a !== c) { adj[a].add(c); adj[c].add(a); } }
  }
  const cands = (l.colors.length ? l.colors : [1, 2, 3]).filter((c) => c >= 0), labs = ctx.labs, mode = l.cregion || 'contrast';
  const prim = colourRegions(adj, cands, labs, mode, R, leaves.map((b) => b.w * b.h));
  const kinds = l.fills && l.fills !== 'mixed' ? [l.fills] : ['solid', 'solid', 'triangles', 'stripes', 'bullseye', 'checks', 'chevron'];
  leaves.forEach((b, k) => {
    b.p = prim[k];
    const others = cands.filter((c) => c !== b.p);
    b.s = !others.length ? b.p : mode === 'gentle' ? others.reduce((m, c) => (deltaE(labs[c], labs[b.p]) < deltaE(labs[m], labs[b.p]) ? c : m), others[0]) : mostDifferent(others, labs, [labs[b.p]], R);
    b.kind = kinds[Math.floor(R() * kinds.length)]; b.o = R() < 0.5;
  });
  const seam = l.seams ? (l.colors2 || []).find((c) => c >= 0) : undefined;
  const out = new Int16Array(W * Hs);
  for (let x = 0; x < Hs; x++) for (let y = 0; y < W; y++) {
    const b = leaves[id[x * W + y]], u = x - b.x0, v = y - b.y0, { p, s } = b;
    let col = p;
    if (seam != null && (u === 0 || v === 0)) col = seam;
    else switch (b.kind) {
      case 'triangles': col = (b.o ? u / b.w + v / b.h : u / b.w + (b.h - 1 - v) / b.h) < 0.95 ? p : s; break;
      case 'stripes': col = ((b.o ? u : v) % 2) ? s : p; break;
      case 'bullseye': col = Math.min(u, v, b.w - 1 - u, b.h - 1 - v) % 2 ? s : p; break;
      case 'checks': col = ((u >> 1) + (v >> 1)) % 2 ? s : p; break;
      case 'chevron': col = (u + Math.abs(v - (b.h - 1) / 2)) % 4 < 2 ? p : s; break;
    }
    out[x * W + (W - 1 - y)] = col;
  }
  return out;
}

// ---------- helpers for engines 6–15 ----------
const cols = (l, d) => { const c = (l.colors.length ? l.colors : d).filter((x) => x >= 0); return c.length ? c : d; };
const col2 = (l) => (l.colors2 || []).find((c) => c >= 0) ?? -1;
// Smooth noise that joins up end to end: a sum of waves with whole turns along the band.
function waveField(W, Hs, R, n, size, stretch = 1) {
  const ws = [];
  for (let k = 0; k < n; k++) {
    const turns = Math.max(1, Math.round((Hs / (W * size * stretch)) * (0.5 + R()))), ky = ((2 * Math.PI) / (W * size)) * (R() * 2 - 1);
    ws.push([(2 * Math.PI * turns) / Hs, ky, R() * 6.283, 1 / (1 + k * 0.35)]);
  }
  const f = new Float32Array(W * Hs);
  let lo = Infinity, hi = -Infinity;
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    let v = 0;
    for (const [kx, ky, ph, a] of ws) v += a * Math.sin(kx * r + ky * c + ph);
    f[r * W + c] = v; if (v < lo) lo = v; if (v > hi) hi = v;
  }
  for (let i = 0; i < f.length; i++) f[i] = Math.min(0.9999, (f[i] - lo) / (hi - lo || 1));
  return f;
}
const pingpong = (k, n) => { if (n < 2) return 0; const m = k % (2 * n - 2); return m < n ? m : 2 * n - 2 - m; };

// ---------- 6. stained glass (Voronoi) ----------
export const GLASS = { glass: 'Stained glass (lead lines)', cells: 'Plain cells', crackle: 'Crackle glaze', pebbles: 'Pebbles' };
function glassEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.glass || 'glass', cs = Math.max(1.5, (+l.csize || 5) * (mode === 'crackle' ? 0.6 : 1));
  const n = Math.max(3, Math.round((W * Hs) / (cs * cs))), px = new Float64Array(n), py = new Float64Array(n);
  for (let k = 0; k < n; k++) { px[k] = R() * Hs; py[k] = R() * W; }
  const wrap = (d) => d - Hs * Math.round(d / Hs), site = new Int32Array(W * Hs), d1 = new Float32Array(W * Hs);
  const nb = Math.max(1, Math.floor(Hs / cs)), bw = Hs / nb;
  const assign = () => {
    const bins = Array.from({ length: nb }, () => []);
    for (let k = 0; k < n; k++) bins[Math.min(nb - 1, Math.floor(pmod(px[k], Hs) / bw))].push(k);
    const reach = Math.min(Math.floor(nb / 2), 2 + Math.ceil(W / bw));
    for (let r = 0; r < Hs; r++) {
      const b0 = Math.floor((r + 0.5) / bw);
      for (let c = 0; c < W; c++) {
        let best = -1, bd = Infinity;
        for (let db = -reach; db <= reach; db++) for (const k of bins[pmod(b0 + db, nb)]) {
          const dx = wrap(r + 0.5 - px[k]), dy = c + 0.5 - py[k], d = mode === 'pebbles' ? dx * dx + dy * dy * 1.3 : dx * dx + dy * dy;
          if (d < bd) { bd = d; best = k; }
        }
        site[r * W + c] = best; d1[r * W + c] = Math.sqrt(bd);
      }
    }
  };
  assign();
  if (mode !== 'crackle') for (let it = 0; it < 2; it++) {
    // Lloyd relaxation: move every point to the middle of its cell, for evener glass
    const sx = new Float64Array(n), sy = new Float64Array(n), cnt = new Float64Array(n);
    for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) { const k = site[r * W + c]; sx[k] += wrap(r + 0.5 - px[k]); sy[k] += c + 0.5; cnt[k]++; }
    for (let k = 0; k < n; k++) if (cnt[k]) { px[k] = pmod(px[k] + sx[k] / cnt[k], Hs); py[k] = sy[k] / cnt[k]; }
    assign();
  }
  const line = new Uint8Array(W * Hs), adj = Array.from({ length: n }, () => new Set()), sizes = new Array(n).fill(0);
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    const i = r * W + c, a = site[i], b = site[pmod(r + 1, Hs) * W + c], e = c + 1 < W ? site[i + 1] : a;
    sizes[a]++;
    if (a !== b) { adj[a].add(b); adj[b].add(a); }
    if (a !== e) { adj[a].add(e); adj[e].add(a); }
    if (mode !== 'cells' && (a !== b || a !== e)) line[i] = 1;
    if (mode === 'pebbles' && d1[i] > cs * 0.5) line[i] = 1;
  }
  const reg = colourRegions(adj, cols(l, [1, 2, 3]), ctx.labs, l.cregion || 'contrast', R, sizes), lc = col2(l);
  const out = new Int16Array(W * Hs);
  for (let i = 0; i < out.length; i++) out[i] = line[i] ? lc : reg[site[i]];
  return out;
}

// ---------- 7. contour lines ----------
export const CONTOURS = { lines: 'Contour lines', terraces: 'Terraces', both: 'Terraces with lines', wood: 'Wood grain' };
function contourEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.contour || 'lines', L = Math.max(2, l.levels | 0 || 6), sc = Math.max(0.4, +l.scale || 1);
  const f = waveField(W, Hs, R, 8, sc * 1.1, mode === 'wood' ? 4 : 1), lvl = new Int16Array(W * Hs);
  for (let i = 0; i < f.length; i++) lvl[i] = Math.min(L - 1, Math.floor(f[i] * L));
  let ramp = cols(l, [0, 1, 2, 3]);
  if (l.lsort) ramp = sortByLightness(ramp, ctx.labs);
  const lc = (l.colors2 || []).filter((c) => c >= 0), out = new Int16Array(W * Hs);
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    const i = r * W + c, v = lvl[i], edge = v !== lvl[pmod(r + 1, Hs) * W + c] || (c + 1 < W && v !== lvl[i + 1]);
    const area = mode === 'lines' ? ramp[0] : mode === 'wood' ? ramp[v % Math.min(2, ramp.length)] : ramp[pingpong(v, ramp.length)];
    const lineCol = lc.length ? lc[v % lc.length] : ramp[(ramp.length - 1) % ramp.length];
    out[i] = edge && mode !== 'terraces' ? lineCol : area;
  }
  return out;
}

// ---------- 8. frost and lightning (diffusion-limited aggregation) ----------
export const FROSTS = { frost: 'Frost from both edges', moss: 'Moss from one edge', tree: 'Lightning from the middle', coral: 'Coral from scattered seeds' };
function frostEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.frost || 'frost', n = W * Hs, age = new Int32Array(n).fill(-1);
  const target = Math.round(n * Math.min(0.7, Math.max(0.05, (+l.fill || 25) / 100)));
  let count = 0;
  const put = (r, c) => { const i = pmod(r, Hs) * W + c; if (age[i] < 0) age[i] = count++; };
  const gap = Math.max(2, Math.round(W / 3));
  if (mode === 'frost') for (let r = 0; r < Hs; r += gap) { put(r + Math.floor(R() * gap), 0); put(r + Math.floor(R() * gap), W - 1); }
  else if (mode === 'moss') for (let r = 0; r < Hs; r += gap) put(r + Math.floor(R() * gap), 0);
  else if (mode === 'tree') for (let r = 0; r < Hs; r += W) put(r + Math.floor(R() * 3), W >> 1);
  else for (let k = 0, m = Math.max(2, Math.round(n / 70)); k < m; k++) put(Math.floor(R() * Hs), Math.floor(R() * W));
  const touch = (r, c) => (c > 0 && age[r * W + c - 1] >= 0) || (c < W - 1 && age[r * W + c + 1] >= 0) || age[pmod(r - 1, Hs) * W + c] >= 0 || age[pmod(r + 1, Hs) * W + c] >= 0;
  let budget = 3e6;
  while (count < target && budget > 0) {
    let r = Math.floor(R() * Hs), c = mode === 'frost' ? (W >> 1) + Math.floor((R() - 0.5) * 3) : mode === 'moss' ? W - 1 : mode === 'tree' ? (R() < 0.5 ? 0 : W - 1) : Math.floor(R() * W);
    c = Math.max(0, Math.min(W - 1, c));
    if (age[r * W + c] >= 0 || touch(r, c)) { budget -= 5; continue; }
    for (let s = 0; s < W * W * 6 && budget > 0; s++, budget--) {
      if (touch(r, c)) { age[r * W + c] = count++; break; }
      const d = Math.floor(R() * 4);
      if (d === 0) r = pmod(r + 1, Hs); else if (d === 1) r = pmod(r - 1, Hs); else if (d === 2) { if (c < W - 1) c++; } else if (c > 0) c--;
      if (age[r * W + c] >= 0) break; // cannot happen with sticking on touch, kept as a guard
    }
  }
  const ramp = cols(l, [0, 1, 2, 3]), ground = ramp[0], ink = ramp.length > 1 ? ramp.slice(1) : ramp, out = new Int16Array(n);
  for (let i = 0; i < n; i++) out[i] = age[i] < 0 ? ground : ink[Math.min(ink.length - 1, Math.floor((age[i] / Math.max(1, count)) * ink.length))];
  return out;
}

// ---------- 9. life-like cellular automata ----------
export const LIFE = { maze: 'Maze (B3/S12345)', mazectric: 'Corridors (B3/S1234)', coral: 'Coral (B3/S45678)', anneal: 'Blobs (anneal)', camo: 'Camouflage (majority vote)', life: 'Game of Life', highlife: 'HighLife', day: 'Day & night' };
const LIFE_RULES = { maze: ['3', '12345'], mazectric: ['3', '1234'], coral: ['3', '45678'], anneal: ['4678', '35678'], camo: ['5678', '45678'], life: ['3', '23'], highlife: ['36', '23'], day: ['3678', '34678'] };
function lifeEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), [b, s] = LIFE_RULES[l.life] || LIFE_RULES.maze, born = new Uint8Array(9), keep = new Uint8Array(9);
  for (const ch of b) born[+ch] = 1;
  for (const ch of s) keep[+ch] = 1;
  const n = W * Hs, dens = Math.min(0.9, Math.max(0.05, (+l.fill || 40) / 100));
  let cur = new Uint8Array(n), nxt = new Uint8Array(n);
  const age = new Int32Array(n);
  if (['maze', 'mazectric'].includes(l.life) && l.start === 'sparks') {
    // mazes and coral grow out from a few small sparks
    for (let k = 0, m = Math.max(2, Math.round((Hs / W) * 1.5)); k < m; k++) {
      const r0 = Math.floor(R() * Hs), c0 = Math.floor(R() * Math.max(1, W - 3));
      for (let dr = 0; dr < 5; dr++) for (let dc = 0; dc < 5; dc++) if (c0 + dc < W && R() < Math.max(0.45, dens)) cur[pmod(r0 + dr, Hs) * W + c0 + dc] = 1;
    }
  } else for (let i = 0; i < n; i++) cur[i] = R() < (['maze', 'mazectric'].includes(l.life) ? dens * 0.35 : dens) ? 1 : 0;
  const gens = Math.max(1, Math.min(400, l.gens | 0 || 40)), start = cur.slice();
  for (let g = 0, tries = 0; g < gens; g++) {
    for (let r = 0; r < Hs; r++) {
      const rm = pmod(r - 1, Hs) * W, r0 = r * W, rp = pmod(r + 1, Hs) * W;
      for (let c = 0; c < W; c++) {
        // the band's edges act as mirrors, so shapes are not eaten away at the sides
        const cl = c > 0 ? c - 1 : c, cr = c < W - 1 ? c + 1 : c;
        let k = cur[rm + c] + cur[rp + c] + cur[rm + cl] + cur[r0 + cl] + cur[rp + cl] + cur[rm + cr] + cur[r0 + cr] + cur[rp + cr];

        const v = cur[r0 + c] ? keep[k] : born[k];
        nxt[r0 + c] = v; age[r0 + c] = v ? age[r0 + c] + 1 : 0;
      }
    }
    [cur, nxt] = [nxt, cur];
    if (!cur.some(Boolean) && tries++ < 3) {
      // everything died out: start again from a random soup
      for (let i = 0; i < n; i++) cur[i] = R() < Math.max(0.3, dens) ? 1 : 0;
      age.fill(0); g = -1; void start;
    }
  }
  const ramp = cols(l, [0, 1, 2, 3]), out = new Int16Array(n);
  if (l.lcol === 'regions') {
    const A = labelRegions(cur, W, Hs), D = labelRegions(cur.map((v) => 1 - v), W, Hs), N = A.n + D.n;
    const id = (i) => (cur[i] ? A.lab[i] : A.n + D.lab[i]), adj = Array.from({ length: N }, () => new Set());
    for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
      const i = r * W + c, a = id(i), x = id(pmod(r + 1, Hs) * W + c);
      if (a !== x) { adj[a].add(x); adj[x].add(a); }
      if (c + 1 < W) { const y = id(i + 1); if (a !== y) { adj[a].add(y); adj[y].add(a); } }
    }
    const reg = colourRegions(adj, ramp, ctx.labs, l.cregion || 'contrast', R, [...A.sizes, ...D.sizes]);
    for (let i = 0; i < n; i++) out[i] = reg[id(i)];
    return out;
  }
  // colour by when each bead was born, so growth shows as rings
  const ink = ramp.length > 1 ? ramp.slice(1) : ramp;
  let first = gens, last = 0;
  for (let i = 0; i < n; i++) if (cur[i]) { const b = gens - age[i]; if (b < first) first = b; if (b > last) last = b; }
  for (let i = 0; i < n; i++) out[i] = cur[i] ? ink[Math.min(ink.length - 1, Math.floor(((gens - age[i] - first) / Math.max(1, last - first + 1)) * ink.length))] : ramp[0];
  return out;
}

// ---------- 10. climbing vines ----------
export const VINES = { leafy: 'Leafy vine', flowering: 'Flowering vine', curly: 'Curly tendrils', twin: 'Two vines twining' };
function vineEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.vine || 'leafy', cs = cols(l, [0, 1, 2, 3]);
  const ground = cs[0], stem = cs[1 % cs.length], leaf = cs[2 % cs.length], bloom = cs[3 % cs.length];
  const g = new Int16Array(W * Hs).fill(ground), cy = (W - 1) / 2;
  const plot = (x, y, c) => { const cc = Math.round(y); if (cc < 0 || cc >= W) return; g[pmod(Math.round(x), Hs) * W + cc] = c; };
  const disc = (x, y, rad, c) => { const k = Math.ceil(rad); for (let dx = -k; dx <= k; dx++) for (let dy = -k; dy <= k; dy++) if (dx * dx + dy * dy <= rad * rad + 0.3) plot(x + dx, y + dy, c); };
  const leafAt = (x, y, th, len, wid, c) => {
    for (let t = 0; t <= 1; t += 0.5 / len) { const w = wid * Math.sin(Math.PI * Math.min(1, t * 1.15)); for (let s = -w; s <= w; s += 0.4) plot(x + Math.cos(th) * t * len - Math.sin(th) * s, y + Math.sin(th) * t * len + Math.cos(th) * s, c); }
  };
  const turns = Math.max(1, Math.round(Hs / Math.max(6, +l.vwave || W * 1.7))), amp = cy * (mode === 'twin' ? 0.62 : 0.42);
  const phases = mode === 'twin' ? [0, Math.PI] : [R() * 6.283], q = Hs / (4 * turns);
  const yAt = (x, ph) => cy + amp * Math.sin((2 * Math.PI * turns * x) / Hs + ph);
  const tips = [];
  for (const ph of phases) for (let k = 0; k < 2 * turns; k++) {
    if (mode === 'twin' && R() < 0.4) continue;
    // a branch leaves each crest and curls down into the hollow beside it
    const a = Math.PI / 2 + k * Math.PI - ph, xc = (a / (2 * Math.PI * turns)) * Hs, side = Math.sin(a + ph) > 0 ? -1 : 1;
    let x = xc - q * 0.45, y = yAt(x, ph), th = Math.atan2(side * 0.9, 1), curv = side * (0.12 + R() * 0.08) * (mode === 'curly' ? 1.6 : 1);
    const len = Math.max(3, amp * (mode === 'curly' ? 2.6 : 1.6) * (0.8 + R() * 0.4));
    for (let s = 0; s < len; s += 0.4) { plot(x, y, stem); x += Math.cos(th) * 0.4; y += Math.sin(th) * 0.4; th += curv * 0.4; if (mode === 'curly') curv *= 1.03; if (y < 0.5 || y > W - 1.5) th -= Math.sign(Math.sin(th)) * 0.4; }
    tips.push({ x, y, th, k });
  }
  for (const ph of phases) for (let x = 0; x < Hs; x += 0.25) plot(x, yAt(x, ph), stem);
  const lw = Math.max(0.8, W / 12), ll = Math.max(2.5, W / 3.5);
  if (mode === 'leafy' || mode === 'flowering') for (const ph of phases) for (let k = 1; k < 4 * turns; k += 2) {
    // little leaves along the main stem
    const x = ((k + 0.5) / (4 * turns)) * Hs;
    leafAt(x, yAt(x, ph), (k % 4 === 1 ? 1 : -1) * 1.1, ll * 0.6, lw * 0.7, leaf);
  }
  for (const t of tips) {
    if (mode === 'leafy' || (mode === 'twin' && t.k % 2)) leafAt(t.x, t.y, t.th, ll, lw, leaf);
    else if (mode === 'flowering' || mode === 'twin') { const rr = Math.max(1, W / 9); for (let p = 0; p < 5; p++) { const a = (p * 2 * Math.PI) / 5; disc(t.x + Math.cos(a) * rr * 1.2, t.y + Math.sin(a) * rr * 1.2, rr * 0.75, leaf); } disc(t.x, t.y, rr * 0.7, bloom); }
    else disc(t.x, t.y, 0.5, bloom);
  }
  return g;
}

// ---------- 11. ripples and quasicrystals ----------
export const RIPPLES = { rings: 'Rings from drops', chladni: 'Chladni figures', quasi5: 'Quasicrystal (5-fold)', quasi7: 'Quasicrystal (7-fold)', moire: 'Moiré' };
function rippleEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.ripple || 'rings', sc = Math.max(0.4, +l.scale || 1), f = new Float32Array(W * Hs);
  const wrap = (d) => d - Hs * Math.round(d / Hs), lam = sc * (mode === 'quasi5' || mode === 'quasi7' ? 6.5 : mode === 'moire' ? 3.5 : 4.5);
  const src = Array.from({ length: Math.max(2, Math.round(Hs / (W * 1.2))) }, () => [R() * Hs, R() * W]);
  const turns = Math.max(1, Math.round(Hs / (W * 1.5 * sc))), m = 1 + Math.floor(R() * 3), nn = m + 1 + Math.floor(R() * 2);
  const ang = R() * 6.283, th = 0.18 + R() * 0.2;
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    const x = r + 0.5, y = c + 0.5;
    let v = 0;
    if (mode === 'rings') for (const [sx, sy] of src) v += Math.cos((Math.hypot(wrap(x - sx), y - sy) * 2 * Math.PI) / lam);
    else if (mode === 'chladni') { const u = (Math.PI * turns * x * 2) / Hs, w = (Math.PI * y) / W; v = Math.cos(m * u) * Math.cos(nn * w) - Math.cos(nn * u) * Math.cos(m * w); }
    else if (mode === 'moire') v = Math.cos((2 * Math.PI * (x * Math.cos(ang) + y * Math.sin(ang))) / lam) + Math.cos((2 * Math.PI * (x * Math.cos(ang + th) + y * Math.sin(ang + th))) / (lam * 1.05));
    else { const k = mode === 'quasi7' ? 7 : 5; for (let j = 0; j < k; j++) { const a = (Math.PI * j) / k + ang; v += Math.cos((2 * Math.PI * (x * Math.cos(a) + (y - W / 2) * Math.sin(a))) / lam); } }
    f[r * W + c] = v;
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < f.length; i++) f[i] = Math.min(0.9999, (f[i] - lo) / (hi - lo || 1));
  let ramp = cols(l, [0, 1, 2]);
  if (l.lsort) ramp = sortByLightness(ramp, ctx.labs);
  return fieldToRamp(f, W, Hs, ramp, l.cfield || 'bands');
}

// ---------- 12. twisted cords ----------
export const CORDS = { twist: 'Twisted rope', braid: 'Three-strand braid', waves: 'Crossing waves', ribbons: 'Wide ribbons' };
function cordEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.cords || 'twist', k = mode === 'braid' ? 3 : Math.max(2, Math.min(6, l.ncords | 0 || 3));
  const hw = Math.max(0.5, ((+l.cwidth || 2) * (mode === 'ribbons' ? 1.6 : 1)) / 2), A = Math.max(0.5, (W - 1) / 2 - hw * 0.6), cy = (W - 1) / 2;
  const turns = Math.max(1, Math.round(Hs / Math.max(4, +l.turns || 18))), base = (2 * Math.PI * turns) / Hs;
  const cord = Array.from({ length: k }, (_, j) => ({ ph: (2 * Math.PI * j) / k + (mode === 'waves' ? R() * 2 : 0), m: mode === 'waves' ? 1 + Math.floor(R() * 2) : 1, z: R() }));
  const cs = cols(l, [0, 1, 2, 3]), ground = cs[0], inks = cs.length > 1 ? cs.slice(1) : cs, oc = col2(l), out = new Int16Array(W * Hs);
  for (let r = 0; r < Hs; r++) {
    const ys = cord.map((q) => { const t = base * q.m * (r + 0.5) + q.ph; return [cy + A * Math.sin(t), mode === 'braid' ? Math.sin(2 * t) : mode === 'waves' ? Math.cos(t) + q.z * 0.5 : Math.cos(t)]; });
    for (let c = 0; c < W; c++) {
      let best = -1, bz = -Infinity, near = false;
      ys.forEach(([y, z], j) => { const d = Math.abs(c - y); if (d <= hw && z > bz) { bz = z; best = j; } else if (d <= hw + 1) near = true; });
      out[r * W + c] = best >= 0 ? inks[best % inks.length] : near && oc >= 0 ? oc : ground;
    }
  }
  return out;
}

// ---------- 13. sandpiles ----------
export const SANDS = { drops: 'Grains dropped in the middle', identity: 'Identity pile (its own zero)', full: 'Full pile, then a nudge', rain: 'Grains rained at random' };
function sandEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), mode = l.sand || 'drops', n = W * Hs, G = Math.max(10, l.grains | 0 || 800);
  const stab = (v, box = 0) => {
    // topple every pile of four or more; grains that fall off the top or bottom edge are lost
    const q = [];
    for (let i = 0; i < n; i++) if (v[i] >= 4) q.push(i);
    let guard = 4e7;
    while (q.length && guard-- > 0) {
      const i = q.pop();
      if (v[i] < 4) continue;
      const t = v[i] >> 2, r = (i / W) | 0, c = i % W;
      v[i] -= 4 * t;
      // in box mode every block of 'box' rows is its own pile, with sinks at both ends
      const a = pmod(r - 1, Hs) * W + c, b = pmod(r + 1, Hs) * W + c, lo = box && r % box === 0, hi = box && (r % box === box - 1 || r === Hs - 1);
      if (!lo) { v[a] += t; if (v[a] >= 4) q.push(a); }
      if (!hi) { v[b] += t; if (v[b] >= 4) q.push(b); }
      if (c > 0) { v[i - 1] += t; if (v[i - 1] >= 4) q.push(i - 1); }
      if (c < W - 1) { v[i + 1] += t; if (v[i + 1] >= 4) q.push(i + 1); }
    }
    return v;
  };
  let v = new Int32Array(n);
  const cents = Math.max(1, Math.round(Hs / (W * 1.4))), mid = W >> 1;
  if (mode === 'identity') { const bx = Math.max(3, Math.round(Hs / Math.max(1, Math.round(Hs / W)))); const a = stab(new Int32Array(n).fill(6), bx); v = stab(a.map((x) => 6 - x), bx); }
  else if (mode === 'full') { v.fill(3); for (let k = 0; k < cents; k++) v[Math.floor(((k + 0.5) * Hs) / cents) * W + mid] += 1 + Math.floor(G / 400); stab(v); }
  else if (mode === 'rain') { for (let k = 0; k < cents * 3; k++) v[Math.floor(R() * Hs) * W + Math.floor(R() * W)] += Math.round(G / 3); stab(v); }
  else { for (let k = 0; k < cents; k++) v[Math.floor(((k + 0.5) * Hs) / cents) * W + mid] += G; stab(v); }
  const cs = cols(l, [0, 1, 2, 3]), out = new Int16Array(n);
  for (let i = 0; i < n; i++) out[i] = cs[Math.min(3, v[i]) % cs.length];
  return out;
}

// ---------- 14. hitomezashi stitching ----------
export const SASHIKO = { random: 'Random', diamonds: 'Diamonds', stairs: 'Steps', mixed: 'Half random, half steps' };
function sashikoEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), s = Math.max(2, Math.min(5, l.ssize | 0 || 3)), mode = l.sashiko || 'random', odds = (l.odds ?? 50) / 100;
  const nA = Math.ceil(W / s) + 1, nX = Math.ceil(Hs / s), midA = (nA - 1) / 2;
  const bit = (k, isAcross) => {
    if (mode === 'diamonds') {
      // up-and-down counts with a repeat at each turn: the stitches fold into nested diamonds
      if (!isAcross) return Math.floor(Math.abs(k - midA)) % 2;
      const T = Math.max(1, nA - 1), v = k % (2 * T + 2);
      return (v <= T ? v : 2 * T + 1 - v) % 2;
    }
    if (mode === 'stairs' || (mode === 'mixed' && isAcross)) return Math.floor(k / 2) % 2;
    return R() < odds ? 1 : 0;
  };
  const along = Array.from({ length: nA }, (_, k) => bit(k, false)), across = Array.from({ length: nX }, (_, j) => bit(j, true));
  const off = Math.floor((nA * s - s - W) / 2), line = new Uint8Array(W * Hs);
  const segA = (k, j) => (pmod(j, nX) + along[pmod(k, nA)]) % 2 === 0, segX = (j, k) => (pmod(k, nA) + across[pmod(j, nX)]) % 2 === 0;
  for (let r = 0; r < Hs; r++) for (let c = 0; c < W; c++) {
    const y = c + off, onA = pmod(y, s) === 0, onX = r % s === 0, k = Math.floor(y / s), j = Math.floor(r / s);
    let on = false;
    if (onA && onX) on = segA(k, j) || segA(k, j - 1) || segX(j, k) || segX(j, k - 1);
    else if (onA) on = segA(k, j);
    else if (onX) on = segX(j, k);
    line[r * W + c] = on ? 1 : 0;
  }
  return colourLinesAndRegions({ ...l, thick: 1 }, W, Hs, ctx, line, R);
}

// ---------- 15. perfect mazes ----------
export const MAZES = { backtrack: 'Long and winding (backtracker)', prim: 'Bushy (Prim)', binary: 'Diagonal (binary tree)', braid: 'Loops, no dead ends' };
function mazeEngine(l, W, Hs, ctx) {
  const R = rng(l.seed || 1), cw = Math.max(1, Math.min(3, l.corr | 0 || 1)), p = cw + 1, mode = l.maze || 'backtrack';
  const nc = Math.max(1, Math.floor((W - 1) / p)), nr = Math.max(2, Math.floor(Hs / p)), off = Math.floor((W - (nc * p + 1)) / 2);
  const N = nr * nc, links = Array.from({ length: N }, () => new Set()), id = (i, j) => pmod(i, nr) * nc + j;
  const nbs = (i, j) => [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([, b]) => b >= 0 && b < nc).map(([a, b]) => id(a, b));
  const link = (a, b) => { links[a].add(b); links[b].add(a); };
  if (mode === 'binary') { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { if (j + 1 < nc && R() < 0.5) link(id(i, j), id(i, j + 1)); else link(id(i, j), id(i + 1, j)); } }
  else if (mode === 'prim') {
    const seen = new Uint8Array(N), front = [];
    const add = (c) => { seen[c] = 1; for (const d of nbs((c / nc) | 0, c % nc)) if (!seen[d]) front.push([c, d]); };
    add(Math.floor(R() * N));
    while (front.length) { const k = Math.floor(R() * front.length), [a, b] = front[k]; front[k] = front[front.length - 1]; front.pop(); if (seen[b]) continue; link(a, b); add(b); }
  } else {
    const seen = new Uint8Array(N), st = [Math.floor(R() * N)];
    seen[st[0]] = 1;
    while (st.length) {
      const c = st[st.length - 1], opts = nbs((c / nc) | 0, c % nc).filter((d) => !seen[d]);
      if (!opts.length) { st.pop(); continue; }
      const d = opts[Math.floor(R() * opts.length)]; link(c, d); seen[d] = 1; st.push(d);
    }
    if (mode === 'braid') for (let c = 0; c < N; c++) if (links[c].size === 1) { const opts = nbs((c / nc) | 0, c % nc).filter((d) => !links[c].has(d)); if (opts.length) link(c, opts[Math.floor(R() * opts.length)]); }
  }
  // the longest route: the farthest cell from anywhere, then the farthest from that
  const bfs = (s0) => { const d = new Int32Array(N).fill(-1), from = new Int32Array(N).fill(-1), q = [s0]; d[s0] = 0; for (let h = 0; h < q.length; h++) for (const b of links[q[h]]) if (d[b] < 0) { d[b] = d[q[h]] + 1; from[b] = q[h]; q.push(b); } let far = s0; for (let c = 0; c < N; c++) if (d[c] > d[far]) far = c; return { far, from }; };
  const a = bfs(0).far, { far: b, from } = bfs(a), onPath = new Uint8Array(N), pathLinks = new Set();
  for (let c = b; c >= 0; c = from[c]) { onPath[c] = 1; if (from[c] >= 0) pathLinks.add(c + ',' + from[c]).add(from[c] + ',' + c); }
  const cs = cols(l, [0, 1]), wall = cs[0], room = cs[1 % cs.length], pc = col2(l), H2 = nr * p, out = new Int16Array(W * Hs).fill(wall);
  const set = (r, c, cell, other) => { if (r >= Hs || c < 0 || c >= W) return; out[r * W + c] = pc >= 0 && (other == null ? onPath[cell] : pathLinks.has(cell + ',' + other)) ? pc : room; };
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
    const c0 = id(i, j), r0 = i * p + 1, y0 = off + j * p + 1;
    for (let u = 0; u < cw; u++) for (let v = 0; v < cw; v++) set(r0 + u, y0 + v, c0);
    if (links[c0].has(id(i + 1, j))) for (let v = 0; v < cw; v++) set(pmod(r0 + cw, H2), y0 + v, c0, id(i + 1, j));
    if (j + 1 < nc && links[c0].has(id(i, j + 1))) for (let u = 0; u < cw; u++) set(r0 + u, y0 + cw, c0, id(i, j + 1));
  }
  return out;
}

// ---------- shared runner ----------
const RUN = { wfc: wfcEngine, rd: rdEngine, knot: knotEngine, marble: marbleEngine, patch: patchEngine, glass: glassEngine, contour: contourEngine, frost: frostEngine, life: lifeEngine, vine: vineEngine, ripple: rippleEngine, cords: cordEngine, sand: sandEngine, sashiko: sashikoEngine, maze: mazeEngine };
const cache = new Map();
// l: layer; pal: palette hex list; tile: {w, h, g} of the first tile-grid layer, if any.
export function runEngine(l, W, H, pal, tile) {
  const eng = RUN[l.engine] ? l.engine : 'marble';
  let P = l.len | 0;
  if (eng === 'wfc') P = P || 64;
  if (eng === 'rd') P = P || 64;
  if (eng === 'knot') { const s = Math.max(2, l.tsize | 0 || 5); P = P ? Math.max(s, Math.round(P / s) * s) : Math.ceil(H / s) * s; }
  // stitch rows and maze cells must fit a whole number of times into one repeat
  const unit = eng === 'sashiko' ? 2 * Math.max(2, Math.min(5, l.ssize | 0 || 3)) : eng === 'maze' ? Math.max(1, Math.min(3, l.corr | 0 || 1)) + 1 : 0;
  if (unit) P = Math.max(unit * 2, Math.round((P || H) / unit) * unit);
  P = Math.max(4, Math.min(P || H, unit ? Math.ceil(H / unit) * unit : H, eng === 'wfc' ? 200 : eng === 'rd' ? 240 : eng === 'frost' || eng === 'sand' ? 600 : 1500));
  const { id, on, name, opacity, mask, ...set } = l;
  const key = JSON.stringify([set, W, P, pal, eng === 'wfc' && l.sample === 'tile' ? tile : 0]);
  let hit = cache.get(key);
  if (!hit) {
    const ctx = { labs: pal.map(hexToLab), tile, note: '' };
    let strip = RUN[eng](l, W, P, ctx);
    strip = symmetrise(strip, W, P, l.sym);
    hit = { strip, P, note: ctx.note };
    if (cache.size > 24) cache.delete(cache.keys().next().value);
    cache.set(key, hit);
  }
  const out = new Int16Array(W * H);
  for (let r = 0; r < H; r++) out.set(hit.strip.subarray((r % hit.P) * W, (r % hit.P) * W + W), r * W);
  return { cells: out, note: hit.note };
}
function symmetrise(s, W, P, sym) {
  if (!sym || sym === 'none') return s;
  const o = s.slice();
  for (let r = 0; r < P; r++) for (let c = 0; c < W; c++) {
    let rr = r, cc = c;
    if ((sym === 'across' || sym === 'both') && c < Math.floor(W / 2)) cc = W - 1 - c;
    if ((sym === 'along' || sym === 'both') && r >= Math.ceil(P / 2)) rr = P - 1 - r;
    o[r * W + c] = s[rr * W + cc];
  }
  return o;
}
