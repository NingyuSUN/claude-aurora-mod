// 10 High-Craft Backdrop Atmospheres:
//   apple      Liquid Glass — refractive caustic ribbon, volumetric orbs & Siri-prism lens ring
//   industrial Braun / TE — drafting grid, ruler graduations & machined rotary dial
//   pixel      8-bit — crisp phosphor-emerald pixel moon, stars, clouds & skyline
//   calm       Obsidian Eclipse — champagne-gold solar eclipse over a still lake
//   cybergrid  Linear Prism — precision perspective grid & prism diamond
//   aurora     Silk Aurora (sakura petals in light mode)
//   starfall   Comets over silk
//   swiss      Swiss Editorial — Müller-Brockmann modular grid, golden-ratio registration & Bauhaus composition
//   phosphor   Phosphor Terminal — Tektronix graticule, dual-harmonic trace, Lissajous & scanline shimmer
//   nordic     Nordic Glacier — faceted glacier ridges, borealis mist curtains & faceted frost halo
//
// Every atmosphere keeps the left/centre chat column calm and puts its focal motif on the right half.

import type { AtmosphereStyle } from '../../types'
import { BALL, dur, fourPointStar, type Part, type SceneContext } from './layout.js'
import { seeded } from './random.js'

const n1 = (v: number) => Number(v.toFixed(1)).toString()

const STAR_SPEC = (() => {
  const r = seeded(251)
  const items: { x: number; y: number; s: number; big: boolean; dur: number; delay: number; colorIdx: number }[] = []
  for (let i = 0; i < 42; i++) {
    const big = i < 11
    items.push({
      x: Math.round(r.pick(35, 1565)),
      y: Math.round(r.pick(28, big ? 490 : 620)),
      s: big ? Number(r.pick(4.2, 8.2).toFixed(1)) : Number(r.pick(0.9, 2.0).toFixed(1)),
      big,
      dur: Number(r.pick(3.0, 7.2).toFixed(2)),
      delay: Number(r.pick(0, 4.8).toFixed(2)),
      colorIdx: Math.floor(r.next() * 5),
    })
  }
  return items
})()

const COMET_SPEC = [
  { x: 1460, y: 65, len: 290, dx: -560, dy: 255, dur: 6.2, delay: 0.2, w: 2.6 },
  { x: 1210, y: 38, len: 210, dx: -440, dy: 205, dur: 7.4, delay: 2.6, w: 2.0 },
  { x: 1560, y: 215, len: 250, dx: -520, dy: 240, dur: 5.8, delay: 4.1, w: 2.2 },
  { x: 960, y: 55, len: 175, dx: -380, dy: 175, dur: 8.1, delay: 1.5, w: 1.6 },
  { x: 1350, y: 150, len: 195, dx: -410, dy: 190, dur: 6.8, delay: 5.0, w: 1.8 },
] as const

const PETAL_SPEC = [
  { x: 940, y: 120, dx: -120, dy: 210, dur: 9.5, delay: 0.0, s: 7.5 },
  { x: 1120, y: 75, dx: -145, dy: 240, dur: 11.2, delay: 1.8, s: 6.2 },
  { x: 1320, y: 155, dx: -110, dy: 195, dur: 8.8, delay: 3.1, s: 8.0 },
  { x: 1470, y: 110, dx: -135, dy: 230, dur: 10.4, delay: 0.9, s: 6.8 },
  { x: 1040, y: 260, dx: -100, dy: 185, dur: 9.2, delay: 4.4, s: 5.8 },
  { x: 1410, y: 290, dx: -125, dy: 210, dur: 10.8, delay: 2.5, s: 7.0 },
] as const

interface StateTone {
  c1: string
  c2: string
  c3: string
  hot: string
  speedMul: number
  isWait: boolean
  isErr: boolean
  isTool: boolean
  isLight: boolean
  still: boolean
}

function tone(ctx: SceneContext, hotSet = false): StateTone {
  const p = ctx.palette
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  return {
    c1: isWait ? (hotSet ? p.waitHot : p.waitMain) : isErr ? (hotSet ? p.errHot : p.errMain) : p.beamA,
    c2: isWait ? (hotSet ? p.waitSub : p.waitHot) : isErr ? (hotSet ? p.errMain : p.errHot) : p.beamB,
    c3: isWait ? (hotSet ? p.waitMain : p.waitSub) : isErr ? p.errMain : p.beamC,
    hot: isWait ? p.waitHot : isErr ? p.errHot : p.beamBright,
    speedMul: isTool ? 0.66 : isWait ? 0.82 : 1,
    isWait,
    isErr,
    isTool,
    isLight: p.mode === 'light',
    still: ctx.speedScale === 0,
  }
}

function ticks(r: number, count: number, length: number, width: number, color: string, opacity: number): string {
  const gap = (2 * Math.PI * r) / count - width
  return `<circle r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${length}" stroke-dasharray="${width} ${gap.toFixed(2)}"/>`
}

function polyPoints(n: number, r: number, rot = 0): string {
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n + rot - 90) * (Math.PI / 180)
    pts.push(`${n1(r * Math.cos(a))},${n1(r * Math.sin(a))}`)
  }
  return pts.join(' ')
}

// Shared twinkling starfield (optionally sparse / limited region)
function starField(ctx: SceneContext, t: StateTone, filter: (s: (typeof STAR_SPEC)[number]) => boolean, opacityMul = 1) {
  const p = ctx.palette
  const css = t.still
    ? ''
    : `@keyframes star-twk{0%{opacity:${n1(0.18 * opacityMul)}}50%{opacity:${n1(0.94 * opacityMul)}}100%{opacity:${n1(0.18 * opacityMul)}}}` +
      STAR_SPEC.map((s, i) => (filter(s) ? `.st${i}{animation:star-twk ${dur(s.dur, ctx.speedScale)} ease-in-out ${s.delay}s infinite}` : '')).join('')
  const svg = STAR_SPEC.map((s, i) => {
    if (!filter(s)) return ''
    const color = p.starColors[s.colorIdx]!
    return s.big
      ? `<g transform="translate(${s.x} ${s.y})"><path class="star st${i}" d="${fourPointStar(s.s, s.s * 0.24)}" fill="${color}"/></g>`
      : `<circle class="star st${i}" cx="${s.x}" cy="${s.y}" r="${s.s}" fill="${color}"/>`
  }).join('')
  return { css, svg: `<g>${svg}</g>`, animated: t.still ? [] : ['.star'], still: `.star{opacity:${n1(0.6 * opacityMul)}}` }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1) Apple Liquid Glass
