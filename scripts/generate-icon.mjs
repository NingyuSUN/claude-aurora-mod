// Zero-dependency 512x512 PNG generator for the Pokémon Aurora Studio plugin icon.
// Renders a crisp anti-aliased anime Poké Ball centered inside a starlit indigo emblem
// surrounded by an Agy-Powertools cyan-violet-gold aurora halo ring.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { deflateSync } from 'node:zlib'

const W = 512
const H = 512
const CX = W / 2
const CY = H / 2
const rgba = new Uint8Array(W * H * 4)

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v
}

function mix(a, b, t) {
  return a + (b - a) * t
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function blend(idx, r, g, b, a) {
  const alpha = Math.max(0, Math.min(1, a))
  const inv = 1 - alpha
  rgba[idx] = clamp(Math.round(r * alpha + rgba[idx] * inv))
  rgba[idx + 1] = clamp(Math.round(g * alpha + rgba[idx + 1] * inv))
  rgba[idx + 2] = clamp(Math.round(b * alpha + rgba[idx + 2] * inv))
  rgba[idx + 3] = 255
}

// 1) Deep starlit indigo radial sky + subtle aurora corner glow
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const idx = (y * W + x) * 4
    const dx = x - CX
    const dy = y - CY
    const dist = Math.hypot(dx, dy)
    const t = Math.min(1, dist / 320)

    let r = mix(22, 7, t)
    let g = mix(38, 11, t)
    let b = mix(82, 24, t)

    // Angular aurora spectrum aura around the ring (cyan -> violet -> crimson -> volt gold)
    const ang = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)
    const ringDist = Math.abs(dist - 196)
    const glow = Math.exp(-(ringDist * ringDist) / (2 * 44 * 44))
    const sharpRing = Math.exp(-(ringDist * ringDist) / (2 * 5.2 * 5.2))

    // Palette wheel around ring
    const ar = mix(56, 250, Math.pow(Math.sin(ang * Math.PI * 2 + 1.1) * 0.5 + 0.5, 1.3))
    const ag = mix(189, 120, Math.sin(ang * Math.PI * 2 + 2.6) * 0.5 + 0.5)
    const ab = mix(248, 88, Math.sin(ang * Math.PI * 2 + 0.4) * 0.5 + 0.5)

    r = clamp(r + ar * (glow * 0.32 + sharpRing * 0.85))
    g = clamp(g + ag * (glow * 0.32 + sharpRing * 0.85))
    b = clamp(b + ab * (glow * 0.36 + sharpRing * 0.88))

    // Outer subtle dashed orbit ring at r=222
    const outerDist = Math.abs(dist - 222)
    if (outerDist < 3) {
      const dash = Math.sin(Math.atan2(dy, dx) * 18) > -0.25 ? 1 : 0
      const a = smoothstep(2.6, 0.4, outerDist) * 0.42 * dash
      r = mix(r, 103, a)
      g = mix(g, 232, a)
      b = mix(b, 249, a)
    }

    rgba[idx] = Math.round(r)
    rgba[idx + 1] = Math.round(g)
    rgba[idx + 2] = Math.round(b)
    rgba[idx + 3] = 255
  }
}

