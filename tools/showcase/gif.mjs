// Minimal animated GIF writer: global palette by median cut, LZW, optional ordered dither.
export function encodeGif(frames, w, h, delayCs, { dither = true } = {}) {
  // --- palette
  const sample = [];
  for (const f of frames) for (let i = 0; i < f.length; i += 4 * 5) sample.push([f[i], f[i + 1], f[i + 2]]);
  const boxes = [sample];
  while (boxes.length < 256) {
    let bi = -1, bs = 0, bch = 0;
    boxes.forEach((bx, i) => {
      if (bx.length < 2) return;
      for (let ch = 0; ch < 3; ch++) { let lo = 255, hi = 0; for (const p of bx) { if (p[ch] < lo) lo = p[ch]; if (p[ch] > hi) hi = p[ch]; } const sc = (hi - lo) * Math.sqrt(bx.length); if (sc > bs) { bs = sc; bi = i; bch = ch; } }
    });
    if (bi < 0) break;
    const bx = boxes[bi].sort((a, b) => a[bch] - b[bch]); const m = bx.length >> 1;
    boxes.splice(bi, 1, bx.slice(0, m), bx.slice(m));
  }
  const pal = boxes.map((bx) => { let r = 0, g = 0, b = 0; for (const p of bx) { r += p[0]; g += p[1]; b += p[2]; } const n = bx.length || 1; return [Math.round(r / n), Math.round(g / n), Math.round(b / n)]; });
  while (pal.length < 256) pal.push([0, 0, 0]);
  const cache = new Int16Array(32768).fill(-1);
  const near = (r, g, b) => { const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3); let c = cache[k]; if (c >= 0) return c; let best = 0, bd = 1e9; const rr = (r & 0xf8) | 4, gg = (g & 0xf8) | 4, bb = (b & 0xf8) | 4; for (let i = 0; i < 256; i++) { const p = pal[i], d = (p[0] - rr) ** 2 + (p[1] - gg) ** 2 + (p[2] - bb) ** 2; if (d < bd) { bd = d; best = i; } } return (cache[k] = best); };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const out = [];
  const u16 = (v) => out.push(v & 255, (v >> 8) & 255);
  out.push(...Buffer.from('GIF89a'));
  u16(w); u16(h); out.push(0xf7, 0, 0);
  for (const p of pal) out.push(p[0], p[1], p[2]);
  out.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0);
  for (const f of frames) {
    out.push(0x21, 0xf9, 4, 0x00, delayCs & 255, (delayCs >> 8) & 255, 0, 0);
    out.push(0x2c); u16(0); u16(0); u16(w); u16(h); out.push(0);
    const idx = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; let r = f[i], g = f[i + 1], b = f[i + 2];
      if (dither) { const t = (bayer[(y & 3) * 4 + (x & 3)] - 7.5) * 0.9; r = Math.max(0, Math.min(255, r + t)); g = Math.max(0, Math.min(255, g + t)); b = Math.max(0, Math.min(255, b + t)); }
      idx[y * w + x] = near(r | 0, g | 0, b | 0);
    }
    // LZW
    const minCode = 8; out.push(minCode);
    const bytes = []; let cur = 0, nbits = 0;
    let codeSize = minCode + 1, clear = 1 << minCode, eoi = clear + 1, next = eoi + 1;
    let dict = new Map();
    const put = (code) => { cur |= code << nbits; nbits += codeSize; while (nbits >= 8) { bytes.push(cur & 255); cur >>= 8; nbits -= 8; } };
    put(clear);
    let prefix = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const c = idx[i], key = prefix * 256 + c, hit = dict.get(key);
      if (hit !== undefined) { prefix = hit; continue; }
      put(prefix);
      if (next < 4096) { dict.set(key, next++); if (next - 1 === (1 << codeSize) && codeSize < 12) codeSize++; }
      else { put(clear); dict = new Map(); codeSize = minCode + 1; next = eoi + 1; }
      prefix = c;
    }
    put(prefix); put(eoi); if (nbits > 0) bytes.push(cur & 255);
    for (let i = 0; i < bytes.length; i += 255) { const n = Math.min(255, bytes.length - i); out.push(n); for (let j = 0; j < n; j++) out.push(bytes[i + j]); }
    out.push(0);
  }
  out.push(0x3b);
  return Buffer.from(out);
}
