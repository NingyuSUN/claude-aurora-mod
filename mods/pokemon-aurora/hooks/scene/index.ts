// Composable SVG Backdrop assembler for Pokémon Aurora Studio.
// Combines modular Sky Atmosphere, Agy-Powertools Flowing Beams, Energy Core,
// Anime Companion, Energy Motes, Reactive Bursts, and optional sanitized custom SVG overlay.
// Sandboxed frame: CSS animations only, zero script, zero full-size animated nodes,
// and a single prefers-reduced-motion block stilling every animated class.

import type { CustomThemeDef, Signal, ThemeConfig } from '../../types'
import { DEFAULT_CONFIG, speedFactor } from '../config.js'
import { resolveThemePreset, type ScenePalette } from '../presets.js'
import { beams } from './beams.js'
import { BALL, HEIGHT, PIKA, WIDTH, type Part, type SceneContext, type SceneMode } from './layout.js'
import { companion } from './pikachu.js'
import { pokeball } from './pokeball.js'
import { sky } from './sky.js'
import { burstSparks, motes } from './sparks.js'

export interface BuildSceneOptions {
  mode?: SceneMode
  burst?: number
  config?: ThemeConfig
  customThemes?: Record<string, CustomThemeDef>
}

function effectivePalette(base: ScenePalette, config: ThemeConfig): ScenePalette {
  const cc = config.customColors
  if (!cc) return base
  return {
    ...base,
    ...(cc.beamPrimary ? { beamA: cc.beamPrimary, beamBright: cc.beamPrimary } : {}),
    ...(cc.beamSecondary ? { beamB: cc.beamSecondary } : {}),
    ...(cc.waitingColor ? { waitMain: cc.waitingColor, waitHot: cc.waitingColor } : {}),
    ...(cc.accent && !cc.beamPrimary ? { beamA: cc.accent } : {}),
  }
}

export function buildScene(burstOrOptions?: number | BuildSceneOptions): string {
  const opts: BuildSceneOptions =
    typeof burstOrOptions === 'number'
      ? { mode: 'waiting', burst: burstOrOptions }
      : (burstOrOptions ?? {})

  const config = opts.config ?? DEFAULT_CONFIG
  const mode: SceneMode =
    opts.mode ?? (opts.burst !== undefined ? 'waiting' : 'working')
  const { scene: presetPalette, custom } = resolveThemePreset(config.preset, opts.customThemes)
  const palette = effectivePalette(presetPalette, config)
  const ctx: SceneContext = {
    mode,
    palette,
    speedScale: speedFactor(config.speed),
  }

  const skyPart = sky(ctx, config.atmosphere)
  const beamPart = beams(ctx, config.beamStyle)
  const ballPart = pokeball(ctx, config.core)
  const buddyPart = companion(ctx, config.companion)
  const motePart = motes(config.atmosphere === 'calm' ? 8 : 16, palette, ctx.speedScale)

  const burstPart: Part[] =
    mode === 'waiting' && opts.burst !== undefined
      ? [burstSparks(opts.burst, palette, ctx.speedScale, 'waiting')]
      : mode === 'error' && opts.burst !== undefined
        ? [burstSparks(opts.burst, palette, ctx.speedScale, 'error')]
        : []

  const parts = [skyPart, beamPart, ballPart, buddyPart, motePart, ...burstPart]
  const animatedSelectors = [...new Set(parts.flatMap(p => p.animated))]
  const stillDecls = parts.map(p => p.still ?? '').join('')

  const skyCenter =
    mode === 'waiting'
      ? palette.skyWaitCenter
      : mode === 'error'
        ? palette.skyErrCenter
        : palette.skyCenter

  const reducedBlock =
    animatedSelectors.length > 0
      ? `@media (prefers-reduced-motion: reduce) { ${animatedSelectors.join(', ')} { animation: none; } ${stillDecls} }`
      : `@media (prefers-reduced-motion: reduce) { .still-noop { opacity: 1; } }`

  const customLayer = custom?.customSvg ? `<g id="custom-theme-layer">${custom.customSvg}</g>` : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
<defs>
  <radialGradient id="night-sky" gradientUnits="userSpaceOnUse" cx="1185" cy="420" r="1280">
    <stop offset="0" stop-color="${skyCenter}"/>
    <stop offset="0.45" stop-color="${palette.skyMid}"/>
    <stop offset="1" stop-color="${palette.skyEdge}"/>
  </radialGradient>
  ${parts.map(p => p.defs).join('')}
</defs>
<style>
  ${parts.map(p => p.css).join('\n  ')}
  ${reducedBlock}
</style>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#night-sky)"/>
${skyPart.svg}
${motePart.svg}
${customLayer}
<g transform="translate(${BALL.x} ${BALL.y})">
${ballPart.svg}
${burstPart.map(p => p.svg).join('\n')}
</g>
<g transform="translate(${PIKA.x} ${PIKA.y})">
${buddyPart.svg}
</g>
${beamPart.svg}
</svg>`
}

let cached: { key: string; svg: string } | undefined

export function sceneFor(
  signal: Signal,
  config: ThemeConfig = DEFAULT_CONFIG,
  customThemes?: Record<string, CustomThemeDef>,
): string {
  const effectiveSignal: Signal = config.reactive ? signal : { mode: 'working' }
  const mode: SceneMode =
    effectiveSignal.mode === 'asking'
      ? 'working'
      : effectiveSignal.mode
  const burst =
    effectiveSignal.mode === 'waiting' || effectiveSignal.mode === 'error'
      ? effectiveSignal.burst
      : undefined
  const activeCustom = customThemes?.[config.preset] ?? null
  const key = JSON.stringify([mode, burst, config, activeCustom])
  if (cached?.key !== key) {
    cached = { key, svg: buildScene({ mode, burst, config, customThemes }) }
  }
  return cached.svg
}

export function altFor(
  signal: Signal,
  config: ThemeConfig = DEFAULT_CONFIG,
  customThemes?: Record<string, CustomThemeDef>,
): string {
  const { label } = resolveThemePreset(config.preset, customThemes)
  if (!config.reactive || signal.mode === 'working' || signal.mode === 'asking') {
    return `${label} backdrop with ${config.beamStyle} flowing beams, ${config.core} core, and ${config.companion} companion while Claude works`
  }
  if (signal.mode === 'tool') {
    return `${label} backdrop surging with overdrive energy while Claude runs ${signal.tool}`
  }
  if (signal.mode === 'error') {
    return `${label} backdrop pulsing crimson after an error or aborted turn`
  }
  return `${label} backdrop glowing amber-gold with star bursts as Claude waits for your input`
}
