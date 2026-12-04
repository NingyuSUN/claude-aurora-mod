// Targeted Glow Engine with Selectable Glow Zones:
// - composer-tasks (default): ONLY the active dialog/composer box + the running task slot glow
// - composer: ONLY the dialog/composer box glows while running
// - tasks: ONLY the running task / active subagent slot glows
// - frame: full-window perimeter border beam
// - all: composer + running task + full-window frame
// - off: zero border beams
//
// 10 style-tailored beam engines (each drawn as one horizontal runner and rotated for vertical edges):
//   liquid     Apple — triple-layer refractive glass capsule, specular white filament, volumetric aura
//   industrial Braun — machined segmented LED bar with precision tick endcaps
//   pixel      8-bit — crisp-edge stepped blocks
//   swiss      Swiss — razor 1.5px editorial rule with square registration stops
//   phosphor   CRT — electron-beam trace with bright leading dot & P31 persistence tail
//   frost      Nordic — crystalline ice-prism with dual bevel highlight & diamond specular core
//   cyber      Linear — dual-rail parallel laser tracks with diamond end ticks
//   aurora / pulse / minimal — refined luminous sheens
//
// State language (never full-screen, never muddy):
//   working  style-matched beam
//   tool     faster overdrive + tighter dual filament
//   waiting  warm amber double-ring breathing beacon on composer & active task
//   error    sharp crimson pulse with corner warning brackets on composer & task slot

import type { BeamStyle, GlowZone } from '../../types'
import { dur, EMPTY_PART, type Part, type SceneContext } from './layout.js'

interface BeamColors {
  stopsH: string
  specH: string
  trailH: string
  halo1: string
  halo2: string
  bright: string
  track: string
  ink: string
}

const n1 = (v: number) => Number(v.toFixed(1)).toString()

function beamColors(ctx: SceneContext): BeamColors {
  const p = ctx.palette
  const isLight = p.mode === 'light'
  const ink = isLight ? p.inkDark : p.beamBright
  const white = isLight ? p.inkDark : '#ffffff'
  const spec = (mid: string) =>
    `<stop offset="0" stop-color="${white}" stop-opacity="0"/>` +
    `<stop offset="0.4" stop-color="${mid}" stop-opacity="0.8"/>` +
    `<stop offset="0.58" stop-color="${white}" stop-opacity="${isLight ? 0.55 : 0.96}"/>` +
    `<stop offset="0.78" stop-color="${mid}" stop-opacity="0.7"/>` +
    `<stop offset="1" stop-color="${white}" stop-opacity="0"/>`
  const trail = (base: string, head: string) =>
    `<stop offset="0" stop-color="${base}" stop-opacity="0"/>` +
    `<stop offset="0.55" stop-color="${base}" stop-opacity="0.28"/>` +
    `<stop offset="0.86" stop-color="${base}" stop-opacity="0.75"/>` +
    `<stop offset="1" stop-color="${head}" stop-opacity="1"/>`

  if (ctx.mode === 'waiting') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.24" stop-color="${p.waitSub}" stop-opacity="0.9"/>` +
        `<stop offset="0.55" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      specH: spec(p.waitHot),
      trailH: trail(p.waitMain, p.waitHot),
      halo1: p.waitMain,
      halo2: p.waitSub,
      bright: p.waitHot,
      track: p.waitMain,
      ink,
    }
  }
  if (ctx.mode === 'error') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.28" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
        `<stop offset="0.54" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      specH: spec(p.errHot),
      trailH: trail(p.errMain, p.errHot),
      halo1: p.errMain,
      halo2: p.errHot,
      bright: p.errHot,
      track: p.errMain,
      ink,
    }
  }
  return {
    stopsH:
      `<stop offset="0" stop-color="${p.beamA}" stop-opacity="0"/>` +
      `<stop offset="0.2" stop-color="${p.beamA}" stop-opacity="0.92"/>` +
      `<stop offset="0.48" stop-color="${p.beamB}" stop-opacity="0.96"/>` +
      `<stop offset="0.72" stop-color="${p.beamC}" stop-opacity="0.92"/>` +
      `<stop offset="0.88" stop-color="${p.beamD}" stop-opacity="0.92"/>` +
      `<stop offset="1" stop-color="${p.beamD}" stop-opacity="0"/>`,
    specH: spec(p.beamBright),
    trailH: trail(p.beamA, p.beamBright),
    halo1: p.beamA,
    halo2: p.beamB,
    bright: p.beamBright,
    track: p.beamA,
    ink,
  }
}

