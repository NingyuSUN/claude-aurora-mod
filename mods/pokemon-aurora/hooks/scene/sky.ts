// Sky & Atmosphere layers: aurora | starfall | cybergrid | calm
// Works seamlessly in both Dark and Light color schemes while respecting Claude Desktop SVG rules.

import type { AtmosphereStyle } from '../../types'
import { dur, fourPointStar, type Part, type SceneContext } from './layout.js'
import { seeded } from './random.js'

const STAR_SPEC = (() => {
  const r = seeded(251) // Celebi #251 seed for a harmonious anime starfield
  const items: { x: number; y: number; s: number; big: boolean; dur: number; delay: number; colorIdx: number }[] = []
  for (let i = 0; i < 34; i++) {
    const big = i < 9
    items.push({
      x: Math.round(r.pick(40, 1560)),
      y: Math.round(r.pick(30, big ? 520 : 620)),
      s: big ? Number(r.pick(4.5, 8.5).toFixed(1)) : Number(r.pick(1.1, 2.3).toFixed(1)),
      big,
      dur: Number(r.pick(3.2, 6.8).toFixed(2)),
      delay: Number(r.pick(0, 4.5).toFixed(2)),
      colorIdx: Math.floor(r.next() * 5),
    })
  }
  return items
})()

const METEORS = [
  { x: 1380, y: 70, len: 170, dur: 6.2, delay: 0.4 },
  { x: 1120, y: 40, len: 140, dur: 7.8, delay: 2.3 },
  { x: 1520, y: 210, len: 190, dur: 5.6, delay: 4.1 },
  { x: 890, y: 95, len: 130, dur: 8.4, delay: 1.5 },
]

