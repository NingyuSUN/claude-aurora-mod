// Makoto Shinkai inspired atmospheric sky layers: aurora | starfall | cybergrid | calm
// Full-bleed seamless silk aurora curtains (zero hard vertical cutoffs), celestial eclipse moon,
// layered misty mountain ridges, mirror-lake reflections, and drifting sakura petals in light mode.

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

export function sky(ctx: SceneContext, style: AtmosphereStyle): Part {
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
    // Soft right-side atmospheric nebula glow (non-full-size circle)
    `<radialGradient id="nebula-bloom" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="${isLight ? 0.22 : 0.16}"/>` +
    `<stop offset="0.48" stop-color="${c2}" stop-opacity="${isLight ? 0.12 : 0.09}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    // Full-bleed seamless silk aurora curtain gradients (0 opacity at both outer edges)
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
    `<linearGradient id="aur-veil" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="${isLight ? 0.22 : 0.2}"/>` +
    `<stop offset="0.55" stop-color="${c2}" stop-opacity="${isLight ? 0.12 : 0.1}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</linearGradient>` +
    // Celestial moon & solar eclipse gradients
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
    // Layered mountain silhouettes + atmospheric mist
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

  let atmosphereSvg =
    // Lush ambient atmospheric bloom behind the right focal area (non-full-size)
    `<circle cx="1185" cy="410" r="460" fill="url(#nebula-bloom)"/>`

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

    // Full-bleed seamless silk aurora curtains spanning -120..1720 (ZERO vertical cutoffs!)
    atmosphereSvg +=
      `<g class="aur-a">` +
      `<path d="M-120,270 C240,145 580,310 920,165 C1240,28 1480,170 1720,95 L1720,285 C1460,345 1210,210 900,320 C560,435 220,280 -120,385 Z" fill="url(#aur-silk-1)"/>` +
      `<path d="M-100,275 C250,152 580,315 920,172 C1240,36 1480,175 1700,104" fill="none" stroke="${c1}" stroke-opacity="${isLight ? 0.35 : 0.42}" stroke-width="1.8"/>` +
      `</g>` +
      `<g class="aur-b">` +
      `<path d="M-120,365 C290,260 640,395 1020,255 C1320,145 1520,265 1720,195 L1720,360 C1490,425 1280,310 1000,395 C620,510 270,375 -120,455 Z" fill="url(#aur-silk-2)"/>` +
      `<path d="M-100,370 C295,268 640,400 1020,262 C1320,154 1520,270 1700,202" fill="none" stroke="${c3}" stroke-opacity="${isLight ? 0.28 : 0.32}" stroke-width="1.3"/>` +
      `</g>` +
      // Pure transparent vector crescent moon (zero dark occluder circle)
      `<g transform="translate(1410 175) rotate(-18)">` +
      `<circle class="moon-halo" r="145" fill="url(#moon-corona)"/>` +
      `<path d="M12,-31 A33,33 0 1,0 12,31 A25,25 0 1,1 12,-31 Z" fill="url(#moon-disc)" opacity="${isLight ? 0.85 : 0.96}"/>` +
      `</g>`

    // In Light (Sakura Alabaster) mode, add graceful drifting translucent cherry blossom petals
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
    // Subtle twilight silk haze + diagonal Makoto Shinkai twin-tail comets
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
    // Architectural synth perspective horizon + volumetric light pillars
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
      // Geometric cyber prism moon in upper right
      `<g transform="translate(1415 170)">` +
      `<circle class="moon-halo" r="130" fill="url(#moon-corona)"/>` +
      `<circle r="54" fill="none" stroke="${c1}" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="14 8"/>` +
      `<polygon points="0,-34 34,0 0,34 -34,0" fill="${c2}" fill-opacity="0.1" stroke="${c2}" stroke-opacity="0.45" stroke-width="1.2"/>` +
      `</g>`
  } else {
    // 'calm' — Signature Luxury Obsidian Eclipse & Mirror Water Reflections!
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
      // Celestial Solar/Lunar Eclipse centered behind focal point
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

  // 3-plane layered Makoto Shinkai mountain silhouettes + seamless radial valley mist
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
