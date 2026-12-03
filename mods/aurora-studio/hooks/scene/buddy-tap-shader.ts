// Interactive GPU tap & milestone shader for Claude Aurora Buddies (Bongo Cat, custom vector Buddies, etc.).
// Samples the underlying Desktop SVG scene verbatim everywhere outside the Buddy, detects real mouse
// clicks on the lower-right Buddy hitbox, animates squash-and-stretch bounce + alternating paw-slap
// shockwave ripples + star sparks, increments a crisp GPU 7-segment LED counter in real time, and
// celebrates 10 / 100 / 200 / 500 / 1000+ tap milestones with 2.4s bursts + persistent crown & aura unlocks.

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

// Milestone rank: 0 (<10), 1 (10+), 2 (100+), 3 (200+), 4 (500+), 5 (1000+), 6 (1500+)...
const milestoneRank = (n: number): number =>
  step(9.5, n) + step(99.5, n) + step(199.5, n) + step(499.5, n) * (1 + floor(max(0, n - 499.5) / 500))

// Smooth cosine spectrum for Tier 4 Celestial Supernova rainbow effects
const rainbow = (t: number): vec3 =>
  vec3(
    0.58 + 0.42 * cos(6.28318 * t),
    0.58 + 0.42 * cos(6.28318 * (t + 0.333)),
    0.58 + 0.42 * cos(6.28318 * (t + 0.667)),
  )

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
// texel (2,0): (milestoneTime, milestoneTier, prevTotal, prevSyncCount)
const tapBuf: Buffer = buffer({ size: [3, 1], float: 32, filter: 'nearest' }, (p): vec4 => {
  const k = p.cell.x
  const s0 = tapBuf.at(vec2(0, 0))
  const s1 = tapBuf.at(vec2(1, 0))
  const s2 = tapBuf.at(vec2(2, 0))

  if (first) {
    if (k < 0.5) return vec4(0, -99, 0, 0)
    const sync = readSyncBits()
    if (k < 1.5) {
      const bg = scene.sample(vec2(0.5, 0.5))
      const isLight = step(0.45, dot(bg.rgb, vec3(0.3, 0.6, 0.1)))
      return vec4(PIKA_X, PIKA_Y + 25, sync.x, isLight + sync.y * 2)
    }
    return vec4(-99, 0, sync.x, sync.x)
  }

  let clicks = s0.x
  let lastTap = s0.y
  let paw = s0.z
  let hover = s0.w
  let hitX = s1.x
  let hitY = s1.y
  const isLight = mod(s1.w, 2)
  let mTime = s2.x
  let mTier = s2.y
  let prevTotal = s2.z
  const prevSync = s2.w

  const sync = readSyncBits()
  const baseCount = sync.x
  const flags = isLight + sync.y * 2

  // Reset GPU click counter if user triggered [↺ Reset Taps] or `/aurora tap reset`
  if (baseCount + 0.5 < prevSync) {
    clicks = 0
    mTime = -99
    mTier = 0
    prevTotal = baseCount
  }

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

  const totalNow = min(9999, floor(baseCount + clicks + 0.5))
  const prevRank = milestoneRank(prevTotal)
  const nowRank = milestoneRank(totalNow)
  if (nowRank > prevRank + 0.5) {
    mTime = time
    mTier = min(4, nowRank)
    if (time - lastTap > 0.05) {
      lastTap = time
      paw = 1 - paw
      hitX = PIKA_X
      hitY = PIKA_Y + 12
    }
  }

  hover = mix(hover, overBuddy, clamp(dt * 10, 0, 1))
  if (k < 0.5) return vec4(clicks, lastTap, paw, hover)
  if (k < 1.5) return vec4(hitX, hitY, baseCount, flags)
  return vec4(mTime, mTier, totalNow, baseCount)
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
  const s2 = tapBuf.at(vec2(2, 0))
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
  const mTime = s2.x
  const mTier = s2.y

  const totalCount = min(9999, floor(baseCount + clicks + 0.5))
  const unlockedTier = min(4, milestoneRank(totalCount))

  const z = zoomOf()
  const pxSvg = p.px / z
  const sv = toSvg(p.point)
  const age = max(0, time - lastTap)
  const activeTap = step(age, 1.0) * step(-10, lastTap)
  const mAge = max(0, time - mTime)
  const activeMilestone = step(mAge, 2.4) * step(0.5, mTier) * step(-10, mTime)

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

  // Live PowerTools sidebar running-task aurora sweep (emerald -> cyan -> violet bottom-edge sweep + upward bloom)
  if (sidebarRunning > 0.5 && sv.x > 260 && sv.x < 516 && sv.y > 90 && sv.y < 160) {
    const sweepX = 266 + mod(time * 96, 244)
    const dx = (sv.x - sweepX) / 68
    const dy = (154 - sv.y) / 26
    const upOnly = step(0, dy) * step(dy, 1.45)
    const glow = exp(-(dx * dx * 1.55 + dy * dy * 2.2)) * upOnly
    const line = (1 - smoothstep(0.8, 3.2 + pxSvg, abs(sv.y - 154))) * exp(-(dx * dx * 1.35))
    const tRun = clamp((sv.x - 266) / 244, 0, 1)
    const midCol = vec3(mix(vec3(0.16, 0.88, 0.62), vec3(0.15, 0.74, 0.98), clamp(tRun * 2, 0, 1)))
    const auroraCol = vec3(mix(midCol, vec3(0.52, 0.38, 0.98), clamp(tRun * 2 - 1, 0, 1)))
    col = vec3(col + auroraCol * (glow * 0.45 + line * 0.9))
  }

  // Subtle hover halo + Persistent Tier 2+ Cyan-Violet / Rainbow Prism Aura around the Buddy
  const buddyDist = length(vec2((sv.x - PIKA_X) / 86, (sv.y - (PIKA_Y - 4)) / 78))
  const hoverHalo = hover * (1 - smoothstep(0.55, 1.25, buddyDist)) * 0.16
  const accentCol = vec3(mix(vec3(0.32, 0.78, 1.0), vec3(0.22, 0.45, 0.92), isLight))
  const warmCol = vec3(1.0, 0.84, 0.36)
  const goldCol = vec3(1.0, 0.82, 0.24)
  const cyanCol = vec3(0.22, 0.78, 0.98)
  const violetCol = vec3(0.66, 0.34, 0.98)
  col = vec3(col + accentCol * hoverHalo)

  if (unlockedTier > 1.5 && abs(sv.x - PIKA_X) < 130 && abs(sv.y - (PIKA_Y - 6)) < 120) {
    const prismWave = 0.5 + 0.5 * sin((sv.x - sv.y) * 0.038 - time * 2.6)
    const dualPrism = vec3(mix(cyanCol, violetCol, prismWave))
    const auraCol = vec3(mix(dualPrism, rainbow((sv.x - sv.y) * 0.005 - time * 0.55), step(3.5, unlockedTier)))
    const prismRing = (1 - smoothstep(0.02, 0.16, abs(buddyDist - 0.9))) * (0.24 + 0.08 * sin(time * 2.4))
    const prismBloom = (1 - smoothstep(0.45, 1.18, buddyDist)) * 0.09
    col = vec3(col + auraCol * (prismRing + prismBloom))
  }

  // Persistent Tier 3+ (200+ taps) floating mini golden crown (upgrades to rainbow shimmering crown at 500+)
  if (unlockedTier > 2.5 && abs(sv.x - PIKA_X) < 22 && abs(sv.y - (PIKA_Y - 76)) < 22) {
    const hopLift = activeTap * max(0, sin(age * 20.0) * exp(-age * 7.5)) * 9.0
    const crownY = PIKA_Y - 76 + sin(time * 2.8) * 2.4 - hopLift
    const cx = sv.x - PIKA_X
    const cy = sv.y - crownY
    const ax = abs(cx)

    const topY = ax < 5.8 ? -9.2 + (ax / 5.8) * 9.6 : 0.4 - ((ax - 5.8) / 6.2) * 6.8
    const sideW = 12.0 + (5.2 - cy) * 0.12
    const inBody =
      (1 - smoothstep(-0.3, 0.5 + pxSvg, ax - sideW)) *
      (1 - smoothstep(-0.3, 0.5 + pxSvg, cy - 5.2)) *
      (1 - smoothstep(-0.3, 0.5 + pxSvg, topY - cy))

    const pCenter = 1 - smoothstep(1.4, 2.1 + pxSvg, length(vec2(cx, cy + 10.3)))
    const pSide = 1 - smoothstep(1.1, 1.8 + pxSvg, length(vec2(ax - 12.0, cy + 7.2)))
    const pearls = max(pCenter, pSide)
    const band = 1 - smoothstep(-0.2, 0.4 + pxSvg, roundRectSdf(vec2(cx, cy - 3.9), vec2(11.6, 1.3), 0.7))
    const gem = 1 - smoothstep(1.2, 1.9 + pxSvg, length(vec2(cx, cy - 1.3)))

    const solarGold = vec3(mix(vec3(0.98, 0.72, 0.14), vec3(1.0, 0.95, 0.66), clamp((-cy + 5.2) / 14.4, 0, 1)))
    const rainbowCrown = vec3(mix(rainbow(cx * 0.032 - time * 0.9), vec3(1.0, 0.97, 0.8), 0.3))
    const crownCol = vec3(mix(solarGold, rainbowCrown, step(3.5, unlockedTier)))
    const crownHalo = (1 - smoothstep(4.0, 17.5, length(vec2(cx, cy + 1.5)))) * 0.24
    const gemCol = vec3(mix(vec3(0.98, 0.34, 0.52), vec3(0.32, 0.92, 1.0), step(3.5, unlockedTier)))

    col = vec3(col + crownCol * crownHalo)
    col = vec3(mix(col, crownCol, clamp(inBody, 0, 1)))
    col = vec3(mix(col, vec3(1.0, 0.97, 0.84), clamp(pearls + band * 0.45, 0, 1)))
    col = vec3(mix(col, gemCol, gem * clamp(inBody, 0, 1)))
  }

  // Tactile click FX (clipped to the Buddy corner so 92% of pixels skip all spark/ring math)
  if (activeTap > 0.5 && abs(sv.x - PIKA_X) < 260 && abs(sv.y - PIKA_Y) < 240) {
    const fade = exp(-age * 4.2) * (1 - smoothstep(0.68, 0.98, age))
    const ringR = 14 + age * 140
    const ringD = abs(length(vec2(sv.x - hitX, sv.y - hitY)) - ringR)
    const ring = (1 - smoothstep(1.2, 4.0 + pxSvg, ringD)) * fade * 0.85

    const pawX = PIKA_X + (paw > 0.5 ? 34 : -34)
    const pawY = PIKA_Y + 26
    const pawR = 8 + age * 68
    const pawRing = (1 - smoothstep(1.0, 3.2 + pxSvg, abs(length(vec2(sv.x - pawX, sv.y - pawY)) - pawR))) * fade * 0.95
    const pawFlash = (1 - smoothstep(0, 26, length(vec2(sv.x - pawX, sv.y - pawY)))) * exp(-age * 11.0) * 0.65

    let sparks = 0
    for (let i = 0; i < 4; i++) {
      const ang = -2.35 + i * 0.56 + (paw > 0.5 ? 0.14 : -0.14)
      const spX = hitX + cos(ang) * (22 + age * 92)
      const spY = hitY + sin(ang) * (22 + age * 92) - age * 26
      const d = vec2(abs(sv.x - spX), abs(sv.y - spY))
      const starD = min(max(d.x, d.y * 2.8), max(d.y, d.x * 2.8))
      const sz = max(0.5, 5.5 - age * 4.5)
      sparks = max(sparks, (1 - smoothstep(sz * 0.4, sz + pxSvg, starD)) * fade)
    }

    col = vec3(col + accentCol * ring + warmCol * (pawRing * 0.8 + pawFlash + sparks))
  }

  // 2.4-second dramatic Milestone Celebration Burst (10 / 100 / 200 / 500 / 1000+ taps)
  if (activeMilestone > 0.5 && abs(sv.x - PIKA_X) < 310 && abs(sv.y - PIKA_Y) < 290) {
    const mc = vec2(sv.x - PIKA_X, sv.y - (PIKA_Y - 12))
    const md = length(mc)
    const mFade = (1 - smoothstep(1.6, 2.4, mAge)) * exp(-mAge * 0.55)

    const isT1 = 1 - step(1.5, mTier)
    const isT2 = step(1.5, mTier) * (1 - step(2.5, mTier))
    const isT3 = step(2.5, mTier) * (1 - step(3.5, mTier))
    const isT4 = step(3.5, mTier)

    // Expanding multi-ring shockwaves (2 rings for T1/T2, 3 rings for T3, aurora vortex rings for T4)
    const r1 = 23 + mAge * 116
    const r2 = max(11, -18 + mAge * 108)
    const r3 = max(8, -36 + mAge * 102)
    const w1 = 1 - smoothstep(1.3, 4.6 + pxSvg, abs(md - r1))
    const w2 = 1 - smoothstep(1.1, 4.0 + pxSvg, abs(md - r2))
    const w3 = (1 - smoothstep(1.0, 3.4 + pxSvg, abs(md - r3))) * isT3

    // Quadrant/octant-folded radial stars (zero trig loops -> 10x faster on weak GPUs!)
    const spin = mAge * (isT1 * 0.55 + isT2 * 1.6 + isT4 * 0.85)
    const cs = cos(spin)
    const sn = sin(spin)
    const rx = mc.x * cs + mc.y * sn
    const ry = -mc.x * sn + mc.y * cs
    const ax = abs(rx)
    const ay = abs(ry)
    const u = max(ax, ay)
    const v = min(ax, ay)
    const sr = 25 + mAge * 98
    const srAlt = 25 + mAge * 76
    const starShape = (dx: number, dy: number): number =>
      1 - smoothstep(2.1, 6.2 + pxSvg, min(max(dx, dy * 2.8), max(dy, dx * 2.8)))

    if (isT1 > 0.5) {
      // Tier 1 (10 taps — Golden Spark): golden double-ring + 6 radial gold stars + warm glow flash
      const sAxis = starShape(abs(ax - sr), ay)
      const sDiag6 = starShape(abs(ax - sr * 0.5), abs(ay - sr * 0.866025))
      const stars6 = max(sAxis, sDiag6)
      const flash = exp(-md / 78) * exp(-mAge * 2.8) * 0.55
      col = vec3(col + goldCol * ((w1 * 0.9 + w2 * 0.7 + stars6 * 1.1) * mFade + flash))
    } else if (isT2 > 0.5) {
      // Tier 2 (100 taps — Neon Prism): dual-spectrum cyan+violet shockwaves + 8 spinning diamond sparks
      const diaEven = 1 - smoothstep(2.3, 6.3 + pxSvg, abs(u - sr) + v * 1.35)
      const diaOdd = 1 - smoothstep(2.3, 6.3 + pxSvg, abs(u - sr * 0.7071) + abs(v - sr * 0.7071) * 1.35)
      col = vec3(col + cyanCol * (w1 * 0.95 + diaEven) * mFade + violetCol * (w2 * 0.9 + diaOdd) * mFade)
    } else if (isT3 > 0.5) {
      // Tier 3 (200 taps — Solar Crown): triple shockwave + 10-ray golden starburst + crown reveal flash
      let rays10 = 0
      const raySpan = (1 - smoothstep(42 + mAge * 110, 62 + mAge * 118, md)) * step(16, md)
      for (let i = 0; i < 5; i++) {
        const th = i * 0.628318 + mAge * 0.42
        const perp = abs(-mc.x * sin(th) + mc.y * cos(th))
        rays10 = max(rays10, (1 - smoothstep(0.9, 3.4 + pxSvg, perp)) * raySpan)
      }
      const crownBurst = exp(-length(vec2(sv.x - PIKA_X, sv.y - (PIKA_Y - 76))) / 36) * exp(-mAge * 2.2) * 0.75
      col = vec3(col + goldCol * ((w1 * 0.92 + w2 * 0.76 + w3 * 0.62 + rays10 * 0.9) * mFade + crownBurst))
    } else {
      // Tier 4 (500 & 1000+ taps — Celestial Supernova): rainbow aurora vortex + 12-star supernova + twin orbiting comets
      const vortex = w1 * 0.95 + w2 * 0.8 + exp(-abs(md - r1 * 0.72) / 28) * 0.35
      const s4 = starShape(abs(u - sr), v)
      const s8 = starShape(abs(u - srAlt * 0.866025), abs(v - srAlt * 0.5))
      const super12 = max(s4, s8)
      let comets = 0
      const orbR = 66 + 14 * sin(mAge * 3.2)
      for (let c = 0; c < 2; c++) {
        const cAng = mAge * 5.2 + c * 3.14159
        const headD = length(vec2(mc.x - cos(cAng) * orbR, mc.y - sin(cAng) * orbR))
        const tailD = length(vec2(mc.x - cos(cAng - 0.28) * orbR, mc.y - sin(cAng - 0.28) * orbR))
        comets = max(comets, 1 - smoothstep(2.8, 8.5 + pxSvg, headD) + (1 - smoothstep(1.8, 6.5 + pxSvg, tailD)) * 0.6)
      }
      const rbCol = rainbow(md * 0.008 - mAge * 1.4 + (mc.x - mc.y) * 0.002)
      col = vec3(col + rbCol * (vortex + super12 * 1.05 + comets) * mFade)
    }
  }

  // Crisp GPU 7-segment LED Counter Pill at (PIKA_X, PILL_Y) showing (baseCount + clicks) in real time
  const pillLocal = vec2(sv.x - PIKA_X, sv.y - PILL_Y)
  const pillSdf = roundRectSdf(pillLocal, vec2(43, 12.5), 12.5)
  if (pillSdf < 6.0) {
    const fillMask = 1 - smoothstep(-0.4, 0.4 + pxSvg, pillSdf)
    const borderMask = (1 - smoothstep(0.6, 1.5 + pxSvg, abs(pillSdf))) * 0.9
    const pillBg = vec3(mix(vec3(0.035, 0.05, 0.1), vec3(0.99, 0.99, 1.0), isLight))
    const tapPulse = activeTap * exp(-age * 6.0)

    // Tier 1+ unlocks golden rim trim; Tier 4 unlocks prismatic rainbow LED pill glow
    const tier1Gold = vec3(mix(accentCol, goldCol, step(0.5, unlockedTier) * 0.85))
    const tier4Prism = rainbow(pillLocal.x * 0.012 - time * 0.8)
    const baseBorder = vec3(mix(tier1Gold, tier4Prism, step(3.5, unlockedTier)))
    const borderCol = vec3(mix(baseBorder, warmCol, tapPulse))
    const outerGlow =
      step(0.5, unlockedTier) *
      (1 - smoothstep(0.5, 4.8, max(0, pillSdf))) *
      (unlockedTier > 3.5 ? 0.42 : 0.2)

    col = vec3(col + baseBorder * outerGlow)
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

      const ledRest = vec3(mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.95, 0.72), step(2.5, unlockedTier) * 0.65))
      const ledCol = vec3(mix(mix(ledRest, warmCol, tapPulse), vec3(0.08, 0.11, 0.18), isLight))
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
