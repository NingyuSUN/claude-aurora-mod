// Interactive GPU tap shader for Claude Aurora Buddies (Bongo Cat, custom vector Buddies, etc.).
// Samples the underlying Desktop SVG scene verbatim everywhere outside the Buddy, detects real mouse
// clicks on the lower-right Buddy hitbox, animates squash-and-stretch bounce + alternating paw-slap
// shockwave ripples + star sparks, and increments a crisp GPU 7-segment LED counter in real time.

import {
  abs,
  buffer,
  clamp,
  cos,
  dot,
  dt,
  exp,
  first,
  floor,
  length,
  max,
  min,
  mix,
  mod,
  picture,
  pointers,
  scene,
  shader,
  sin,
  size,
  smoothstep,
  step,
  table,
  time,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

const W = 1600
const H = 1000
const PIKA_X = 1385
const PIKA_Y = 805
const PILL_Y = 877.5

// 7-segment bitmasks: a=1(top), b=2(tr), c=4(br), d=8(bot), e=16(bl), f=32(tl), g=64(mid)
const SEG_MASKS = table([63, 6, 91, 79, 102, 109, 125, 7, 127, 111])

const zoomOf = () => max(size.x / W, size.y / H)

// Convert window points (y-up) into SVG 1600x1000 viewBox coordinates (y-down)
const toSvg = (pt: vec2): vec2 => {
  const z = zoomOf()
  return vec2((pt.x - size.x * 0.5) / z + W * 0.5, H * 0.5 - (pt.y - size.y * 0.5) / z)
}

// Convert SVG 1600x1000 coordinates (y-down) into WebGL UV coordinates ([0..1], y-up)
const svgToUv = (sv: vec2): vec2 => {
  const z = zoomOf()
  return vec2(((sv.x - W * 0.5) * z + size.x * 0.5) / size.x, ((H * 0.5 - sv.y) * z + size.y * 0.5) / size.y)
}

// Read persisted base count (bits 0..13) and sidebar-running flag (bit 14) from the monochrome sync bar
const readSyncBits = (): vec2 => {
  let total = 0
  let weight = 1
  for (let b = 0; b < 14; b++) {
    const uv = svgToUv(vec2(PIKA_X - 28 + b * 4, PILL_Y))
    const c = scene.sample(uv)
    const lum = dot(c.rgb, vec3(0.3, 0.6, 0.1))
    total = total + step(0.5, lum) * weight
    weight = weight * 2
  }
  const sbUv = svgToUv(vec2(PIKA_X - 28 + 14 * 4, PILL_Y))
  const sbLum = dot(scene.sample(sbUv).rgb, vec3(0.3, 0.6, 0.1))
  return vec2(total, step(0.5, sbLum))
}

// Persistent GPU state:
// texel (0,0): (clicks, lastTapTime, lastPaw, hoverGlow)
// texel (1,0): (hitSvgX, hitSvgY, baseCount, isLight + 2 * sidebarRunning)
const tapBuf: Buffer = buffer({ size: [2, 1], float: 32, filter: 'nearest' }, (p): vec4 => {
  const k = p.cell.x
  const s0 = tapBuf.at(vec2(0, 0))
  const s1 = tapBuf.at(vec2(1, 0))

  if (first) {
    if (k < 0.5) return vec4(0, -99, 0, 0)
    const bg = scene.sample(vec2(0.5, 0.5))
    const isLight = step(0.45, dot(bg.rgb, vec3(0.3, 0.6, 0.1)))
    const sync = readSyncBits()
    return vec4(PIKA_X, PIKA_Y + 25, sync.x, isLight + sync.y * 2)
  }

  let clicks = s0.x
  let lastTap = s0.y
  let paw = s0.z
  let hover = s0.w
  let hitX = s1.x
  let hitY = s1.y
  const baseCount = s1.z
  const isLight = s1.w

  let overBuddy = 0
  for (const f of pointers) {
    const active = 1 - step(0.0001, f.gone)
    const sv = toSvg(f.at)
    const inBox = step(abs(sv.x - PIKA_X), 125) * step(abs(sv.y - (PIKA_Y + 12)), 125)
    overBuddy = max(overBuddy, active * inBox)

    const liveDown = active * f.down
    // Exact press-start edge: age is 0 on the frame the mouse button goes down
    const began = liveDown * (1 - step(0.5 * dt, f.age)) * inBox
    if (began > 0.5) {
      clicks = min(9999, clicks + 1)
      lastTap = time
      paw = 1 - paw
      hitX = sv.x
      hitY = sv.y
    }
  }

  hover = mix(hover, overBuddy, clamp(dt * 10, 0, 1))
  return k < 0.5 ? vec4(clicks, lastTap, paw, hover) : vec4(hitX, hitY, baseCount, isLight)
})

// Distance to a line segment in 2D
const segDist = (pt: vec2, a: vec2, b: vec2): number => {
  const ab = vec2(b - a)
  const len2 = max(dot(ab, ab), 0.0001)
  const t = clamp(dot(vec2(pt - a), ab) / len2, 0, 1)
  return length(vec2(pt - (a + ab * t)))
}

// Signed distance to a rounded rectangle centered at origin with half-size hs and radius r
const roundRectSdf = (pt: vec2, hs: vec2, r: number): number => {
  const q = vec2(abs(pt.x) - hs.x + r, abs(pt.y) - hs.y + r)
  return length(vec2(max(q.x, 0), max(q.y, 0))) + min(max(q.x, q.y), 0) - r
}

// Coverage of one 7-segment LED digit at top-left (ox, oy) in SVG units
const digitCover = (sv: vec2, ox: number, oy: number, digit: number, pxSvg: number): number => {
  const mask = SEG_MASKS.at(clamp(floor(digit + 0.5), 0, 9))
  const w = 7.2
  const h = 6.2
  let d = 99.0

  if (mod(floor(mask), 2) > 0.5) d = min(d, segDist(sv, vec2(ox + 1.2, oy), vec2(ox + w - 1.2, oy)))
  if (mod(floor(mask / 2), 2) > 0.5) d = min(d, segDist(sv, vec2(ox + w, oy + 1.1), vec2(ox + w, oy + h - 0.8)))
  if (mod(floor(mask / 4), 2) > 0.5) d = min(d, segDist(sv, vec2(ox + w, oy + h + 0.8), vec2(ox + w, oy + h * 2 - 1.1)))
  if (mod(floor(mask / 8), 2) > 0.5) d = min(d, segDist(sv, vec2(ox + 1.2, oy + h * 2), vec2(ox + w - 1.2, oy + h * 2)))
  if (mod(floor(mask / 16), 2) > 0.5) d = min(d, segDist(sv, vec2(ox, oy + h + 0.8), vec2(ox, oy + h * 2 - 1.1)))
  if (mod(floor(mask / 32), 2) > 0.5) d = min(d, segDist(sv, vec2(ox, oy + 1.1), vec2(ox, oy + h - 0.8)))
  if (mod(floor(mask / 64), 2) > 0.5) d = min(d, segDist(sv, vec2(ox + 1.2, oy + h), vec2(ox + w - 1.2, oy + h)))

  return 1 - smoothstep(0.65, 0.65 + max(pxSvg * 1.1, 0.45), d)
}

const view = picture(p => {
  const s0 = tapBuf.at(vec2(0, 0))
  const s1 = tapBuf.at(vec2(1, 0))
  const clicks = s0.x
  const lastTap = s0.y
  const paw = s0.z
  const hover = s0.w
  const hitX = s1.x
  const hitY = s1.y
  const baseCount = s1.z
  const flagsPacked = s1.w
  const isLight = mod(flagsPacked, 2)
  const sidebarRunning = step(1.5, flagsPacked)

  const z = zoomOf()
  const pxSvg = p.px / z
  const sv = toSvg(p.point)
  const age = max(0, time - lastTap)
  const activeTap = step(age, 1.0) * step(-10, lastTap)

  // Real-time squash-and-stretch spring bounce localized cleanly to the Buddy sprite above the pill
  const inBuddy = step(abs(sv.x - PIKA_X), 96) * step(sv.y, PIKA_Y + 56) * step(PIKA_Y - 115, sv.y)
  let sampleSv = sv
  if (inBuddy > 0.5 && activeTap > 0.5) {
    const decay = exp(-age * 7.5)
    const hop = sin(age * 20.0) * decay
    const squash = cos(age * 24.0) * decay
    const scaleX = 1.0 + 0.13 * squash
    const scaleY = 1.0 - 0.15 * squash
    const liftY = max(0, hop) * 14.0
    const tilt = (paw > 0.5 ? 1 : -1) * 0.08 * decay * sin(age * 18.0)

    const rx = sv.x - PIKA_X
    const ry = sv.y - (PIKA_Y + 34) + liftY
    const ct = cos(tilt)
    const st = sin(tilt)
    const ux = (rx * ct + ry * st) / max(scaleX, 0.75)
    const uy = (-rx * st + ry * ct) / max(scaleY, 0.75)
    const warped = vec2(PIKA_X + ux, PIKA_Y + 34 + uy)

    // Smooth edge mask so warping never shows a seam against the backdrop
    const edgeMask =
      (1 - smoothstep(72, 95, abs(sv.x - PIKA_X))) *
      (1 - smoothstep(38, 55, sv.y - PIKA_Y)) *
      (1 - smoothstep(82, 112, PIKA_Y - sv.y))
    sampleSv = vec2(mix(sv.x, warped.x, edgeMask), mix(sv.y, warped.y, edgeMask))
  }

  let col = vec3(scene.sample(svgToUv(sampleSv)).rgb)

  // Live PowerTools sidebar running-task aurora sweep (keeps sidebar glow animating smoothly at 30fps even while Buddy shader is active)
  if (sidebarRunning > 0.5 && sv.x > 258 && sv.x < 490 && sv.y > 96 && sv.y < 236) {
    const sweepX = 266 + mod(time * 92, 224)
    const dx = (sv.x - sweepX) / 68
    const dy = (154 - sv.y) / 28
    const upOnly = step(0, dy) * step(dy, 1.4)
    const glow = exp(-(dx * dx * 1.6 + dy * dy * 2.2)) * upOnly
    const line = (1 - smoothstep(0.8, 3.2 + pxSvg, abs(sv.y - 154))) * exp(-(dx * dx * 1.4))
    const auroraCol = vec3(mix(vec3(0.22, 0.88, 0.74), vec3(0.55, 0.44, 1.0), clamp((sv.x - 266) / 216, 0, 1)))
    col = vec3(col + auroraCol * (glow * 0.42 + line * 0.85))
  }

  // Subtle hover halo around the Buddy so it visually invites clicking
  const buddyDist = length(vec2((sv.x - PIKA_X) / 86, (sv.y - (PIKA_Y - 4)) / 78))
  const hoverHalo = hover * (1 - smoothstep(0.55, 1.25, buddyDist)) * 0.16
  const accentCol = vec3(mix(vec3(0.32, 0.78, 1.0), vec3(0.22, 0.45, 0.92), isLight))
  const warmCol = vec3(1.0, 0.84, 0.36)
  col = vec3(col + accentCol * hoverHalo)

  // Tactile click FX (clipped to the Buddy corner so 92% of pixels skip all spark/ring math)
  if (activeTap > 0.5 && abs(sv.x - PIKA_X) < 260 && abs(sv.y - PIKA_Y) < 240) {
    const fade = exp(-age * 4.2) * (1 - smoothstep(0.68, 0.98, age))
    // 1. Expanding click shockwave ring centered at the exact click point
    const ringR = 14 + age * 140
    const ringD = abs(length(vec2(sv.x - hitX, sv.y - hitY)) - ringR)
    const ring = (1 - smoothstep(1.2, 4.0 + pxSvg, ringD)) * fade * 0.85

    // 2. Alternating desk paw-slap flash on the left (-34) or right (+34) paw spot
    const pawX = PIKA_X + (paw > 0.5 ? 34 : -34)
    const pawY = PIKA_Y + 26
    const pawR = 8 + age * 68
    const pawRing = (1 - smoothstep(1.0, 3.2 + pxSvg, abs(length(vec2(sv.x - pawX, sv.y - pawY)) - pawR))) * fade * 0.95
    const pawFlash = (1 - smoothstep(0, 26, length(vec2(sv.x - pawX, sv.y - pawY)))) * exp(-age * 11.0) * 0.65

    // 3. Four rising star sparks bursting above the Buddy
    let sparks = 0
    for (let i = 0; i < 4; i++) {
      const ang = -2.35 + i * 0.56 + (paw > 0.5 ? 0.14 : -0.14)
      const spX = hitX + cos(ang) * (22 + age * 92)
      const spY = hitY + sin(ang) * (22 + age * 92) - age * 26
      const d = vec2(abs(sv.x - spX), abs(sv.y - spY))
      const starD = min(max(d.x, d.y * 2.8), max(d.y, d.x * 2.8))
      const sz = max(0.5, (5.5 - age * 4.5))
      sparks = max(sparks, (1 - smoothstep(sz * 0.4, sz + pxSvg, starD)) * fade)
    }

    col = vec3(col + accentCol * ring + warmCol * (pawRing * 0.8 + pawFlash + sparks))
  }

  // Crisp GPU 7-segment LED Counter Pill at (PIKA_X, PILL_Y) showing (baseCount + clicks) in real time
  const totalCount = min(9999, floor(baseCount + clicks + 0.5))
  const pillLocal = vec2(sv.x - PIKA_X, sv.y - PILL_Y)
  const pillSdf = roundRectSdf(pillLocal, vec2(43, 12.5), 12.5)
  if (pillSdf < 3.0) {
    const fillMask = 1 - smoothstep(-0.4, 0.4 + pxSvg, pillSdf)
    const borderMask = (1 - smoothstep(0.6, 1.4 + pxSvg, abs(pillSdf))) * 0.85
    const pillBg = vec3(mix(vec3(0.035, 0.05, 0.1), vec3(0.99, 0.99, 1.0), isLight))
    const tapPulse = activeTap * exp(-age * 6.0)
    const borderCol = vec3(mix(accentCol, warmCol, tapPulse))

    col = vec3(mix(col, pillBg, fillMask * (isLight > 0.5 ? 0.92 : 0.86)))
    col = vec3(mix(col, borderCol, borderMask))

    if (fillMask > 0.1) {
      // Mini paw emblem on the left of the counter pill
      const px = PIKA_X - 30.5
      const py = PILL_Y + 0.5
      const pPad = 1 - smoothstep(2.4, 3.0 + pxSvg, length(vec2(sv.x - px, sv.y - (py + 1.4))))
      const pT1 = 1 - smoothstep(1.0, 1.5 + pxSvg, length(vec2(sv.x - (px - 3.2), sv.y - (py - 2.3))))
      const pT2 = 1 - smoothstep(1.0, 1.5 + pxSvg, length(vec2(sv.x - px, sv.y - (py - 3.6))))
      const pT3 = 1 - smoothstep(1.0, 1.5 + pxSvg, length(vec2(sv.x - (px + 3.2), sv.y - (py - 2.3))))
      const pawMask = max(max(pPad, pT1), max(pT2, pT3))

      // 4 crisp 7-segment LED digits
      const d3 = floor(mod(totalCount / 1000, 10))
      const d2 = floor(mod(totalCount / 100, 10))
      const d1 = floor(mod(totalCount / 10, 10))
      const d0 = floor(mod(totalCount, 10))

      const startX = PIKA_X - 19
      const topY = PILL_Y - 6.0
      let led = digitCover(sv, startX, topY, d3, pxSvg)
      led = max(led, digitCover(sv, startX + 11.4, topY, d2, pxSvg))
      led = max(led, digitCover(sv, startX + 22.8, topY, d1, pxSvg))
      led = max(led, digitCover(sv, startX + 34.2, topY, d0, pxSvg))

      const ledCol = vec3(mix(mix(vec3(0.92, 0.97, 1.0), warmCol, tapPulse), vec3(0.08, 0.11, 0.18), isLight))
      col = vec3(mix(col, borderCol, pawMask * fillMask))
      col = vec3(mix(col, ledCol, led * fillMask))
    }
  }

  return vec4(col, 1)
})

export default shader({
  fps: 30,
  passes: [tapBuf, view],
})
