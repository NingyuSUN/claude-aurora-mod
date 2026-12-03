// High-craft glass-lacquered anime Poké Ball energy cores (Poké Ball | Master Ball | Great Ball | Ultra Ball | None)
// framed by precision celestial astrolabe rings, orbiting diamond stars, and 4-state reactive animations.

import type { CoreStyle } from '../../types'
import { dur, EMPTY_PART, fourPointStar, ICE, type Part, type SceneContext } from './layout.js'

function ticks(r: number, count: number, length: number, width: number, color: string, opacity: number): string {
  const gap = (2 * Math.PI * r) / count - width
  return `<circle r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${length}" stroke-dasharray="${width} ${gap.toFixed(2)}"/>`
}

function topDome(style: Exclude<CoreStyle, 'none'>): { grad: string; detail: string } {
  switch (style) {
    case 'masterball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="18%" y1="0%" x2="82%" y2="100%">` +
          `<stop offset="0" stop-color="#c084fc"/>` +
          `<stop offset="0.42" stop-color="#7c3aed"/>` +
          `<stop offset="0.88" stop-color="#4c1d95"/>` +
          `<stop offset="1" stop-color="#3b0764"/>` +
          `</linearGradient>`,
        detail:
          `<ellipse cx="-44" cy="-42" rx="18" ry="13.5" transform="rotate(-24 -44 -42)" fill="#ec4899" opacity="0.9"/>` +
          `<ellipse cx="44" cy="-42" rx="18" ry="13.5" transform="rotate(24 44 -42)" fill="#ec4899" opacity="0.9"/>` +
          `<path d="M-15,-22 L-11,-50 L0,-34 L11,-50 L15,-22" fill="none" stroke="#ffffff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`,
      }
    case 'greatball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="18%" y1="0%" x2="82%" y2="100%">` +
          `<stop offset="0" stop-color="#60a5fa"/>` +
          `<stop offset="0.45" stop-color="#2563eb"/>` +
          `<stop offset="1" stop-color="#1e3a8a"/>` +
          `</linearGradient>`,
        detail:
          `<path d="M-66,-28 L-30,-56 L-21,-45 L-57,-17 Z" fill="#f43f5e" opacity="0.94"/>` +
          `<path d="M66,-28 L30,-56 L21,-45 L57,-17 Z" fill="#f43f5e" opacity="0.94"/>`,
      }
    case 'ultraball':
      return {
        grad:
          `<linearGradient id="pb-top" x1="18%" y1="0%" x2="82%" y2="100%">` +
          `<stop offset="0" stop-color="#3f4a5e"/>` +
          `<stop offset="0.48" stop-color="#1e2433"/>` +
          `<stop offset="1" stop-color="#0b0f1a"/>` +
          `</linearGradient>`,
        detail:
          `<path d="M-24,-78 L-24,-40 Q-24,-22 0,-22 Q24,-22 24,-40 L24,-78 L12,-81 L12,-41 Q12,-32 0,-32 Q-12,-32 -12,-41 L-12,-81 Z" fill="#f6c851" opacity="0.96"/>`,
      }
    default:
      return {
        grad:
          `<linearGradient id="pb-top" x1="18%" y1="0%" x2="82%" y2="100%">` +
          `<stop offset="0" stop-color="#fb7185"/>` +
          `<stop offset="0.38" stop-color="#e11d48"/>` +
          `<stop offset="0.85" stop-color="#9f1239"/>` +
          `<stop offset="1" stop-color="#7f1d1d"/>` +
          `</linearGradient>`,
        detail: '',
      }
  }
}