export function sky(ctx: SceneContext, atmosphere: AtmosphereStyle = 'aurora'): Part {
  const p = ctx.palette
  const still = ctx.speedScale === 0
  const isWaiting = ctx.mode === 'waiting'
  const isError = ctx.mode === 'error'
  const isLight = p.mode === 'light'

  const c1 = isWaiting ? p.waitHot : isError ? p.errHot : p.beamA
  const c2 = isWaiting ? p.waitSub : isError ? p.errMain : p.beamB
  const c3 = isWaiting ? p.waitMain : isError ? p.errHot : p.beamD

  const defs =
    `<linearGradient id="aur1" x1="0%" y1="0%" x2="100%" y2="25%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.32" stop-color="${c1}" stop-opacity="${isLight ? 0.26 : 0.34}"/>` +
    `<stop offset="0.65" stop-color="${c2}" stop-opacity="${isLight ? 0.22 : 0.28}"/>` +
    `<stop offset="1" stop-color="${c3}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="aur2" x1="0%" y1="15%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${c3}" stop-opacity="0"/>` +
    `<stop offset="0.4" stop-color="${c3}" stop-opacity="${isLight ? 0.2 : 0.24}"/>` +
    `<stop offset="0.72" stop-color="${c1}" stop-opacity="${isLight ? 0.22 : 0.26}"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillFarTop}"/>` +
    `<stop offset="1" stop-color="${p.hillFarBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${p.hillNearTop}"/>` +
    `<stop offset="1" stop-color="${p.hillNearBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="hill-rim" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.55" stop-color="${c1}" stop-opacity="0.45"/>` +
    `<stop offset="0.85" stop-color="${isWaiting ? p.waitHot : p.beamD}" stop-opacity="0.65"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity="0.2"/>` +
    `</linearGradient>` +
    `<linearGradient id="meteor-grad" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity="0"/>` +
    `<stop offset="0.7" stop-color="${c1}" stop-opacity="0.75"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="1"/>` +
    `</linearGradient>`

  const starSubset = atmosphere === 'calm' ? STAR_SPEC.slice(0, 14) : STAR_SPEC
  const starsSvg = starSubset
    .map((s, i) => {
      const color = p.starColors[s.colorIdx % p.starColors.length]!
      return s.big
        ? `<g transform="translate(${s.x} ${s.y})"><path class="star st${i}" d="${fourPointStar(s.s, s.s * 0.28)}" fill="${color}"/></g>`
        : `<circle class="star st${i}" cx="${s.x}" cy="${s.y}" r="${s.s}" fill="${color}"/>`
    })
    .join('')

  const hillsSvg =
    `<path d="M520,1000 Q760,845 1030,875 T1600,775 L1600,1000 Z" fill="url(#hill-far)" opacity="0.85"/>` +
    `<path d="M840,1000 Q1060,875 1275,850 T1600,815 L1600,1000 Z" fill="url(#hill-near)"/>` +
    `<path d="M840,1000 Q1060,875 1275,850 T1600,815" fill="none" stroke="url(#hill-rim)" stroke-width="2"/>`

  let extraSvg = ''
  let extraCss = ''
  const animated: string[] = still ? [] : ['.star']
  let stillRules = '.star{opacity:0.65}'

  if (atmosphere === 'aurora') {
    if (!still) {
      extraCss +=
        `@keyframes aur-drift-a{0%{transform:translate(0px,0px);opacity:0.65}50%{transform:translate(-48px,14px);opacity:1}100%{transform:translate(0px,0px);opacity:0.65}}` +
        `@keyframes aur-drift-b{0%{transform:translate(0px,0px);opacity:0.5}50%{transform:translate(42px,-12px);opacity:0.92}100%{transform:translate(0px,0px);opacity:0.5}}` +
        `.aur-a{animation:aur-drift-a ${dur(isWaiting ? 9 : 16, ctx.speedScale)} ease-in-out infinite}` +
        `.aur-b{animation:aur-drift-b ${dur(isWaiting ? 11 : 21, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.aur-a', '.aur-b')
      stillRules += '.aur-a,.aur-b{opacity:0.75}'
    }
    extraSvg =
      `<g class="aur-a">` +
      `<path d="M520,210 Q780,75 1060,155 T1580,95 L1580,255 Q1280,315 1010,245 T520,310 Z" fill="url(#aur1)"/>` +
      `<path d="M540,218 Q790,95 1060,170 T1560,118" fill="none" stroke="${c1}" stroke-opacity="0.38" stroke-width="2.2"/>` +
      `</g>` +
      `<g class="aur-b">` +
      `<path d="M680,320 Q960,185 1240,260 T1590,205 L1590,340 Q1290,395 1010,335 T680,400 Z" fill="url(#aur2)"/>` +
      `<path d="M710,328 Q970,210 1240,275 T1570,226" fill="none" stroke="${c3}" stroke-opacity="0.3" stroke-width="1.6"/>` +
      `</g>`
  } else if (atmosphere === 'starfall') {
    if (!still) {
      extraCss +=
        `@keyframes meteor-fall{0%{transform:translate(0px,0px);opacity:0}8%{opacity:0.95}35%{transform:translate(-340px,195px);opacity:0}100%{transform:translate(-340px,195px);opacity:0}}` +
        METEORS.map(
          (m, idx) =>
            `.met${idx}{animation:meteor-fall ${dur(m.dur, ctx.speedScale)} ease-out ${dur(m.delay, ctx.speedScale)} infinite}`,
        ).join('')
      animated.push('.meteor')
      stillRules += '.meteor{opacity:0.35}'
    }
    extraSvg = METEORS.map(
      (m, idx) =>
        `<g transform="translate(${m.x} ${m.y}) rotate(150)"><g class="meteor met${idx}">` +
        `<rect x="0" y="-1.5" width="${m.len}" height="3" rx="1.5" fill="url(#meteor-grad)"/>` +
        `<circle cx="${m.len}" cy="0" r="3" fill="#ffffff"/>` +
        `</g></g>`,
    ).join('')
  } else if (atmosphere === 'cybergrid') {
    if (!still) {
      extraCss +=
        `@keyframes grid-pulse{0%{opacity:0.35}50%{opacity:0.75}100%{opacity:0.35}}` +
        `.cg-glow{animation:grid-pulse ${dur(isWaiting ? 2.4 : 5.2, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.cg-glow')
      stillRules += '.cg-glow{opacity:0.5}'
    }
    // Retrowave anime horizon grid (confined to lower-right horizon, never full-size)
    const hLines = [760, 795, 838, 890, 952]
      .map(y => `<line x1="480" y1="${y}" x2="1580" y2="${y}" stroke="${c1}" stroke-opacity="0.22" stroke-width="1.2"/>`)
      .join('')
    const vLines = [560, 720, 880, 1040, 1200, 1360, 1520]
      .map(
        x =>
          `<line x1="${Math.round(1040 + (x - 1040) * 0.45)}" y1="740" x2="${x}" y2="990" stroke="${c2}" stroke-opacity="0.2" stroke-width="1.2"/>`,
      )
      .join('')
    extraSvg =
      `<g class="cg-glow">` +
      `<circle cx="1410" cy="180" r="68" fill="${c1}" opacity="0.16"/>` +
      `<circle cx="1410" cy="180" r="46" fill="none" stroke="${c1}" stroke-opacity="0.55" stroke-width="2"/>` +
      hLines +
      vLines +
      `</g>`
  }

  const starCss = still
    ? ''
    : `@keyframes star-twk{0%{opacity:0.25}50%{opacity:0.95}100%{opacity:0.25}}` +
      starSubset
        .map((s, i) => `.st${i}{animation:star-twk ${dur(s.dur, ctx.speedScale)} ease-in-out ${s.delay}s infinite}`)
        .join('')

  return {
    defs,
    css: `${extraCss}${starCss}`,
    animated,
    still: stillRules,
    svg: `${extraSvg}<g>${starsSvg}</g>${hillsSvg}`,
  }
}