// 2) Crisp anime cel-shaded Poké Ball (radius 132)
const R = 132
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const idx = (y * W + x) * 4
    const dx = x - CX
    const dy = y - CY
    const dist = Math.hypot(dx, dy)

    if (dist > R + 6) continue

    // Subtle luminous cyan rim outside ball
    if (dist > R - 1) {
      const rimA = smoothstep(R + 5.5, R + 0.5, dist) * 0.55
      blend(idx, 103, 232, 249, rimA)
    }

    const inside = smoothstep(R + 1.2, R - 1.2, dist)
    if (inside <= 0) continue

    // Base hemisphere colors
    let br, bg, bb
    if (dy < 0) {
      // Top crimson gradient
      const gt = clamp((dy + R) / R, 0, 1)
      br = mix(255, 195, gt * 0.85)
      bg = mix(98, 30, gt)
      bb = mix(104, 46, gt)
      // Anime cel highlight upper-left
      const hx = (dx + 58) / 36
      const hy = (dy + 64) / 20
      const hd = Math.hypot(hx * 0.85 + hy * 0.5, -hx * 0.5 + hy * 0.85)
      const hi = smoothstep(1.1, 0.45, hd) * 0.48
      br = mix(br, 255, hi)
      bg = mix(bg, 255, hi)
      bb = mix(bb, 255, hi)
    } else {
      // Bottom pearlescent silver-white gradient
      const gt = clamp(dy / R, 0, 1)
      br = mix(248, 172, gt)
      bg = mix(250, 186, gt)
      bb = mix(253, 206, gt)
    }

    // Dark ink outer contour & equatorial belt
    const belt = smoothstep(14.5, 12.2, Math.abs(dy))
    const outline = smoothstep(R - 9.5, R - 6.5, dist)
    const darkMask = Math.max(belt, outline)
    br = mix(br, 11, darkMask)
    bg = mix(bg, 17, darkMask)
    bb = mix(bb, 32, darkMask)

    // Center button housing
    if (dist < 46) {
      const outerBtn = smoothstep(45.5, 43.2, dist)
      br = mix(br, 11, outerBtn)
      bg = mix(bg, 17, outerBtn)
      bb = mix(bb, 32, outerBtn)
    }
    if (dist < 35) {
      const midBtn = smoothstep(34.5, 32.5, dist)
      br = mix(br, 232, midBtn)
      bg = mix(bg, 240, midBtn)
      bb = mix(bb, 248, midBtn)
    }
    if (dist < 24) {
      const coreBtn = smoothstep(23.5, 21.5, dist)
      const ct = clamp(dist / 23, 0, 1)
      const cr = mix(255, 56, ct)
      const cg = mix(255, 189, ct)
      const cb = mix(255, 248, ct)
      br = mix(br, cr, coreBtn)
      bg = mix(bg, cg, coreBtn)
      bb = mix(bb, cb, coreBtn)
    }

    blend(idx, br, bg, bb, inside)
  }
}

// 3) Four crisp anime 4-point sparkles around the corners
const stars = [
  { x: 96, y: 108, s: 24, r: 254, g: 240, b: 138 },
  { x: 420, y: 98, s: 18, r: 103, g: 232, b: 249 },
  { x: 416, y: 418, s: 22, r: 254, g: 240, b: 138 },
  { x: 98, y: 404, s: 15, r: 192, g: 132, b: 252 },
]
for (const st of stars) {
  for (let y = Math.max(0, st.y - st.s); y <= Math.min(H - 1, st.y + st.s); y++) {
    for (let x = Math.max(0, st.x - st.s); x <= Math.min(W - 1, st.x + st.s); x++) {
      const dx = Math.abs(x - st.x) / st.s
      const dy = Math.abs(y - st.y) / st.s
      const shape = Math.pow(dx, 0.55) + Math.pow(dy, 0.55)
      if (shape < 1) {
        const a = smoothstep(1, 0.4, shape)
        blend((y * W + x) * 4, st.r, st.g, st.b, a)
      }
    }
  }
}

// Encode PNG (RGBA, 8-bit)
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

const raw = Buffer.alloc((W * 4 + 1) * H)
for (let y = 0; y < H; y++) {
  raw[y * (W * 4 + 1)] = 0 // Filter type None
  raw.set(rgba.subarray(y * W * 4, (y + 1) * W * 4), y * (W * 4 + 1) + 1)
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0)
ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 6 // RGBA
ihdr[10] = 0
ihdr[11] = 0
ihdr[12] = 0

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])

const out = resolve(import.meta.dirname, '..', 'mods', 'pokemon-aurora', '.claude-plugin', 'icon.png')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, png)
console.log(`Generated ${out} (${W}x${H}, ${png.length} bytes)`)
