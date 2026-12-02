// Modular 7-dimension ThemeConfig schema, validation, cycle helpers, JSON import/export,
// and strict sanitizer for user-provided custom SVG layers.

import type {
  AtmosphereStyle,
  BeamStyle,
  CompanionStyle,
  CoreStyle,
  CustomPaletteOverrides,
  CustomThemeDef,
  SpeedMode,
  ThemeConfig,
} from '../types'

export const BEAM_STYLES: readonly BeamStyle[] = ['aurora', 'pulse', 'cyber', 'minimal', 'off'] as const
export const CORE_STYLES: readonly CoreStyle[] = ['pokeball', 'masterball', 'greatball', 'ultraball', 'none'] as const
export const COMPANION_STYLES: readonly CompanionStyle[] = ['pikachu', 'umbreon', 'gengar', 'eevee', 'none'] as const
export const ATMOSPHERE_STYLES: readonly AtmosphereStyle[] = ['aurora', 'starfall', 'cybergrid', 'calm'] as const
export const SPEED_MODES: readonly SpeedMode[] = ['calm', 'normal', 'hyper', 'still'] as const

export const GLASS_STEPS: readonly { label: string; blur: number; opacity: number }[] = [
  { label: 'Clear', blur: 6, opacity: 0.42 },
  { label: 'Balanced', blur: 16, opacity: 0.6 },
  { label: 'Frosted', blur: 24, opacity: 0.74 },
  { label: 'Pure Glass', blur: 0, opacity: 0.34 },
] as const

export const DEFAULT_CONFIG: ThemeConfig = {
  preset: 'pikachu-aurora',
  beamStyle: 'aurora',
  core: 'pokeball',
  companion: 'pikachu',
  atmosphere: 'aurora',
  glassBlur: 16,
  glassOpacity: 0.6,
  speed: 'normal',
  reactive: true,
}

export const HEX_RE = /^#[0-9a-fA-F]{6}$/
export const THEME_ID_RE = /^[a-z][a-z0-9-]{0,31}$/

export function isHex(v: unknown): v is string {
  return typeof v === 'string' && HEX_RE.test(v.trim())
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function cycleValue<T>(list: readonly T[], current: T): T {
  const idx = list.indexOf(current)
  return list[(idx + 1) % list.length]!
}

export function speedFactor(speed: SpeedMode): number {
  switch (speed) {
    case 'calm':
      return 1.65
    case 'normal':
      return 1.0
    case 'hyper':
      return 0.6
    case 'still':
      return 0
  }
}

export function normalizeCustomColors(raw: unknown): CustomPaletteOverrides | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const src = raw as Record<string, unknown>
  const out: CustomPaletteOverrides = {}
  const keys: (keyof CustomPaletteOverrides)[] = [
    'accent',
    'beamPrimary',
    'beamSecondary',
    'waitingColor',
    'surface',
    'tint',
  ]
  for (const k of keys) {
    const val = src[k]
    if (isHex(val)) out[k] = val.trim().toLowerCase()
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function normalizeConfig(raw: unknown, fallback: ThemeConfig = DEFAULT_CONFIG): ThemeConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback }
  const obj = raw as Record<string, unknown>
  const preset =
    typeof obj.preset === 'string' && THEME_ID_RE.test(obj.preset.trim().toLowerCase())
      ? obj.preset.trim().toLowerCase()
      : fallback.preset
  const beamStyle = BEAM_STYLES.includes(obj.beamStyle as BeamStyle)
    ? (obj.beamStyle as BeamStyle)
    : fallback.beamStyle
  const core = CORE_STYLES.includes(obj.core as CoreStyle) ? (obj.core as CoreStyle) : fallback.core
  const companion = COMPANION_STYLES.includes(obj.companion as CompanionStyle)
    ? (obj.companion as CompanionStyle)
    : fallback.companion
  const atmosphere = ATMOSPHERE_STYLES.includes(obj.atmosphere as AtmosphereStyle)
    ? (obj.atmosphere as AtmosphereStyle)
    : fallback.atmosphere
  const speed = SPEED_MODES.includes(obj.speed as SpeedMode) ? (obj.speed as SpeedMode) : fallback.speed
  const glassBlur =
    typeof obj.glassBlur === 'number' && Number.isFinite(obj.glassBlur)
      ? Math.round(clamp(obj.glassBlur, 0, 32))
      : fallback.glassBlur
  const glassOpacity =
    typeof obj.glassOpacity === 'number' && Number.isFinite(obj.glassOpacity)
      ? Number(clamp(obj.glassOpacity, 0.2, 0.88).toFixed(2))
      : fallback.glassOpacity
  const reactive = typeof obj.reactive === 'boolean' ? obj.reactive : fallback.reactive
  const customColors =
    obj.customColors === null
      ? undefined
      : normalizeCustomColors(obj.customColors) ?? (obj.customColors === undefined ? fallback.customColors : undefined)

  return {
    preset,
    beamStyle,
    core,
    companion,
    atmosphere,
    glassBlur,
    glassOpacity,
    speed,
    reactive,
    ...(customColors ? { customColors } : {}),
  }
}

