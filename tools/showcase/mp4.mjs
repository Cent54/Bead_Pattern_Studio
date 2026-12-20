// Minimal MP4 muxer for one H.264 (avc1, AVCC samples) video track.
const u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32BE(v >>> 0); return b; };
const u16 = (v) => { const b = Buffer.alloc(2); b.writeUInt16BE(v); return b; };
const box = (t, ...p) => { const body = Buffer.concat(p); return Buffer.concat([u32(8 + body.length), Buffer.from(t, 'ascii'), body]); };
const full = (t, ver, flags, ...p) => box(t, Buffer.from([ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]), ...p);
export function muxMp4({ samples, keys, avcC, width, height, fps }) {
  const n = samples.length, ts = fps, dur = n; // timescale = fps, 1 tick per frame
  const matrix = Buffer.concat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
  const avc1 = box('avc1', Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(width), u16(height), u32(0x480000), u32(0x480000), u32(0), u16(1), Buffer.alloc(32), u16(0x18), Buffer.from([0xff, 0xff]), box('avcC', avcC));
  const stsd = full('stsd', 0, 0, u32(1), avc1);
  const stts = full('stts', 0, 0, u32(1), u32(n), u32(1));
  const stsc = full('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1));
  const stsz = full('stsz', 0, 0, u32(0), u32(n), ...samples.map((s) => u32(s.length)));
  const stss = full('stss', 0, 0, u32(keys.length), ...keys.map((k) => u32(k + 1)));
  const build = (off) => {
    const stco = full('stco', 0, 0, u32(1), u32(off));
    const stbl = box('stbl', stsd, stts, stsc, stsz, stco, stss);
    const minf = box('minf', full('vmhd', 0, 1, Buffer.alloc(8)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl);
    const mdia = box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(ts), u32(dur), u16(0x55c4), u16(0)), full('hdlr', 0, 0, u32(0), Buffer.from('vide'), Buffer.alloc(12), Buffer.from('VideoHandler\0')), minf);
    const trak = box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(dur), Buffer.alloc(8), u16(0), u16(0), u16(0), u16(0), matrix, u32(width << 16), u32(height << 16)), mdia);
    return box('moov', full('mvhd', 0, 0, u32(0), u32(0), u32(ts), u32(dur), u32(0x10000), u16(0x100), Buffer.alloc(10), matrix, Buffer.alloc(24), u32(2)), trak);
  };
  const ftyp = box('ftyp', Buffer.from('isom'), u32(0x200), Buffer.from('isomiso2avc1mp41'));
  const mdatBody = Buffer.concat(samples);
  const moovLen = build(0).length;
  const moov = build(ftyp.length + moovLen + 8);
  return Buffer.concat([ftyp, moov, u32(8 + mdatBody.length), Buffer.from('mdat'), mdatBody]);
}
