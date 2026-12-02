// Anime cel-shaded Poké Ball family energy cores (Poké Ball | Master Ball | Great Ball | Ultra Ball | None)
// with Agy-Powertools holographic rotating orbital rings and 4-state reactive animations.

import type { CoreStyle } from '../../types'
import { CRIMSON, CRIMSON_DEEP, dur, EMPTY_PART, ICE, type Part, type SceneContext } from './layout.js'

function ticks(r: number, count: number, length: number, width: number, color: string, opacity: number): string {
  const gap = (2 * Math.PI * r) / count - width
  return `<circle r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${length}" stroke-dasharray="${width} ${gap.toFixed(2)}"/>`
}

function topDome(style: Exclude<CoreStyle, 'none'>): { grad: string; detail: string } {
  switch (style) {
    case 'masterball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%">` +
          `<stop offset="0" stop-color="#a855f7"/>` +
          `<stop offset="0.48" stop-color="#7e22ce"/>` +
          `<stop offset="1" stop-color="#4c1d95"/>` +
          `</linearGradient>`,
        detail:
          // Iconic twin magenta upper orbs + crisp anime 'M' crest
          `<ellipse cx="-44" cy="-42" rx="19" ry="15" transform="rotate(-24 -44 -42)" fill="#ec4899" opacity="0.92"/>` +
          `<ellipse cx="44" cy="-42" rx="19" ry="15" transform="rotate(24 44 -42)" fill="#ec4899" opacity="0.92"/>` +
          `<path d="M-21,-30 L-15,-56 L0,-38 L15,-56 L21,-30" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`,
      }
    case 'greatball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%">` +
          `<stop offset="0" stop-color="#38bdf8"/>` +
          `<stop offset="0.48" stop-color="#2563eb"/>` +
          `<stop offset="1" stop-color="#1e3a8a"/>` +
          `</linearGradient>`,
        detail:
          // Iconic dual crimson speed stripes on Great Ball dome
          `<path d="M-68,-38 L-34,-68 L-20,-54 L-54,-22 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>` +
          `<path d="M68,-38 L34,-68 L20,-54 L54,-22 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>`,
      }
    case 'ultraball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%">` +
          `<stop offset="0" stop-color="#334155"/>` +
          `<stop offset="0.48" stop-color="#1e293b"/>` +
          `<stop offset="1" stop-color="#090d16"/>` +
          `</linearGradient>`,
        detail:
          // Iconic bold golden 'H' arch stripes on Ultra Ball dome
          `<path d="M-54,-8 L-54,-54 Q-44,-66 -32,-70 L-32,-8 Z" fill="#facc15" opacity="0.95"/>` +
          `<path d="M54,-8 L54,-54 Q44,-66 32,-70 L32,-8 Z" fill="#facc15" opacity="0.95"/>` +
          `<rect x="-34" y="-58" width="68" height="14" rx="4" fill="#facc15" opacity="0.95"/>`,
      }
    case 'pokeball':
    default:
      return {
        grad:
          `<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%">` +
          `<stop offset="0" stop-color="#ff6b6b"/>` +
          `<stop offset="0.42" stop-color="${CRIMSON}"/>` +
          `<stop offset="1" stop-color="${CRIMSON_DEEP}"/>` +
          `</linearGradient>`,
        detail: '',
      }
  }
}