/**
 * Strictly sanitizes user-provided SVG fragments from ~/.claude/aurora-themes/*.json or
 * /aurora import so custom artwork can never inject scripts, SMIL animations, stylesheets,
 * event handlers, external URLs, class collisions, or full-size rects.
 */
export function sanitizeCustomSvg(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed.length > 32768) return undefined

  let clean = trimmed
  // Iteratively strip dangerous paired & unpaired tags to defeat nested-tag bypasses like <scr<script></script>ipt>
  const pairedDanger =
    /<(script|style|foreignObject|iframe|object|embed|clipPath|filter|animate|animateTransform|animateMotion|set|mpath|a)\b[\s\S]*?<\/\1\s*>/gi
  const singleDanger =
    /<\/?(?:svg|script|style|foreignObject|iframe|object|embed|clipPath|filter|animate|animateTransform|animateMotion|set|mpath|use|image|a)\b[^>]*>/gi
  for (let pass = 0; pass < 4; pass++) {
    const next = clean
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(pairedDanger, '')
      .replace(singleDanger, '')
    if (next === clean) break
    clean = next
  }

  // Strip dangerous or sanitizer-banned attributes (both single- and double-quoted)
  clean = clean
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bstyle\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bclass\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bclip-path\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bvector-effect\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bfilter\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\b(?:xlink:)?href\s*=\s*(?:"\s*(?:https?:|javascript:|vbscript:|data:|\/\/)[^"]*"|'\s*(?:https?:|javascript:|vbscript:|data:|\/\/)[^']*'|[^\s>]+)/gi,
      '',
    )
    // Reject full-size rects (single or double quotes, percentage or >=1600 width / >=1000 height)
    .replace(
      /<rect\b[^>]*(?:width\s*=\s*(?:"(?:100%|1[6-9]\d\d(?:\.\d+)?|[2-9]\d{3}(?:\.\d+)?)"|'(?:100%|1[6-9]\d\d(?:\.\d+)?|[2-9]\d{3}(?:\.\d+)?)')|height\s*=\s*(?:"(?:100%|1\d{3}(?:\.\d+)?|[2-9]\d{3}(?:\.\d+)?)"|'(?:100%|1\d{3}(?:\.\d+)?|[2-9]\d{3}(?:\.\d+)?)'))[^>]*\/?>/gi,
      '',
    )
    .trim()

  // Must contain at least one safe vector element tag and balanced angle brackets
  if (!/<(?:g|path|circle|ellipse|rect|polygon|polyline|line|text)\b/i.test(clean)) return undefined
  const opens = (clean.match(/</g) ?? []).length
  const closes = (clean.match(/>/g) ?? []).length
  if (opens === 0 || opens !== closes) return undefined

  return clean
}

/** Detects whether a parsed JSON object is a full CustomThemeDef (vs a flat ThemeConfig). */
export function isCustomThemeDefPayload(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  const obj = raw as Record<string, unknown>
  if (typeof obj.id !== 'string' || !THEME_ID_RE.test(obj.id.trim().toLowerCase())) return false
  return Boolean(
    obj.config ||
      obj.roles ||
      obj.surfaces ||
      obj.sceneColors ||
      obj.customSvg ||
      obj.basePreset ||
      obj.mode,
  )
}

