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

import type { BeamStyle, GlowZone, SidebarTaskCard } from '../../types'
import { dur, EMPTY_PART, type Part, type SceneContext } from './layout.js'

function escSvgText(raw: string, maxLen: number): string {
  const clean = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  const clipped = clean.length > maxLen ? `${clean.slice(0, Math.max(1, maxLen - 2))}..` : clean
  return clipped
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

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

function cornerRadius(style: BeamStyle, base: number): number {
  switch (style) {
    case 'pixel':
    case 'swiss':
      return 0
    case 'industrial':
    case 'phosphor':
      return Math.min(base, 5)
    case 'cyber':
      return Math.min(base, 9)
    case 'frost':
      return Math.min(base, 14)
    default:
      return base
  }
}

// ── Style-specific static ornaments on a w × h box (local coords) ──
function ornaments(style: BeamStyle, w: number, h: number, c: BeamColors, isLight: boolean): string {
  const o = isLight ? 0.7 : 0.55
  switch (style) {
    case 'swiss':
      // Architectural crop marks extending past the box + square registration stops
      return (
        `<g shape-rendering="crispEdges" fill="none" stroke="${c.ink}" stroke-opacity="${isLight ? 0.55 : 0.4}" stroke-width="1">` +
        `<path d="M-18,0 L-6,0 M0,-18 L0,-6 M${w + 6},0 L${w + 18},0 M${w},-18 L${w},-6 M-18,${h} L-6,${h} M0,${h + 6} L0,${h + 18} M${w + 6},${h} L${w + 18},${h} M${w},${h + 6} L${w},${h + 18}"/>` +
        `</g>` +
        `<rect x="-2.5" y="-2.5" width="5" height="5" fill="${c.halo2}"/>` +
        `<rect x="${w - 2.5}" y="${h - 2.5}" width="5" height="5" fill="${c.halo1}"/>`
      )
    case 'industrial': {
      let t = ''
      for (let x = 20; x < w - 10; x += 20) {
        const major = x % 100 === 0
        t += `M${x},-4 L${x},${major ? -11 : -7} `
      }
      return (
        `<path d="${t.trim()}" fill="none" stroke="${c.ink}" stroke-opacity="0.26" stroke-width="1"/>` +
        [
          [8, 8],
          [w - 8, 8],
          [8, h - 8],
          [w - 8, h - 8],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="none" stroke="${c.ink}" stroke-opacity="0.35" stroke-width="1"/>`)
          .join('')
      )
    }
    case 'phosphor': {
      let t = ''
      for (let x = 0; x <= w; x += w / 10) t += `M${n1(x)},0 L${n1(x)},5 M${n1(x)},${h} L${n1(x)},${h - 5} `
      for (let y = 0; y <= h; y += h / 4) t += `M0,${n1(y)} L5,${n1(y)} M${w},${n1(y)} L${w - 5},${n1(y)} `
      return `<path d="${t.trim()}" fill="none" stroke="${c.halo1}" stroke-opacity="0.45" stroke-width="1"/>`
    }
    case 'cyber':
      return [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ]
        .map(([x, y]) => `<polygon points="${x},${y! - 5} ${x! + 5},${y} ${x},${y! + 5} ${x! - 5},${y}" fill="${c.bright}" opacity="0.85"/>`)
        .join('')
    case 'frost':
      return (
        `<rect x="18" y="1.5" width="${w - 36}" height="1" fill="url(#spec-h)" opacity="0.7"/>` +
        [
          [0, 0],
          [w, 0],
          [w, h],
          [0, h],
        ]
          .map(([x, y]) => `<polygon points="${x},${y! - 6} ${x! + 3.5},${y} ${x},${y! + 6} ${x! - 3.5},${y}" fill="${c.bright}" opacity="0.8"/>`)
          .join('')
      )
    case 'pixel':
      return (
        `<g shape-rendering="crispEdges" fill="${c.bright}" opacity="0.85">` +
        `<rect x="-3" y="-3" width="6" height="6"/><rect x="${w - 3}" y="-3" width="6" height="6"/>` +
        `<rect x="-3" y="${h - 3}" width="6" height="6"/><rect x="${w - 3}" y="${h - 3}" width="6" height="6"/>` +
        `</g>`
      )
    default:
      // Liquid / aurora / pulse / minimal — soft calibration corner ticks + glass rim highlight
      return (
        (style === 'liquid' ? `<rect x="24" y="1.2" width="${w - 48}" height="1" rx="0.5" fill="url(#spec-h)" opacity="0.6"/>` : '') +
        `<path d="M0,18 L0,4 Q0,0 4,0 L22,0 M${w - 22},0 L${w - 4},0 Q${w},0 ${w},4 L${w},18 M${w},${h - 18} L${w},${h - 4} Q${w},${h} ${w - 4},${h} L${w - 22},${h} M22,${h} L4,${h} Q0,${h} 0,${h - 4} L0,${h - 18}" fill="none" stroke="${c.bright}" stroke-opacity="${o}" stroke-width="1.6" stroke-linecap="round"/>`
      )
  }
}

// Crimson corner warning brackets just outside a w × h box
function alertBrackets(cls: string, w: number, h: number, color: string, len: number, off: number): string {
  const a = -off
  const bx = w + off
  const by = h + off
  return (
    `<path class="${cls}" d="M${a},${a + len} L${a},${a} L${a + len},${a} M${bx - len},${a} L${bx},${a} L${bx},${a + len} M${bx},${by - len} L${bx},${by} L${bx - len},${by} M${a + len},${by} L${a},${by} L${a},${by - len}" ` +
    `fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="square"/>`
  )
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
  const hasTasks = (zone === 'composer-tasks' || zone === 'tasks' || zone === 'all') && flags?.sidebar !== false
  const hasFrame = zone === 'frame' || zone === 'all'
  if (!hasComposer && !hasTasks && !hasFrame) return EMPTY_PART

  const fallbackStatus: 'running' | 'waiting' | 'error' = isErr ? 'error' : isWait ? 'waiting' : 'running'
  const cardList: readonly SidebarTaskCard[] = hasTasks
    ? ctx.taskCards && ctx.taskCards.length > 0
      ? ctx.taskCards.slice(0, 3)
      : (ctx.activeTasks && ctx.activeTasks.length > 0 ? ctx.activeTasks.slice(0, 3) : [fallbackStatus]).map(st => ({
          status: st,
          title: 'Active Session',
          subCount: 0,
          steps: 0,
          project: 'workspace',
        }))
    : []
  const taskSlots: readonly ('running' | 'waiting' | 'error')[] = cardList.map(card => card.status)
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

  // ── ZONE A: Focused Dialog / Composer Box ──
  // Hugs the lower-centre Claude Desktop composer (x: 310..1190, y: 848..948)
  if (hasComposer) {
    const cx = 310
    const cy = 848
    const cw = 880
    const ch = 100
    const r = cornerRadius(style, 18)
    const L = runnerLength(style, 280)
    const Lb = Math.round(L * 0.85)
    const sweep = isErr ? 1.8 : isTool ? 2.4 : isWait ? 3.4 : 4.6

    if (!still) {
      css +=
        `@keyframes cmp-top{0%{transform:translate(${-L}px,0px);opacity:0}14%{opacity:1}86%{opacity:1}100%{transform:translate(${cw}px,0px);opacity:0}}` +
        `@keyframes cmp-bot{0%{transform:translate(${cw}px,0px);opacity:0}14%{opacity:1}86%{opacity:1}100%{transform:translate(${-Lb}px,0px);opacity:0}}` +
        `.cmp-top{animation:cmp-top ${dur(sweep, s)} ${ease} infinite}` +
        `.cmp-bot{animation:cmp-bot ${dur(sweep, s)} ${ease} ${delay(sweep * 0.5)} infinite}` +
        `.cmp-aura{animation:g-breathe ${dur(alertState ? 1.6 : 4.2, s)} ease-in-out infinite}`
      animated.push('.cmp-top', '.cmp-bot', '.cmp-aura')
      stillCss += '.cmp-top,.cmp-bot{opacity:0.7}.cmp-aura{opacity:0.65}'
    }
    const restX = still ? Math.round((cw - L) / 2) : 0

    let state = ''
    if (isWait) {
      if (!still) {
        css +=
          `.cmp-ring1{animation:w-ring ${dur(1.9, s)} ease-out infinite}` +
          `.cmp-ring2{animation:w-ring ${dur(1.9, s)} ease-out ${delay(0.5)} infinite}` +
          `.cmp-beacon{animation:g-breathe ${dur(1.2, s)} ease-in-out infinite}`
        animated.push('.cmp-ring1', '.cmp-ring2', '.cmp-beacon')
        stillCss += '.cmp-ring1{opacity:0.8}.cmp-ring2{opacity:0.4}.cmp-beacon{opacity:1}'
      }
      state +=
        `<rect class="cmp-ring1" x="-6" y="-6" width="${cw + 12}" height="${ch + 12}" rx="${r ? r + 6 : 0}" fill="none" stroke="${p.waitMain}" stroke-width="1.8"/>` +
        `<rect class="cmp-ring2" x="-14" y="-14" width="${cw + 28}" height="${ch + 28}" rx="${r ? r + 14 : 0}" fill="none" stroke="${p.waitHot}" stroke-width="1.2"/>` +
        `<g transform="translate(${cw - 34} 0)"><g class="cmp-beacon">` +
        `<circle r="13" fill="${p.waitMain}" opacity="0.3"/><circle r="5" fill="${p.waitHot}"/><circle r="2" fill="${p.waitMain}"/>` +
        `</g></g>`
    } else if (isErr) {
      if (!still) {
        css += `.cmp-alert{animation:e-alert ${dur(0.8, s)} ease-in-out infinite}`
        animated.push('.cmp-alert')
        stillCss += '.cmp-alert{opacity:1}'
      }
      state +=
        alertBrackets('cmp-alert', cw, ch, p.errMain, 22, 8) +
        `<g transform="translate(-30 ${ch / 2})"><g class="cmp-alert">` +
        `<path d="M0,-10 L9,6 L-9,6 Z" fill="none" stroke="${p.errMain}" stroke-width="2" stroke-linejoin="round"/>` +
        `<rect x="-1" y="-4" width="2" height="5.5" fill="${p.errHot}"/><rect x="-1" y="3" width="2" height="1.8" fill="${p.errHot}"/>` +
        `</g></g>`
    }

    svg +=
      `<g transform="translate(${cx} ${cy})">` +
      `<ellipse class="cmp-aura" cx="${cw / 2}" cy="${ch / 2}" rx="${cw * 0.56}" ry="88" fill="url(#comp-aura)"/>` +
      `<rect x="0" y="0" width="${cw}" height="${ch}" rx="${r}" fill="none" stroke="${c.track}" stroke-opacity="${alertState ? 0.55 : style === 'swiss' ? 0.6 : isLight ? 0.34 : 0.28}" stroke-width="${style === 'swiss' ? 1 : 1.4}"${style === 'pixel' || style === 'swiss' ? ' shape-rendering="crispEdges"' : ''}/>` +
      ornaments(style, cw, ch, c, isLight) +
      state +
      `<g transform="translate(${restX} 0)"><g class="cmp-top">${runner(style, L, c, isTool, isLight)}</g></g>` +
      `<g transform="translate(${restX} ${ch})"><g class="cmp-bot"><g transform="translate(${Lb} 0) rotate(180)">${runner(style, Lb, c, isTool, isLight)}</g></g></g>` +
      `</g>`
  }

  // ── ZONE B: PowerTools-Style Running Sidebar Task Cards (left rail + visible inner seam) ──
  // Renders 1..3 stacked active task cards with title, `N sub` badge, 2×2 pulsing dots, folder + `N steps`,
  // and PowerTools' signature emerald -> cyan -> violet -> orchid bottom-edge aurora sweep & upward plume.
  if (hasTasks) {
    const tw = 244
    const th = 62
    const gap = 14
    const r = cornerRadius(style, 10)
    const L = runnerLength(style, 136)
    const taskDur = isErr ? 1.5 : isTool ? 1.8 : isWait ? 2.4 : 2.8
    const slots = cardList

    if (!still) {
      css +=
        `@keyframes tsk-sweep{0%{transform:translate(${-Math.round(L * 0.65)}px,0px);opacity:0}16%{opacity:1}84%{opacity:1}100%{transform:translate(${tw - Math.round(L * 0.35)}px,0px);opacity:0}}` +
        `.tsk-sweep{animation:tsk-sweep ${dur(taskDur, s)} ${ease} infinite}` +
        (slots.length > 1 ? `.tsk-sweep-1{animation:tsk-sweep ${dur(taskDur * 1.12, s)} ${ease} ${delay(0.85)} infinite}` : '') +
        (slots.length > 2 ? `.tsk-sweep-2{animation:tsk-sweep ${dur(taskDur * 1.24, s)} ${ease} ${delay(1.7)} infinite}` : '') +
        `.tsk-pulse{animation:g-breathe ${dur(taskDur * 0.85, s)} ${style === 'pixel' ? 'steps(1)' : 'ease-in-out'} infinite}`
      animated.push('.tsk-sweep', '.tsk-pulse')
      if (slots.length > 1) animated.push('.tsk-sweep-1')
      if (slots.length > 2) animated.push('.tsk-sweep-2')
      stillCss += '.tsk-sweep,.tsk-sweep-1,.tsk-sweep-2,.tsk-pulse{opacity:0.78}'
    }
    const restX = still ? Math.round((tw - L) / 2) : 0
    const pulseAttr = still ? '' : ' class="tsk-pulse"'

    for (let idx = 0; idx < slots.length; idx++) {
      const card = slots[idx]!
      const slotStatus = card.status
      const slotWait = slotStatus === 'waiting'
      const slotErr = slotStatus === 'error'
      const sy = 92 + idx * (th + gap)
      const sweepCls = idx === 0 ? 'tsk-sweep' : idx === 1 ? 'tsk-sweep-1' : 'tsk-sweep-2'
      const bloomId = slotErr ? 'task-bloom-err' : slotWait ? 'task-bloom-wait' : 'task-bloom-run'
      const barId = slotErr ? 'pt-bar-err' : slotWait ? 'pt-bar-wait' : 'pt-bar-run'
      const slotStroke = slotErr ? p.errMain : slotWait ? p.waitMain : '#26bdfa'

      let state = ''
      if (slotWait) {
        if (!still && idx === 0) {
          css +=
            `.tsk-ring{animation:w-ring ${dur(1.9, s)} ease-out ${delay(0.25)} infinite}` +
            `.tsk-beacon{animation:g-breathe ${dur(1.2, s)} ease-in-out infinite}`
          animated.push('.tsk-ring', '.tsk-beacon')
          stillCss += '.tsk-ring{opacity:0.7}.tsk-beacon{opacity:1}'
        }
        state +=
          `<rect${still ? '' : ' class="tsk-ring"'} x="-4" y="-4" width="${tw + 8}" height="${th + 8}" rx="${r ? r + 4 : 0}" fill="none" stroke="${p.waitMain}" stroke-width="1.4"/>` +
          `<g transform="translate(${tw - 14} 18)"><g${still ? '' : ' class="tsk-beacon"'}>` +
          `<circle r="6" fill="${p.waitMain}" opacity="0.3"/><circle r="2.6" fill="${p.waitHot}"/>` +
          `</g></g>`
      } else if (slotErr) {
        if (!still && idx === 0) {
          css += `.tsk-alert{animation:e-alert ${dur(0.8, s)} ease-in-out infinite}`
          animated.push('.tsk-alert')
          stillCss += '.tsk-alert{opacity:1}'
        }
        state += alertBrackets(still ? 'aurora-still' : 'tsk-alert', tw, th, p.errMain, 14, 5)
      }

      const halfSpan = Math.round(tw * 0.46)
      const sweepRx = Math.round(L * 0.5)
      // Outer left-rail subtle echo (x=16)
      const echoMarkup =
        `<rect x="0" y="0" width="${tw}" height="${th}" rx="${r}" fill="${isLight ? '#ffffff' : '#0b0e18'}" fill-opacity="${isLight ? 0.24 : 0.3}" stroke="${slotStroke}" stroke-opacity="${slotWait || slotErr ? 0.6 : 0.28}" stroke-width="1"/>` +
        `<path${pulseAttr} d="M${tw / 2 - halfSpan},${th} A${halfSpan},32 0 0,1 ${tw / 2 + halfSpan},${th} Z" fill="url(#${bloomId})" opacity="0.72"/>` +
        `<rect x="0" y="${th - 2.6}" width="${tw}" height="2.6" rx="1.3" fill="url(#${barId})" opacity="0.48"/>` +
        `<g transform="translate(${restX} ${th})"><g class="${sweepCls}">` +
        `<path d="M0,0 A${sweepRx},30 0 0,1 ${L},0 Z" fill="url(#${bloomId})"/>` +
        `<rect x="0" y="-2.6" width="${L}" height="2.8" rx="1.4" fill="url(#${barId})"/>` +
        `</g></g>`

      // Pixel-accurate PowerTools Running Card along the visible inner-left sidebar seam (x=266..510)
      const safeTitle = escSvgText(card.title || 'Active Session', (card.subCount ?? 0) > 0 || slotWait || slotErr ? 17 : 22)
      const safeProject = escSvgText(card.project || 'workspace', 16)
      const stepsNum = Math.max(0, Math.floor(card.steps ?? 0))
      const titleInk = isLight ? '#0f172a' : '#f1f5f9'
      const mutedInk = isLight ? '#475569' : '#94a3b8'
      const dotA = slotErr ? p.errHot : slotWait ? p.waitHot : '#29e09e'
      const dotB = slotErr ? p.errMain : slotWait ? p.waitMain : '#26bdfa'
      const dotC = slotErr ? p.errMain : slotWait ? p.waitMain : '#7561fa'

      const subCount = Math.max(0, Math.floor(card.subCount ?? 0))
      const pillBadge =
        subCount > 0
          ? `<rect x="154" y="10" width="54" height="16" rx="8" fill="#26bdfa" fill-opacity="${isLight ? 0.16 : 0.2}" stroke="#26bdfa" stroke-opacity="0.5" stroke-width="0.9"/>` +
            `<text x="181" y="21.5" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="10" font-weight="600" fill="${isLight ? '#0284c7' : '#67e8f9'}">${subCount} sub</text>`
          : slotWait || slotErr
            ? `<rect x="154" y="10" width="54" height="16" rx="8" fill="${slotErr ? p.errMain : p.waitMain}" fill-opacity="0.2" stroke="${slotErr ? p.errMain : p.waitMain}" stroke-opacity="0.55" stroke-width="0.9"/>` +
              `<text x="181" y="21.5" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="9.5" font-weight="600" fill="${slotErr ? p.errHot : p.waitHot}">${slotErr ? 'Error' : 'Waiting'}</text>`
            : ''

      const fourDots =
        `<g transform="translate(221 15)"><g${pulseAttr}>` +
        `<circle cx="0" cy="0" r="1.7" fill="${dotA}"/>` +
        `<circle cx="6" cy="0" r="1.7" fill="${dotB}"/>` +
        `<circle cx="0" cy="6" r="1.7" fill="${dotB}"/>` +
        `<circle cx="6" cy="6" r="1.7" fill="${dotC}"/>` +
        `</g></g>`

      const folderIcon =
        `<path transform="translate(14 34)" d="M0,2 Q0,0.8 1.2,0.8 L4.6,0.8 L6,2.3 L11.8,2.3 Q13,2.3 13,3.5 L13,9.2 Q13,10.4 11.8,10.4 L1.2,10.4 Q0,10.4 0,9.2 Z" fill="none" stroke="${mutedInk}" stroke-width="1.15" stroke-linejoin="round"/>`

      const seamCardMarkup =
        `<rect x="0" y="0" width="${tw}" height="${th}" rx="${r}" fill="${isLight ? '#ffffff' : '#0d111a'}" fill-opacity="${isLight ? 0.84 : 0.74}" stroke="${slotStroke}" stroke-opacity="${slotWait || slotErr ? 0.68 : 0.36}" stroke-width="${style === 'swiss' ? 1 : 1.15}"${style === 'pixel' || style === 'swiss' ? ' shape-rendering="crispEdges"' : ''}/>` +
        `<path${pulseAttr} d="M${tw / 2 - halfSpan},${th} A${halfSpan},32 0 0,1 ${tw / 2 + halfSpan},${th} Z" fill="url(#${bloomId})" opacity="0.88"/>` +
        `<rect${pulseAttr} x="0" y="8" width="3" height="${th - 16}" rx="1.5" fill="${dotA}" opacity="0.92"/>` +
        `<text x="14" y="23" font-family="system-ui,-apple-system,sans-serif" font-size="12.5" font-weight="600" fill="${titleInk}">${safeTitle}</text>` +
        pillBadge +
        fourDots +
        folderIcon +
        `<text x="32" y="43" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${mutedInk}">${safeProject}</text>` +
        `<text x="230" y="43" text-anchor="end" font-family="system-ui,-apple-system,sans-serif" font-size="11" font-weight="500" fill="${mutedInk}">${stepsNum} steps</text>` +
        `<rect x="4" y="${th - 3}" width="${tw - 8}" height="3" rx="1.5" fill="url(#${barId})" opacity="0.62"/>` +
        state +
        `<g transform="translate(${restX} ${th})"><g class="${sweepCls}">` +
        `<path d="M0,0 A${sweepRx},32 0 0,1 ${L},0 Z" fill="url(#${bloomId})"/>` +
        `<rect x="0" y="-3" width="${L}" height="3.2" rx="1.6" fill="url(#${barId})"/>` +
        `<rect x="${Math.round(L * 0.22)}" y="-1.4" width="${Math.round(L * 0.56)}" height="1.2" rx="0.6" fill="url(#spec-h)" opacity="0.94"/>` +
        `</g></g>`

      svg += `<g transform="translate(16 ${sy})">${echoMarkup}</g><g id="sidebar-running-seam-${idx}" transform="translate(266 ${sy})">${seamCardMarkup}</g>`
    }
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
