// Composable SVG Backdrop assembler for Claude Aurora Mod.
// Combines Aesthetic Atmosphere (Apple / Industrial / Pixel / Eclipse / Linear / Sakura / Swiss / Phosphor /
// Nordic / Pokémon), style-tailored beam engines (liquid / industrial / pixel / swiss / phosphor / frost / cyber / …),
// Selectable Targeted Glow Zones (composer-tasks | composer | tasks | frame | all | off),
// optional Energy Core, optional Anime Companion, and sanitized custom SVG overlays.
//
// Performance & Memory:
// - Uses a zero-allocation dual-32-bit FNV-1a fingerprint instead of serializing 16KB custom SVGs into cache keys.
// - Emits zero @keyframes / animation timers in `still` (Eco) mode so Chromium's GPU compositor stays idle at 0 fps.
// - Exposes `clearSceneCache()` for clean session.stop teardown.

import type { AtmosphereStyle, BuddyTapState, CustomThemeDef, SidebarTaskCard, Signal, StandaloneBuddyDef, ThemeConfig } from '../../types'
import { DEFAULT_CONFIG, isBuiltinCompanion, isEffectOn, speedFactor } from '../config.js'
import { resolveThemePreset, type ScenePalette } from '../presets.js'
import { beams } from './beams.js'
import { BALL, EMPTY_PART, HEIGHT, PIKA, WIDTH, type Part, type SceneContext, type SceneMode } from './layout.js'
import { companion } from './pikachu.js'
import { pokeball } from './pokeball.js'
import { sky } from './sky.js'
import { burstSparks, motes } from './sparks.js'

// Atmospheres that never receive floating anime motes
const CRISP_ATMOSPHERES: readonly AtmosphereStyle[] = ['apple', 'industrial', 'calm', 'swiss', 'phosphor', 'nordic']

export interface BuildSceneOptions {
  mode?: SceneMode
  burst?: number
  config?: ThemeConfig
  customThemes?: Record<string, CustomThemeDef>
  customBuddies?: Record<string, StandaloneBuddyDef>
  buddyTap?: BuddyTapState
  activeTasks?: readonly ('running' | 'waiting' | 'error')[]
  taskCards?: readonly SidebarTaskCard[]
  shaderSync?: boolean
}

function effectivePalette(base: ScenePalette, config: ThemeConfig): ScenePalette {
  const cc = config.customColors
  if (!cc) return base
  return {
    ...base,
    ...(cc.beamPrimary ? { beamA: cc.beamPrimary } : {}),
    ...(cc.beamSecondary ? { beamB: cc.beamSecondary } : {}),
    ...(cc.waitingColor ? { waitMain: cc.waitingColor, waitSub: cc.waitingColor } : {}),
    ...(cc.tint ? { glassTint: cc.tint } : {}),
  }
}