// ── Style-tailored runner geometry: drawn along +x from 0..L, centred on y = 0, head at x = L ──
function runner(style: BeamStyle, L: number, c: BeamColors, tool: boolean, isLight: boolean): string {
  const white = isLight ? c.ink : '#ffffff'
  switch (style) {
    case 'liquid':
      return (
        `<rect x="0" y="-7.5" width="${L}" height="15" rx="7.5" fill="url(#beam-h)" opacity="0.24"/>` +
        `<rect x="${n1(L * 0.05)}" y="-3.2" width="${n1(L * 0.9)}" height="6.4" rx="3.2" fill="url(#beam-h)" opacity="0.5"/>` +
        `<rect x="${n1(L * 0.1)}" y="-1.7" width="${n1(L * 0.8)}" height="3.4" rx="1.7" fill="url(#beam-h)"/>` +
        `<rect x="${n1(L * 0.28)}" y="-0.6" width="${n1(L * 0.44)}" height="1.2" rx="0.6" fill="url(#spec-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.2)}" y="2.6" width="${n1(L * 0.6)}" height="0.9" rx="0.45" fill="url(#spec-h)" opacity="0.85"/>` : '')
      )
    case 'industrial': {
      const n = Math.max(6, Math.floor(L / 14))
      let segs = ''
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n
        const hot = t > 0.38 && t < 0.72
        segs += `<rect x="${i * 14}" y="-1.8" width="10" height="3.6" rx="0.8" fill="${hot ? c.bright : c.halo1}" opacity="${n1(0.25 + 0.75 * Math.sin(Math.PI * t))}"/>`
        if (tool) segs += `<rect x="${i * 14 + 2}" y="3.4" width="6" height="1.2" fill="${c.halo1}" opacity="${n1(0.2 + 0.6 * Math.sin(Math.PI * t))}"/>`
      }
      return (
        `<rect x="-8" y="-5.5" width="${n * 14 + 12}" height="11" rx="2" fill="none" stroke="${c.halo1}" stroke-opacity="0.28" stroke-width="1"/>` +
        `<rect x="-6" y="-7" width="1.6" height="14" fill="${c.bright}" opacity="0.85"/>` +
        `<rect x="${n * 14 + 0.4}" y="-7" width="1.6" height="14" fill="${c.bright}" opacity="0.85"/>` +
        segs
      )
    }
    case 'pixel': {
      const unit = 8
      const n = Math.max(5, Math.floor(L / (unit + 4)))
      let blocks = ''
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n
        const h = t > 0.8 ? 6 : t > 0.55 ? 5 : 4
        const fill = t > 0.8 ? c.bright : t > 0.4 ? c.halo1 : c.halo2
        blocks += `<rect x="${i * (unit + 4)}" y="${-h / 2}" width="${unit}" height="${h}" fill="${fill}" opacity="${n1(0.3 + 0.7 * t)}"/>`
      }
      return `<g shape-rendering="crispEdges">${blocks}${tool ? `<rect x="${n1(L * 0.5)}" y="4" width="${n1(L * 0.5)}" height="2" fill="${c.bright}" opacity="0.6"/>` : ''}</g>`
    }
    case 'swiss':
      return (
        `<g shape-rendering="crispEdges">` +
        `<rect x="0" y="-0.75" width="${L}" height="1.5" fill="${c.halo1}"/>` +
        `<rect x="-3" y="-3" width="6" height="6" fill="${c.halo2}"/>` +
        `<rect x="${L - 3}" y="-3" width="6" height="6" fill="${c.halo1}"/>` +
        `<rect x="${n1(L * 0.618)}" y="-5" width="1" height="10" fill="${c.ink}" opacity="0.7"/>` +
        (tool ? `<rect x="${n1(L * 0.25)}" y="3" width="${n1(L * 0.75)}" height="1" fill="${c.halo2}"/>` : '') +
        `</g>`
      )
    case 'phosphor':
      return (
        `<rect x="0" y="-4.5" width="${L}" height="9" rx="4.5" fill="url(#trail-h)" opacity="0.2"/>` +
        `<rect x="0" y="-1.1" width="${L}" height="2.2" rx="1.1" fill="url(#trail-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.35)}" y="2.6" width="${n1(L * 0.65)}" height="1" rx="0.5" fill="url(#trail-h)" opacity="0.8"/>` : '') +
        `<circle cx="${L}" cy="0" r="10" fill="${c.halo1}" opacity="0.22"/>` +
        `<circle cx="${L}" cy="0" r="4.2" fill="${c.bright}" opacity="0.9"/>` +
        `<circle cx="${L}" cy="0" r="1.6" fill="${white}"/>`
      )
    case 'frost': {
      const a = n1(L * 0.08)
      const b = n1(L * 0.92)
      const m = L / 2
      return (
        `<rect x="0" y="-7" width="${L}" height="14" rx="7" fill="url(#beam-h)" opacity="0.18"/>` +
        `<polygon points="0,0 ${a},-4 ${b},-4 ${L},0 ${b},4 ${a},4" fill="url(#beam-h)" opacity="0.62"/>` +
        `<rect x="${a}" y="-4" width="${n1(L * 0.84)}" height="1" fill="url(#spec-h)"/>` +
        `<rect x="${a}" y="3" width="${n1(L * 0.84)}" height="1" fill="${c.halo2}" opacity="0.6"/>` +
        (tool ? `<rect x="${n1(L * 0.2)}" y="-0.4" width="${n1(L * 0.6)}" height="0.8" fill="url(#spec-h)"/>` : '') +
        `<polygon points="${n1(m - 8)},0 ${n1(m)},-4.5 ${n1(m + 8)},0 ${n1(m)},4.5" fill="${white}" opacity="0.95"/>`
      )
    }
    case 'cyber':
      return (
        `<rect x="0" y="-2.4" width="${L}" height="4.8" fill="url(#beam-h)" opacity="0.14"/>` +
        `<rect x="0" y="-3.4" width="${L}" height="1.2" fill="url(#beam-h)"/>` +
        `<rect x="0" y="2.2" width="${L}" height="1.2" fill="url(#beam-h)"/>` +
        `<rect x="${n1(L * 0.3)}" y="-3.2" width="${n1(L * 0.4)}" height="0.8" fill="url(#spec-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.15)}" y="-0.4" width="${n1(L * 0.7)}" height="0.8" fill="url(#spec-h)"/>` : '') +
        `<polygon points="0,-4.5 4.5,0 0,4.5 -4.5,0" fill="${c.bright}"/>` +
        `<polygon points="${L},-4.5 ${L + 4.5},0 ${L},4.5 ${L - 4.5},0" fill="${c.bright}"/>`
      )
    case 'minimal':
      return (
        `<rect x="0" y="-6" width="${L}" height="12" rx="6" fill="url(#beam-h)" opacity="0.18"/>` +
        `<rect x="${n1(L * 0.08)}" y="-1.2" width="${n1(L * 0.84)}" height="2.4" rx="1.2" fill="url(#beam-h)"/>` +
        `<rect x="${n1(L * 0.32)}" y="-0.5" width="${n1(L * 0.36)}" height="1" rx="0.5" fill="url(#spec-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.2)}" y="2.2" width="${n1(L * 0.6)}" height="0.8" fill="url(#spec-h)" opacity="0.8"/>` : '')
      )
    case 'pulse':
      return (
        `<rect x="0" y="-8" width="${L}" height="16" rx="8" fill="url(#beam-h)" opacity="0.26"/>` +
        `<rect x="${n1(L * 0.08)}" y="-2.2" width="${n1(L * 0.84)}" height="4.4" rx="2.2" fill="url(#beam-h)"/>` +
        `<rect x="${n1(L * 0.3)}" y="-0.8" width="${n1(L * 0.4)}" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.2)}" y="3" width="${n1(L * 0.6)}" height="1" fill="url(#spec-h)" opacity="0.8"/>` : '') +
        `<circle cx="${n1(L * 0.9)}" cy="0" r="7" fill="${c.halo1}" opacity="0.35"/>` +
        `<circle cx="${n1(L * 0.9)}" cy="0" r="2.6" fill="${c.bright}"/>`
      )
    default:
      // aurora — silk sheen
      return (
        `<rect x="0" y="-7.5" width="${L}" height="15" rx="7.5" fill="url(#beam-h)" opacity="0.3"/>` +
        `<rect x="${n1(L * 0.08)}" y="-2.1" width="${n1(L * 0.84)}" height="4.2" rx="2.1" fill="url(#beam-h)"/>` +
        `<rect x="${n1(L * 0.28)}" y="-0.8" width="${n1(L * 0.44)}" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
        (tool ? `<rect x="${n1(L * 0.18)}" y="2.8" width="${n1(L * 0.64)}" height="1" rx="0.5" fill="url(#spec-h)" opacity="0.8"/>` : '')
      )
  }
}

function runnerLength(style: BeamStyle, base: number): number {
  switch (style) {
    case 'industrial':
      return Math.round(base * 0.78)
    case 'pixel':
      return Math.round(base * 0.62)
    case 'swiss':
      return Math.round(base * 0.7)
    case 'phosphor':
      return Math.round(base * 1.1)
    case 'cyber':
      return Math.round(base * 0.9)
    default:
      return base
  }
}

export function beams(
  ctx: SceneContext,
  style: BeamStyle,
  zone: GlowZone = 'composer-tasks',
  flags?: { composer?: boolean; sidebar?: boolean },
): Part {
  if (style === 'off' || zone === 'off') return EMPTY_PART

  const p = ctx.palette
  const s = ctx.speedScale
  const still = s === 0
  const isLight = p.mode === 'light'
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const alertState = isWait || isErr
  const c = beamColors(ctx)
  const ease = style === 'pixel' || style === 'swiss' || style === 'phosphor' ? 'linear' : 'ease-in-out'
  const delay = (sec: number) => `${(sec * (still ? 1 : s)).toFixed(2)}s`

  const hasComposer = (zone === 'composer-tasks' || zone === 'composer' || zone === 'all') && flags?.composer !== false
  const wantsTasks = (zone === 'composer-tasks' || zone === 'tasks' || zone === 'all') && flags?.sidebar !== false
  const hasFrame = zone === 'frame' || zone === 'all'

  // Only illuminate running-task / existing-sidebar slots when tasks are ACTUALLY active (or in tool/waiting/error state).
  // Never invent a fake idle sidebar card with dummy text when nothing is running!
  const fallbackStatus: 'running' | 'waiting' | 'error' = isErr ? 'error' : isWait ? 'waiting' : 'running'
  const explicitActive =
    ctx.activeTasks && ctx.activeTasks.length > 0
      ? ctx.activeTasks.slice(0, 3)
      : ctx.taskCards && ctx.taskCards.length > 0
        ? ctx.taskCards.slice(0, 3).map(c => c.status)
        : isTool || isWait || isErr
          ? [fallbackStatus]
          : []
  const taskSlots: readonly ('running' | 'waiting' | 'error')[] = wantsTasks ? explicitActive : []
  const hasTasks = taskSlots.length > 0
  if (!hasComposer && !hasTasks && !hasFrame) return EMPTY_PART

  const hasRunSlot = taskSlots.includes('running')
  const hasWaitSlot = taskSlots.includes('waiting')
  const hasErrSlot = taskSlots.includes('error')

  const defs =
    `<linearGradient id="beam-h" x1="0%" y1="0%" x2="100%" y2="0%">${c.stopsH}</linearGradient>` +
    `<linearGradient id="spec-h" x1="0%" y1="0%" x2="100%" y2="0%">${c.specH}</linearGradient>` +
    `<linearGradient id="trail-h" x1="0%" y1="0%" x2="100%" y2="0%">${c.trailH}</linearGradient>` +
    `<radialGradient id="comp-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${c.halo1}" stop-opacity="${alertState ? (isLight ? 0.22 : 0.28) : isLight ? 0.12 : 0.2}"/>` +
    `<stop offset="0.55" stop-color="${c.halo2}" stop-opacity="${isLight ? 0.05 : 0.07}"/>` +
    `<stop offset="1" stop-color="${c.halo2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    (hasRunSlot
      ? `<radialGradient id="task-bloom-run" cx="50%" cy="94%" r="64%">` +
        `<stop offset="0" stop-color="#29e09e" stop-opacity="${isLight ? 0.36 : 0.52}"/>` +
        `<stop offset="0.38" stop-color="#26bdfa" stop-opacity="${isLight ? 0.22 : 0.34}"/>` +
        `<stop offset="0.72" stop-color="#7561fa" stop-opacity="${isLight ? 0.12 : 0.2}"/>` +
        `<stop offset="1" stop-color="#db70fa" stop-opacity="0"/>` +
        `</radialGradient>` +
        `<linearGradient id="pt-bar-run" x1="0%" y1="0%" x2="100%" y2="0%">` +
        `<stop offset="0" stop-color="#29e09e" stop-opacity="0"/>` +
        `<stop offset="0.18" stop-color="#29e09e" stop-opacity="0.96"/>` +
        `<stop offset="0.48" stop-color="#26bdfa" stop-opacity="1"/>` +
        `<stop offset="0.76" stop-color="#7561fa" stop-opacity="0.96"/>` +
        `<stop offset="0.92" stop-color="#db70fa" stop-opacity="0.9"/>` +
        `<stop offset="1" stop-color="#db70fa" stop-opacity="0"/>` +
        `</linearGradient>`
      : '') +
    (hasWaitSlot
      ? `<radialGradient id="task-bloom-wait" cx="50%" cy="92%" r="62%">` +
        `<stop offset="0" stop-color="${p.waitHot}" stop-opacity="0.45"/>` +
        `<stop offset="0.45" stop-color="${p.waitMain}" stop-opacity="0.26"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `</radialGradient>` +
        `<linearGradient id="pt-bar-wait" x1="0%" y1="0%" x2="100%" y2="0%">` +
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.3" stop-color="${p.waitMain}" stop-opacity="0.95"/>` +
        `<stop offset="0.55" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `</linearGradient>`
      : '') +
    (hasErrSlot
      ? `<radialGradient id="task-bloom-err" cx="50%" cy="92%" r="62%">` +
        `<stop offset="0" stop-color="${p.errHot}" stop-opacity="0.45"/>` +
        `<stop offset="0.45" stop-color="${p.errMain}" stop-opacity="0.26"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `</radialGradient>` +
        `<linearGradient id="pt-bar-err" x1="0%" y1="0%" x2="100%" y2="0%">` +
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.35" stop-color="${p.errMain}" stop-opacity="0.95"/>` +
        `<stop offset="0.55" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `</linearGradient>`
      : '') +
    (hasFrame
      ? `<radialGradient id="corner-a" cx="50%" cy="50%" r="50%">` +
        `<stop offset="0" stop-color="${c.halo1}" stop-opacity="${isLight ? 0.14 : 0.2}"/>` +
        `<stop offset="1" stop-color="${c.halo2}" stop-opacity="0"/>` +
        `</radialGradient>` +
        `<radialGradient id="corner-b" cx="50%" cy="50%" r="50%">` +
        `<stop offset="0" stop-color="${c.halo2}" stop-opacity="${isLight ? 0.12 : 0.16}"/>` +
        `<stop offset="1" stop-color="${c.halo1}" stop-opacity="0"/>` +
        `</radialGradient>`
      : '')

  const animated: string[] = []
  let css = ''
  let stillCss = ''
  let svg = ''

  // Shared state keyframes (declared once)
  if (!still && (hasComposer || hasTasks)) {
    css +=
      `@keyframes g-breathe{0%{opacity:0.42}50%{opacity:1}100%{opacity:0.42}}` +
      (isWait ? `@keyframes w-ring{0%{opacity:0}30%{opacity:0.95}100%{opacity:0}}` : '') +
      (isErr ? `@keyframes e-alert{0%{opacity:1}45%{opacity:0.18}100%{opacity:1}}` : '')
  }

  // ── ZONE A: Frameless Bottom-Horizon Ambient Glow (NO fake hardcoded chat/composer rectangle!) ──
  // Claude Desktop's Backdrop does not receive DOM bounding boxes for the composer, so drawing a hardcoded
  // rectangle at (310, 848) always drifts across real UI on resize or multiline prompts. Instead, cast a pure
  // frameless upward ambient aura + sleek light runner strictly along the true viewport bottom edge (y = 994).
  if (hasComposer) {
    const span = 1480
    const L = runnerLength(style, 340)
    const Lb = Math.round(L * 0.8)
    const sweep = isErr ? 1.8 : isTool ? 2.4 : isWait ? 3.4 : 4.8

    if (!still) {
      css +=
        `@keyframes cmp-top{0%{transform:translate(${-L}px,0px);opacity:0}12%{opacity:0.92}88%{opacity:0.92}100%{transform:translate(${span}px,0px);opacity:0}}` +
        `@keyframes cmp-bot{0%{transform:translate(${span}px,0px);opacity:0}12%{opacity:0.7}88%{opacity:0.7}100%{transform:translate(${-Lb}px,0px);opacity:0}}` +
        `.cmp-top{animation:cmp-top ${dur(sweep, s)} ${ease} infinite}` +
        `.cmp-bot{animation:cmp-bot ${dur(sweep * 1.15, s)} ${ease} ${delay(sweep * 0.5)} infinite}` +
        `.cmp-aura{animation:g-breathe ${dur(alertState ? 1.6 : 4.4, s)} ease-in-out infinite}`
      animated.push('.cmp-top', '.cmp-bot', '.cmp-aura')
      stillCss += '.cmp-top,.cmp-bot{opacity:0.55}.cmp-aura{opacity:0.65}'
    }
    const restX = still ? Math.round((span - L) / 2) : 0

    let stateWash = ''
    if (isWait) {
      if (!still) {
        css += `.cmp-beacon{animation:g-breathe ${dur(1.4, s)} ease-in-out infinite}`
        animated.push('.cmp-beacon')
        stillCss += '.cmp-beacon{opacity:0.85}'
      }
      stateWash =
        `<ellipse class="cmp-beacon" cx="800" cy="996" rx="540" ry="96" fill="${p.waitMain}" opacity="${isLight ? 0.14 : 0.22}"/>`
    } else if (isErr) {
      if (!still) {
        css += `.cmp-alert{animation:e-alert ${dur(0.9, s)} ease-in-out infinite}`
        animated.push('.cmp-alert')
        stillCss += '.cmp-alert{opacity:0.85}'
      }
      stateWash =
        `<ellipse class="cmp-alert" cx="800" cy="996" rx="560" ry="92" fill="${p.errMain}" opacity="${isLight ? 0.14 : 0.24}"/>`
    }

    svg +=
      `<g id="ambient-horizon-glow">` +
      `<ellipse class="cmp-aura" cx="800" cy="996" rx="760" ry="132" fill="url(#comp-aura)"/>` +
      stateWash +
      `<g transform="translate(60 995)"><g transform="translate(${restX} 0)"><g class="cmp-top">${runner(style, L, c, isTool, isLight)}</g></g></g>` +
      `<g transform="translate(60 998)"><g transform="translate(${restX} 0)"><g class="cmp-bot"><g transform="translate(${Lb} 0) rotate(180)">${runner(style, Lb, c, isTool, isLight)}</g></g></g></g>` +
      `</g>`
  }

  // ── ZONE B: Frameless Left-Edge Running-Task Ambient Aura (NO fake sidebar cards or guessed row boxes!) ──
  // Only illuminates while real tasks/turns are actively running, waiting, or errored. Pairs with native
  // `$.ui.status(...)` and the inline `Placed` task strip inside the existing chat.
  if (hasTasks) {
    const primary = taskSlots[0]!
    const slotWait = primary === 'waiting'
    const slotErr = primary === 'error'
    const taskDur = slotErr ? 1.6 : isTool ? 2.0 : slotWait ? 2.6 : 3.2
    const edgeL = runnerLength(style, 260)
    const bloomId = slotErr ? 'task-bloom-err' : slotWait ? 'task-bloom-wait' : 'task-bloom-run'
    const barId = slotErr ? 'pt-bar-err' : slotWait ? 'pt-bar-wait' : 'pt-bar-run'

    if (!still) {
      css +=
        `@keyframes tsk-sweep{0%{transform:translate(0px,${-Math.round(edgeL * 0.6)}px);opacity:0}15%{opacity:0.92}85%{opacity:0.92}100%{transform:translate(0px,1040px);opacity:0}}` +
        `.tsk-sweep{animation:tsk-sweep ${dur(taskDur, s)} ${ease} infinite}` +
        (taskSlots.length > 1 ? `.tsk-sweep-1{animation:tsk-sweep ${dur(taskDur * 1.15, s)} ${ease} ${delay(0.9)} infinite}` : '') +
        `.tsk-pulse{animation:g-breathe ${dur(taskDur * 0.9, s)} ${style === 'pixel' ? 'steps(1)' : 'ease-in-out'} infinite}`
      animated.push('.tsk-sweep', '.tsk-pulse')
      if (taskSlots.length > 1) animated.push('.tsk-sweep-1')
      stillCss += '.tsk-sweep,.tsk-sweep-1,.tsk-pulse{opacity:0.72}'
    }
    const restY = still ? 320 : 0
    const pulseAttr = still ? '' : ' class="tsk-pulse"'

    const secondRunner =
      taskSlots.length > 1
        ? `<g transform="translate(3 ${restY})"><g class="tsk-sweep-1"><g transform="rotate(90)"><rect x="0" y="-2" width="${Math.round(edgeL * 0.78)}" height="3" rx="1.5" fill="url(#${barId})" opacity="0.82"/></g></g></g>`
        : ''

    svg +=
      `<g id="task-edge-glow">` +
      `<ellipse${pulseAttr} cx="0" cy="480" rx="140" ry="380" fill="url(#${bloomId})" opacity="${isLight ? 0.42 : 0.62}"/>` +
      `<g transform="translate(3 ${restY})"><g class="tsk-sweep"><g transform="rotate(90)"><rect x="0" y="-2.2" width="${edgeL}" height="3.6" rx="1.8" fill="url(#${barId})"/></g></g></g>` +
      secondRunner +
      `</g>`
  }

  // ── ZONE C: Optional Full-Window Perimeter Beam (`frame` or `all`) ──
  if (hasFrame) {
    const L = runnerLength(style, 520)
    const cycle = isErr ? 2.0 : isTool ? 3.0 : isWait ? 4.0 : style === 'cyber' || style === 'industrial' ? 4.4 : 5.8
    if (!still) {
      css +=
        `@keyframes flow-top{0%{transform:translate(${-L}px,0px);opacity:0}12%{opacity:1}84%{opacity:1}100%{transform:translate(1640px,0px);opacity:0}}` +
        `@keyframes flow-right{0%{transform:translate(0px,${-L}px);opacity:0}12%{opacity:1}84%{opacity:1}100%{transform:translate(0px,1040px);opacity:0}}` +
        `@keyframes flow-bottom{0%{transform:translate(1640px,0px);opacity:0}12%{opacity:1}84%{opacity:1}100%{transform:translate(${-L}px,0px);opacity:0}}` +
        `@keyframes flow-left{0%{transform:translate(0px,1040px);opacity:0}12%{opacity:1}84%{opacity:1}100%{transform:translate(0px,${-L}px);opacity:0}}` +
        `@keyframes corner-pulse{0%{opacity:0.35}50%{opacity:0.88}100%{opacity:0.35}}` +
        `.b-top{animation:flow-top ${dur(cycle, s)} linear infinite}` +
        `.b-right{animation:flow-right ${dur(cycle, s)} linear ${delay(cycle * 0.25)} infinite}` +
        `.b-bottom{animation:flow-bottom ${dur(cycle, s)} linear ${delay(cycle * 0.5)} infinite}` +
        `.b-left{animation:flow-left ${dur(cycle, s)} linear ${delay(cycle * 0.75)} infinite}` +
        `.b-corner{animation:corner-pulse ${dur(alertState ? 2.0 : 4.8, s)} ease-in-out infinite}`
      animated.push('.b-top', '.b-right', '.b-bottom', '.b-left', '.b-corner')
      stillCss += '.b-top,.b-right,.b-bottom,.b-left{opacity:0.5}.b-corner{opacity:0.55}'
    }
    const run = runner(style, L, c, isTool, isLight)
    const rest = still ? 540 : 0
    const restV = still ? 240 : 0
    const trackOpacity = isLight ? 0.24 : 0.18
    svg +=
      `<circle class="b-corner" cx="100" cy="60" r="220" fill="url(#corner-a)"/>` +
      `<circle class="b-corner" cx="1500" cy="80" r="240" fill="url(#corner-b)"/>` +
      `<circle class="b-corner" cx="1490" cy="930" r="230" fill="url(#corner-a)"/>` +
      `<circle class="b-corner" cx="120" cy="930" r="210" fill="url(#corner-b)"/>` +
      `<path d="M20,6 L1580,6 M1594,20 L1594,980 M20,994 L1580,994 M6,20 L6,980" fill="none" stroke="${c.track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
      `<g transform="translate(${rest} 0)"><g class="b-top"><g transform="translate(0 8)">${run}</g></g></g>` +
      `<g transform="translate(0 ${restV})"><g class="b-right"><g transform="translate(1592 0) rotate(90)">${run}</g></g></g>` +
      `<g transform="translate(${rest} 0)"><g class="b-bottom"><g transform="translate(${L} 992) rotate(180)">${run}</g></g></g>` +
      `<g transform="translate(0 ${restV})"><g class="b-left"><g transform="translate(8 ${L}) rotate(-90)">${run}</g></g></g>`
  }

  return { defs, css, animated, still: stillCss, svg }
}
