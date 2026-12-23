// Generates launcher icons (PNG) without any dependency.  usage: node make-icons.js <outDir>
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const out = process.argv[2] || 'icons';
const sizes = { 'mipmap-mdpi': 48, 'mipmap-hdpi': 72, 'mipmap-xhdpi': 96, 'mipmap-xxhdpi': 144, 'mipmap-xxxhdpi': 192 };
function crc(buf) { let c, t = crc.t; if (!t) { t = crc.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } } c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
function ell(x, y, ang) { const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), u = x * c + y * s, v = -x * s + y * c, rx = 0.62, ry = 0.24, d = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2); return Math.abs(d - 1) * ry; }
function pix(x, y) { // x,y in [-1,1]; returns [r,g,b,a]
  const rr = 0.42, ax = Math.abs(x), ay = Math.abs(y), q = 1 - rr; let inside = true;
  if (ax > q && ay > q) inside = Math.hypot(ax - q, ay - q) <= rr; if (!inside) return [0, 0, 0, 0];
  const t = (x + y + 2) / 4; let r = 167 + (91 - 167) * t, g = 157 + (73 - 157) * t, b = 255 + (224 - 255) * t;
  const d = Math.min(ell(x, y, 0), ell(x, y, 60), ell(x, y, 120)); if (d < 0.04 || Math.hypot(x, y) < 0.1) { r = g = b = 255; }
  return [r, g, b, 255];
}
for (const k in sizes) {
  const n = sizes[k], buf = Buffer.alloc(n * n * 4), SS = 3;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let R = 0, G = 0, B = 0, A = 0; for (let sj = 0; sj < SS; sj++) for (let si = 0; si < SS; si++) { const p = pix(((i + (si + .5) / SS) / n) * 2 - 1, ((j + (sj + .5) / SS) / n) * 2 - 1); R += p[0] * p[3]; G += p[1] * p[3]; B += p[2] * p[3]; A += p[3]; } const o = (j * n + i) * 4; if (A) { buf[o] = R / A; buf[o + 1] = G / A; buf[o + 2] = B / A; buf[o + 3] = A / (SS * SS); } }
  const d = path.join(out, k); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'ic_launcher.png'), png(n, n, buf));
}
console.log('icons ok');
