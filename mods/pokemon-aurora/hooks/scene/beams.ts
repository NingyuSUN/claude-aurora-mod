// Agy-Powertools inspired flowing border light beams + lower composer sweep glow.
// Supports 5 styles (aurora | pulse | cyber | minimal | off) and 4 reactive states
// (working | tool | waiting | error) using slim perimeter rails and pure translate/opacity keyframes.

import type { BeamStyle } from '../../types'
import { dur, EMPTY_PART, type Part, type SceneContext } from './layout.js'

function gradientStops(ctx: SceneContext): { stopsH: string; stopsV: string; halo1: string; halo2: string; track: string } {
  const p = ctx.palette
  if (ctx.mode === 'waiting') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.25" stop-color="${p.waitSub}" stop-opacity="0.9"/>` +
        `<stop offset="0.52" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.78" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.3" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="0.55" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.waitSub}" stop-opacity="0.9"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      halo1: p.waitMain,
      halo2: p.waitSub,
      track: p.waitMain,
    }
  }
  if (ctx.mode === 'error') {
    return {
      stopsH:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.25" stop-color="${p.errMain}" stop-opacity="0.95"/>` +
        `<stop offset="0.5" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.75" stop-color="${p.errMain}" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.3" stop-color="${p.errMain}" stop-opacity="0.92"/>` +
        `<stop offset="0.55" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.9"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      halo1: p.errMain,
      halo2: p.errHot,
      track: p.errMain,
    }
  }
  const boost = ctx.mode === 'tool' ? 1 : 0.94
  return {
    stopsH:
      `<stop offset="0" stop-color="${p.beamA}" stop-opacity="0"/>` +
      `<stop offset="0.18" stop-color="${p.beamBright}" stop-opacity="${boost}"/>` +
      `<stop offset="0.45" stop-color="${p.beamB}" stop-opacity="${boost}"/>` +
      `<stop offset="0.72" stop-color="${p.beamC}" stop-opacity="0.88"/>` +
      `<stop offset="0.88" stop-color="${p.beamD}" stop-opacity="${boost}"/>` +
      `<stop offset="1" stop-color="${p.beamD}" stop-opacity="0"/>`,
    stopsV:
      `<stop offset="0" stop-color="${p.beamB}" stop-opacity="0"/>` +
      `<stop offset="0.22" stop-color="${p.beamD}" stop-opacity="0.9"/>` +
      `<stop offset="0.55" stop-color="${p.beamBright}" stop-opacity="${boost}"/>` +
      `<stop offset="0.82" stop-color="${p.beamB}" stop-opacity="0.9"/>` +
      `<stop offset="1" stop-color="${p.beamC}" stop-opacity="0"/>`,
    halo1: p.beamA,
    halo2: p.beamB,
    track: ctx.mode === 'tool' ? p.beamBright : p.beamA,
  }
}

export function beams(ctx: SceneContext, style: BeamStyle = 'aurora'): Part {
  if (style === 'off') return EMPTY_PART

  const { stopsH, stopsV, halo1, halo2, track } = gradientStops(ctx)
  const still = ctx.speedScale === 0
  const isLight = ctx.palette.mode === 'light'
  const haloBoost = ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.44 : ctx.mode === 'tool' ? 0.42 : isLight ? 0.24 : 0.34

  const defs =
    `<linearGradient id="beam-h" x1="0%" y1="0%" x2="100%" y2="0%">${stopsH}</linearGradient>` +
    `<linearGradient id="beam-v" x1="0%" y1="0%" x2="0%" y2="100%">${stopsV}</linearGradient>` +
    `<radialGradient id="corner-a" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo1}" stop-opacity="${haloBoost}"/>` +
    `<stop offset="0.55" stop-color="${halo2}" stop-opacity="${(haloBoost * 0.42).toFixed(2)}"/>` +
    `<stop offset="1" stop-color="${halo2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="corner-b" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo2}" stop-opacity="${(haloBoost * 0.9).toFixed(2)}"/>` +
    `<stop offset="0.55" stop-color="${halo1}" stop-opacity="${(haloBoost * 0.38).toFixed(2)}"/>` +
    `<stop offset="1" stop-color="${halo1}" stop-opacity="0"/>` +
    `</radialGradient>`

  const baseCycle =
    ctx.mode === 'error'
      ? 2.8
      : ctx.mode === 'waiting'
        ? 4.2
        : ctx.mode === 'tool'
          ? 4.0
          : style === 'cyber'
            ? 4.4
            : style === 'minimal'
              ? 9.2
              : 6.4

  const cycleSec = Math.max(0.8, baseCycle * (ctx.speedScale > 0 ? ctx.speedScale : 1))
  const q1 = (cycleSec * 0.25).toFixed(2)
  const q2 = (cycleSec * 0.5).toFixed(2)
  const q3 = (cycleSec * 0.75).toFixed(2)

  // Static slim perimeter hairline rails (4 separate lines, never a full-size rect)
  const trackOpacity = style === 'minimal' ? 0.16 : style === 'cyber' ? 0.32 : 0.22
  const trackSvg =
    `<line x1="22" y1="7" x2="1578" y2="7" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1.5"/>` +
    `<line x1="1593" y1="22" x2="1593" y2="978" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1.5"/>` +
    `<line x1="22" y1="993" x2="1578" y2="993" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1.5"/>` +
    `<line x1="7" y1="22" x2="7" y2="978" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1.5"/>`

  if (style === 'minimal') {
    const css = still
      ? ''
      : `@keyframes composer-sweep{0%{transform:translate(-360px,0px);opacity:0}25%{opacity:0.65}75%{opacity:0.65}100%{transform:translate(1080px,0px);opacity:0}}` +
        `@keyframes corner-pulse{0%{opacity:0.32}50%{opacity:0.72}100%{opacity:0.32}}` +
        `.b-sweep{animation:composer-sweep ${dur(ctx.mode === 'working' ? 6.8 : 3.8, ctx.speedScale)} ease-in-out infinite}` +
        `.b-corner{animation:corner-pulse ${dur(ctx.mode === 'working' ? 6.2 : 2.6, ctx.speedScale)} ease-in-out infinite}`

    const svg =
      `<circle class="b-corner" cx="120" cy="80" r="190" fill="url(#corner-a)"/>` +
      `<circle class="b-corner" cx="1480" cy="910" r="210" fill="url(#corner-b)"/>` +
      trackSvg +
      `<g transform="translate(180 946)">` +
      `<rect x="0" y="0" width="960" height="1.5" rx="0.75" fill="${track}" opacity="0.16"/>` +
      `<g class="b-sweep">` +
      `<rect x="0" y="-4" width="320" height="9" rx="4.5" fill="url(#beam-h)" opacity="0.22"/>` +
      `<rect x="40" y="-1" width="240" height="2.6" rx="1.3" fill="url(#beam-h)"/>` +
      `</g></g>`

    return {
      defs,
      css,
      animated: still ? [] : ['.b-sweep', '.b-corner'],
      still: '.b-sweep{opacity:0.4}.b-corner{opacity:0.5}',
      svg,
    }
  }

  // Aurora, Pulse, and Cyber beam styles share the 4 perimeter rails + composer sweep with distinct geometry
  const sweepDur = dur(ctx.mode === 'working' ? (style === 'cyber' ? 3.8 : 5.2) : 3.2, ctx.speedScale)
  const cornerDur = dur(ctx.mode === 'working' ? 4.8 : 2.0, ctx.speedScale)
  const beamW = style === 'cyber' ? 380 : style === 'pulse' ? 620 : 520
  const beamH = style === 'cyber' ? 280 : style === 'pulse' ? 440 : 380
  const coreThick = style === 'cyber' ? 3.2 : style === 'pulse' ? 5.2 : 4.5
  const auraThick = style === 'cyber' ? 9 : style === 'pulse' ? 16 : 12

  const css = still
    ? ''
    : `@keyframes flow-top{0%{transform:translate(-${beamW}px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(1640px,0px);opacity:0}}` +
      `@keyframes flow-right{0%{transform:translate(0px,-${beamH}px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,1040px);opacity:0}}` +
      `@keyframes flow-bottom{0%{transform:translate(1640px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(-${beamW}px,0px);opacity:0}}` +
      `@keyframes flow-left{0%{transform:translate(0px,1040px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,-${beamH}px);opacity:0}}` +
      `@keyframes composer-sweep{0%{transform:translate(-420px,0px);opacity:0}20%{opacity:${ctx.mode === 'working' ? 0.85 : 0.96}}80%{opacity:${ctx.mode === 'working' ? 0.85 : 0.96}}100%{transform:translate(1120px,0px);opacity:0}}` +
      `@keyframes corner-pulse{0%{opacity:0.45}50%{opacity:0.95}100%{opacity:0.45}}` +
      `.b-top{animation:flow-top ${cycleSec.toFixed(2)}s linear infinite}` +
      `.b-right{animation:flow-right ${cycleSec.toFixed(2)}s linear ${style === 'pulse' ? '0s' : `${q1}s`} infinite}` +
      `.b-bottom{animation:flow-bottom ${cycleSec.toFixed(2)}s linear ${style === 'pulse' ? '0s' : `${q2}s`} infinite}` +
      `.b-left{animation:flow-left ${cycleSec.toFixed(2)}s linear ${style === 'pulse' ? `${q2}s` : `${q3}s`} infinite}` +
      `.b-sweep{animation:composer-sweep ${sweepDur} ease-in-out infinite}` +
      `.b-corner{animation:corner-pulse ${cornerDur} ease-in-out infinite}`

  const cyberBrackets =
    style === 'cyber'
      ? `<g stroke="${track}" stroke-opacity="0.62" stroke-width="2.2" fill="none" stroke-linecap="square">` +
        `<path d="M16,58 L16,16 L58,16"/>` +
        `<path d="M1542,16 L1584,16 L1584,58"/>` +
        `<path d="M1584,942 L1584,984 L1542,984"/>` +
        `<path d="M58,984 L16,984 L16,942"/>` +
        `</g>`
      : ''

  const pulseSideGlow =
    style === 'pulse'
      ? `<rect class="b-corner" x="2" y="280" width="8" height="440" rx="4" fill="url(#beam-v)" opacity="0.55"/>` +
        `<rect class="b-corner" x="1590" y="280" width="8" height="440" rx="4" fill="url(#beam-v)" opacity="0.55"/>`
      : ''

  const svg =
    `<circle class="b-corner" cx="110" cy="70" r="240" fill="url(#corner-a)"/>` +
    `<circle class="b-corner" cx="1490" cy="90" r="260" fill="url(#corner-b)"/>` +
    `<circle class="b-corner" cx="1480" cy="920" r="250" fill="url(#corner-a)"/>` +
    `<circle class="b-corner" cx="130" cy="920" r="230" fill="url(#corner-b)"/>` +
    trackSvg +
    cyberBrackets +
    pulseSideGlow +
    `<g class="b-top">` +
    `<rect x="0" y="2" width="${beamW}" height="${auraThick}" rx="${auraThick / 2}" fill="url(#beam-h)" opacity="0.35"/>` +
    `<rect x="30" y="5" width="${beamW - 60}" height="${coreThick}" rx="${coreThick / 2}" fill="url(#beam-h)"/>` +
    `</g>` +
    `<g class="b-right">` +
    `<rect x="${1598 - auraThick}" y="0" width="${auraThick}" height="${beamH}" rx="${auraThick / 2}" fill="url(#beam-v)" opacity="0.35"/>` +
    `<rect x="${1595 - coreThick}" y="20" width="${coreThick}" height="${beamH - 40}" rx="${coreThick / 2}" fill="url(#beam-v)"/>` +
    `</g>` +
    `<g class="b-bottom">` +
    `<rect x="0" y="${998 - auraThick}" width="${beamW}" height="${auraThick}" rx="${auraThick / 2}" fill="url(#beam-h)" opacity="0.35"/>` +
    `<rect x="30" y="${995 - coreThick}" width="${beamW - 60}" height="${coreThick}" rx="${coreThick / 2}" fill="url(#beam-h)"/>` +
    `</g>` +
    `<g class="b-left">` +
    `<rect x="2" y="0" width="${auraThick}" height="${beamH}" rx="${auraThick / 2}" fill="url(#beam-v)" opacity="0.35"/>` +
    `<rect x="5" y="20" width="${coreThick}" height="${beamH - 40}" rx="${coreThick / 2}" fill="url(#beam-v)"/>` +
    `</g>` +
    `<g transform="translate(180 946)">` +
    `<rect x="0" y="0" width="960" height="2" rx="1" fill="${track}" opacity="0.16"/>` +
    `<g class="b-sweep">` +
    `<rect x="0" y="-6" width="360" height="14" rx="7" fill="url(#beam-h)" opacity="0.28"/>` +
    `<rect x="35" y="-1.5" width="290" height="4" rx="2" fill="url(#beam-h)"/>` +
    `</g></g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.b-top', '.b-right', '.b-bottom', '.b-left', '.b-sweep', '.b-corner'],
    still: '.b-top,.b-right,.b-bottom,.b-left,.b-sweep{opacity:0.45}.b-corner{opacity:0.65}',
    svg,
  }
}
