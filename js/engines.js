// engines.js: five pattern engines for more complex beadwork.
//   wfc    wave function collapse: learns which little neighbourhoods appear in a sample and grows new pattern
//   rd     reaction–diffusion (Gray–Scott): spots, mazes and coral that grow like living tissue
//   knot   Truchet and knotwork tiles: random tiles whose lines join up; areas coloured by graph colouring
//   marble paper marbling: ink drops pushed by combs, solved exactly backwards for each bead
//   patch  patchwork quilt: recursive block splits with quilt fills, coloured for contrast
// Every engine returns palette indices (-1 = clear) for a W × H band; cells are indexed r * W + c.
import { rng } from './core.js';
import { hexToLab, colourRegions, mostDifferent, fieldToRamp, sortByLightness, deltaE } from './color.js';

export const ENGINES = {
  wfc: 'Wave function collapse',
  rd: 'Reaction–diffusion',
  knot: 'Knotwork & Truchet',
  marble: 'Paper marbling',
  patch: 'Patchwork quilt',
};
export const ENGINE_NOTES = {
  wfc: 'Learns every small patch of the sample and grows a new band where every patch could have come from the sample.',
  rd: 'Two simulated chemicals spread and react; their balance draws spots, mazes or coral.',
  knot: 'Random tiles whose lines always join up. The areas between the lines are coloured so neighbours differ.',
  marble: 'Drops of ink spread on water, then combs drag them. Each bead is traced back to the drop it came from.',
  patch: 'The band is split again and again into blocks, each sewn with a quilt fill and coloured against its neighbours.',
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

// ---------- shared runner ----------
const RUN = { wfc: wfcEngine, rd: rdEngine, knot: knotEngine, marble: marbleEngine, patch: patchEngine };
const cache = new Map();
// l: layer; pal: palette hex list; tile: {w, h, g} of the first tile-grid layer, if any.
export function runEngine(l, W, H, pal, tile) {
  const eng = RUN[l.engine] ? l.engine : 'marble';
  let P = l.len | 0;
  if (eng === 'wfc') P = P || 64;
  if (eng === 'rd') P = P || 64;
  if (eng === 'knot') { const s = Math.max(2, l.tsize | 0 || 5); P = P ? Math.max(s, Math.round(P / s) * s) : Math.ceil(H / s) * s; }
  P = Math.max(4, Math.min(P || H, H, eng === 'wfc' ? 200 : eng === 'rd' ? 240 : 1500));
  const key = JSON.stringify([l.engine, l.sample, l.n, l.aug, l.rd, l.scale, l.iters, l.knot, l.tsize, l.thick, l.marble, l.drops, l.dsize, l.comb, l.minb, l.fills, l.seams, l.sym, l.cfield, l.cregion, l.lsort, l.colors, l.colors2, l.seed, W, P, pal, eng === 'wfc' && l.sample === 'tile' ? tile : 0]);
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