function drawApple(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const { c1, c2, c3 } = t
  const defs =
    `<radialGradient id="ap-orb-1" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0.26"/>` +
    `<stop offset="0.55" stop-color="${c3}" stop-opacity="0.09"/>` +
    `<stop offset="1" stop-color="${c3}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="ap-orb-2" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c2}" stop-opacity="0.22"/>` +
    `<stop offset="0.58" stop-color="${c1}" stop-opacity="0.07"/>` +
    `<stop offset="1" stop-color="${c1}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="ap-ribbon" x1="0%" y1="0%" x2="100%" y2="20%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.32" stop-color="${c1}" stop-opacity="0.14"/>` +
    `<stop offset="0.62" stop-color="${c2}" stop-opacity="0.18"/>` +
    `<stop offset="1" stop-color="${c3}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="ap-spec" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
    `<stop offset="0.45" stop-color="#ffffff" stop-opacity="0.34"/>` +
    `<stop offset="0.72" stop-color="${p.beamBright}" stop-opacity="0.24"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="ap-prism" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0.9"/>` +
    `<stop offset="0.35" stop-color="${c2}" stop-opacity="0.75"/>` +
    `<stop offset="0.65" stop-color="${c3}" stop-opacity="0.8"/>` +
    `<stop offset="1" stop-color="${t.isWait || t.isErr ? c1 : p.beamD}" stop-opacity="0.9"/>` +
    `</linearGradient>` +
    `<radialGradient id="ap-lens" cx="38%" cy="32%" r="70%">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.08"/>` +
    `<stop offset="0.6" stop-color="${c1}" stop-opacity="0.03"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = t.still
    ? ''
    : `@keyframes ap-float-a{0%{transform:translate(0px,0px);opacity:0.72}50%{transform:translate(-36px,22px);opacity:1}100%{transform:translate(0px,0px);opacity:0.72}}` +
      `@keyframes ap-float-b{0%{transform:translate(0px,0px);opacity:0.65}50%{transform:translate(32px,-20px);opacity:0.95}100%{transform:translate(0px,0px);opacity:0.65}}` +
      `@keyframes ap-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `.ap-orb-a{animation:ap-float-a ${dur(16 * t.speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.ap-orb-b{animation:ap-float-b ${dur(21 * t.speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.ap-ring{animation:ap-spin ${dur((t.isTool ? 18 : 40) * t.speedMul, ctx.speedScale)} linear infinite}`

  const svg =
    `<circle class="ap-orb-a" cx="1220" cy="340" r="420" fill="url(#ap-orb-1)"/>` +
    `<circle class="ap-orb-b" cx="1360" cy="640" r="360" fill="url(#ap-orb-2)"/>` +
    `<circle class="ap-orb-b" cx="320" cy="240" r="280" fill="url(#ap-orb-1)" opacity="0.42"/>` +
    `<g class="ap-orb-a">` +
    `<path d="M-120,520 C260,340 620,560 980,320 C1260,130 1480,260 1720,160 L1720,330 C1460,420 1240,290 960,460 C600,680 240,480 -120,640 Z" fill="url(#ap-ribbon)"/>` +
    `<path d="M-80,528 C270,350 620,568 980,328 C1260,140 1480,268 1700,172" fill="none" stroke="url(#ap-spec)" stroke-width="1.5"/>` +
    `</g>` +
    // Siri-prism liquid lens on the right focal plane
    `<g transform="translate(${BALL.x} ${BALL.y})">` +
    `<circle r="168" fill="url(#ap-lens)"/>` +
    `<circle r="168" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>` +
    `<g class="ap-ring">` +
    `<circle r="150" fill="none" stroke="url(#ap-prism)" stroke-opacity="0.18" stroke-width="12"/>` +
    `<circle r="150" fill="none" stroke="url(#ap-prism)" stroke-opacity="0.85" stroke-width="1.6"/>` +
    `</g>` +
    `<path d="M-118,-92 A150,150 0 0,1 40,-145" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>` +
    `<circle r="132" fill="none" stroke="${p.beamBright}" stroke-opacity="0.06" stroke-width="1"/>` +
    `</g>`

  return {
    defs,
    css,
    animated: t.still ? [] : ['.ap-orb-a', '.ap-orb-b', '.ap-ring'],
    still: '.ap-orb-a,.ap-orb-b{opacity:0.8}',
    svg,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2) Braun / Teenage Engineering Industrial
function drawIndustrial(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const led = t.c1
  const metal = t.isLight ? p.inkDark : '#94a3b8'
  const spinDur = t.isTool ? 12 : t.isWait ? 36 : t.isErr ? 16 : 26

  const defs =
    `<radialGradient id="ind-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${led}" stop-opacity="${t.isWait || t.isErr ? 0.24 : 0.14}"/>` +
    `<stop offset="0.6" stop-color="${led}" stop-opacity="0.03"/>` +
    `<stop offset="1" stop-color="${led}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="ind-brush" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
    `<stop offset="0.5" stop-color="#ffffff" stop-opacity="${t.isLight ? 0.25 : 0.035}"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<radialGradient id="ind-knob" cx="40%" cy="35%" r="70%">` +
    `<stop offset="0" stop-color="${t.isLight ? '#ffffff' : '#2a2f38'}"/>` +
    `<stop offset="1" stop-color="${t.isLight ? '#e5e5e0' : '#0f1115'}"/>` +
    `</radialGradient>`

  const css = t.still
    ? ''
    : `@keyframes ind-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes ind-blink{0%{opacity:0.3}50%{opacity:1}100%{opacity:0.3}}` +
      `@keyframes ind-vu{0%{opacity:0.25}50%{opacity:0.95}100%{opacity:0.25}}` +
      `.ind-dial{animation:ind-spin ${dur(spinDur, ctx.speedScale)} linear infinite}` +
      `.ind-led{animation:ind-blink ${dur(t.isTool ? 0.9 : t.isWait || t.isErr ? 1.1 : 2.4, ctx.speedScale)} ease-in-out infinite}` +
      `.ind-vu{animation:ind-vu ${dur(t.isTool ? 0.6 : 1.4, ctx.speedScale)} steps(1) infinite}`

  let grid = ''
  for (let x = 240; x <= 1520; x += 160) grid += `M${x},44 L${x},956 `
  for (let y = 120; y <= 920; y += 160) grid += `M220,${y} L1560,${y} `
  let ruler = ''
  let rulerMajor = ''
  for (let x = 260; x <= 1520; x += 20) {
    if (x % 100 === 0) rulerMajor += `M${x},22 L${x},34 `
    else ruler += `M${x},22 L${x},28 `
  }
  let vRuler = ''
  for (let y = 80; y <= 900; y += 20) vRuler += `M1572,${y} L${y % 100 === 0 ? 1560 : 1566},${y} `
  const marks = [
    [240, 120],
    [1520, 120],
    [1520, 760],
    [880, 120],
  ]
    .map(([x, y]) => `M${x! - 7},${y} L${x! + 7},${y} M${x},${y! - 7} L${x},${y! + 7}`)
    .join(' ')

  const dial =
    `<g transform="translate(${BALL.x} ${BALL.y})">` +
    `<circle r="240" fill="url(#ind-glow)"/>` +
    `<circle r="158" fill="none" stroke="${metal}" stroke-opacity="0.16" stroke-width="1"/>` +
    ticks(146, 60, 7, 1.3, metal, 0.22) +
    ticks(142, 12, 13, 2.2, metal, 0.42) +
    `<g class="ind-dial">` +
    `<circle r="118" fill="none" stroke="${led}" stroke-opacity="0.65" stroke-width="2.2" stroke-dasharray="68 674" stroke-linecap="round"/>` +
    `<line x1="0" y1="-102" x2="0" y2="-130" stroke="${led}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<circle cx="0" cy="-146" r="3.5" fill="${led}"/>` +
    `</g>` +
    `<circle r="92" fill="url(#ind-knob)" stroke="${metal}" stroke-opacity="0.24" stroke-width="1.2"/>` +
    `<circle r="68" fill="none" stroke="${metal}" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="4 6"/>` +
    `<circle class="ind-led" r="7" fill="${led}"/>` +
    `<circle r="16" fill="none" stroke="${led}" stroke-opacity="0.4" stroke-width="1.2"/>` +
    `<g transform="translate(-44 196)">` +
    `<rect x="0" y="0" width="14" height="5" rx="1" fill="${led}" opacity="0.9"/>` +
    `<rect x="19" y="0" width="14" height="5" rx="1" fill="${led}" opacity="0.72"/>` +
    `<rect class="ind-vu" x="38" y="0" width="14" height="5" rx="1" fill="${led}"/>` +
    `<rect x="57" y="0" width="14" height="5" rx="1" fill="${metal}" opacity="0.28"/>` +
    `<rect x="76" y="0" width="14" height="5" rx="1" fill="${metal}" opacity="0.18"/>` +
    `</g>` +
    // Secondary toggle row (TE OP-1 style) right of the dial
    `<g transform="translate(212 -60)">` +
    [0, 1, 2]
      .map(
        i =>
          `<rect x="0" y="${i * 46}" width="44" height="30" rx="6" fill="none" stroke="${metal}" stroke-opacity="0.22" stroke-width="1"/>` +
          `<circle cx="${i === 1 ? 30 : 14}" cy="${i * 46 + 15}" r="8" fill="${i === 1 ? led : metal}" opacity="${i === 1 ? 0.85 : 0.25}"/>`
      )
      .join('') +
    `</g>` +
    `</g>`

  return {
    defs,
    css,
    animated: t.still ? [] : ['.ind-dial', '.ind-led', '.ind-vu'],
    still: '.ind-led{opacity:0.85}.ind-vu{opacity:0.6}',
    svg:
      `<rect x="0" y="380" width="1600" height="150" fill="url(#ind-brush)"/>` +
      `<g fill="none" stroke="${metal}" stroke-width="1">` +
      `<path d="${grid.trim()}" stroke-opacity="0.045"/>` +
      `<path d="${ruler.trim()}" stroke-opacity="0.12"/>` +
      `<path d="${rulerMajor.trim()}" stroke-opacity="0.28"/>` +
      `<path d="${vRuler.trim()}" stroke-opacity="0.14"/>` +
      `<path d="${marks}" stroke-opacity="0.28"/>` +
      `</g>${dial}`,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 3) Retro Pixel Craft
function drawPixel(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const c1 = t.c1
  const c2 = t.isWait ? p.waitHot : t.isErr ? p.errHot : p.beamB
  const moonCol = t.isWait ? p.waitHot : t.isErr ? p.errHot : p.beamBright

  const defs =
    `<radialGradient id="px-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0.22"/>` +
    `<stop offset="0.6" stop-color="${c2}" stop-opacity="0.06"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = t.still
    ? ''
    : `@keyframes px-blink{0%{opacity:0.25}50%{opacity:1}100%{opacity:0.25}}` +
      `@keyframes px-drift{0%{transform:translate(0px,0px)}50%{transform:translate(-24px,0px)}100%{transform:translate(0px,0px)}}` +
      `.px-st-a{animation:px-blink ${dur(2.2 * t.speedMul, ctx.speedScale)} steps(1) infinite}` +
      `.px-st-b{animation:px-blink ${dur(3.1 * t.speedMul, ctx.speedScale)} steps(1) 0.9s infinite}` +
      `.px-cloud{animation:px-drift ${dur(14 * t.speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.px-win{animation:px-blink ${dur(4.2 * t.speedMul, ctx.speedScale)} steps(1) 1.3s infinite}`

  const moonPixels = [
    [2, 0], [3, 0], [4, 0],
    [1, 1], [2, 1],
    [0, 2], [1, 2],
    [0, 3], [1, 3],
    [0, 4], [1, 4],
    [1, 5], [2, 5],
    [2, 6], [3, 6], [4, 6],
  ]
    .map(([gx, gy]) => `<rect x="${gx! * 10}" y="${gy! * 10}" width="10" height="10"/>`)
    .join('')

  const pxStars = [
    [320, 120, 'px-st-a', p.beamBright],
    [540, 210, 'px-st-b', '#ffffff'],
    [760, 96, 'px-st-a', c1],
    [980, 180, 'px-st-b', p.beamBright],
    [1140, 112, 'px-st-a', '#ffffff'],
    [1480, 260, 'px-st-b', c2],
    [1040, 340, 'px-st-a', c1],
    [1260, 410, 'px-st-b', '#ffffff'],
    [860, 280, 'px-st-a', p.beamC],
  ]
    .map(
      ([x, y, cls, col]) =>
        `<g class="${cls}" transform="translate(${x} ${y})" fill="${col}">` +
        `<rect x="0" y="-6" width="4" height="16"/><rect x="-6" y="0" width="16" height="4"/>` +
        `</g>`
    )
    .join('')

  const cloud = (x: number, y: number, col: string, op: number) =>
    `<g class="px-cloud" transform="translate(${x} ${y})" fill="${col}" opacity="${op}">` +
    `<rect x="24" y="0" width="72" height="12"/><rect x="12" y="12" width="108" height="12"/><rect x="0" y="24" width="132" height="12"/>` +
    `</g>`

  const skyline = [
    [820, 880, 60, 120],
    [880, 848, 72, 152],
    [952, 872, 56, 128],
    [1008, 824, 84, 176],
    [1092, 860, 64, 140],
    [1156, 808, 96, 192],
    [1252, 844, 72, 156],
    [1324, 792, 108, 208],
    [1432, 836, 80, 164],
    [1512, 812, 88, 188],
  ]
  const blocks = skyline
    .map(([x, y, w, h], idx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${idx % 2 === 0 ? p.hillNearTop : p.hillFarTop}"/>`)
    .join('')
  const rims = skyline.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="4"/>`).join('')
  const winA = skyline.map(([x, y]) => `<rect x="${x! + 12}" y="${y! + 18}" width="8" height="8"/><rect x="${x! + 12}" y="${y! + 38}" width="8" height="8"/>`).join('')
  const winB = skyline
    .filter((_, i) => i % 2 === 1)
    .map(([x, y]) => `<rect x="${x! + 28}" y="${y! + 18}" width="8" height="8"/><rect x="${x! + 28}" y="${y! + 58}" width="8" height="8"/>`)
    .join('')

  const svg =
    `<circle cx="1320" cy="240" r="320" fill="url(#px-glow)"/>` +
    `<g shape-rendering="crispEdges">` +
    `<g transform="translate(1350 120)" fill="${moonCol}">${moonPixels}</g>` +
    pxStars +
    cloud(920, 210, c2, 0.22) +
    cloud(1220, 290, c1, 0.18) +
    blocks +
    `<g fill="${c1}" opacity="0.5">${rims}</g>` +
    `<g fill="${c2}" opacity="0.6">${winA}</g>` +
    `<g class="px-win" fill="${t.isWait ? p.waitHot : p.beamBright}">${winB}</g>` +
    `</g>`

  return {
    defs,
    css,
    animated: t.still ? [] : ['.px-st-a', '.px-st-b', '.px-cloud', '.px-win'],
    still: '.px-st-a,.px-st-b{opacity:0.7}.px-win{opacity:0.55}',
    svg,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 8) Swiss Editorial — International Typographic Style grid paper & Bauhaus composition
function drawSwiss(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const ink = t.isLight ? p.inkDark : p.beamBright
  const cobalt = p.beamA
  const vermilion = p.beamB
  const signal = t.isWait ? p.waitMain : t.isErr ? p.errMain : vermilion
  const signalHot = t.isWait ? p.waitHot : t.isErr ? p.errHot : vermilion
  const gridOp = t.isLight ? 1 : 0.6

  const css = t.still
    ? ''
    : `@keyframes sw-breathe{0%{opacity:0.35}50%{opacity:1}100%{opacity:0.35}}` +
      `@keyframes sw-turn{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes sw-scan{0%{transform:translate(0px,-150px);opacity:0}20%{opacity:0.7}80%{opacity:0.7}100%{transform:translate(0px,150px);opacity:0}}` +
      `.sw-dot{animation:sw-breathe ${dur(t.isWait || t.isErr ? 1.2 : 3.6, ctx.speedScale)} ease-in-out infinite}` +
      `.sw-arc{animation:sw-turn ${dur((t.isTool ? 24 : 60) * t.speedMul, ctx.speedScale)} linear infinite}` +
      `.sw-scan{animation:sw-scan ${dur((t.isTool ? 3.2 : 7) * t.speedMul, ctx.speedScale)} ease-in-out infinite}`

  // Asymmetric 12-column modular grid (wider margin left, Müller-Brockmann proportions)
  const colX: number[] = []
  const left = 96
  const colW = 98
  const gut = 22
  for (let i = 0; i <= 12; i++) {
    colX.push(left + i * (colW + gut))
    if (i < 12) colX.push(left + i * (colW + gut) + colW)
  }
  const cols = colX.filter(x => x <= 1540).map(x => `M${x},64 L${x},936`).join(' ')
  let base = ''
  for (let y = 104; y <= 936; y += 52) base += `M${left},${y} L1540,${y} `
  // Field rules (horizontal module divisions)
  const fields = [64, 324, 584, 936].map(y => `M${left},${y} L1540,${y}`).join(' ')

  // Golden-ratio registration crosshairs
  const reg = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})">` +
    `<circle r="9" fill="none" stroke="${ink}" stroke-opacity="0.5" stroke-width="1"/>` +
    `<path d="M-16,0 L16,0 M0,-16 L0,16" stroke="${ink}" stroke-opacity="0.5" stroke-width="1"/>` +
    `</g>`

  const cx = BALL.x
  const cy = BALL.y
  const svg =
    `<g fill="none" shape-rendering="crispEdges">` +
    `<path d="${cols}" stroke="${ink}" stroke-opacity="${n1(0.07 * gridOp)}" stroke-width="1"/>` +
    `<path d="${base.trim()}" stroke="${ink}" stroke-opacity="${n1(0.03 * gridOp)}" stroke-width="1"/>` +
    `<path d="${fields}" stroke="${ink}" stroke-opacity="${n1(0.16 * gridOp)}" stroke-width="1"/>` +
    `</g>` +
    // Masthead: heavy editorial rule + vermilion index block
    `<g shape-rendering="crispEdges">` +
    `<rect x="${left}" y="56" width="1444" height="2" fill="${ink}" opacity="${n1(0.75 * gridOp)}"/>` +
    `<rect x="${left}" y="40" width="98" height="10" fill="${vermilion}"/>` +
    `<rect x="${left + 120}" y="44" width="40" height="2" fill="${ink}" opacity="0.5"/>` +
    `<rect x="${left + 240}" y="44" width="62" height="2" fill="${ink}" opacity="0.5"/>` +
    `</g>` +
    reg(Math.round(1600 * 0.618), Math.round(1000 * 0.382)) +
    reg(Math.round(1600 * 0.382), Math.round(1000 * 0.618)) +
    reg(1540, 936) +
    // Bauhaus composition on the right focal plane
    `<g transform="translate(${cx} ${cy})">` +
    `<circle r="214" fill="none" stroke="${ink}" stroke-opacity="${t.isLight ? 0.45 : 0.3}" stroke-width="1"/>` +
    `<circle cx="78" cy="-74" r="112" fill="${vermilion}" opacity="${t.isLight ? 0.9 : 0.7}"/>` +
    `<path d="M-150,110 A150,150 0 0,1 0,-40 L0,110 Z" fill="${cobalt}" opacity="${t.isLight ? 0.92 : 0.75}"/>` +
    `<g class="sw-arc">` +
    `<path d="M0,-176 A176,176 0 0,1 176,0" fill="none" stroke="${cobalt}" stroke-width="18"/>` +
    `<rect x="-5" y="171" width="10" height="10" fill="${ink}"/>` +
    `</g>` +
    `<rect x="-200" y="148" width="330" height="8" fill="${ink}" opacity="${t.isLight ? 0.9 : 0.6}"/>` +
    `<rect x="150" y="96" width="38" height="38" fill="${cobalt}"/>` +
    `<path d="M-214,0 L240,0" stroke="${ink}" stroke-opacity="0.35" stroke-width="1"/>` +
    `<path d="M0,-240 L0,214" stroke="${ink}" stroke-opacity="0.35" stroke-width="1"/>` +
    `<g class="sw-scan"><rect x="-214" y="-0.5" width="454" height="1" fill="${signal}"/></g>` +
    `</g>` +
    // Breathing signal dot (state-aware)
    `<g transform="translate(1452 228)">` +
    `<circle r="22" fill="none" stroke="${signal}" stroke-opacity="0.45" stroke-width="1"/>` +
    `<circle class="sw-dot" r="9" fill="${signal}"/>` +
    `<circle r="3" fill="${signalHot}"/>` +
    `</g>`

  return {
    defs: '',
    css,
    animated: t.still ? [] : ['.sw-dot', '.sw-arc', '.sw-scan'],
    still: '.sw-dot{opacity:1}.sw-scan{opacity:0.5}',
    svg,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 9) Phosphor Terminal — Tektronix graticule, dual-harmonic trace, Lissajous & scanlines
function tracePath(w: number, a1: number, f1: number, a2: number, f2: number, ph: number, n = 160): { d: string; len: number } {
  let d = ''
  let len = 0
  let px = 0
  let py = 0
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const x = -w / 2 + u * w
    const y = -(a1 * Math.sin(2 * Math.PI * f1 * u + ph) + a2 * Math.sin(2 * Math.PI * f2 * u))
    d += `${i === 0 ? 'M' : 'L'}${n1(x)},${n1(y)}`
    if (i > 0) len += Math.hypot(x - px, y - py)
    px = x
    py = y
  }
  return { d, len: Math.round(len) }
}

function lissajous(r: number, a: number, b: number, n = 140): { d: string; len: number } {
  let d = ''
  let len = 0
  let px = 0
  let py = 0
  for (let i = 0; i <= n; i++) {
    const tt = (i / n) * Math.PI * 2
    const x = r * Math.sin(a * tt + Math.PI / 2)
    const y = r * Math.sin(b * tt)
    d += `${i === 0 ? 'M' : 'L'}${n1(x)},${n1(y)}`
    if (i > 0) len += Math.hypot(x - px, y - py)
    px = x
    py = y
  }
  return { d: d + 'Z', len: Math.round(len) }
}

function drawPhosphor(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const trace = t.c1
  const traceHot = t.hot
  const grid = t.isLight ? p.inkDark : p.beamA
  const W = 400
  const H = 320
  const div = 40

  const wave = t.isErr
    ? tracePath(W, 78, 3, 34, 11, 0.6)
    : t.isWait
      ? tracePath(W, 58, 1.5, 10, 4, 0)
      : t.isTool
        ? tracePath(W, 80, 2.5, 26, 7, 0.3)
        : tracePath(W, 72, 2, 22, 5, 0)
  const liss = lissajous(52, 3, 2)
  const segLen = Math.round(wave.len * 0.22)
  const lsLen = Math.round(liss.len * 0.3)

  const defs =
    `<radialGradient id="ph-bloom" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${trace}" stop-opacity="${t.isLight ? 0.14 : 0.16}"/>` +
    `<stop offset="0.6" stop-color="${trace}" stop-opacity="0.04"/>` +
    `<stop offset="1" stop-color="${trace}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="ph-scan" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${trace}" stop-opacity="0"/>` +
    `<stop offset="0.5" stop-color="${trace}" stop-opacity="${t.isLight ? 0.08 : 0.06}"/>` +
    `<stop offset="1" stop-color="${trace}" stop-opacity="0"/>` +
    `</linearGradient>`

  const sweepDur = t.isErr ? 0.9 : t.isTool ? 1.2 : t.isWait ? 2.6 : 2.0
  const css = t.still
    ? ''
    : `@keyframes ph-beam{0%{stroke-dashoffset:${segLen}}100%{stroke-dashoffset:${-wave.len}}}` +
      `@keyframes ph-liss{0%{stroke-dashoffset:0}100%{stroke-dashoffset:${-liss.len}}}` +
      `@keyframes ph-roll{0%{transform:translate(0px,0px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(0px,880px);opacity:0}}` +
      `@keyframes ph-blink{0%{opacity:1}50%{opacity:0.15}100%{opacity:1}}` +
      `@keyframes ph-glow{0%{opacity:0.6}50%{opacity:1}100%{opacity:0.6}}` +
      `.ph-beam{animation:ph-beam ${dur(sweepDur, ctx.speedScale)} linear infinite}` +
      `.ph-liss{animation:ph-liss ${dur(t.isTool ? 2.2 : 4.4, ctx.speedScale)} linear infinite}` +
      `.ph-roll{animation:ph-roll ${dur(9 * t.speedMul, ctx.speedScale)} linear infinite}` +
      `.ph-pip{animation:ph-blink ${dur(t.isErr ? 0.5 : t.isWait ? 0.9 : 1.6, ctx.speedScale)} steps(1) infinite}` +
      `.ph-halo{animation:ph-glow ${dur(t.isWait || t.isErr ? 1.4 : 4.0, ctx.speedScale)} ease-in-out infinite}`

  // Faint background graticule on the right 60% of the canvas
  let bg = ''
  for (let x = 680; x <= 1600; x += 80) bg += `M${x},40 L${x},960 `
  for (let y = 40; y <= 960; y += 80) bg += `M680,${y} L1600,${y} `

  // Scope graticule: 10 × 8 divisions with 5-subdivision ticks on the centre axes
  let major = ''
  for (let x = -W / 2 + div; x < W / 2; x += div) major += `M${x},${-H / 2} L${x},${H / 2} `
  for (let y = -H / 2 + div; y < H / 2; y += div) major += `M${-W / 2},${y} L${W / 2},${y} `
  let minor = ''
  for (let x = -W / 2; x <= W / 2; x += div / 5) if (x % div !== 0) minor += `M${x},-3 L${x},3 `
  for (let y = -H / 2; y <= H / 2; y += div / 5) if (y % div !== 0) minor += `M-3,${y} L3,${y} `
  let edge = ''
  for (let x = -W / 2; x <= W / 2; x += div / 5) edge += `M${x},${-H / 2} L${x},${-H / 2 + 4} M${x},${H / 2} L${x},${H / 2 - 4} `
  let scan = ''
  for (let y = -H / 2 + 3; y < H / 2; y += 6) scan += `M${-W / 2},${y} L${W / 2},${y} `

  const pipCol = t.isWait ? p.waitMain : t.isErr ? p.errMain : p.beamA
  const pips =
    `<g transform="translate(${-W / 2} ${H / 2 + 26})">` +
    [0, 1, 2, 3, 4]
      .map(i => `<rect x="${i * 22}" y="0" width="14" height="6" rx="1" fill="${i === 0 ? pipCol : grid}" opacity="${i === 0 ? 1 : n1(0.5 - i * 0.08)}"${i === 0 ? ' class="ph-pip"' : ''}/>`)
      .join('') +
    `<rect x="${W - 120}" y="2" width="120" height="2" fill="${grid}" opacity="0.3"/>` +
    `<rect x="${W - 120}" y="2" width="${t.isErr ? 110 : t.isTool ? 92 : t.isWait ? 40 : 66}" height="2" fill="${pipCol}" opacity="0.85"/>` +
    `</g>`

  const svg =
    `<path d="${bg.trim()}" fill="none" stroke="${grid}" stroke-opacity="${t.isLight ? 0.06 : 0.035}" stroke-width="1"/>` +
    (t.still ? '' : `<g class="ph-roll"><rect x="640" y="20" width="960" height="90" fill="url(#ph-scan)"/></g>`) +
    `<g transform="translate(${BALL.x} ${BALL.y})">` +
    `<circle class="ph-halo" r="300" fill="url(#ph-bloom)"/>` +
    `<path d="${scan.trim()}" fill="none" stroke="${grid}" stroke-opacity="0.035" stroke-width="1"/>` +
    `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="10" fill="none" stroke="${grid}" stroke-opacity="0.38" stroke-width="1.2"/>` +
    `<path d="${major.trim()}" fill="none" stroke="${grid}" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="2 4"/>` +
    `<path d="M${-W / 2},0 L${W / 2},0 M0,${-H / 2} L0,${H / 2}" fill="none" stroke="${grid}" stroke-opacity="0.3" stroke-width="1"/>` +
    `<path d="${minor.trim()} ${edge.trim()}" fill="none" stroke="${grid}" stroke-opacity="0.38" stroke-width="1"/>` +
    // Trace: P31 bloom → persistence → core, plus sweeping electron-beam segment
    `<path d="${wave.d}" fill="none" stroke="${trace}" stroke-opacity="0.12" stroke-width="9" stroke-linejoin="round"/>` +
    `<path d="${wave.d}" fill="none" stroke="${trace}" stroke-opacity="0.35" stroke-width="3.2" stroke-linejoin="round"/>` +
    `<path d="${wave.d}" fill="none" stroke="${trace}" stroke-opacity="0.85" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path class="ph-beam" d="${wave.d}" fill="none" stroke="${traceHot}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${segLen} ${wave.len + segLen}" stroke-dashoffset="${t.still ? Math.round(-wave.len * 0.4) : segLen}"/>` +
    pips +
    `</g>` +
    // Secondary Lissajous 3:2 scope (upper right)
    `<g transform="translate(1452 168)">` +
    `<circle r="70" fill="none" stroke="${grid}" stroke-opacity="0.22" stroke-width="1"/>` +
    `<path d="M-70,0 L70,0 M0,-70 L0,70" stroke="${grid}" stroke-opacity="0.14" stroke-width="1"/>` +
    `<path d="${liss.d}" fill="none" stroke="${trace}" stroke-opacity="0.3" stroke-width="1.1"/>` +
    `<path class="ph-liss" d="${liss.d}" fill="none" stroke="${traceHot}" stroke-opacity="0.9" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="${lsLen} ${liss.len}"/>` +
    `</g>`

  return {
    defs,
    css,
    animated: t.still ? [] : ['.ph-beam', '.ph-liss', '.ph-roll', '.ph-pip', '.ph-halo'],
    still: '.ph-roll{opacity:0}.ph-pip{opacity:1}.ph-halo{opacity:0.85}',
    svg,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10) Nordic Glacier — faceted ice ridges, borealis mist curtains & frost halo
function drawNordic(ctx: SceneContext): Part {
  const p = ctx.palette
  const t = tone(ctx)
  const ice = t.isWait ? p.waitHot : t.isErr ? p.errHot : p.beamC
  const mistA = t.c1
  const mistB = t.isWait ? p.waitSub : t.isErr ? p.errMain : p.beamB
  const facetHi = t.isLight ? '#ffffff' : p.beamBright

  const defs =
    `<radialGradient id="nd-mist-a" cx="50%" cy="45%" r="50%">` +
    `<stop offset="0" stop-color="${mistA}" stop-opacity="${t.isLight ? 0.22 : 0.16}"/>` +
    `<stop offset="0.6" stop-color="${mistA}" stop-opacity="0.04"/>` +
    `<stop offset="1" stop-color="${mistA}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="nd-mist-b" cx="50%" cy="45%" r="50%">` +
    `<stop offset="0" stop-color="${mistB}" stop-opacity="${t.isLight ? 0.18 : 0.13}"/>` +
    `<stop offset="0.6" stop-color="${mistB}" stop-opacity="0.03"/>` +
    `<stop offset="1" stop-color="${mistB}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="nd-halo" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${ice}" stop-opacity="${t.isWait || t.isErr ? 0.2 : 0.12}"/>` +
    `<stop offset="0.55" stop-color="${mistB}" stop-opacity="0.04"/>` +
    `<stop offset="1" stop-color="${mistB}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="nd-ridge-far" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillFarTop}" stop-opacity="0.9"/>` +
    `<stop offset="1" stop-color="${p.hillFarBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="nd-ridge-near" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillNearTop}"/>` +
    `<stop offset="1" stop-color="${p.hillNearBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="nd-facet" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${facetHi}" stop-opacity="${t.isLight ? 0.5 : 0.14}"/>` +
    `<stop offset="1" stop-color="${ice}" stop-opacity="0.02"/>` +
    `</linearGradient>`

  const css = t.still
    ? ''
    : `@keyframes nd-sway-a{0%{transform:translate(0px,0px);opacity:0.55}50%{transform:translate(-28px,10px);opacity:1}100%{transform:translate(0px,0px);opacity:0.55}}` +
      `@keyframes nd-sway-b{0%{transform:translate(0px,0px);opacity:0.5}50%{transform:translate(24px,-8px);opacity:0.95}100%{transform:translate(0px,0px);opacity:0.5}}` +
      `@keyframes nd-turn{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes nd-glint{0%{opacity:0.2}50%{opacity:0.9}100%{opacity:0.2}}` +
      `.nd-curtain-a{animation:nd-sway-a ${dur(17 * t.speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.nd-curtain-b{animation:nd-sway-b ${dur(23 * t.speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.nd-facets{animation:nd-turn ${dur((t.isTool ? 30 : 90) * t.speedMul, ctx.speedScale)} linear infinite}` +
      `.nd-glint{animation:nd-glint ${dur(t.isWait || t.isErr ? 1.4 : 5.2, ctx.speedScale)} ease-in-out infinite}`

  // Vertical borealis mist curtains (elongated radial glows)
  const curtains =
    `<g class="nd-curtain-a">` +
    `<ellipse cx="980" cy="300" rx="70" ry="300" fill="url(#nd-mist-a)"/>` +
    `<ellipse cx="1240" cy="260" rx="90" ry="320" fill="url(#nd-mist-a)"/>` +
    `<ellipse cx="1500" cy="300" rx="64" ry="280" fill="url(#nd-mist-a)"/>` +
    `</g>` +
    `<g class="nd-curtain-b">` +
    `<ellipse cx="1100" cy="330" rx="56" ry="270" fill="url(#nd-mist-b)"/>` +
    `<ellipse cx="1380" cy="280" rx="80" ry="310" fill="url(#nd-mist-b)"/>` +
    `</g>`

  // Faceted frost halo around the focal point
  const halo =
    `<g transform="translate(${BALL.x} ${BALL.y - 40})">` +
    `<circle class="nd-glint" r="230" fill="url(#nd-halo)"/>` +
    `<polygon points="${polyPoints(12, 150)}" fill="none" stroke="${ice}" stroke-opacity="0.26" stroke-width="1"/>` +
    `<g class="nd-facets">` +
    `<polygon points="${polyPoints(6, 118)}" fill="url(#nd-facet)" stroke="${ice}" stroke-opacity="0.4" stroke-width="1"/>` +
    `<path d="M0,-118 L0,118 M-102.2,-59 L102.2,59 M-102.2,59 L102.2,-59" stroke="${ice}" stroke-opacity="0.12" stroke-width="1"/>` +
    `</g>` +
    `<polygon points="${polyPoints(6, 74, 30)}" fill="none" stroke="${facetHi}" stroke-opacity="0.35" stroke-width="1"/>` +
    `<polygon class="nd-glint" points="0,-14 5,0 0,14 -5,0" fill="${facetHi}"/>` +
    `</g>`

  // Layered crystalline glacier ridges along the lower-right horizon
  const far = [
    [560, 1000], [700, 880], [800, 905], [930, 800], [1040, 850], [1160, 760], [1270, 820], [1390, 735], [1500, 790], [1600, 750], [1600, 1000],
  ]
  const near = [
    [780, 1000], [900, 920], [1000, 945], [1120, 862], [1230, 905], [1350, 840], [1460, 885], [1600, 830], [1600, 1000],
  ]
  const pts = (arr: number[][]) => arr.map(([x, y]) => `${x},${y}`).join(' ')
  // Lit facets: triangles from each peak down to the valley on its left
  const facets = (arr: number[][], depth: number) =>
    arr
      .slice(1, -2)
      .map(([x, y], i) => {
        const prev = arr[i]!
        return `<polygon points="${x},${y} ${prev[0]},${prev[1]} ${x! - 14},${y! + depth}" fill="url(#nd-facet)"/>`
      })
      .join('')
  const rim = (arr: number[][]) => `M${arr.slice(0, -1).map(([x, y]) => `${x},${y}`).join(' L')}`

  const ridges =
    `<polygon points="${pts(far)}" fill="url(#nd-ridge-far)" opacity="0.92"/>` +
    facets(far, 120) +
    `<path d="${rim(far)}" fill="none" stroke="${ice}" stroke-opacity="0.38" stroke-width="1.2" stroke-linejoin="bevel"/>` +
    `<polygon points="${pts(near)}" fill="url(#nd-ridge-near)"/>` +
    facets(near, 90) +
    `<path d="${rim(near)}" fill="none" stroke="${facetHi}" stroke-opacity="0.5" stroke-width="1.4" stroke-linejoin="bevel"/>` +
    `<path d="M640,968 L1600,968" stroke="${ice}" stroke-opacity="0.12" stroke-width="1"/>`

  const stars = starField(ctx, t, s => !s.big && s.x > 760 && s.y < 520, 0.7)

  return {
    defs,
    css: css + stars.css,
    animated: t.still ? [] : ['.nd-curtain-a', '.nd-curtain-b', '.nd-facets', '.nd-glint', ...stars.animated],
    still: '.nd-curtain-a,.nd-curtain-b{opacity:0.75}.nd-glint{opacity:0.7}' + stars.still,
    svg: stars.svg + curtains + halo + ridges,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4–7) Calm (Obsidian Eclipse), Cybergrid (Linear Prism), Aurora (Silk/Sakura), Starfall (Comets)
function drawNightSky(ctx: SceneContext, style: AtmosphereStyle): Part {
  const p = ctx.palette
  const t = tone(ctx, true)
  const { c1, c2, c3, isLight, still, speedMul } = t

  const defs =
    `<radialGradient id="nebula-bloom" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="${isLight ? 0.22 : 0.16}"/>` +
    `<stop offset="0.48" stop-color="${c2}" stop-opacity="${isLight ? 0.12 : 0.09}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="aur-silk-1" x1="0%" y1="0%" x2="100%" y2="12%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.22" stop-color="${c1}" stop-opacity="${isLight ? 0.2 : 0.16}"/>` +
    `<stop offset="0.52" stop-color="${c2}" stop-opacity="${isLight ? 0.28 : 0.26}"/>` +
    `<stop offset="0.78" stop-color="${c3}" stop-opacity="${isLight ? 0.24 : 0.22}"/>` +
    `<stop offset="1" stop-color="${c3}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="aur-silk-2" x1="0%" y1="10%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${c3}" stop-opacity="0"/>` +
    `<stop offset="0.3" stop-color="${c3}" stop-opacity="${isLight ? 0.18 : 0.14}"/>` +
    `<stop offset="0.62" stop-color="${c1}" stop-opacity="${isLight ? 0.26 : 0.24}"/>` +
    `<stop offset="0.86" stop-color="${c2}" stop-opacity="${isLight ? 0.18 : 0.14}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<radialGradient id="moon-corona" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${t.isWait ? p.waitHot : p.beamBright}" stop-opacity="${isLight ? 0.35 : 0.42}"/>` +
    `<stop offset="0.38" stop-color="${c1}" stop-opacity="${isLight ? 0.16 : 0.18}"/>` +
    `<stop offset="0.7" stop-color="${c2}" stop-opacity="0.06"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="moon-disc" x1="20%" y1="10%" x2="85%" y2="90%">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="${isLight ? 0.92 : 0.96}"/>` +
    `<stop offset="0.6" stop-color="${p.beamBright}" stop-opacity="${isLight ? 0.65 : 0.8}"/>` +
    `<stop offset="1" stop-color="${c1}" stop-opacity="0.45"/>` +
    `</linearGradient>` +
    `<linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillFarTop}" stop-opacity="${isLight ? 0.58 : 0.72}"/>` +
    `<stop offset="1" stop-color="${p.hillFarBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillNearTop}" stop-opacity="${isLight ? 0.76 : 0.88}"/>` +
    `<stop offset="1" stop-color="${p.hillNearBot}"/>` +
    `</linearGradient>` +
    `<radialGradient id="valley-mist" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="${isLight ? 0.2 : 0.14}"/>` +
    `<stop offset="0.55" stop-color="${c2}" stop-opacity="${isLight ? 0.08 : 0.05}"/>` +
    `<stop offset="1" stop-color="${p.hillNearBot}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="hill-rim" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.42" stop-color="${c1}" stop-opacity="${isLight ? 0.35 : 0.28}"/>` +
    `<stop offset="0.78" stop-color="${t.isWait ? p.waitHot : p.beamBright}" stop-opacity="${isLight ? 0.55 : 0.52}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0.16"/>` +
    `</linearGradient>` +
    (style === 'starfall'
      ? `<linearGradient id="comet-tail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="290" y2="0">` +
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0.98"/>` +
        `<stop offset="0.22" stop-color="${p.beamBright}" stop-opacity="0.75"/>` +
        `<stop offset="0.65" stop-color="${c1}" stop-opacity="0.28"/>` +
        `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
        `</linearGradient>`
      : '') +
    (style === 'calm'
      ? `<linearGradient id="ecl-ring" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0" stop-color="${p.beamBright}" stop-opacity="0.95"/>` +
        `<stop offset="0.45" stop-color="${c1}" stop-opacity="0.75"/>` +
        `<stop offset="1" stop-color="${c2}" stop-opacity="0.35"/>` +
        `</linearGradient>`
      : '')

  const stars = starField(ctx, t, () => true, isLight ? 0.85 : 1)
  const animated: string[] = [...stars.animated]
  let css = stars.css
  let stillCss = stars.still

  if (!still) {
    css +=
      `@keyframes moon-breathe{0%{opacity:0.72}50%{opacity:1}100%{opacity:0.72}}` +
      `.moon-halo{animation:moon-breathe ${dur(6.5 * speedMul, ctx.speedScale)} ease-in-out infinite}`
    animated.push('.moon-halo')
    stillCss += '.moon-halo{opacity:0.85}'
  }

  let atmosphereSvg = `<circle cx="1185" cy="410" r="460" fill="url(#nebula-bloom)"/>`

  if (style === 'aurora') {
    if (!still) {
      css +=
        `@keyframes aur-silk-a{0%{transform:translate(0px,0px);opacity:0.62}50%{transform:translate(-56px,16px);opacity:1}100%{transform:translate(0px,0px);opacity:0.62}}` +
        `@keyframes aur-silk-b{0%{transform:translate(0px,0px);opacity:0.48}50%{transform:translate(52px,-14px);opacity:0.92}100%{transform:translate(0px,0px);opacity:0.48}}` +
        `.aur-a{animation:aur-silk-a ${dur(18 * speedMul, ctx.speedScale)} ease-in-out infinite}` +
        `.aur-b{animation:aur-silk-b ${dur(23 * speedMul, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.aur-a', '.aur-b')
      stillCss += '.aur-a,.aur-b{opacity:0.75}'
    }
    atmosphereSvg +=
      `<g class="aur-a">` +
      `<path d="M-120,270 C240,145 580,310 920,165 C1240,28 1480,170 1720,95 L1720,285 C1460,345 1210,210 900,320 C560,435 220,280 -120,385 Z" fill="url(#aur-silk-1)"/>` +
      `<path d="M-100,275 C250,152 580,315 920,172 C1240,36 1480,175 1700,104" fill="none" stroke="${c1}" stroke-opacity="${isLight ? 0.35 : 0.42}" stroke-width="1.8"/>` +
      `</g>` +
      `<g class="aur-b">` +
      `<path d="M-120,365 C290,260 640,395 1020,255 C1320,145 1520,265 1720,195 L1720,360 C1490,425 1280,310 1000,395 C620,510 270,375 -120,455 Z" fill="url(#aur-silk-2)"/>` +
      `<path d="M-100,370 C295,268 640,400 1020,262 C1320,154 1520,270 1700,202" fill="none" stroke="${c3}" stroke-opacity="${isLight ? 0.28 : 0.32}" stroke-width="1.3"/>` +
      `</g>` +
      `<g transform="translate(1410 175) rotate(-18)">` +
      `<circle class="moon-halo" r="145" fill="url(#moon-corona)"/>` +
      `<path d="M12,-31 A33,33 0 1,0 12,31 A25,25 0 1,1 12,-31 Z" fill="url(#moon-disc)" opacity="${isLight ? 0.85 : 0.96}"/>` +
      `</g>`

    if (isLight) {
      // Ink-wash sakura: soft washi brush strokes + drifting petals
      atmosphereSvg +=
        `<path d="M980,560 C1120,520 1260,560 1420,500 C1500,470 1560,480 1600,470" fill="none" stroke="${p.inkDark}" stroke-opacity="0.03" stroke-width="22" stroke-linecap="round"/>` +
        `<path d="M1040,600 C1180,575 1300,600 1460,560" fill="none" stroke="${p.inkDark}" stroke-opacity="0.02" stroke-width="12" stroke-linecap="round"/>`
      if (!still) {
        css += PETAL_SPEC.map(
          (pt, i) =>
            `@keyframes pet${i}{0%{transform:translate(0px,0px) rotate(0deg);opacity:0}18%{opacity:0.75}82%{opacity:0.65}100%{transform:translate(${pt.dx}px,${pt.dy}px) rotate(145deg);opacity:0}}` +
            `.pet${i}{animation:pet${i} ${dur(pt.dur * speedMul, ctx.speedScale)} ease-in-out ${pt.delay}s infinite}`
        ).join('')
        animated.push('.petal')
        stillCss += '.petal{opacity:0.45}'
      }
      atmosphereSvg += `<g>${PETAL_SPEC.map(
        (pt, i) =>
          `<g transform="translate(${pt.x} ${pt.y})"><path class="petal pet${i}" d="M0,${-pt.s} C${n1(pt.s * 0.65)},${n1(-pt.s * 0.4)} ${n1(pt.s * 0.6)},${n1(pt.s * 0.6)} 0,${pt.s} C${n1(-pt.s * 0.6)},${n1(pt.s * 0.6)} ${n1(-pt.s * 0.65)},${n1(-pt.s * 0.4)} 0,${-pt.s} Z" fill="${i % 2 === 0 ? '#f472b6' : '#fbcfe8'}" opacity="0.72"/></g>`
      ).join('')}</g>`
    }
  } else if (style === 'starfall') {
    if (!still) {
      css += COMET_SPEC.map(
        (m, i) =>
          `@keyframes cmt${i}{0%{transform:translate(0px,0px);opacity:0}10%{opacity:1}62%{opacity:0.88}100%{transform:translate(${m.dx}px,${m.dy}px);opacity:0}}` +
          `.cmt${i}{animation:cmt${i} ${dur(m.dur * speedMul, ctx.speedScale)} ease-out ${m.delay}s infinite}`
      ).join('')
      animated.push('.comet')
      stillCss += '.comet{opacity:0.45}'
    }
    atmosphereSvg +=
      `<path d="M-120,250 C340,120 780,290 1240,140 C1450,70 1600,120 1720,85 L1720,245 C1440,290 1180,210 860,310 C480,410 180,290 -120,360 Z" fill="url(#aur-silk-1)" opacity="0.58"/>` +
      `<g>${COMET_SPEC.map(
        (m, i) =>
          `<g transform="translate(${m.x} ${m.y}) rotate(-24.5)">` +
          `<g class="comet cmt${i}">` +
          `<rect x="0" y="${n1(-m.w / 2)}" width="${m.len}" height="${m.w}" rx="${n1(m.w / 2)}" fill="url(#comet-tail)"/>` +
          `<line x1="8" y1="-2.2" x2="${Math.round(m.len * 0.68)}" y2="-4.5" stroke="${c2}" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/>` +
          `<circle cx="0" cy="0" r="${n1(m.w * 1.15)}" fill="#ffffff"/>` +
          `<circle cx="0" cy="0" r="${n1(m.w * 3.4)}" fill="${p.beamBright}" opacity="0.28"/>` +
          `</g></g>`
      ).join('')}</g>`
  } else if (style === 'cybergrid') {
    if (!still) {
      css +=
        `@keyframes grid-breathe{0%{opacity:0.2}50%{opacity:0.5}100%{opacity:0.2}}` +
        `@keyframes grid-scan{0%{transform:translate(0px,0px);opacity:0}15%{opacity:0.9}85%{opacity:0.9}100%{transform:translate(0px,250px);opacity:0}}` +
        `@keyframes prism-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
        `.cyber-grid{animation:grid-breathe ${dur(4.8 * speedMul, ctx.speedScale)} ease-in-out infinite}` +
        `.cyber-scan{animation:grid-scan ${dur(5.6 * speedMul, ctx.speedScale)} linear infinite}` +
        `.prism-ring{animation:prism-spin ${dur(36 * speedMul, ctx.speedScale)} linear infinite}`
      animated.push('.cyber-grid', '.cyber-scan', '.prism-ring')
      stillCss += '.cyber-grid{opacity:0.28}.cyber-scan{opacity:0}'
    }
    const hLines = [745, 775, 812, 856, 908, 965]
      .map((y, idx) => `<line x1="${520 - idx * 55}" y1="${y}" x2="1600" y2="${y}" stroke="${c1}" stroke-opacity="${(0.12 + idx * 0.055).toFixed(2)}" stroke-width="1"/>`)
      .join('')
    const vLines = [700, 820, 940, 1060, 1185, 1310, 1435, 1550]
      .map(x => `M${n1(1185 + (x - 1185) * 0.42)},745 L${x},1000`)
      .join(' ')
    atmosphereSvg +=
      `<g class="cyber-grid">${hLines}<path d="${vLines}" fill="none" stroke="${c2}" stroke-opacity="0.24" stroke-width="1"/>` +
      `<line x1="480" y1="745" x2="1600" y2="745" stroke="${p.beamBright}" stroke-opacity="0.45" stroke-width="1.4"/>` +
      `</g>` +
      `<g class="cyber-scan"><rect x="480" y="745" width="1120" height="1.2" fill="${p.beamBright}" opacity="0.5"/></g>` +
      `<g transform="translate(1415 170)">` +
      `<circle class="moon-halo" r="130" fill="url(#moon-corona)"/>` +
      `<g class="prism-ring"><circle r="54" fill="none" stroke="${c1}" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="14 8"/></g>` +
      `<polygon points="0,-34 34,0 0,34 -34,0" fill="${c2}" fill-opacity="0.1" stroke="${c2}" stroke-opacity="0.45" stroke-width="1.2"/>` +
      `<polygon points="0,-14 14,0 0,14 -14,0" fill="${p.beamBright}" fill-opacity="0.18" stroke="${p.beamBright}" stroke-opacity="0.6" stroke-width="1"/>` +
      `</g>`
  } else {
    // calm — Obsidian Eclipse: burnished champagne-gold solar eclipse over a still lake
    const ex = BALL.x
    const ey = BALL.y - 25
    if (!still) {
      css +=
        `@keyframes ripple-shimmer{0%{opacity:0.18;transform:translate(0px,0px)}50%{opacity:0.55;transform:translate(14px,0px)}100%{opacity:0.18;transform:translate(0px,0px)}}` +
        `@keyframes corona-turn{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
        `.lake-ripple{animation:ripple-shimmer ${dur(6.2 * speedMul, ctx.speedScale)} ease-in-out infinite}` +
        `.ecl-rays{animation:corona-turn ${dur(120 * speedMul, ctx.speedScale)} linear infinite}`
      animated.push('.lake-ripple', '.ecl-rays')
      stillCss += '.lake-ripple{opacity:0.3}'
    }
    const ripples = [892, 912, 932, 954, 976]
      .map((y, idx) => {
        const w = 185 - idx * 24
        return `<line x1="${ex - w}" y1="${y}" x2="${ex + w}" y2="${y}" stroke="${c1}" stroke-opacity="${(0.42 - idx * 0.06).toFixed(2)}" stroke-width="${(2.0 - idx * 0.25).toFixed(1)}" stroke-linecap="round"/>`
      })
      .join('')
    let rays = ''
    for (let i = 0; i < 36; i++) {
      const a = (i * 10 * Math.PI) / 180
      const r1 = 128
      const r2 = i % 3 === 0 ? 196 : 162
      rays += `M${n1(r1 * Math.cos(a))},${n1(r1 * Math.sin(a))} L${n1(r2 * Math.cos(a))},${n1(r2 * Math.sin(a))} `
    }
    atmosphereSvg +=
      `<g transform="translate(${ex} ${ey})">` +
      `<circle class="moon-halo" r="260" fill="url(#moon-corona)"/>` +
      `<g class="ecl-rays"><path d="${rays.trim()}" fill="none" stroke="${c1}" stroke-opacity="0.12" stroke-width="1"/></g>` +
      `<circle r="118" fill="none" stroke="${p.beamBright}" stroke-opacity="0.22" stroke-width="7"/>` +
      `<circle r="112" fill="none" stroke="url(#ecl-ring)" stroke-width="2.4"/>` +
      `<circle r="108" fill="${p.skyEdge}"/>` +
      `<path d="M-78,-75 A109,109 0 0,1 85,-68" fill="none" stroke="${p.beamBright}" stroke-opacity="0.92" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="80" cy="-74" r="3.2" fill="#ffffff" opacity="0.9"/>` +
      `<circle r="158" fill="none" stroke="${c2}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="6 14"/>` +
      `</g>` +
      `<g class="lake-ripple">${ripples}</g>`
  }

  const hillsSvg =
    `<path d="M220,1000 C460,895 660,925 890,855 C1120,785 1340,835 1600,740 L1600,1000 Z" fill="url(#hill-far)"/>` +
    `<ellipse cx="1160" cy="875" rx="520" ry="105" fill="url(#valley-mist)"/>` +
    `<path d="M620,1000 C840,905 1040,915 1235,862 C1390,820 1495,840 1600,805 L1600,1000 Z" fill="url(#hill-mid)"/>` +
    `<path d="M620,1000 C840,905 1040,915 1235,862 C1390,820 1495,840 1600,805" fill="none" stroke="url(#hill-rim)" stroke-width="1.8"/>`

  return {
    defs,
    css,
    animated,
    still: stillCss,
    svg: `${stars.svg}${atmosphereSvg}${hillsSvg}`,
  }
}

export function sky(ctx: SceneContext, style: AtmosphereStyle): Part {
  switch (style) {
    case 'apple':
      return drawApple(ctx)
    case 'industrial':
      return drawIndustrial(ctx)
    case 'pixel':
      return drawPixel(ctx)
    case 'swiss':
      return drawSwiss(ctx)
    case 'phosphor':
      return drawPhosphor(ctx)
    case 'nordic':
      return drawNordic(ctx)
    default:
      return drawNightSky(ctx, style)
  }
}