function compactCss(css: string): string {
  return css
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

export function buildScene(burstOrOptions?: number | BuildSceneOptions): string {
  const opts: BuildSceneOptions = typeof burstOrOptions === 'number' ? { mode: 'waiting', burst: burstOrOptions } : (burstOrOptions ?? {})
  const config = opts.config ?? DEFAULT_CONFIG
  const rawMode: SceneMode = opts.mode ?? (opts.burst !== undefined ? 'waiting' : 'working')
  const mode: SceneMode = config.reactive ? rawMode : 'working'
  const burst = mode === 'waiting' || mode === 'error' ? (opts.burst ?? 250025) : undefined

  const resolved = resolveThemePreset(config.preset, opts.customThemes)
  const palette = effectivePalette(resolved.scene, config)
  const scale = speedFactor(config.speed)

  const effectiveTasks = opts.activeTasks && opts.activeTasks.length > 0
    ? (config.reactive ? opts.activeTasks : opts.activeTasks.map(() => 'running' as const))
    : undefined
  const fxBackground = isEffectOn(config, 'background')
  const fxComposer = isEffectOn(config, 'composer')
  const fxSidebar = isEffectOn(config, 'sidebar')
  const fxBuddy = isEffectOn(config, 'buddy')
  const sidebarGlowActive =
    fxSidebar && config.beamStyle !== 'off' && (config.glowZone === 'composer-tasks' || config.glowZone === 'tasks' || config.glowZone === 'all')

  const standaloneBuddy = !isBuiltinCompanion(config.companion) ? opts.customBuddies?.[config.companion] : undefined
  const activeCustomBuddy = standaloneBuddy ?? resolved.custom?.customBuddy
  const effectiveCards = opts.taskCards && opts.taskCards.length > 0
    ? (config.reactive ? opts.taskCards : opts.taskCards.map(c => ({ ...c, status: 'running' as const })))
    : undefined
  const hasActiveTaskActivity = Boolean(
    (effectiveTasks && effectiveTasks.length > 0) ||
      (effectiveCards && effectiveCards.length > 0) ||
      mode === 'tool' ||
      mode === 'waiting' ||
      mode === 'error',
  )
  const ctx: SceneContext = {
    mode,
    palette,
    speedScale: scale,
    ...(opts.buddyTap ? { buddyTap: opts.buddyTap } : {}),
    ...(activeCustomBuddy ? { customBuddy: activeCustomBuddy } : {}),
    ...(effectiveTasks ? { activeTasks: effectiveTasks } : {}),
    ...(effectiveCards ? { taskCards: effectiveCards } : {}),
    ...(opts.shaderSync ? { shaderSync: true } : {}),
    ...(opts.shaderSync && sidebarGlowActive && hasActiveTaskActivity ? { shaderSidebarActive: true } : {}),
  }

  const skyPart = fxBackground ? sky(ctx, config.atmosphere) : EMPTY_PART
  const beamPart = beams(ctx, config.beamStyle, config.glowZone, { composer: fxComposer, sidebar: fxSidebar })
  const ballPart = pokeball(ctx, config.core)
  const buddyPart = fxBuddy ? companion(ctx, config.companion) : EMPTY_PART
  // Keep clean minimalist / architectural atmospheres ultra-crisp without random floating motes
  const useMotes = fxBackground && scale > 0 && !CRISP_ATMOSPHERES.includes(config.atmosphere)
  const motesPart = useMotes ? motes(12, palette, scale) : { defs: '', css: '', animated: [], svg: '' }
  const burstPart: Part[] =
    burst !== undefined && scale > 0 && config.core !== 'none'
      ? [burstSparks(burst, palette, scale, mode === 'error' ? 'error' : 'waiting')]
      : []

  const parts = [skyPart, beamPart, ballPart, buddyPart, motesPart, ...burstPart]
  const animatedSelectors = scale > 0 ? [...new Set(parts.flatMap(p => p.animated))] : []
  const customOverlay = fxBackground && resolved.custom?.customSvg ? `<g id="custom-theme-layer">${resolved.custom.customSvg}</g>` : ''

  const skyCenter = mode === 'waiting' ? palette.skyWaitCenter : mode === 'error' ? palette.skyErrCenter : palette.skyCenter
  const reducedBlock =
    animatedSelectors.length > 0
      ? `@media (prefers-reduced-motion: reduce){${animatedSelectors.join(',')}{animation:none}${parts.map(p => p.still ?? '').join('')}}`
      : `@media (prefers-reduced-motion: reduce){.aurora-still{opacity:1}}`

  // In `still` (Eco) mode, omit CSS animation rules so Chromium registers 0 animation timers.
  const styleBody =
    scale > 0
      ? compactCss(`${parts.map(p => p.css).filter(Boolean).join('\n')}\n${reducedBlock}`)
      : reducedBlock

  const defsBody = parts.map(p => p.defs).filter(Boolean).join('')
  const ballSvg =
    ballPart.svg || burstPart.length > 0
      ? `<g transform="translate(${BALL.x} ${BALL.y})">${ballPart.svg}${burstPart.map(p => p.svg).join('')}</g>`
      : ''
  const buddySvg = buddyPart.svg ? `<g transform="translate(${PIKA.x} ${PIKA.y})">${buddyPart.svg}</g>` : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="night-sky" gradientUnits="userSpaceOnUse" cx="1185" cy="420" r="1280"><stop offset="0" stop-color="${skyCenter}"/><stop offset="0.45" stop-color="${palette.skyMid}"/><stop offset="1" stop-color="${palette.skyEdge}"/></radialGradient>${defsBody}</defs><style>${styleBody}</style><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#night-sky)"/>${skyPart.svg}${motesPart.svg}${customOverlay}${ballSvg}${buddySvg}${beamPart.svg}</svg>`
}

function signalMode(signal: Signal): { mode: SceneMode; burst?: number } {
  switch (signal.mode) {
    case 'waiting':
      return { mode: 'waiting', burst: signal.burst }
    case 'error':
      return { mode: 'error', burst: signal.burst }
    case 'tool':
      return { mode: 'tool' }
    default:
      return { mode: 'working' }
  }
}

// Dual 32-bit FNV-1a hash (64-bit collision resistance, zero string allocation).
function hashString(s: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193)
    h2 = Math.imul(h2 ^ ((c + i) & 0xffff), 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(36)}:${(h2 >>> 0).toString(36)}:${s.length}`
}

function hashRecord(rec?: Readonly<Record<string, string | undefined>>): string {
  if (!rec) return ''
  let out = ''
  for (const k of Object.keys(rec)) {
    const v = rec[k]
    if (v !== undefined) out += `${k}=${v};`
  }
  return out
}

function sceneCacheKey(
  mode: SceneMode,
  burst: number,
  config: ThemeConfig,
  activeCustom?: CustomThemeDef,
  buddyTap?: BuddyTapState,
  activeTasks?: readonly ('running' | 'waiting' | 'error')[],
  activeBuddy?: StandaloneBuddyDef,
  shaderSync = false,
  taskCards?: readonly SidebarTaskCard[],
): string {
  const cc = config.customColors ? hashRecord(config.customColors as Record<string, string | undefined>) : ''
  const customPart = activeCustom
    ? `${activeCustom.id}|${activeCustom.basePreset ?? ''}|${activeCustom.mode ?? ''}|${hashRecord(activeCustom.sceneColors)}|${activeCustom.customSvg ? hashString(activeCustom.customSvg) : ''}|${activeCustom.customBuddy ? hashString(activeCustom.customBuddy.svg + (activeCustom.customBuddy.tapSvg ?? '')) : ''}`
    : ''
  const buddyPart = activeBuddy ? `${activeBuddy.id}:${hashString(activeBuddy.svg + (activeBuddy.tapSvg ?? ''))}` : ''
  const fxPart = `${isEffectOn(config, 'background') ? 1 : 0}${isEffectOn(config, 'composer') ? 1 : 0}${isEffectOn(config, 'sidebar') ? 1 : 0}${isEffectOn(config, 'buddy') ? 1 : 0}`
  const tapPart = config.companion !== 'none' && isEffectOn(config, 'buddy') && buddyTap ? `${buddyTap.count}:${buddyTap.seq}:${buddyTap.paw}` : ''
  const taskPart = activeTasks && activeTasks.length > 0 ? activeTasks.join(',') : ''
  const cardPart =
    taskCards && taskCards.length > 0
      ? taskCards.map(c => `${c.status}:${c.title}:${c.subCount ?? 0}:${c.steps ?? 0}:${c.project ?? ''}`).join(';')
      : ''
  return `${mode}|${burst}|${config.preset}|${config.glowZone}|${config.beamStyle}|${config.core}|${config.companion}|${config.atmosphere}|${config.speed}|${config.reactive ? 1 : 0}|${fxPart}|${shaderSync ? 1 : 0}|${cc}|${customPart}|${buddyPart}|${tapPart}|${taskPart}|${cardPart}`
}

let cachedKey = ''
let cachedSvg = ''

/** Releases the cached Backdrop SVG string (called on session.stop). */
export function clearSceneCache(): void {
  cachedKey = ''
  cachedSvg = ''
}

export function sceneFor(
  signal: Signal,
  config: ThemeConfig = DEFAULT_CONFIG,
  customThemes?: Record<string, CustomThemeDef>,
  buddyTap?: BuddyTapState,
  activeTasks?: readonly ('running' | 'waiting' | 'error')[],
  customBuddies?: Record<string, StandaloneBuddyDef>,
  shaderSync = false,
  taskCards?: readonly SidebarTaskCard[],
): string {
  const { mode, burst } = signalMode(signal)
  const activeCustom = customThemes?.[config.preset]
  const activeBuddy = !isBuiltinCompanion(config.companion) ? customBuddies?.[config.companion] : undefined
  const key = sceneCacheKey(mode, burst ?? 0, config, activeCustom, buddyTap, activeTasks, activeBuddy, shaderSync, taskCards)
  if (key !== cachedKey) {
    cachedKey = key
    cachedSvg = buildScene({ mode, burst, config, customThemes, customBuddies, buddyTap, activeTasks, taskCards, shaderSync })
  }
  return cachedSvg
}

export function altFor(signal: Signal, config: ThemeConfig = DEFAULT_CONFIG, customThemes?: Record<string, CustomThemeDef>): string {
  const { label } = resolveThemePreset(config.preset, customThemes)
  switch (signal.mode) {
    case 'waiting':
      return `${label} (${config.glowZone}): amber pulse waiting for your approval`
    case 'error':
      return `${label} (${config.glowZone}): crimson alert pulse`
    case 'tool':
      return `${label} (${config.glowZone}): overdrive beam while running ${signal.tool}`
    default:
      return `${label} (${config.glowZone}): active task & composer glow while Claude works`
  }
}
