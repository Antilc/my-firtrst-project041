import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const CRC_TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[n] = c >>> 0
}

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const name = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, crc])
}

function makePng(size) {
  const stride = size * 4 + 1
  const raw = Buffer.alloc(size * stride)

  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / size
      const ny = (y + 0.5) / size
      const mix = Math.min(1, Math.max(0, (nx + ny) / 2))
      let color = [
        Math.round(15 + mix * 14),
        Math.round(118 - mix * 40),
        Math.round(110 + mix * 118),
      ]

      const inCircle = (nx - 0.5) ** 2 + (ny - 0.5) ** 2 <= 0.3 ** 2
      if (inCircle) color = [255, 255, 255]

      const inStroke =
        (Math.abs(nx - 0.5) <= 0.2 && ny >= 0.49 && ny <= 0.55) ||
        (Math.abs(nx - 0.37) <= 0.022 && ny >= 0.32 && ny <= 0.49) ||
        (Math.abs(nx - 0.63) <= 0.022 && ny >= 0.32 && ny <= 0.49) ||
        ((nx - 0.37) ** 2 + (ny - 0.68) ** 2 <= 0.035 ** 2)
      if (inCircle && inStroke) color = [13, 148, 136]

      const offset = y * stride + 1 + x * 4
      raw[offset] = color[0]
      raw[offset + 1] = color[1]
      raw[offset + 2] = color[2]
      raw[offset + 3] = 255
    }
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [192, 512]) {
  writeFileSync(new URL(`../public/icon-${size}.png`, import.meta.url), makePng(size))
  console.log(`icon-${size}.png written`)
}