export function parseCustomThemeDef(raw: unknown, fallbackId?: string): CustomThemeDef | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const obj = raw as Record<string, unknown>
  const rawId = typeof obj.id === 'string' ? obj.id : fallbackId
  if (!rawId) return undefined
  const id = rawId.trim().toLowerCase()
  if (!THEME_ID_RE.test(id)) return undefined
  const label =
    typeof obj.label === 'string' && obj.label.trim().length > 0
      ? obj.label.trim().slice(0, 48)
      : id
  const mode = obj.mode === 'light' || obj.mode === 'dark' ? obj.mode : undefined
  const basePreset =
    typeof obj.basePreset === 'string' && THEME_ID_RE.test(obj.basePreset.trim().toLowerCase())
      ? obj.basePreset.trim().toLowerCase()
      : undefined

  let roles: CustomThemeDef['roles']
  if (obj.roles && typeof obj.roles === 'object') {
    const r = obj.roles as Record<string, unknown>
    const clean: NonNullable<CustomThemeDef['roles']> = {}
    for (const k of ['accent', 'danger', 'success', 'warning', 'pro'] as const) {
      if (isHex(r[k])) clean[k] = r[k].trim().toLowerCase()
    }
    if (Object.keys(clean).length > 0) roles = clean
  }

  let surfaces: CustomThemeDef['surfaces']
  if (obj.surfaces && typeof obj.surfaces === 'object') {
    const s = obj.surfaces as Record<string, unknown>
    if (isHex(s['surface-0']) && isHex(s['text-primary'])) {
      surfaces = {
        'surface-0': s['surface-0'].trim().toLowerCase(),
        'text-primary': s['text-primary'].trim().toLowerCase(),
        ...(isHex(s['surface-1']) ? { 'surface-1': s['surface-1'].trim().toLowerCase() } : {}),
        ...(isHex(s['surface-2']) ? { 'surface-2': s['surface-2'].trim().toLowerCase() } : {}),
        ...(isHex(s['surface-3']) ? { 'surface-3': s['surface-3'].trim().toLowerCase() } : {}),
        ...(isHex(s['text-secondary']) ? { 'text-secondary': s['text-secondary'].trim().toLowerCase() } : {}),
        ...(isHex(s['text-muted']) ? { 'text-muted': s['text-muted'].trim().toLowerCase() } : {}),
      }
    }
  }

  let sceneColors: CustomThemeDef['sceneColors']
  if (obj.sceneColors && typeof obj.sceneColors === 'object') {
    const sc = obj.sceneColors as Record<string, unknown>
    const clean: NonNullable<CustomThemeDef['sceneColors']> = {}
    for (const k of [
      'skyCenter',
      'skyMid',
      'skyEdge',
      'beamA',
      'beamB',
      'beamC',
      'beamD',
      'waitMain',
      'waitHot',
    ] as const) {
      if (isHex(sc[k])) clean[k] = sc[k].trim().toLowerCase()
    }
    if (Object.keys(clean).length > 0) sceneColors = clean
  }

  const partialCfg: Partial<ThemeConfig> = {}
  const cfgSrc = (obj.config && typeof obj.config === 'object' ? obj.config : obj) as Record<string, unknown>
  if (BEAM_STYLES.includes(cfgSrc.beamStyle as BeamStyle)) partialCfg.beamStyle = cfgSrc.beamStyle as BeamStyle
  if (CORE_STYLES.includes(cfgSrc.core as CoreStyle)) partialCfg.core = cfgSrc.core as CoreStyle
  if (COMPANION_STYLES.includes(cfgSrc.companion as CompanionStyle))
    partialCfg.companion = cfgSrc.companion as CompanionStyle
  if (ATMOSPHERE_STYLES.includes(cfgSrc.atmosphere as AtmosphereStyle))
    partialCfg.atmosphere = cfgSrc.atmosphere as AtmosphereStyle
  if (SPEED_MODES.includes(cfgSrc.speed as SpeedMode)) partialCfg.speed = cfgSrc.speed as SpeedMode
  if (typeof cfgSrc.glassBlur === 'number' && Number.isFinite(cfgSrc.glassBlur))
    partialCfg.glassBlur = Math.round(clamp(cfgSrc.glassBlur, 0, 32))
  if (typeof cfgSrc.glassOpacity === 'number' && Number.isFinite(cfgSrc.glassOpacity))
    partialCfg.glassOpacity = Number(clamp(cfgSrc.glassOpacity, 0.2, 0.88).toFixed(2))
  if (typeof cfgSrc.reactive === 'boolean') partialCfg.reactive = cfgSrc.reactive
  const cc = normalizeCustomColors(cfgSrc.customColors)
  if (cc) partialCfg.customColors = cc

  const customSvg = sanitizeCustomSvg(obj.customSvg)

  return {
    id,
    label,
    ...(typeof obj.description === 'string' ? { description: obj.description.trim().slice(0, 140) } : {}),
    ...(basePreset ? { basePreset } : {}),
    ...(mode ? { mode } : {}),
    ...(roles ? { roles } : {}),
    ...(surfaces ? { surfaces } : {}),
    ...(sceneColors ? { sceneColors } : {}),
    ...(Object.keys(partialCfg).length > 0 ? { config: partialCfg } : {}),
    ...(customSvg ? { customSvg } : {}),
  }
}

export interface SetResult {
  ok: boolean
  config: ThemeConfig
  message: string
}

