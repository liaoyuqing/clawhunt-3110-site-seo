#!/usr/bin/env node
// 生成 1200x630 的 Open Graph 默认图与空间图，只用 Node 内置模块，不引入图像库。
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, '..', 'public');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, pixel) {
  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x += 1) {
      const color = pixel(x, y);
      const offset = rowStart + 1 + x * 3;
      raw[offset] = color[0];
      raw[offset + 1] = color[1];
      raw[offset + 2] = color[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function mix(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function gradient(top, bottom, accent, accentY) {
  return (x, y) => {
    const t = y / 630;
    let r = mix(top[0], bottom[0], t);
    let g = mix(top[1], bottom[1], t);
    let b = mix(top[2], bottom[2], t);
    const bandTop = accentY;
    if (y >= bandTop && y < bandTop + 6) {
      r = accent[0];
      g = accent[1];
      b = accent[2];
    }
    const glow = Math.max(0, 1 - Math.abs(x - 940) / 420) * Math.max(0, 1 - Math.abs(y - 210) / 260);
    return [
      Math.min(255, Math.round(r + glow * 26)),
      Math.min(255, Math.round(g + glow * 30)),
      Math.min(255, Math.round(b + glow * 30)),
    ];
  };
}

mkdirSync(path.join(publicDir, 'og', 'spaces'), { recursive: true });

const defaultPng = encodePng(1200, 630, gradient([11, 47, 52], [18, 85, 92], [233, 196, 120], 470));
writeFileSync(path.join(publicDir, 'og-default.png'), defaultPng);

const spacePng = encodePng(1200, 630, gradient([26, 42, 64], [14, 94, 109], [214, 160, 90], 500));
writeFileSync(path.join(publicDir, 'og', 'spaces', 'riverfront-hall.png'), spacePng);

process.stdout.write('og-default.png ' + defaultPng.length + ' bytes' + '\n');
process.stdout.write('og/spaces/riverfront-hall.png ' + spacePng.length + ' bytes' + '\n');
