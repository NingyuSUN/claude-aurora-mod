// Luxury Liquid-Prism Agy-Powertools border light beams + lower composer halo sweep.
// 3-layer optical bloom (ambient wash + silk gradient ribbon + specular white-hot core)
// with crisp L-corner glass specular flares. Zero full-size animated nodes, pure CSS keyframes.

import type { BeamStyle } from '../../types'
import { dur, EMPTY_PART, type Part, type SceneContext } from './layout.js'

function gradientStops(ctx: SceneContext): {
  stopsH: string
  stopsV: string
  specH: string
  specV: string
  halo1: string
  halo2: string
  track: string
} {
  const p = ctx.palette
  if (ctx.mode === 'waiting') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.24" stop-color="${p.waitSub}" stop-opacity="0.88"/>` +
        `<stop offset="0.56" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitMain}" stop-opacity="0.9"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.28" stop-color="${p.waitMain}" stop-opacity="0.9"/>` +
        `<stop offset="0.58" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitSub}" stop-opacity="0.88"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      specH:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.45" stop-color="#ffffff" stop-opacity="0.95"/>` +
        `<stop offset="0.72" stop-color="${p.waitHot}" stop-opacity="0.85"/>` +
        `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
      specV:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.45" stop-color="#ffffff" stop-opacity="0.95"/>` +
        `<stop offset="0.72" stop-color="${p.waitHot}" stop-opacity="0.85"/>` +
        `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
      halo1: p.waitMain,
      halo2: p.waitSub,
      track: p.waitMain,
    }
  }
  if (ctx.mode === 'error') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.28" stop-color="${p.errMain}" stop-opacity="0.92"/>` +
        `<stop offset="0.54" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.3" stop-color="${p.errMain}" stop-opacity="0.92"/>` +
        `<stop offset="0.56" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      specH:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
      specV:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
      halo1: p.errMain,
      halo2: p.errHot,
      track: p.errMain,
    }
  }
  return {
    stopsH:
      `<stop offset="0" stop-color="${p.beamA}" stop-opacity="0"/>` +
      `<stop offset="0.2" stop-color="${p.beamA}" stop-opacity="0.9"/>` +
      `<stop offset="0.48" stop-color="${p.beamB}" stop-opacity="0.95"/>` +
      `<stop offset="0.72" stop-color="${p.beamC}" stop-opacity="0.9"/>` +
      `<stop offset="0.88" stop-color="${p.beamD}" stop-opacity="0.92"/>` +
      `<stop offset="1" stop-color="${p.beamD}" stop-opacity="0"/>`,
    stopsV:
      `<stop offset="0" stop-color="${p.beamB}" stop-opacity="0"/>` +
      `<stop offset="0.24" stop-color="${p.beamC}" stop-opacity="0.88"/>` +
      `<stop offset="0.55" stop-color="${p.beamBright}" stop-opacity="0.95"/>` +
      `<stop offset="0.82" stop-color="${p.beamA}" stop-opacity="0.9"/>` +
      `<stop offset="1" stop-color="${p.beamB}" stop-opacity="0"/>`,
    specH:
      `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
      `<stop offset="0.38" stop-color="${p.beamBright}" stop-opacity="0.8"/>` +
      `<stop offset="0.58" stop-color="#ffffff" stop-opacity="0.96"/>` +
      `<stop offset="0.78" stop-color="${p.beamBright}" stop-opacity="0.7"/>` +
      `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
    specV:
      `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
      `<stop offset="0.4" stop-color="${p.beamBright}" stop-opacity="0.8"/>` +
      `<stop offset="0.58" stop-color="#ffffff" stop-opacity="0.96"/>` +
      `<stop offset="0.78" stop-color="${p.beamBright}" stop-opacity="0.7"/>` +
      `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
    halo1: p.beamA,
    halo2: p.beamB,
    track: p.beamA,
  }
}

export function beams(ctx: SceneContext, style: BeamStyle): Part {
  if (style === 'off') return EMPTY_PART

  const still = ctx.speedScale === 0
  const isLight = ctx.palette.mode === 'light'
  const { stopsH, stopsV, specH, specV, halo1, halo2, track } = gradientStops(ctx)

  const baseCycle =
    ctx.mode === 'error'
      ? 2.2
      : ctx.mode === 'tool'
        ? 3.4
        : ctx.mode === 'waiting'
          ? 4.4
          : style === 'cyber'
            ? 4.8
            : 6.4

  const haloOpacityA = ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.36 : isLight ? 0.18 : 0.24
  const haloOpacityB = ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.3 : isLight ? 0.14 : 0.2

  const defs =
    `<linearGradient id="beam-h" x1="0%" y1="0%" x2="100%" y2="0%">${stopsH}</linearGradient>` +
    `<linearGradient id="beam-v" x1="0%" y1="0%" x2="0%" y2="100%">${stopsV}</linearGradient>` +
    `<linearGradient id="spec-h" x1="0%" y1="0%" x2="100%" y2="0%">${specH}</linearGradient>` +
    `<linearGradient id="spec-v" x1="0%" y1="0%" x2="0%" y2="100%">${specV}</linearGradient>` +
    `<radialGradient id="corner-a" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo1}" stop-opacity="${haloOpacityA}"/>` +
    `<stop offset="0.5" stop-color="${halo2}" stop-opacity="${(haloOpacityA * 0.36).toFixed(2)}"/>` +
    `<stop offset="1" stop-color="${halo2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="corner-b" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo2}" stop-opacity="${haloOpacityB}"/>` +
    `<stop offset="0.5" stop-color="${halo1}" stop-opacity="${(haloOpacityB * 0.36).toFixed(2)}"/>` +
    `<stop offset="1" stop-color="${halo1}" stop-opacity="0"/>` +
    `</radialGradient>`

  const trackOpacity = isLight ? 0.26 : 0.2
  const trackLines =
    `<line x1="20" y1="6" x2="1580" y2="6" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
    `<line x1="1594" y1="20" x2="1594" y2="980" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
    `<line x1="20" y1="994" x2="1580" y2="994" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
    `<line x1="6" y1="20" x2="6" y2="980" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>`

  const cornerFlares =
    `<g stroke="${ctx.palette.beamBright}" stroke-opacity="${isLight ? 0.45 : 0.38}" stroke-width="1.3" fill="none" stroke-linecap="round">` +
    `<path d="M6,34 L6,10 Q6,6 10,6 L34,6"/>` +
    `<path d="M1566,6 L1590,6 Q1594,6 1594,10 L1594,34"/>` +
    `<path d="M1594,966 L1594,990 Q1594,994 1590,994 L1566,994"/>` +
    `<path d="M34,994 L10,994 Q6,994 6,990 L6,966"/>` +
    `</g>`

  const corners =
    `<circle class="b-corner" cx="100" cy="60" r="240" fill="url(#corner-a)"/>` +
    `<circle class="b-corner" cx="1500" cy="80" r="260" fill="url(#corner-b)"/>` +
    `<circle class="b-corner" cx="1490" cy="930" r="250" fill="url(#corner-a)"/>` +
    `<circle class="b-corner" cx="120" cy="930" r="230" fill="url(#corner-b)"/>`

  // Style 1: Minimal — Ultra-refined hairline champagne/platinum sheen + composer whisper
  if (style === 'minimal') {
    const sweepDur = ctx.mode === 'error' ? 2.4 : ctx.mode === 'tool' ? 3.4 : 5.4
    const css = still
      ? ''
      : `@keyframes composer-sweep{0%{transform:translate(-380px,0px);opacity:0}18%{opacity:0.92}82%{opacity:0.92}100%{transform:translate(1100px,0px);opacity:0}}` +
        `@keyframes corner-pulse{0%{opacity:0.32}50%{opacity:0.82}100%{opacity:0.32}}` +
        `.b-sweep{animation:composer-sweep ${dur(sweepDur, ctx.speedScale)} ease-in-out infinite}` +
        `.b-corner{animation:corner-pulse ${dur(ctx.mode === 'waiting' ? 2.4 : 5.5, ctx.speedScale)} ease-in-out infinite}`
    const svg =
      corners +
      trackLines +
      cornerFlares +
      `<g transform="translate(180 946)">` +
      `<rect x="0" y="0" width="960" height="1.5" rx="0.75" fill="${track}" opacity="0.22"/>` +
      `<g class="b-sweep">` +
      `<rect x="0" y="-7" width="380" height="16" rx="8" fill="url(#beam-h)" opacity="0.22"/>` +
      `<rect x="30" y="-1.5" width="320" height="3.5" rx="1.75" fill="url(#beam-h)"/>` +
      `<rect x="105" y="-0.6" width="170" height="1.4" rx="0.7" fill="url(#spec-h)"/>` +
      `</g></g>`
    return {
      defs,
      css,
      animated: still ? [] : ['.b-sweep', '.b-corner'],
      still: '.b-sweep{opacity:0.45}.b-corner{opacity:0.55}',
      svg,
    }
  }

  // Style 2: Pulse — Synchronized opposing dual liquid-prism pulses
  if (style === 'pulse') {
    const pulseDur = ctx.mode === 'error' ? 2.0 : ctx.mode === 'tool' ? 2.6 : 4.2
    const css = still
      ? ''
      : `@keyframes pulse-lr{0%{transform:translate(-480px,0px);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translate(1620px,0px);opacity:0}}` +
        `@keyframes pulse-rl{0%{transform:translate(1620px,0px);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translate(-480px,0px);opacity:0}}` +
        `@keyframes corner-pulse{0%{opacity:0.38}50%{opacity:0.95}100%{opacity:0.38}}` +
        `.b-top{animation:pulse-lr ${dur(pulseDur, ctx.speedScale)} ease-in-out infinite}` +
        `.b-bottom{animation:pulse-rl ${dur(pulseDur, ctx.speedScale)} ease-in-out infinite}` +
        `.b-corner{animation:corner-pulse ${dur(pulseDur, ctx.speedScale)} ease-in-out infinite}`
    const svg =
      corners +
      trackLines +
      cornerFlares +
      `<g class="b-top">` +
      `<rect x="0" y="0" width="520" height="16" rx="8" fill="url(#beam-h)" opacity="0.24"/>` +
      `<rect x="30" y="3.5" width="460" height="4.5" rx="2.25" fill="url(#beam-h)"/>` +
      `<rect x="130" y="5" width="240" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
      `</g>` +
      `<g class="b-bottom">` +
      `<rect x="0" y="984" width="520" height="16" rx="8" fill="url(#beam-h)" opacity="0.24"/>` +
      `<rect x="30" y="991.5" width="460" height="4.5" rx="2.25" fill="url(#beam-h)"/>` +
      `<rect x="130" y="993" width="240" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
      `</g>`
    return {
      defs,
      css,
      animated: still ? [] : ['.b-top', '.b-bottom', '.b-corner'],
      still: '.b-top,.b-bottom{opacity:0.5}.b-corner{opacity:0.65}',
      svg,
    }
  }

  // Style 3 & 4: Aurora (3-layer Liquid Prism Clockwise Flow) & Cyber (Precision HUD Corner Brackets)
  const q1 = ((baseCycle * 0.25) / (ctx.speedScale || 1)).toFixed(2)
  const q2 = ((baseCycle * 0.5) / (ctx.speedScale || 1)).toFixed(2)
  const q3 = ((baseCycle * 0.75) / (ctx.speedScale || 1)).toFixed(2)
  const sweepDur = ctx.mode === 'error' ? 2.2 : ctx.mode === 'tool' ? 3.0 : style === 'cyber' ? 3.8 : 5.2

  const css = still
    ? ''
    : `@keyframes flow-top{0%{transform:translate(-560px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(1640px,0px);opacity:0}}` +
      `@keyframes flow-right{0%{transform:translate(0px,-420px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,1040px);opacity:0}}` +
      `@keyframes flow-bottom{0%{transform:translate(1640px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(-560px,0px);opacity:0}}` +
      `@keyframes flow-left{0%{transform:translate(0px,1040px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,-420px);opacity:0}}` +
      `@keyframes composer-sweep{0%{transform:translate(-420px,0px);opacity:0}20%{opacity:${ctx.mode === 'waiting' ? 0.96 : 0.88}}80%{opacity:${ctx.mode === 'waiting' ? 0.96 : 0.88}}100%{transform:translate(1120px,0px);opacity:0}}` +
      `@keyframes corner-pulse{0%{opacity:0.4}50%{opacity:0.92}100%{opacity:0.4}}` +
      `.b-top{animation:flow-top ${dur(baseCycle, ctx.speedScale)} linear infinite}` +
      `.b-right{animation:flow-right ${dur(baseCycle, ctx.speedScale)} linear ${q1}s infinite}` +
      `.b-bottom{animation:flow-bottom ${dur(baseCycle, ctx.speedScale)} linear ${q2}s infinite}` +
      `.b-left{animation:flow-left ${dur(baseCycle, ctx.speedScale)} linear ${q3}s infinite}` +
      `.b-sweep{animation:composer-sweep ${dur(sweepDur, ctx.speedScale)} ease-in-out infinite}` +
      `.b-corner{animation:corner-pulse ${dur(ctx.mode === 'waiting' || ctx.mode === 'error' ? 2.0 : 4.8, ctx.speedScale)} ease-in-out infinite}`

  const cyberBrackets =
    style === 'cyber'
      ? `<g stroke="${track}" stroke-opacity="0.62" stroke-width="2" fill="none">` +
        `<path d="M16,58 L16,16 L58,16"/><path d="M1542,16 L1584,16 L1584,58"/>` +
        `<path d="M1584,942 L1584,984 L1542,984"/><path d="M58,984 L16,984 L16,942"/>` +
        `</g>`
      : cornerFlares

  const svg =
    corners +
    trackLines +
    cyberBrackets +
    `<g class="b-top">` +
    `<rect x="0" y="0" width="560" height="16" rx="8" fill="url(#beam-h)" opacity="0.22"/>` +
    `<rect x="28" y="3.5" width="504" height="4.5" rx="2.25" fill="url(#beam-h)"/>` +
    `<rect x="140" y="5" width="260" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
    `</g>` +
    `<g class="b-right">` +
    `<rect x="1584" y="0" width="16" height="420" rx="8" fill="url(#beam-v)" opacity="0.22"/>` +
    `<rect x="1591.5" y="20" width="4.5" height="380" rx="2.25" fill="url(#beam-v)"/>` +
    `<rect x="1593" y="100" width="1.6" height="210" rx="0.8" fill="url(#spec-v)"/>` +
    `</g>` +
    `<g class="b-bottom">` +
    `<rect x="0" y="984" width="560" height="16" rx="8" fill="url(#beam-h)" opacity="0.22"/>` +
    `<rect x="28" y="991.5" width="504" height="4.5" rx="2.25" fill="url(#beam-h)"/>` +
    `<rect x="140" y="993" width="260" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
    `</g>` +
    `<g class="b-left">` +
    `<rect x="0" y="0" width="16" height="420" rx="8" fill="url(#beam-v)" opacity="0.22"/>` +
    `<rect x="4" y="20" width="4.5" height="380" rx="2.25" fill="url(#beam-v)"/>` +
    `<rect x="5.4" y="100" width="1.6" height="210" rx="0.8" fill="url(#spec-v)"/>` +
    `</g>` +
    `<g transform="translate(180 946)">` +
    `<rect x="0" y="0" width="960" height="1.5" rx="0.75" fill="${track}" opacity="0.18"/>` +
    `<g class="b-sweep">` +
    `<rect x="0" y="-7" width="380" height="16" rx="8" fill="url(#beam-h)" opacity="0.24"/>` +
    `<rect x="34" y="-1.5" width="312" height="3.8" rx="1.9" fill="url(#beam-h)"/>` +
    `<rect x="110" y="-0.5" width="160" height="1.4" rx="0.7" fill="url(#spec-h)"/>` +
    `</g></g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.b-top', '.b-right', '.b-bottom', '.b-left', '.b-sweep', '.b-corner'],
    still: '.b-top,.b-right,.b-bottom,.b-left,.b-sweep{opacity:0.45}.b-corner{opacity:0.6}',
    svg,
  }
}