/** Applies a single `/aurora set <key> <value>` mutation cleanly with helpful errors. */
export function applySetting(config: ThemeConfig, rawKey: string, rawValue: string): SetResult {
  const key = rawKey.trim().toLowerCase()
  const val = rawValue.trim().toLowerCase()

  switch (key) {
    case 'beam':
    case 'beamstyle':
    case 'beams':
      if (!BEAM_STYLES.includes(val as BeamStyle)) {
        return { ok: false, config, message: `Invalid beam style "${rawValue}". Options: ${BEAM_STYLES.join(', ')}` }
      }
      return { ok: true, config: { ...config, beamStyle: val as BeamStyle }, message: `Beam style -> ${val}` }

    case 'core':
    case 'ball':
    case 'emblem':
      if (!CORE_STYLES.includes(val as CoreStyle)) {
        return { ok: false, config, message: `Invalid core "${rawValue}". Options: ${CORE_STYLES.join(', ')}` }
      }
      return { ok: true, config: { ...config, core: val as CoreStyle }, message: `Energy core -> ${val}` }

    case 'companion':
    case 'buddy':
    case 'pokemon':
      if (!COMPANION_STYLES.includes(val as CompanionStyle)) {
        return {
          ok: false,
          config,
          message: `Invalid companion "${rawValue}". Options: ${COMPANION_STYLES.join(', ')}`,
        }
      }
      return { ok: true, config: { ...config, companion: val as CompanionStyle }, message: `Companion -> ${val}` }

    case 'sky':
    case 'atmosphere':
    case 'bg':
      if (!ATMOSPHERE_STYLES.includes(val as AtmosphereStyle)) {
        return {
          ok: false,
          config,
          message: `Invalid sky atmosphere "${rawValue}". Options: ${ATMOSPHERE_STYLES.join(', ')}`,
        }
      }
      return {
        ok: true,
        config: { ...config, atmosphere: val as AtmosphereStyle },
        message: `Atmosphere -> ${val}`,
      }

    case 'speed':
    case 'motion':
      if (!SPEED_MODES.includes(val as SpeedMode)) {
        return { ok: false, config, message: `Invalid speed "${rawValue}". Options: ${SPEED_MODES.join(', ')}` }
      }
      return { ok: true, config: { ...config, speed: val as SpeedMode }, message: `Animation speed -> ${val}` }

    case 'blur':
    case 'glassblur': {
      const n = Number(val)
      if (!Number.isFinite(n)) return { ok: false, config, message: 'blur must be a number from 0 to 32.' }
      const clamped = Math.round(clamp(n, 0, 32))
      return { ok: true, config: { ...config, glassBlur: clamped }, message: `Glass blur -> ${clamped}px` }
    }

    case 'opacity':
    case 'glassopacity': {
      const parsed = val.endsWith('%') ? Number(val.slice(0, -1)) / 100 : Number(val)
      if (!Number.isFinite(parsed)) return { ok: false, config, message: 'opacity must be 0.20–0.88 (or 20%–88%).' }
      const clamped = Number(clamp(parsed > 1 ? parsed / 100 : parsed, 0.2, 0.88).toFixed(2))
      return {
        ok: true,
        config: { ...config, glassOpacity: clamped },
        message: `Glass opacity -> ${Math.round(clamped * 100)}%`,
      }
    }

    case 'reactive': {
      if (val !== 'on' && val !== 'off' && val !== 'true' && val !== 'false') {
        return { ok: false, config, message: 'reactive must be on/off (or true/false).' }
      }
      const next = val === 'on' || val === 'true'
      return { ok: true, config: { ...config, reactive: next }, message: `Reactive state effects -> ${next ? 'on' : 'off'}` }
    }

    case 'accent':
    case 'beamprimary':
    case 'beamsecondary':
    case 'waitingcolor':
    case 'surface':
    case 'tint': {
      const fieldMap: Record<string, keyof CustomPaletteOverrides> = {
        accent: 'accent',
        beamprimary: 'beamPrimary',
        beamsecondary: 'beamSecondary',
        waitingcolor: 'waitingColor',
        surface: 'surface',
        tint: 'tint',
      }
      const field = fieldMap[key]!
      if (val === 'clear' || val === 'default' || val === 'none') {
        const nextCustom = { ...(config.customColors ?? {}) }
        delete nextCustom[field]
        return {
          ok: true,
          config: {
            ...config,
            customColors: Object.keys(nextCustom).length > 0 ? nextCustom : undefined,
          },
          message: `Cleared custom ${field}`,
        }
      }
      if (!isHex(rawValue)) {
        return { ok: false, config, message: `${field} must be a 6-digit hex color (e.g. #38bdf8) or "clear".` }
      }
      return {
        ok: true,
        config: {
          ...config,
          customColors: { ...(config.customColors ?? {}), [field]: rawValue.trim().toLowerCase() },
        },
        message: `Custom ${field} -> ${rawValue.trim().toLowerCase()}`,
      }
    }

    default:
      return {
        ok: false,
        config,
        message:
          `Unknown setting "${rawKey}". Available keys: beam, core, companion, sky, speed, blur, opacity, reactive, accent, beamPrimary, beamSecondary, waitingColor, surface, tint.`,
      }
  }
}

export function exportConfigJson(config: ThemeConfig): string {
  return JSON.stringify(config)
}
