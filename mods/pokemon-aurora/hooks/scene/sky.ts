// 7 High-Craft Backdrop Atmospheres:
// apple (Liquid Glass), industrial (Braun/TE), pixel (8-bit/16-bit Pixel Art),
// calm (Obsidian Eclipse), cybergrid (Linear Prism), aurora (Silk Aurora / Sakura), starfall (Comets).

import type { AtmosphereStyle } from '../../types'
import { BALL, dur, fourPointStar, type Part, type SceneContext } from './layout.js'
import { seeded } from './random.js'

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

function ticks(r: number, count: number, length: number, width: number, color: string, opacity: number): string {
  const gap = (2 * Math.PI * r) / count - width
  return `<circle r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${length}" stroke-dasharray="${width} ${gap.toFixed(2)}"/>`
}

// 1) Apple Liquid Glass — Minimalist Cupertino refractive caustic curves & soft volumetric orbs
function drawApple(ctx: SceneContext): Part {
  const p = ctx.palette
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const c1 = isWait ? p.waitMain : isErr ? p.errMain : p.beamA
  const c2 = isWait ? p.waitHot : isErr ? p.errHot : p.beamB
  const c3 = isWait ? p.waitSub : isErr ? p.errMain : p.beamC
  const speedMul = isTool ? 0.65 : isWait ? 0.85 : 1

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
    `</linearGradient>`

  const css = still
    ? ''
    : `@keyframes ap-float-a{0%{transform:translate(0px,0px);opacity:0.72}50%{transform:translate(-36px,22px);opacity:1}100%{transform:translate(0px,0px);opacity:0.72}}` +
      `@keyframes ap-float-b{0%{transform:translate(0px,0px);opacity:0.65}50%{transform:translate(32px,-20px);opacity:0.95}100%{transform:translate(0px,0px);opacity:0.65}}` +
      `.ap-orb-a{animation:ap-float-a ${dur(16 * speedMul, ctx.speedScale)} ease-in-out infinite}` +
      `.ap-orb-b{animation:ap-float-b ${dur(21 * speedMul, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<circle class="ap-orb-a" cx="1220" cy="340" r="420" fill="url(#ap-orb-1)"/>` +
    `<circle class="ap-orb-b" cx="1360" cy="640" r="360" fill="url(#ap-orb-2)"/>` +
    `<circle class="ap-orb-b" cx="320" cy="240" r="280" fill="url(#ap-orb-1)" opacity="0.42"/>` +
    // Sweeping frosted liquid-glass caustic ribbon (full-bleed, zero cutoff edges)
    `<g class="ap-orb-a">` +
    `<path d="M-120,520 C260,340 620,560 980,320 C1260,130 1480,260 1720,160 L1720,330 C1460,420 1240,290 960,460 C600,680 240,480 -120,640 Z" fill="url(#ap-ribbon)"/>` +
    `<path d="M-80,528 C270,350 620,568 980,328 C1260,140 1480,268 1700,172" fill="none" stroke="url(#ap-spec)" stroke-width="1.5"/>` +
    `</g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.ap-orb-a', '.ap-orb-b'],
    still: '.ap-orb-a,.ap-orb-b{opacity:0.8}',
    svg,
  }
}

// 2) Braun / Teenage Engineering Industrial Precision — Brushed dark metal, ruler ticks & rotary telemetry dial
function drawIndustrial(ctx: SceneContext): Part {
  const p = ctx.palette
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const led = isWait ? p.waitMain : isErr ? p.errMain : p.beamA
  const metal = '#94a3b8'
  const spinDur = isTool ? 12 : isWait ? 36 : isErr ? 16 : 26

  const defs =
    `<radialGradient id="ind-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${led}" stop-opacity="${isWait || isErr ? 0.24 : 0.14}"/>` +
    `<stop offset="0.6" stop-color="${led}" stop-opacity="0.03"/>` +
    `<stop offset="1" stop-color="${led}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = still
    ? ''
    : `@keyframes ind-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes ind-blink{0%{opacity:0.3}50%{opacity:1}100%{opacity:0.3}}` +
      `.ind-dial{animation:ind-spin ${dur(spinDur, ctx.speedScale)} linear infinite}` +
      `.ind-led{animation:ind-blink ${dur(isTool ? 0.9 : isWait || isErr ? 1.1 : 2.4, ctx.speedScale)} ease-in-out infinite}`

  // Architectural drafting hairlines + millimeter ruler graduations on right & top margins
  let grid = ''
  for (let x = 240; x <= 1520; x += 160) {
    grid += `<line x1="${x}" y1="44" x2="${x}" y2="956" stroke="${metal}" stroke-opacity="0.045" stroke-width="1"/>`
  }
  for (let y = 120; y <= 920; y += 160) {
    grid += `<line x1="220" y1="${y}" x2="1560" y2="${y}" stroke="${metal}" stroke-opacity="0.045" stroke-width="1"/>`
  }
  // Top ruler graduations
  let ruler = ''
  for (let x = 260; x <= 1520; x += 20) {
    const major = x % 100 === 0
    ruler += `<line x1="${x}" y1="22" x2="${x}" y2="${major ? 34 : 28}" stroke="${metal}" stroke-opacity="${major ? 0.28 : 0.12}" stroke-width="1"/>`
  }
  // Precision crosshair registration marks
  const marks = [
    [240, 120],
    [1520, 120],
    [1520, 760],
    [880, 120],
  ]
    .map(([x, y]) => `<path d="M${x! - 7},${y} L${x! + 7},${y} M${x},${y! - 7} L${x},${y! + 7}" stroke="${metal}" stroke-opacity="0.28" stroke-width="1"/>`)
    .join('')

  // Tactile Braun / Teenage Engineering machined rotary dial on right focal zone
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
    `<circle r="92" fill="#111317" stroke="${metal}" stroke-opacity="0.24" stroke-width="1.2"/>` +
    `<circle r="68" fill="none" stroke="${metal}" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="4 6"/>` +
    `<circle class="ind-led" r="7" fill="${led}"/>` +
    `<circle r="16" fill="none" stroke="${led}" stroke-opacity="0.4" stroke-width="1.2"/>` +
    // 5-segment hardware VU meter bars below the dial
    `<g transform="translate(-44 196)">` +
    `<rect x="0" y="0" width="14" height="5" rx="1" fill="${led}" opacity="0.9"/>` +
    `<rect x="19" y="0" width="14" height="5" rx="1" fill="${led}" opacity="0.72"/>` +
    `<rect x="38" y="0" width="14" height="5" rx="1" fill="${led}" opacity="0.52"/>` +
    `<rect x="57" y="0" width="14" height="5" rx="1" fill="${metal}" opacity="0.28"/>` +
    `<rect x="76" y="0" width="14" height="5" rx="1" fill="${metal}" opacity="0.18"/>` +
    `</g>` +
    `</g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.ind-dial', '.ind-led'],
    still: '.ind-led{opacity:0.85}',
    svg: `<g>${grid}${ruler}${marks}</g>${dial}`,
  }
}

// 3) Retro Pixel Craft — Authentic crisp-edge 8-bit/16-bit pixel sky, moon, clouds & skyline
function drawPixel(ctx: SceneContext): Part {
  const p = ctx.palette
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const c1 = isWait ? p.waitMain : isErr ? p.errMain : p.beamA
  const c2 = isWait ? p.waitHot : isErr ? p.errHot : p.beamB
  const speedMul = isTool ? 0.65 : 1

  const defs =
    `<radialGradient id="px-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0.22"/>` +
    `<stop offset="0.6" stop-color="${c2}" stop-opacity="0.06"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>`

  // Authentic stepped pixel star twinkle (steps(1)) & gentle cloud drift
  const css = still
    ? ''
    : `@keyframes px-blink{0%{opacity:0.25}50%{opacity:1}100%{opacity:0.25}}` +
      `@keyframes px-drift{0%{transform:translate(0px,0px)}50%{transform:translate(-24px,0px)}100%{transform:translate(0px,0px)}}` +
      `.px-st-a{animation:px-blink ${dur(2.2 * speedMul, ctx.speedScale)} steps(1) infinite}` +
      `.px-st-b{animation:px-blink ${dur(3.1 * speedMul, ctx.speedScale)} steps(1) 0.9s infinite}` +
      `.px-cloud{animation:px-drift ${dur(14 * speedMul, ctx.speedScale)} ease-in-out infinite}`

  // Pixel crescent moon built from 8px crisp grid blocks at (1360, 140)
  const moonPixels = [
    [2, 0], [3, 0], [4, 0],
    [1, 1], [2, 1],
    [0, 2], [1, 2],
    [0, 3], [1, 3],
    [0, 4], [1, 4],
    [1, 5], [2, 5],
    [2, 6], [3, 6], [4, 6],
  ]
    .map(([gx, gy]) => `<rect x="${gx! * 10}" y="${gy! * 10}" width="10" height="10" fill="${isWait ? p.waitHot : '#fef08a'}"/>`)
    .join('')

  // Crisp pixel cross stars (+)
  const pxStars = [
    [320, 120, 'px-st-a', p.beamBright],
    [540, 210, 'px-st-b', '#ffffff'],
    [760, 96, 'px-st-a', c1],
    [980, 180, 'px-st-b', '#fef08a'],
    [1140, 112, 'px-st-a', '#ffffff'],
    [1480, 260, 'px-st-b', c2],
    [1040, 340, 'px-st-a', c1],
    [1260, 410, 'px-st-b', '#ffffff'],
    [860, 280, 'px-st-a', p.beamC],
  ]
    .map(
      ([x, y, cls, col]) =>
        `<g class="${cls}" transform="translate(${x} ${y})" shape-rendering="crispEdges">` +
        `<rect x="0" y="-6" width="4" height="16" fill="${col}"/>` +
        `<rect x="-6" y="0" width="16" height="4" fill="${col}"/>` +
        `</g>`
    )
    .join('')

  // Drifting pixel clouds
  const cloud = (x: number, y: number, col: string, op: number) =>
    `<g class="px-cloud" transform="translate(${x} ${y})" shape-rendering="crispEdges" opacity="${op}">` +
    `<rect x="24" y="0" width="72" height="12" fill="${col}"/>` +
    `<rect x="12" y="12" width="108" height="12" fill="${col}"/>` +
    `<rect x="0" y="24" width="132" height="12" fill="${col}"/>` +
    `</g>`

  // Stepped pixel city/mountain skyline along lower right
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
    .map(
      ([x, y, w, h], idx) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${idx % 2 === 0 ? p.hillNearTop : p.hillFarTop}"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="4" fill="${c1}" opacity="0.45"/>` +
        `<rect x="${x! + 12}" y="${y! + 18}" width="8" height="8" fill="${idx % 3 === 0 ? p.waitHot : c2}" opacity="0.65"/>` +
        `<rect x="${x! + 28}" y="${y! + 18}" width="8" height="8" fill="${c1}" opacity="0.45"/>`
    )
    .join('')

  const svg =
    `<circle cx="1320" cy="240" r="320" fill="url(#px-glow)"/>` +
    `<g transform="translate(1350 120)" shape-rendering="crispEdges">${moonPixels}</g>` +
    pxStars +
    cloud(920, 210, c2, 0.22) +
    cloud(1220, 290, c1, 0.18) +
    `<g shape-rendering="crispEdges">${skyline}</g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.px-st-a', '.px-st-b', '.px-cloud'],
    still: '.px-st-a,.px-st-b{opacity:0.7}',
    svg,
  }
}

export function sky(ctx: SceneContext, style: AtmosphereStyle): Part {
  if (style === 'apple') return drawApple(ctx)
  if (style === 'industrial') return drawIndustrial(ctx)
  if (style === 'pixel') return drawPixel(ctx)

  const p = ctx.palette
  const isLight = p.mode === 'light'
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const still = ctx.speedScale === 0

  const c1 = isWait ? p.waitHot : isErr ? p.errHot : p.beamA
  const c2 = isWait ? p.waitSub : isErr ? p.errMain : p.beamB
  const c3 = isWait ? p.waitMain : isErr ? p.errMain : p.beamC
  const speedMul = isTool ? 0.68 : isWait ? 0.8 : 1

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
    `<stop offset="0" stop-color="${isWait ? p.waitHot : p.beamBright}" stop-opacity="${isLight ? 0.35 : 0.42}"/>` +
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
    `<stop offset="0.78" stop-color="${isWait ? p.waitHot : p.beamBright}" stop-opacity="${isLight ? 0.55 : 0.52}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0.16"/>` +
    `</linearGradient>` +
    `<linearGradient id="comet-tail" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.98"/>` +
    `<stop offset="0.22" stop-color="${p.beamBright}" stop-opacity="0.75"/>` +
    `<stop offset="0.65" stop-color="${c1}" stop-opacity="0.28"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</linearGradient>`

  const animated: string[] = []
  let css = ''
  let stillCss = ''

  if (!still) {
    css +=
      `@keyframes star-twk{0%{opacity:${isLight ? 0.22 : 0.18}}50%{opacity:${isLight ? 0.82 : 0.94}}100%{opacity:${isLight ? 0.22 : 0.18}}}` +
      `@keyframes moon-breathe{0%{opacity:0.72}50%{opacity:1}100%{opacity:0.72}}` +
      STAR_SPEC.map((s, i) => `.st${i}{animation:star-twk ${dur(s.dur, ctx.speedScale)} ease-in-out ${s.delay}s infinite}`).join('') +
      `.moon-halo{animation:moon-breathe ${dur(6.5 * speedMul, ctx.speedScale)} ease-in-out infinite}`
    animated.push('.star', '.moon-halo')
    stillCss += `.star{opacity:${isLight ? 0.52 : 0.6}}.moon-halo{opacity:0.85}`
  }

  const starsSvg = STAR_SPEC.map((s, i) => {
    const color = p.starColors[s.colorIdx]!
    return s.big
      ? `<g transform="translate(${s.x} ${s.y})"><path class="star st${i}" d="${fourPointStar(s.s, s.s * 0.24)}" fill="${color}"/></g>`
      : `<circle class="star st${i}" cx="${s.x}" cy="${s.y}" r="${s.s}" fill="${color}"/>`
  }).join('')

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
          `<g transform="translate(${pt.x} ${pt.y})"><path class="petal pet${i}" d="M0,${-pt.s} C${(pt.s * 0.65).toFixed(1)},${(-pt.s * 0.4).toFixed(1)} ${(pt.s * 0.6).toFixed(1)},${(pt.s * 0.6).toFixed(1)} 0,${pt.s} C${(-pt.s * 0.6).toFixed(1)},${(pt.s * 0.6).toFixed(1)} ${(-pt.s * 0.65).toFixed(1)},${(-pt.s * 0.4).toFixed(1)} 0,${-pt.s} Z" fill="${i % 2 === 0 ? '#f472b6' : '#fbcfe8'}" opacity="0.72"/></g>`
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
          `<line x1="0" y1="0" x2="${m.len}" y2="0" stroke="url(#comet-tail)" stroke-width="${m.w}" stroke-linecap="round"/>` +
          `<line x1="8" y1="-2.2" x2="${Math.round(m.len * 0.68)}" y2="-4.5" stroke="${c2}" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/>` +
          `<circle cx="0" cy="0" r="${(m.w * 1.15).toFixed(1)}" fill="#ffffff"/>` +
          `<circle cx="0" cy="0" r="${(m.w * 3.4).toFixed(1)}" fill="${p.beamBright}" opacity="0.28"/>` +
          `</g></g>`
      ).join('')}</g>`
  } else if (style === 'cybergrid') {
    if (!still) {
      css +=
        `@keyframes grid-breathe{0%{opacity:0.2}50%{opacity:0.5}100%{opacity:0.2}}` +
        `.cyber-grid{animation:grid-breathe ${dur(4.8 * speedMul, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.cyber-grid')
      stillCss += '.cyber-grid{opacity:0.28}'
    }
    const hLines = [745, 775, 812, 856, 908, 965]
      .map((y, idx) => `<line x1="${520 - idx * 55}" y1="${y}" x2="1600" y2="${y}" stroke="${c1}" stroke-opacity="${(0.12 + idx * 0.055).toFixed(2)}" stroke-width="1"/>`)
      .join('')
    const vLines = [700, 820, 940, 1060, 1185, 1310, 1435, 1550]
      .map(x => `<line x1="${1185 + (x - 1185) * 0.42}" y1="745" x2="${x}" y2="1000" stroke="${c2}" stroke-opacity="0.24" stroke-width="1"/>`)
      .join('')
    atmosphereSvg +=
      `<g class="cyber-grid">${hLines}${vLines}` +
      `<line x1="480" y1="745" x2="1600" y2="745" stroke="${p.beamBright}" stroke-opacity="0.45" stroke-width="1.4"/>` +
      `</g>` +
      `<g transform="translate(1415 170)">` +
      `<circle class="moon-halo" r="130" fill="url(#moon-corona)"/>` +
      `<circle r="54" fill="none" stroke="${c1}" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="14 8"/>` +
      `<polygon points="0,-34 34,0 0,34 -34,0" fill="${c2}" fill-opacity="0.1" stroke="${c2}" stroke-opacity="0.45" stroke-width="1.2"/>` +
      `</g>`
  } else {
    const ex = BALL.x
    const ey = BALL.y - 25
    if (!still) {
      css +=
        `@keyframes ripple-shimmer{0%{opacity:0.18;transform:translate(0px,0px)}50%{opacity:0.55;transform:translate(14px,0px)}100%{opacity:0.18;transform:translate(0px,0px)}}` +
        `.lake-ripple{animation:ripple-shimmer ${dur(6.2 * speedMul, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.lake-ripple')
      stillCss += '.lake-ripple{opacity:0.3}'
    }
    const ripples = [892, 912, 932, 954, 976]
      .map((y, idx) => {
        const w = 185 - idx * 24
        return `<line x1="${ex - w}" y1="${y}" x2="${ex + w}" y2="${y}" stroke="${c1}" stroke-opacity="${(0.42 - idx * 0.06).toFixed(2)}" stroke-width="${(2.0 - idx * 0.25).toFixed(1)}" stroke-linecap="round"/>`
      })
      .join('')
    atmosphereSvg +=
      `<g transform="translate(${ex} ${ey})">` +
      `<circle class="moon-halo" r="260" fill="url(#moon-corona)"/>` +
      `<circle r="112" fill="none" stroke="${c1}" stroke-opacity="0.58" stroke-width="2.2"/>` +
      `<circle r="118" fill="none" stroke="${p.beamBright}" stroke-opacity="0.25" stroke-width="7"/>` +
      `<circle r="108" fill="${p.skyEdge}"/>` +
      `<path d="M-78,-75 A109,109 0 0,1 85,-68" fill="none" stroke="${p.beamBright}" stroke-opacity="0.92" stroke-width="2.4" stroke-linecap="round"/>` +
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
    svg: `<g>${starsSvg}</g>${atmosphereSvg}${hillsSvg}`,
  }
}
