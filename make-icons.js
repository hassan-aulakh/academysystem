const fs = require('fs');
const zlib = require('zlib');

const CRC = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePNG(pixels, w, h) {
  const stride = w * 3 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    pixels.copy(raw, y * stride + 1, y * w * 3, (y + 1) * w * 3);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const GLYPH = [
  '  ###  ',
  ' #   # ',
  '#     #',
  '#     #',
  '#######',
  '#     #',
  '#     #'
];

function drawIcon(size) {
  const s = size;
  const r = s * 0.22;
  const buf = Buffer.alloc(s * s * 3);
  const off = s * 0.28;
  const gs = (s * 0.44) / 7;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      let R, G, B;
      const inCorner =
        (x < r && y < r && Math.hypot(x - r, y - r) > r) ||
        (x > s - r && y < r && Math.hypot(x - (s - r), y - r) > r) ||
        (x < r && y > s - r && Math.hypot(x - r, y - (s - r)) > r) ||
        (x > s - r && y > s - r && Math.hypot(x - (s - r), y - (s - r)) > r);

      if (inCorner) {
        R = 244; G = 245; B = 251;
      } else {
        const gx = x - off;
        const gy = y - off;
        let isLetter = false;
        if (gx >= 0 && gy >= 0 && gx < gs * 7 && gy < gs * 7) {
          const col = Math.floor(gx / gs);
          const row = Math.floor(gy / gs);
          if (row < 7 && col < 7 && GLYPH[row][col] === '#') isLetter = true;
        }
        if (isLetter) {
          R = 255; G = 255; B = 255;
        } else {
          const t = y / s;
          R = Math.round(91 + (124 - 91) * t);
          G = Math.round(75 + (107 - 75) * t);
          B = Math.round(138 + (184 - 138) * t);
        }
      }

      const i = (y * s + x) * 3;
      buf[i] = R;
      buf[i + 1] = G;
      buf[i + 2] = B;
    }
  }
  return buf;
}

function write(size, file) {
  const px = drawIcon(size);
  fs.writeFileSync(file, encodePNG(px, size, size));
  console.log(file, fs.statSync(file).size, 'bytes');
}

write(192, 'icon-192.png');
write(512, 'icon-512.png');
console.log('icons done');
