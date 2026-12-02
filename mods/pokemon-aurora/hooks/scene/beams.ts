// Targeted Agy-Powertools Style Glow Engine with Selectable Glow Zones:
// - composer-tasks (default): ONLY the active dialog/composer box + left running-task slots glow
// - composer: ONLY the dialog/composer box glows while running
// - tasks: ONLY running task / active subagent slots glow
// - frame: full-window perimeter border beam
// - all: composer + running tasks + full-window frame
// - off: zero border beams
// Supports 7 distinct aesthetic beam engines: liquid (Apple), industrial (Braun/TE),
// pixel (8-bit stepped blocks), aurora, pulse, cyber, minimal.

import type { BeamStyle, GlowZone } from '../../types'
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
        `<stop offset="0.24" stop-color="${p.waitSub}" stop-opacity="0.9"/>` +
        `<stop offset="0.55" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.waitSub}" stop-opacity="0"/>` +
        `<stop offset="0.28" stop-color="${p.waitMain}" stop-opacity="0.92"/>` +
        `<stop offset="0.56" stop-color="${p.waitHot}" stop-opacity="1"/>` +
        `<stop offset="0.82" stop-color="${p.waitSub}" stop-opacity="0.9"/>` +
        `<stop offset="1" stop-color="${p.waitSub}" stop-opacity="0"/>`,
      specH:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>`,
      specV:
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.95"/>` +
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
        `<stop offset="0.28" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
        `<stop offset="0.54" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
        `<stop offset="1" stop-color="${p.errMain}" stop-opacity="0"/>`,
      stopsV:
        `<stop offset="0" stop-color="${p.errMain}" stop-opacity="0"/>` +
        `<stop offset="0.3" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
        `<stop offset="0.56" stop-color="${p.errHot}" stop-opacity="1"/>` +
        `<stop offset="0.8" stop-color="${p.errMain}" stop-opacity="0.94"/>` +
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
      `<stop offset="0.2" stop-color="${p.beamA}" stop-opacity="0.92"/>` +
      `<stop offset="0.48" stop-color="${p.beamB}" stop-opacity="0.96"/>` +
      `<stop offset="0.72" stop-color="${p.beamC}" stop-opacity="0.92"/>` +
      `<stop offset="0.88" stop-color="${p.beamD}" stop-opacity="0.92"/>` +
      `<stop offset="1" stop-color="${p.beamD}" stop-opacity="0"/>`,
    stopsV:
      `<stop offset="0" stop-color="${p.beamB}" stop-opacity="0"/>` +
      `<stop offset="0.24" stop-color="${p.beamC}" stop-opacity="0.9"/>` +
      `<stop offset="0.55" stop-color="${p.beamBright}" stop-opacity="0.96"/>` +
      `<stop offset="0.82" stop-color="${p.beamA}" stop-opacity="0.9"/>` +
      `<stop offset="1" stop-color="${p.beamB}" stop-opacity="0"/>`,
    specH:
      `<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>` +
      `<stop offset="0.4" stop-color="${p.beamBright}" stop-opacity="0.8"/>` +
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

export function beams(ctx: SceneContext, style: BeamStyle, zone: GlowZone = 'composer-tasks'): Part {
  if (style === 'off' || zone === 'off') return EMPTY_PART

  const still = ctx.speedScale === 0
  const isLight = ctx.palette.mode === 'light'
  const isPixel = style === 'pixel'
  const isInd = style === 'industrial'
  const { stopsH, stopsV, specH, specV, halo1, halo2, track } = gradientStops(ctx)

  const hasComposer = zone === 'composer-tasks' || zone === 'composer' || zone === 'all'
  const hasTasks = zone === 'composer-tasks' || zone === 'tasks' || zone === 'all'
  const hasFrame = zone === 'frame' || zone === 'all'

  const baseCycle =
    ctx.mode === 'error'
      ? 2.0
      : ctx.mode === 'tool'
        ? 3.0
        : ctx.mode === 'waiting'
          ? 4.0
          : style === 'cyber' || isInd
            ? 4.4
            : 5.8

  const defs =
    `<linearGradient id="beam-h" x1="0%" y1="0%" x2="100%" y2="0%">${stopsH}</linearGradient>` +
    `<linearGradient id="beam-v" x1="0%" y1="0%" x2="0%" y2="100%">${stopsV}</linearGradient>` +
    `<linearGradient id="spec-h" x1="0%" y1="0%" x2="100%" y2="0%">${specH}</linearGradient>` +
    `<linearGradient id="spec-v" x1="0%" y1="0%" x2="0%" y2="100%">${specV}</linearGradient>` +
    `<radialGradient id="comp-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo1}" stop-opacity="${ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.28 : isLight ? 0.16 : 0.22}"/>` +
    `<stop offset="0.55" stop-color="${halo2}" stop-opacity="${isLight ? 0.06 : 0.08}"/>` +
    `<stop offset="1" stop-color="${halo2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="task-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo1}" stop-opacity="${ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.34 : 0.26}"/>` +
    `<stop offset="1" stop-color="${halo1}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="corner-a" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo1}" stop-opacity="${isLight ? 0.16 : 0.22}"/>` +
    `<stop offset="1" stop-color="${halo2}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="corner-b" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${halo2}" stop-opacity="${isLight ? 0.14 : 0.18}"/>` +
    `<stop offset="1" stop-color="${halo1}" stop-opacity="0"/>` +
    `</radialGradient>`

  const animated: string[] = []
  let css = ''
  let stillCss = ''
  let svg = ''

  // ── ZONE A: Focused Dialog / Composer Box Flowing Beam ──
  // Precisely hugs the lower-center Claude Desktop composer zone (x: 310..1190, y: 848..948)
  if (hasComposer) {
    const cx = 310
    const cy = 848
    const cw = 880
    const ch = 100
    const sweepDur = ctx.mode === 'error' ? 1.8 : ctx.mode === 'tool' ? 2.6 : ctx.mode === 'waiting' ? 3.2 : 4.6

    if (!still) {
      css +=
        `@keyframes cmp-top{0%{transform:translate(-260px,0px);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translate(${cw}px,0px);opacity:0}}` +
        `@keyframes cmp-bot{0%{transform:translate(${cw}px,0px);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translate(-260px,0px);opacity:0}}` +
        `@keyframes cmp-pulse{0%{opacity:0.45}50%{opacity:1}100%{opacity:0.45}}` +
        `.cmp-top{animation:cmp-top ${dur(sweepDur, ctx.speedScale)} ${isPixel ? 'linear' : 'ease-in-out'} infinite}` +
        `.cmp-bot{animation:cmp-bot ${dur(sweepDur, ctx.speedScale)} ${isPixel ? 'linear' : 'ease-in-out'} ${(sweepDur * 0.5 / (ctx.speedScale || 1)).toFixed(2)}s infinite}` +
        `.cmp-aura{animation:cmp-pulse ${dur(ctx.mode === 'waiting' || ctx.mode === 'error' ? 1.6 : 4.2, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.cmp-top', '.cmp-bot', '.cmp-aura')
      stillCss += '.cmp-top,.cmp-bot{opacity:0.65}.cmp-aura{opacity:0.6}'
    }

    const runnerTop = isPixel
      ? // Crisp 8-bit pixel block runner
        `<g class="cmp-top" shape-rendering="crispEdges">` +
        `<rect x="0" y="-2" width="16" height="5" fill="${halo2}" opacity="0.5"/>` +
        `<rect x="22" y="-2" width="24" height="5" fill="${halo1}" opacity="0.85"/>` +
        `<rect x="52" y="-3" width="44" height="6" fill="${ctx.palette.beamBright}"/>` +
        `<rect x="102" y="-2" width="24" height="5" fill="${halo1}" opacity="0.85"/>` +
        `<rect x="132" y="-2" width="16" height="5" fill="${halo2}" opacity="0.5"/>` +
        `</g>`
      : isInd
        ? // Braun / TE tactile segmented orange LED scanner
          `<g class="cmp-top">` +
          `<rect x="0" y="-4" width="220" height="9" rx="2" fill="url(#beam-h)" opacity="0.32"/>` +
          `<rect x="24" y="-1.5" width="42" height="3.5" rx="1" fill="${halo1}"/>` +
          `<rect x="72" y="-1.5" width="76" height="3.5" rx="1" fill="${ctx.palette.beamBright}"/>` +
          `<rect x="154" y="-1.5" width="42" height="3.5" rx="1" fill="${halo1}"/>` +
          `</g>`
        : `<g class="cmp-top">` +
          `<rect x="0" y="-7" width="300" height="15" rx="7.5" fill="url(#beam-h)" opacity="0.3"/>` +
          `<rect x="24" y="-2" width="252" height="4.2" rx="2.1" fill="url(#beam-h)"/>` +
          `<rect x="85" y="-0.8" width="130" height="1.6" rx="0.8" fill="url(#spec-h)"/>` +
          `</g>`

    const runnerBot = isPixel
      ? `<g class="cmp-bot" shape-rendering="crispEdges">` +
        `<rect x="0" y="-2" width="20" height="5" fill="${halo1}" opacity="0.7"/>` +
        `<rect x="26" y="-3" width="44" height="6" fill="${ctx.palette.beamBright}"/>` +
        `<rect x="76" y="-2" width="20" height="5" fill="${halo2}" opacity="0.7"/>` +
        `</g>`
      : `<g class="cmp-bot">` +
        `<rect x="0" y="-6" width="260" height="13" rx="6.5" fill="url(#beam-h)" opacity="0.26"/>` +
        `<rect x="20" y="-1.8" width="220" height="3.8" rx="1.9" fill="url(#beam-h)"/>` +
        `<rect x="75" y="-0.7" width="110" height="1.5" rx="0.75" fill="url(#spec-h)"/>` +
        `</g>`

    svg +=
      `<g transform="translate(${cx} ${cy})">` +
      `<ellipse class="cmp-aura" cx="${cw / 2}" cy="${ch / 2}" rx="${cw * 0.56}" ry="88" fill="url(#comp-aura)"/>` +
      `<rect x="0" y="0" width="${cw}" height="${ch}" rx="${isPixel ? 2 : isInd ? 6 : 18}" fill="none" stroke="${track}" stroke-opacity="${isLight ? 0.34 : 0.28}" stroke-width="1.4"/>` +
      // Precision calibration corner ticks on composer dialog box
      `<path d="M0,18 L0,4 Q0,0 4,0 L22,0 M${cw - 22},0 L${cw - 4},0 Q${cw},0 ${cw},4 L${cw},18 M${cw},${ch - 18} L${cw},${ch - 4} Q${cw},${ch} ${cw - 4},${ch} L${cw - 22},${ch} M22,${ch} L4,${ch} Q0,${ch} 0,${ch - 4} L0,${ch - 18}" fill="none" stroke="${ctx.palette.beamBright}" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>` +
      `<g transform="translate(0 0)">${runnerTop}</g>` +
      `<g transform="translate(0 ${ch})">${runnerBot}</g>` +
      `</g>`
  }

  // ── ZONE B: Running Tasks / Sidebar Active-Session Glow Rail ──
  // Highlights ONLY the active running/waiting task slot on the left rail so idle tasks stay clearly dark/quiet
  if (hasTasks) {
    const taskDur = ctx.mode === 'error' ? 1.4 : ctx.mode === 'tool' ? 1.8 : ctx.mode === 'waiting' ? 2.2 : 3.2
    if (!still) {
      css +=
        `@keyframes tsk-sweep{0%{transform:translate(-90px,0px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translate(210px,0px);opacity:0}}` +
        `@keyframes tsk-pulse{0%{opacity:0.42}50%{opacity:1}100%{opacity:0.42}}` +
        `.tsk-sweep{animation:tsk-sweep ${dur(taskDur, ctx.speedScale)} ease-in-out infinite}` +
        `.tsk-pulse{animation:tsk-pulse ${dur(taskDur * 0.85, ctx.speedScale)} ${isPixel ? 'steps(1)' : 'ease-in-out'} infinite}`
      animated.push('.tsk-sweep', '.tsk-pulse')
      stillCss += '.tsk-sweep,.tsk-pulse{opacity:0.7}'
    }

    svg +=
      `<g transform="translate(26 96)">` +
      // Active running task #1 luminous backdrop halo + sharp active indicator rail
      `<ellipse class="tsk-pulse" cx="98" cy="28" rx="115" ry="42" fill="url(#task-aura)"/>` +
      `<rect x="0" y="0" width="196" height="56" rx="${isPixel ? 2 : isInd ? 6 : 12}" fill="none" stroke="${track}" stroke-opacity="0.42" stroke-width="1.4"/>` +
      `<rect class="tsk-pulse" x="0" y="8" width="3.5" height="40" rx="${isPixel ? 0 : 2}" fill="${ctx.palette.beamBright}"/>` +
      `<g transform="translate(0 56)">` +
      `<g class="tsk-sweep">` +
      `<rect x="0" y="-3" width="92" height="6" rx="${isPixel ? 0 : 3}" fill="url(#beam-h)" opacity="0.45"/>` +
      `<rect x="14" y="-1" width="64" height="2.4" rx="${isPixel ? 0 : 1.2}" fill="url(#beam-h)"/>` +
      `</g></g>` +
      `</g>`
  }

  // ── ZONE C: Optional Full-Window Perimeter Border Beam (`frame` or `all`) ──
  if (hasFrame) {
    const q1 = ((baseCycle * 0.25) / (ctx.speedScale || 1)).toFixed(2)
    const q2 = ((baseCycle * 0.5) / (ctx.speedScale || 1)).toFixed(2)
    const q3 = ((baseCycle * 0.75) / (ctx.speedScale || 1)).toFixed(2)

    if (!still) {
      css +=
        `@keyframes flow-top{0%{transform:translate(-560px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(1640px,0px);opacity:0}}` +
        `@keyframes flow-right{0%{transform:translate(0px,-420px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,1040px);opacity:0}}` +
        `@keyframes flow-bottom{0%{transform:translate(1640px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(-560px,0px);opacity:0}}` +
        `@keyframes flow-left{0%{transform:translate(0px,1040px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,-420px);opacity:0}}` +
        `@keyframes corner-pulse{0%{opacity:0.35}50%{opacity:0.88}100%{opacity:0.35}}` +
        `.b-top{animation:flow-top ${dur(baseCycle, ctx.speedScale)} linear infinite}` +
        `.b-right{animation:flow-right ${dur(baseCycle, ctx.speedScale)} linear ${q1}s infinite}` +
        `.b-bottom{animation:flow-bottom ${dur(baseCycle, ctx.speedScale)} linear ${q2}s infinite}` +
        `.b-left{animation:flow-left ${dur(baseCycle, ctx.speedScale)} linear ${q3}s infinite}` +
        `.b-corner{animation:corner-pulse ${dur(ctx.mode === 'waiting' || ctx.mode === 'error' ? 2.0 : 4.8, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.b-top', '.b-right', '.b-bottom', '.b-left', '.b-corner')
      stillCss += '.b-top,.b-right,.b-bottom,.b-left{opacity:0.45}.b-corner{opacity:0.55}'
    }

    const trackOpacity = isLight ? 0.24 : 0.18
    svg +=
      `<circle class="b-corner" cx="100" cy="60" r="220" fill="url(#corner-a)"/>` +
      `<circle class="b-corner" cx="1500" cy="80" r="240" fill="url(#corner-b)"/>` +
      `<circle class="b-corner" cx="1490" cy="930" r="230" fill="url(#corner-a)"/>` +
      `<circle class="b-corner" cx="120" cy="930" r="210" fill="url(#corner-b)"/>` +
      `<line x1="20" y1="6" x2="1580" y2="6" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
      `<line x1="1594" y1="20" x2="1594" y2="980" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
      `<line x1="20" y1="994" x2="1580" y2="994" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
      `<line x1="6" y1="20" x2="6" y2="980" stroke="${track}" stroke-opacity="${trackOpacity}" stroke-width="1"/>` +
      `<g class="b-top">` +
      `<rect x="0" y="0" width="560" height="16" rx="${isPixel ? 0 : 8}" fill="url(#beam-h)" opacity="0.22"/>` +
      `<rect x="28" y="3.5" width="504" height="4.5" rx="${isPixel ? 0 : 2.25}" fill="url(#beam-h)"/>` +
      `<rect x="140" y="5" width="260" height="1.6" rx="${isPixel ? 0 : 0.8}" fill="url(#spec-h)"/>` +
      `</g>` +
      `<g class="b-right">` +
      `<rect x="1584" y="0" width="16" height="420" rx="${isPixel ? 0 : 8}" fill="url(#beam-v)" opacity="0.22"/>` +
      `<rect x="1591.5" y="20" width="4.5" height="380" rx="${isPixel ? 0 : 2.25}" fill="url(#beam-v)"/>` +
      `<rect x="1593" y="100" width="1.6" height="210" rx="${isPixel ? 0 : 0.8}" fill="url(#spec-v)"/>` +
      `</g>` +
      `<g class="b-bottom">` +
      `<rect x="0" y="984" width="560" height="16" rx="${isPixel ? 0 : 8}" fill="url(#beam-h)" opacity="0.22"/>` +
      `<rect x="28" y="991.5" width="504" height="4.5" rx="${isPixel ? 0 : 2.25}" fill="url(#beam-h)"/>` +
      `<rect x="140" y="993" width="260" height="1.6" rx="${isPixel ? 0 : 0.8}" fill="url(#spec-h)"/>` +
      `</g>` +
      `<g class="b-left">` +
      `<rect x="0" y="0" width="16" height="420" rx="${isPixel ? 0 : 8}" fill="url(#beam-v)" opacity="0.22"/>` +
      `<rect x="4" y="20" width="4.5" height="380" rx="${isPixel ? 0 : 2.25}" fill="url(#beam-v)"/>` +
      `<rect x="5.4" y="100" width="1.6" height="210" rx="${isPixel ? 0 : 0.8}" fill="url(#spec-v)"/>` +
      `</g>`
  }

  return { defs, css, animated, still: stillCss, svg }
}