export function pokeball(ctx: SceneContext, style: CoreStyle): Part {
  if (style === 'none') return EMPTY_PART

  const p = ctx.palette
  const isWait = ctx.mode === 'waiting'
  const isErr = ctx.mode === 'error'
  const isTool = ctx.mode === 'tool'
  const still = ctx.speedScale === 0

  const ringMain = isWait ? p.waitMain : isErr ? p.errMain : p.beamA
  const ringSub = isWait ? p.waitSub : isErr ? p.errHot : p.beamB
  const coreLight = isWait ? p.waitHot : isErr ? p.errHot : p.beamBright
  const coreMid = isWait ? p.waitSub : isErr ? p.errMain : p.beamA
  const dome = topDome(style)
  const tickColor = p.mode === 'light' ? p.inkDark : ICE

  const defs =
    `<radialGradient id="pb-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${coreLight}" stop-opacity="${isWait || isErr ? 0.46 : p.mode === 'light' ? 0.24 : 0.3}"/>` +
    `<stop offset="0.42" stop-color="${ringSub}" stop-opacity="${isWait || isErr ? 0.2 : p.mode === 'light' ? 0.12 : 0.14}"/>` +
    `<stop offset="1" stop-color="${ringSub}" stop-opacity="0"/>` +
    `</radialGradient>` +
    dome.grad +
    `<linearGradient id="pb-bot" x1="22%" y1="0%" x2="78%" y2="100%">` +
    `<stop offset="0" stop-color="#ffffff"/>` +
    `<stop offset="0.52" stop-color="#dce4f0"/>` +
    `<stop offset="0.88" stop-color="#94a3b8"/>` +
    `<stop offset="1" stop-color="#64748b"/>` +
    `</linearGradient>` +
    `<radialGradient id="pb-btn" cx="40%" cy="35%" r="65%">` +
    `<stop offset="0" stop-color="#ffffff"/>` +
    `<stop offset="0.42" stop-color="${coreLight}"/>` +
    `<stop offset="1" stop-color="${coreMid}"/>` +
    `</radialGradient>`

  const spinA = isTool ? 13 : isWait ? 42 : isErr ? 18 : 28
  const spinB = isTool ? 8 : isWait ? 30 : isErr ? 11 : 17
  const spinC = isTool ? 5 : isWait ? 20 : isErr ? 7 : 11

  let css = ''
  const animated: string[] = []
  if (!still) {
    css +=
      `@keyframes pb-spin-cw{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` +
      `@keyframes pb-spin-ccw{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}` +
      `@keyframes pb-breathe{0%{opacity:0.58}50%{opacity:1}100%{opacity:0.58}}` +
      `@keyframes pb-float{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-7px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes pb-wobble{0%{transform:rotate(0deg)}14%{transform:rotate(-12deg)}28%{transform:rotate(10deg)}42%{transform:rotate(-6deg)}56%{transform:rotate(3deg)}68%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes pb-shake{0%{transform:translate(0px,0px)}20%{transform:translate(-5px,1px)}40%{transform:translate(5px,-1px)}60%{transform:translate(-4px,0px)}80%{transform:translate(4px,0px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes pb-ping{0%{transform:scale(0.68);opacity:0.88}100%{transform:scale(1.68);opacity:0}}` +
      `.pb-ring-a{animation:pb-spin-cw ${dur(spinA, ctx.speedScale)} linear infinite}` +
      `.pb-ring-b{animation:pb-spin-ccw ${dur(spinB, ctx.speedScale)} linear infinite}` +
      `.pb-ring-c{animation:pb-spin-cw ${dur(spinC, ctx.speedScale)} linear infinite}` +
      `.pb-aura{animation:pb-breathe ${dur(isWait || isErr ? 1.8 : isTool ? 1.6 : 4.0, ctx.speedScale)} ease-in-out infinite}` +
      `.pb-btn-glow{animation:pb-breathe ${dur(isWait || isErr ? 1.1 : isTool ? 1.0 : 2.6, ctx.speedScale)} ease-in-out infinite}`

    animated.push('.pb-ring-a', '.pb-ring-b', '.pb-ring-c', '.pb-aura', '.pb-btn-glow', '.pb-body')

    if (isWait) {
      css +=
        `.pb-body{animation:pb-wobble ${dur(2.8, ctx.speedScale)} ease-in-out infinite}` +
        `.pb-ping-a{animation:pb-ping ${dur(2.4, ctx.speedScale)} ease-out infinite}` +
        `.pb-ping-b{animation:pb-ping ${dur(2.4, ctx.speedScale)} ease-out 1.2s infinite}`
      animated.push('.pb-ping-a', '.pb-ping-b')
    } else if (isErr) {
      css +=
        `.pb-body{animation:pb-shake ${dur(0.7, ctx.speedScale)} ease-in-out infinite}` +
        `.pb-err-a{animation:pb-ping ${dur(1.5, ctx.speedScale)} ease-out infinite}`
      animated.push('.pb-err-a')
    } else {
      css += `.pb-body{animation:pb-float ${dur(isTool ? 2.6 : 5.4, ctx.speedScale)} ease-in-out infinite}`
    }
  }

  // Precision celestial astrolabe orbital rings + orbiting diamond stars
  const ringsSvg =
    `<g class="pb-ring-a">` +
    `<circle r="212" fill="none" stroke="${ringMain}" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="88 24 8 24"/>` +
    `<circle r="194" fill="none" stroke="${ringSub}" stroke-opacity="${isTool ? 0.72 : 0.48}" stroke-width="2.2" stroke-dasharray="155 150 54 150" stroke-linecap="round"/>` +
    ticks(178, 72, 4.5, 1.1, tickColor, p.mode === 'light' ? 0.22 : 0.28) +
    `<g transform="translate(0 -194)"><path d="${fourPointStar(6.5, 2)}" fill="${coreLight}" opacity="0.88"/></g>` +
    `<g transform="translate(0 194)"><path d="${fourPointStar(4.8, 1.5)}" fill="${ringSub}" opacity="0.72"/></g>` +
    `</g>` +
    `<g class="pb-ring-b">` +
    `<circle r="154" fill="none" stroke="${ringMain}" stroke-opacity="${isTool ? 0.85 : 0.62}" stroke-width="2.2" stroke-dasharray="116 88 32 88" stroke-linecap="round"/>` +
    `<circle r="144" fill="none" stroke="${tickColor}" stroke-opacity="0.2" stroke-width="0.9" stroke-dasharray="3 11"/>` +
    `<circle cx="154" cy="0" r="3.2" fill="${coreLight}"/>` +
    `<circle cx="-154" cy="0" r="2.6" fill="${ringSub}"/>` +
    `</g>` +
    `<g class="pb-ring-c">` +
    `<circle r="118" fill="none" stroke="${coreLight}" stroke-opacity="0.48" stroke-width="1.6" stroke-dasharray="62 66 22 66" stroke-linecap="round"/>` +
    `<circle cx="0" cy="-118" r="3.4" fill="#ffffff" opacity="0.9"/>` +
    `</g>`

  const pingSvg = isWait
    ? `<circle class="pb-ping-a" r="126" fill="none" stroke="${p.waitHot}" stroke-width="2.4"/>` +
      `<circle class="pb-ping-b" r="126" fill="none" stroke="${p.waitSub}" stroke-width="1.8"/>`
    : isErr
      ? `<circle class="pb-err-a" r="126" fill="none" stroke="${p.errMain}" stroke-width="2.8"/>`
      : ''

  // Glass-lacquered anime Poké Ball with metallic bevels and specular rim sheen
  const ballSvg =
    `<g class="pb-body">` +
    `<circle r="86" fill="none" stroke="${coreLight}" stroke-opacity="0.42" stroke-width="2"/>` +
    `<path d="M-84,0 A84,84 0 0,1 84,0 L-84,0 Z" fill="url(#pb-top)"/>` +
    dome.detail +
    // Translucent curved glass specular highlight across top-left dome
    `<path d="M-64,-24 A68,68 0 0,1 -4,-70 A58,58 0 0,0 -50,-18 Z" fill="#ffffff" opacity="0.34"/>` +
    `<ellipse cx="-44" cy="-44" rx="13" ry="5.5" transform="rotate(-38 -44 -44)" fill="#ffffff" opacity="0.58"/>` +
    // Lower pearlescent hemisphere + soft cel-shadow crescent
    `<path d="M-84,0 A84,84 0 0,0 84,0 L-84,0 Z" fill="url(#pb-bot)"/>` +
    `<path d="M-74,26 A78,78 0 0,0 74,26 A84,84 0 0,1 -74,26 Z" fill="#334155" opacity="0.28"/>` +
    // Crisp dark ink contour + subtle inner metallic rim
    `<circle r="84" fill="none" stroke="${p.inkDark}" stroke-width="4.2"/>` +
    `<circle r="80.5" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>` +
    // Titanium recessed equatorial belt
    `<rect x="-84" y="-7.5" width="168" height="15" fill="${p.inkDark}"/>` +
    `<line x1="-81" y1="-7.5" x2="81" y2="-7.5" stroke="#334155" stroke-width="1"/>` +
    `<line x1="-81" y1="7.5" x2="81" y2="7.5" stroke="#475569" stroke-opacity="0.55" stroke-width="0.9"/>` +
    // Center core housing + luminous crystal button with subtle lens flare
    `<circle r="27" fill="${p.inkDark}"/>` +
    `<circle r="21.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.4"/>` +
    `<circle class="pb-btn-glow" r="14.5" fill="url(#pb-btn)"/>` +
    `<circle cx="-4" cy="-4" r="3.4" fill="#ffffff" opacity="0.9"/>` +
    `<path d="M0,-21 L1.6,-3 L19,0 L1.6,3 L0,21 L-1.6,3 L-19,0 L-1.6,-3 Z" fill="#ffffff" opacity="0.32"/>` +
    `</g>`

  return {
    defs,
    css,
    animated,
    still: '.pb-aura{opacity:0.7}.pb-btn-glow{opacity:0.9}',
    svg: `<circle class="pb-aura" r="260" fill="url(#pb-aura)"/>${ringsSvg}${pingSvg}${ballSvg}`,
  }
}
