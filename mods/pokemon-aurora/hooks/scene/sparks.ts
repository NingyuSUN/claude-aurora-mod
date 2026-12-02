// Ambient drifting Pokémon energy motes (always active), one-shot golden anime
// capture star & spark bursts when Claude waits, and crimson shock sparks on error.

import type { ScenePalette } from '../presets.js'
import { AMBER, CYAN_BRIGHT, DEFAULT_SCENE_PALETTE, dur, fourPointStar, GOLD, GOLD_HOT, seedKey, type Part } from './layout.js'
import { seeded } from './random.js'

export function motes(count = 16, palette: ScenePalette = DEFAULT_SCENE_PALETTE, speedScale = 1): Part {
  const still = speedScale === 0
  const r = seeded(151) // Mew #151 seed for calm ambient energy particles
  let css = ''
  let svg = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(r.pick(780, 1540))
    const y = Math.round(r.pick(180, 900))
    const rad = Number(r.pick(1.6, 3.8).toFixed(1))
    const rise = Math.round(r.pick(42, 115))
    const drift = Math.round(r.pick(-28, 28))
    const baseDur = Number(r.pick(6.5, 13.5).toFixed(2))
    const delay = Number(r.pick(0, 6).toFixed(2))
    const color = palette.moteColors[i % palette.moteColors.length]!
    const name = `mt${i}`

    if (!still) {
      css +=
        `@keyframes ${name}{0%{transform:translate(0px,0px);opacity:0}` +
        `20%{opacity:0.85}` +
        `80%{opacity:0.7}` +
        `100%{transform:translate(${drift}px,${-rise}px);opacity:0}}` +
        `.${name}{animation:${name} ${dur(baseDur, speedScale)} ease-in-out ${delay}s infinite}`
    }

    svg += `<g transform="translate(${x} ${y})"><circle class="mote ${name}" r="${rad}" fill="${color}"${still ? ' opacity="0.48"' : ''}/></g>`
  }

  return {
    defs: '',
    css,
    animated: still ? [] : ['.mote'],
    still: '.mote{opacity:0.45}',
    svg: `<g>${svg}</g>`,
  }
}

// Seeded anime capture star & electric spark burst centered around the energy core (0, 0).
export function burstSparks(
  seed: number,
  palette: ScenePalette = DEFAULT_SCENE_PALETTE,
  speedScale = 1,
  variant: 'waiting' | 'error' = 'waiting',
): Part {
  const still = speedScale === 0
  const r = seeded(seed)
  const k = seedKey(variant === 'error' ? 'pe' : 'pk', seed)
  const sparkColors =
    variant === 'error'
      ? [palette.errHot, palette.errMain, '#fb923c', '#ffffff']
      : [palette.waitHot || GOLD_HOT, palette.waitMain || GOLD, palette.waitSub || AMBER, palette.beamBright || CYAN_BRIGHT]
  const starFill = variant === 'error' ? palette.errHot : palette.waitHot || GOLD_HOT
  const starStroke = variant === 'error' ? palette.errMain : palette.waitSub || AMBER

  let css = still ? '.pk-spark{opacity:0.7}' : '.pk-spark{opacity:0}'
  let svg = ''

  // 1) Classic 3 big anime "Gotcha!" golden stars arcing upward above the core
  const starAngles = [-128, -90, -52]
  starAngles.forEach((deg, idx) => {
    const rad = (deg * Math.PI) / 180
    const dist = r.pick(135, 185)
    const tx = Math.round(Math.cos(rad) * dist)
    const ty = Math.round(Math.sin(rad) * dist)
    const sz = idx === 1 ? 15 : 11.5
    const name = `${k}st${idx}`
    if (!still) {
      css +=
        `@keyframes ${name}{0%{transform:translate(0px,-40px) scale(0.3);opacity:0}` +
        `20%{opacity:1}` +
        `75%{opacity:0.95}` +
        `100%{transform:translate(${tx}px,${ty}px) scale(1.1);opacity:0}}` +
        `.${name}{animation:${name} ${dur(1.5 + idx * 0.15, speedScale)} ease-out ${(0.12 * idx).toFixed(2)}s 1}`
    }
    svg += `<g class="pk-spark ${name}"${still ? ` transform="translate(${tx} ${ty})"` : ''}><path d="${fourPointStar(sz, sz * 0.34)}" fill="${starFill}" stroke="${starStroke}" stroke-width="1.2"/></g>`
  })

  // 2) Radial electric streaks scattering outward
  const count = Math.round(r.pick(18, 24))
  for (let i = 0; i < count; i++) {
    const a = r.pick(0, Math.PI * 2)
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const near = r.pick(78, 102)
    const far = r.pick(190, 340)
    const len = r.pick(12, 26)
    const name = `${k}sp${i}`
    const baseDur = r.pick(1.1, 2.0)
    const delay = r.pick(0.05, 0.35).toFixed(2)
    const color = sparkColors[Math.floor(r.next() * sparkColors.length)]!

    if (!still) {
      css +=
        `@keyframes ${name}{0%{transform:translate(${Math.round(c * near)}px,${Math.round(s * near)}px);opacity:0}` +
        `12%{opacity:1}` +
        `100%{transform:translate(${Math.round(c * far)}px,${Math.round(s * far)}px);opacity:0}}` +
        `.${name}{animation:${name} ${dur(baseDur, speedScale)} ease-out ${delay}s 1}`
    }

    svg += `<g class="pk-spark ${name}"${still ? ` transform="translate(${Math.round(c * near)} ${Math.round(s * near)})"` : ''}><line x2="${(c * len).toFixed(1)}" y2="${(s * len).toFixed(1)}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/></g>`
  }

  return {
    defs: '',
    css,
    animated: still ? [] : ['.pk-spark'],
    svg: `<g>${svg}</g>`,
  }
}
