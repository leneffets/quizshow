import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const sizes = [
  ["icons/icon-180.png", 180, false],
  ["icons/icon-192.png", 192, false],
  ["icons/icon-512.png", 512, false],
  ["icons/icon-maskable-192.png", 192, true],
  ["icons/icon-maskable-512.png", 512, true]
];

for (const [file, size, maskable] of sizes) {
  writeFileSync(file, makePng(size, maskable));
}

function makePng(size, maskable) {
  const pixels = Buffer.alloc((size * 4 + 1) * size);
  let offset = 0;
  for (let y = 0; y < size; y += 1) {
    pixels[offset] = 0;
    offset += 1;
    for (let x = 0; x < size; x += 1) {
      const color = colorAt(x, y, size, maskable);
      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = color[3];
      offset += 4;
    }
  }

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", Buffer.concat([
      uint32(size),
      uint32(size),
      Buffer.from([8, 6, 0, 0, 0])
    ])),
    chunk("IDAT", deflateSync(pixels, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

function colorAt(x, y, size, maskable) {
  const scale = size / 512;
  const bg = [37, 87, 214, 255];
  const white = [255, 255, 255, 255];
  const yellow = [243, 179, 61, 255];
  const dark = [23, 32, 51, 255];

  const margin = maskable ? 44 * scale : 0;
  if (x < margin || y < margin || x >= size - margin || y >= size - margin) {
    return bg;
  }

  if (roundedRect(x, y, 90 * scale, 92 * scale, 332 * scale, 72 * scale, 20 * scale)) return white;
  if (roundedRect(x, y, 90 * scale, 204 * scale, 332 * scale, 72 * scale, 20 * scale)) return white;
  if (roundedRect(x, y, 90 * scale, 316 * scale, 214 * scale, 72 * scale, 20 * scale)) return white;
  if (circle(x, y, 390 * scale, 356 * scale, 62 * scale)) return yellow;

  if (thickLine(x, y, 347 * scale, 360 * scale, 386 * scale, 398 * scale, 15 * scale)) return dark;
  if (thickLine(x, y, 384 * scale, 398 * scale, 439 * scale, 331 * scale, 15 * scale)) return dark;
  return bg;
}

function roundedRect(x, y, rx, ry, width, height, radius) {
  const right = rx + width;
  const bottom = ry + height;
  if (x < rx || x > right || y < ry || y > bottom) return false;
  const cx = x < rx + radius ? rx + radius : x > right - radius ? right - radius : x;
  const cy = y < ry + radius ? ry + radius : y > bottom - radius ? bottom - radius : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
}

function circle(x, y, cx, cy, radius) {
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
}

function thickLine(x, y, x1, y1, x2, y2, width) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared));
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  return (x - px) ** 2 + (y - py) ** 2 <= width ** 2;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  return Buffer.concat([
    uint32(data.length),
    typeBuffer,
    data,
    uint32(crc32(Buffer.concat([typeBuffer, data])))
  ]);
}

function uint32(value) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32BE(value >>> 0);
  return buffer;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}