export function pokeball(ctx: SceneContext, style: CoreStyle = 'pokeball'): Part {
  if (style === 'none') return EMPTY_PART

  const p = ctx.palette
  const still = ctx.speedScale === 0
  const isWaiting = ctx.mode === 'waiting'
  const isError = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'

  const ringMain = isWaiting ? p.waitMain : isError ? p.errMain : p.beamA
  const ringSub = isWaiting ? p.waitSub : isError ? p.errHot : p.beamB
  const coreLight = isWaiting ? p.waitHot : isError ? p.errHot : p.beamBright
  const coreMid = isWaiting ? p.waitSub : isError ? p.errMain : p.beamA
  const tickColor = p.mode === 'light' ? p.inkDark : ICE

  const dome = topDome(style)

  const defs =
    `<radialGradient id="pb-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${coreLight}" stop-opacity="${isWaiting || isError ? 0.52 : isTool ? 0.48 : 0.36}"/>` +
    `<stop offset="0.45" stop-color="${ringSub}" stop-opacity="${isWaiting || isError ? 0.24 : 0.16}"/>` +
    `<stop offset="1" stop-color="${ringSub}" stop-opacity="0"/>` +
    `</radialGradient>` +
    dome.grad +
    `<linearGradient id="pb-bot" x1="25%" y1="0%" x2="75%" y2="100%">` +
    `<stop offset="0" stop-color="#f8fafc"/>` +
    `<stop offset="0.6" stop-color="#cbd5e1"/>` +
    `<stop offset="1" stop-color="#7c8da6"/>` +
    `</linearGradient>` +
    `<radialGradient id="pb-btn" cx="42%" cy="38%" r="60%">` +
    `<stop offset="0" stop-color="#ffffff"/>` +
    `<stop offset="0.45" stop-color="${coreLight}"/>` +
    `<stop offset="1" stop-color="${coreMid}"/>` +
    `</radialGradient>`

  const spinA = dur(isWaiting ? 42 : isTool ? 12 : isError ? 18 : 26, ctx.speedScale)
  const spinB = dur(isWaiting ? 30 : isTool ? 7.5 : isError ? 11 : 16, ctx.speedScale)
  const spinC = dur(isWaiting ? 20 : isTool ? 4.8 : isError ? 7 : 10, ctx.speedScale)
  const auraDur = dur(isWaiting || isError ? 1.9 : isTool ? 1.6 : 3.8, ctx.speedScale)
  const btnDur = dur(isWaiting || isError ? 1.1 : isTool ? 0.9 : 2.4, ctx.speedScale)

  const bodyAnim = isWaiting
    ? `.pb-body{animation:pb-wobble ${dur(2.8, ctx.speedScale)} ease-in-out infinite}` +
      `.pb-ping-a{animation:pb-ping ${dur(2.4, ctx.speedScale)} ease-out infinite}` +
      `.pb-ping-b{animation:pb-ping ${dur(2.4, ctx.speedScale)} ease-out ${dur(1.2, ctx.speedScale)} infinite}`
    : isError
      ? `.pb-body{animation:pb-shake ${dur(1.4, ctx.speedScale)} ease-in-out infinite}` +
        `.pb-err-a{animation:pb-ping ${dur(1.6, ctx.speedScale)} ease-out infinite}` +
        `.pb-err-b{animation:pb-ping ${dur(1.6, ctx.speedScale)} ease-out ${dur(0.8, ctx.speedScale)} infinite}`
      : `.pb-body{animation:pb-float ${dur(isTool ? 2.6 : 5.2, ctx.speedScale)} ease-in-out infinite}`

  const css = still
    ? ''
    : `@keyframes pb-spin-cw{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes pb-spin-ccw{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}` +
      `@keyframes pb-breathe{0%{opacity:0.55}50%{opacity:1}100%{opacity:0.55}}` +
      `@keyframes pb-float{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-8px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes pb-wobble{0%{transform:rotate(0deg)}14%{transform:rotate(-13deg)}28%{transform:rotate(11deg)}42%{transform:rotate(-7deg)}56%{transform:rotate(4deg)}68%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes pb-shake{0%{transform:translate(0px,0px)}12%{transform:translate(-7px,2px)}24%{transform:translate(7px,-2px)}36%{transform:translate(-5px,-1px)}48%{transform:translate(5px,1px)}60%{transform:translate(0px,0px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes pb-ping{0%{transform:scale(0.65);opacity:0.9}100%{transform:scale(1.65);opacity:0}}` +
      `.pb-ring-a{animation:pb-spin-cw ${spinA} linear infinite}` +
      `.pb-ring-b{animation:pb-spin-ccw ${spinB} linear infinite}` +
      `.pb-ring-c{animation:pb-spin-cw ${spinC} linear infinite}` +
      `.pb-aura{animation:pb-breathe ${auraDur} ease-in-out infinite}` +
      `.pb-btn-glow{animation:pb-breathe ${btnDur} ease-in-out infinite}` +
      bodyAnim

  const ringsSvg =
    `<g class="pb-ring-a">` +
    `<circle r="196" fill="none" stroke="${ringMain}" stroke-opacity="0.22" stroke-width="1.2" stroke-dasharray="72 18 10 18"/>` +
    `<circle r="184" fill="none" stroke="${ringSub}" stroke-opacity="0.58" stroke-width="3" stroke-dasharray="145 144 65 144" stroke-linecap="round"/>` +
    ticks(170, 60, 6, 1.4, tickColor, 0.35) +
    `</g>` +
    `<g class="pb-ring-b">` +
    `<circle r="152" fill="none" stroke="${ringMain}" stroke-opacity="0.72" stroke-width="2.6" stroke-dasharray="110 81 36 81" stroke-linecap="round"/>` +
    `<circle r="142" fill="none" stroke="${tickColor}" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="4 10"/>` +
    `</g>` +
    `<g class="pb-ring-c">` +
    `<circle r="118" fill="none" stroke="${coreLight}" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="58 65 24 65" stroke-linecap="round"/>` +
    `<circle cx="118" cy="0" r="4.5" fill="${coreLight}"/>` +
    `<circle cx="-118" cy="0" r="3.5" fill="${ringSub}"/>` +
    `</g>`

  const pingSvg = isWaiting
    ? `<circle class="pb-ping-a" r="128" fill="none" stroke="${p.waitHot}" stroke-width="2.6"/>` +
      `<circle class="pb-ping-b" r="128" fill="none" stroke="${p.waitSub}" stroke-width="2"/>`
    : isError
      ? `<circle class="pb-err-a" r="124" fill="none" stroke="${p.errHot}" stroke-width="2.8" stroke-dasharray="18 12"/>` +
        `<circle class="pb-err-b" r="124" fill="none" stroke="${p.errMain}" stroke-width="2.2"/>`
      : ''

  const ballSvg =
    `<g class="pb-body">` +
    `<circle r="86" fill="none" stroke="${coreLight}" stroke-opacity="0.45" stroke-width="2.4"/>` +
    `<path d="M-84,0 A84,84 0 0,1 84,0 L-84,0 Z" fill="url(#pb-top)"/>` +
    dome.detail +
    `<path d="M-58,-34 A64,64 0 0,1 -6,-68 A56,56 0 0,0 -46,-26 Z" fill="#ffffff" opacity="0.42"/>` +
    `<ellipse cx="-44" cy="-42" rx="12" ry="6" transform="rotate(-38 -44 -42)" fill="#ffffff" opacity="0.55"/>` +
    `<path d="M-84,0 A84,84 0 0,0 84,0 L-84,0 Z" fill="url(#pb-bot)"/>` +
    `<path d="M-74,28 A78,78 0 0,0 74,28 A84,84 0 0,1 -74,28 Z" fill="#334155" opacity="0.32"/>` +
    `<circle r="84" fill="none" stroke="${p.inkDark}" stroke-width="4.5"/>` +
    `<rect x="-84" y="-8" width="168" height="16" fill="${p.inkDark}"/>` +
    `<line x1="-82" y1="-8" x2="82" y2="-8" stroke="#334155" stroke-width="1"/>` +
    `<circle r="27" fill="${p.inkDark}"/>` +
    `<circle r="21" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>` +
    `<circle class="pb-btn-glow" r="14.5" fill="url(#pb-btn)"/>` +
    `<circle cx="-4" cy="-4" r="3.5" fill="#ffffff" opacity="0.85"/>` +
    `</g>`

  const animated = still
    ? []
    : isWaiting
      ? ['.pb-ring-a', '.pb-ring-b', '.pb-ring-c', '.pb-aura', '.pb-btn-glow', '.pb-body', '.pb-ping-a', '.pb-ping-b']
      : isError
        ? ['.pb-ring-a', '.pb-ring-b', '.pb-ring-c', '.pb-aura', '.pb-btn-glow', '.pb-body', '.pb-err-a', '.pb-err-b']
        : ['.pb-ring-a', '.pb-ring-b', '.pb-ring-c', '.pb-aura', '.pb-btn-glow', '.pb-body']

  return {
    defs,
    css,
    animated,
    still: '.pb-aura{opacity:0.7}.pb-btn-glow{opacity:0.9}',
    svg: `<circle class="pb-aura" r="245" fill="url(#pb-aura)"/>${ringsSvg}${pingSvg}${ballSvg}`,
  }
}
