// Configuration schema, defaults, validation, sanitization, and option mutation helpers.

import type {
  AtmosphereStyle,
  BeamStyle,
  ColorScheme,
  CompanionStyle,
  CoreStyle,
  CustomColorOverrides,
  CustomThemeDef,
  GlowZone,
  SpeedMode,
  ThemeConfig,
} from '../types'

export const GLOW_ZONES: readonly GlowZone[] = ['composer-tasks', 'composer', 'tasks', 'frame', 'all', 'off']
export const BEAM_STYLES: readonly BeamStyle[] = ['liquid', 'industrial', 'pixel', 'aurora', 'pulse', 'cyber', 'minimal', 'off']
export const CORE_STYLES: readonly CoreStyle[] = ['none', 'pokeball', 'masterball', 'greatball', 'ultraball']
export const COMPANION_STYLES: readonly CompanionStyle[] = ['none', 'pikachu', 'umbreon', 'gengar', 'eevee']
export const ATMOSPHERE_STYLES: readonly AtmosphereStyle[] = ['apple', 'industrial', 'pixel', 'calm', 'cybergrid', 'aurora', 'starfall']
export const SPEED_MODES: readonly SpeedMode[] = ['calm', 'normal', 'hyper', 'still']

export const DEFAULT_CONFIG: ThemeConfig = {
  preset: 'apple-glass',
  glowZone: 'composer-tasks',
  beamStyle: 'liquid',
  core: 'none',
  companion: 'none',
  atmosphere: 'apple',
  glassBlur: 20,
  glassOpacity: 0.62,
  speed: 'normal',
  reactive: true,
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/
export const THEME_ID_RE = /^[a-z][a-z0-9-]{0,31}$/
const ID_RE = THEME_ID_RE

export function exportConfigJson(cfg: ThemeConfig): string {
  const out: Record<string, unknown> = { ...cfg }
  if (!cfg.customColors || Object.keys(cfg.customColors).length === 0) delete out.customColors
  return JSON.stringify(out)
}

export function isHex6(value: unknown): value is string {
  return typeof value === 'string' && HEX_RE.test(value.trim())
}

export function normalizeHex(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const s = value.trim()
  if (HEX_RE.test(s)) return s.toLowerCase()
  if (/^[0-9a-fA-F]{6}$/.test(s)) return `#${s.toLowerCase()}`
  return undefined
}

export function clampBlur(value: unknown, fallback = DEFAULT_CONFIG.glassBlur): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.round(Math.min(32, Math.max(0, n)))
}

export function clampOpacity(value: unknown, fallback = DEFAULT_CONFIG.glassOpacity): number {
  let n = typeof value === 'number' ? value : Number(String(value ?? '').replace(/%$/, ''))
  if (!Number.isFinite(n)) return fallback
  if (n > 1 && n <= 100) n = n / 100
  return Math.round(Math.min(0.88, Math.max(0.2, n)) * 100) / 100
}

export function speedFactor(speed: SpeedMode): number {
  switch (speed) {
    case 'calm':
      return 0.55
    case 'hyper':
      return 1.85
    case 'still':
      return 0
    default:
      return 1
  }
}

export function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

function sanitizeCustomColors(raw: unknown): CustomColorOverrides | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const out: CustomColorOverrides = {}
  const keys: (keyof CustomColorOverrides)[] = ['accent', 'beamPrimary', 'beamSecondary', 'waitingColor', 'surface', 'tint']
  for (const k of keys) {
    const hex = normalizeHex(obj[k])
    if (hex) out[k] = hex
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function normalizeConfig(raw: unknown, fallback: ThemeConfig = DEFAULT_CONFIG): ThemeConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...fallback }
  const obj = raw as Record<string, unknown>
  const preset = typeof obj.preset === 'string' && ID_RE.test(obj.preset.trim()) ? obj.preset.trim() : fallback.preset
  const customColors = sanitizeCustomColors(obj.customColors)
  return {
    preset,
    glowZone: pickEnum(obj.glowZone, GLOW_ZONES, fallback.glowZone),
    beamStyle: pickEnum(obj.beamStyle, BEAM_STYLES, fallback.beamStyle),
    core: pickEnum(obj.core, CORE_STYLES, fallback.core),
    companion: pickEnum(obj.companion, COMPANION_STYLES, fallback.companion),
    atmosphere: pickEnum(obj.atmosphere, ATMOSPHERE_STYLES, fallback.atmosphere),
    glassBlur: clampBlur(obj.glassBlur, fallback.glassBlur),
    glassOpacity: clampOpacity(obj.glassOpacity, fallback.glassOpacity),
    speed: pickEnum(obj.speed, SPEED_MODES, fallback.speed),
    reactive: typeof obj.reactive === 'boolean' ? obj.reactive : fallback.reactive,
    ...(customColors ? { customColors } : {}),
  }
}

const ALLOWED_SVG_TAGS = new Set([
  'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line', 'defs', 'lineargradient', 'radialgradient', 'stop',
])

export function sanitizeCustomSvg(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  let s = raw.trim()
  if (!s || s.length > 16384) return undefined

  for (let pass = 0; pass < 4; pass++) {
    const prev = s
    s = s
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\s*(script|style|foreignObject|iframe|object|embed|clipPath|filter|a|image|use|animate|animateTransform|animateMotion|set)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/<\s*\/?\s*(script|style|foreignObject|iframe|object|embed|clipPath|filter|a|image|use|animate|animateTransform|animateMotion|set)\b[^>]*\/?\s*>/gi, '')
    if (s === prev) break
  }

  s = s
    .replace(/<\s*\/?\s*svg\b[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:style|class|filter)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:xlink:)?href\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+vector-effect\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/\s+clip-path\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/<\s*rect\b[^>]*?(?:width\s*=\s*(?:"(?:1600|\d+%)"|'(?:1600|\d+%)')[^>]*?height\s*=\s*(?:"(?:1000|\d+%)"|'(?:1000|\d+%)')|height\s*=\s*(?:"(?:1000|\d+%)"|'(?:1000|\d+%)')[^>]*?width\s*=\s*(?:"(?:1600|\d+%)"|'(?:1600|\d+%)'))[^>]*\/?\s*>/gi, '')

  if (/\b(?:javascript|data|vbscript)\s*:/i.test(s) || /url\s*\(\s*['"]?\s*(?:https?:|\/\/)/i.test(s)) return undefined

  const openCount = (s.match(/</g) || []).length
  const closeCount = (s.match(/>/g) || []).length
  if (openCount === 0 || openCount !== closeCount) return undefined

  for (const m of s.matchAll(/<\s*\/?\s*([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1]!.toLowerCase()
    const attrs = m[2] || ''
    if (!ALLOWED_SVG_TAGS.has(tag)) return undefined
    const wMatch = /\bwidth\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs)
    const hMatch = /\bheight\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs)
    const wVal = wMatch?.[1] ?? wMatch?.[2] ?? ''
    const hVal = hMatch?.[1] ?? hMatch?.[2] ?? ''
    if (wVal.includes('%') || hVal.includes('%')) return undefined
    const wNum = Number(wVal)
    const hNum = Number(hVal)
    if (Number.isFinite(wNum) && Number.isFinite(hNum) && wNum >= 1600 && hNum >= 1000) return undefined
  }

  s = s.trim()
  return s.length > 0 ? s : undefined
}

export function parseCustomThemeDef(raw: unknown, fallbackId?: string): CustomThemeDef | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const idRaw = typeof obj.id === 'string' ? obj.id.trim().toLowerCase() : fallbackId?.trim().toLowerCase()
  if (!idRaw || !ID_RE.test(idRaw)) return undefined
  const label = typeof obj.label === 'string' && obj.label.trim().length > 0 ? obj.label.trim().slice(0, 48) : idRaw
  const mode: ColorScheme | undefined = obj.mode === 'light' || obj.mode === 'dark' ? obj.mode : undefined

  const pickHexRecord = (src: unknown, keys: readonly string[]): Record<string, string> | undefined => {
    if (!src || typeof src !== 'object' || Array.isArray(src)) return undefined
    const rec = src as Record<string, unknown>
    const out: Record<string, string> = {}
    for (const k of keys) {
      const h = normalizeHex(rec[k])
      if (h) out[k] = h
    }
    return Object.keys(out).length > 0 ? out : undefined
  }

  const roles = pickHexRecord(obj.roles, ['accent', 'danger', 'success', 'warning', 'pro'])
  const surfaces = pickHexRecord(obj.surfaces, ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted'])
  const sceneColors = pickHexRecord(obj.sceneColors, ['skyCenter', 'skyMid', 'skyEdge', 'beamA', 'beamB', 'beamC', 'beamD', 'waitMain', 'waitHot'])

  let config: Partial<Omit<ThemeConfig, 'preset'>> | undefined
  if (obj.config && typeof obj.config === 'object' && !Array.isArray(obj.config)) {
    const c = obj.config as Record<string, unknown>
    const out: Partial<Omit<ThemeConfig, 'preset'>> = {}
    if (typeof c.glowZone === 'string' && (GLOW_ZONES as readonly string[]).includes(c.glowZone)) out.glowZone = c.glowZone as GlowZone
    if (typeof c.beamStyle === 'string' && (BEAM_STYLES as readonly string[]).includes(c.beamStyle)) out.beamStyle = c.beamStyle as BeamStyle
    if (typeof c.core === 'string' && (CORE_STYLES as readonly string[]).includes(c.core)) out.core = c.core as CoreStyle
    if (typeof c.companion === 'string' && (COMPANION_STYLES as readonly string[]).includes(c.companion)) out.companion = c.companion as CompanionStyle
    if (typeof c.atmosphere === 'string' && (ATMOSPHERE_STYLES as readonly string[]).includes(c.atmosphere)) out.atmosphere = c.atmosphere as AtmosphereStyle
    if (c.glassBlur !== undefined) out.glassBlur = clampBlur(c.glassBlur)
    if (c.glassOpacity !== undefined) out.glassOpacity = clampOpacity(c.glassOpacity)
    if (typeof c.speed === 'string' && (SPEED_MODES as readonly string[]).includes(c.speed)) out.speed = c.speed as SpeedMode
    if (typeof c.reactive === 'boolean') out.reactive = c.reactive
    const cc = sanitizeCustomColors(c.customColors)
    if (cc) out.customColors = cc
    if (Object.keys(out).length > 0) config = out
  }

  const customSvg = sanitizeCustomSvg(obj.customSvg)

  return {
    id: idRaw,
    label,
    ...(typeof obj.description === 'string' && obj.description.trim() ? { description: obj.description.trim().slice(0, 140) } : {}),
    ...(typeof obj.basePreset === 'string' && ID_RE.test(obj.basePreset.trim()) ? { basePreset: obj.basePreset.trim() } : {}),
    ...(mode ? { mode } : {}),
    ...(roles ? { roles } : {}),
    ...(surfaces ? { surfaces } : {}),
    ...(sceneColors ? { sceneColors } : {}),
    ...(config ? { config } : {}),
    ...(customSvg ? { customSvg } : {}),
  }
}

export function isCustomThemeDefPayload(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  const obj = raw as Record<string, unknown>
  return (
    typeof obj.id === 'string' &&
    ID_RE.test(obj.id.trim().toLowerCase()) &&
    (obj.config !== undefined ||
      obj.roles !== undefined ||
      obj.surfaces !== undefined ||
      obj.sceneColors !== undefined ||
      obj.customSvg !== undefined ||
      obj.basePreset !== undefined)
  )
}

export function applySetting(
  current: ThemeConfig,
  rawKey: string,
  rawValue: string,
): { ok: boolean; config: ThemeConfig; message: string } {
  const key = rawKey.trim().toLowerCase()
  const val = rawValue.trim()
  const low = val.toLowerCase()

  if (key === 'zone' || key === 'glow' || key === 'glowzone' || key === 'target' || key === 'scope') {
    const mapped =
      low === 'dialog' || low === 'input' || low === 'prompt'
        ? 'composer'
        : low === 'dialog+tasks' || low === 'composer+tasks' || low === 'both' || low === 'focus'
          ? 'composer-tasks'
          : low === 'task' || low === 'agents' || low === 'running'
            ? 'tasks'
            : low === 'app' || low === 'full' || low === 'window'
              ? 'all'
              : low
    if (!(GLOW_ZONES as readonly string[]).includes(mapped)) {
      return { ok: false, config: current, message: `Unknown glow zone "${val}". Choose: ${GLOW_ZONES.join(', ')}` }
    }
    return { ok: true, config: { ...current, glowZone: mapped as GlowZone }, message: `Glow zone -> ${mapped}` }
  }

  if (key === 'beam' || key === 'beamstyle' || key === 'beams') {
    if (!(BEAM_STYLES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown beam style "${val}". Choose: ${BEAM_STYLES.join(', ')}` }
    }
    return { ok: true, config: { ...current, beamStyle: low as BeamStyle }, message: `Beam style -> ${low}` }
  }

  if (key === 'core' || key === 'ball') {
    if (!(CORE_STYLES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown core "${val}". Choose: ${CORE_STYLES.join(', ')}` }
    }
    return { ok: true, config: { ...current, core: low as CoreStyle }, message: `Energy core -> ${low}` }
  }

  if (key === 'companion' || key === 'buddy' || key === 'pet') {
    if (!(COMPANION_STYLES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown companion "${val}". Choose: ${COMPANION_STYLES.join(', ')}` }
    }
    return { ok: true, config: { ...current, companion: low as CompanionStyle }, message: `Companion -> ${low}` }
  }

  if (key === 'atmosphere' || key === 'sky' || key === 'bg' || key === 'style') {
    if (!(ATMOSPHERE_STYLES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown sky atmosphere "${val}". Choose: ${ATMOSPHERE_STYLES.join(', ')}` }
    }
    return { ok: true, config: { ...current, atmosphere: low as AtmosphereStyle }, message: `Atmosphere -> ${low}` }
  }

  if (key === 'blur' || key === 'glassblur') {
    const n = Number(val.replace(/px$/i, ''))
    if (!Number.isFinite(n)) return { ok: false, config: current, message: `Blur must be a number between 0 and 32 (got "${val}").` }
    const blur = clampBlur(n)
    return { ok: true, config: { ...current, glassBlur: blur }, message: `Glass blur -> ${blur}px` }
  }

  if (key === 'opacity' || key === 'glassopacity' || key === 'glass') {
    const n = Number(val.replace(/%$/, ''))
    if (!Number.isFinite(n)) return { ok: false, config: current, message: `Opacity must be 0.20–0.88 or 20%–88% (got "${val}").` }
    const opacity = clampOpacity(n)
    return { ok: true, config: { ...current, glassOpacity: opacity }, message: `Glass opacity -> ${Math.round(opacity * 100)}%` }
  }

  if (key === 'speed' || key === 'motion') {
    if (!(SPEED_MODES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown speed "${val}". Choose: ${SPEED_MODES.join(', ')}` }
    }
    return { ok: true, config: { ...current, speed: low as SpeedMode }, message: `Animation speed -> ${low}` }
  }

  if (key === 'reactive' || key === 'react') {
    if (!['on', 'off', 'true', 'false', '1', '0'].includes(low)) {
      return { ok: false, config: current, message: `Reactive must be on/off (got "${val}").` }
    }
    const reactive = low === 'on' || low === 'true' || low === '1'
    return { ok: true, config: { ...current, reactive }, message: `Reactive state animations -> ${reactive ? 'on' : 'off'}` }
  }

  const colorMap: Record<string, keyof CustomColorOverrides> = {
    accent: 'accent',
    beamprimary: 'beamPrimary',
    beam1: 'beamPrimary',
    beamsecondary: 'beamSecondary',
    beam2: 'beamSecondary',
    waiting: 'waitingColor',
    waitingcolor: 'waitingColor',
    wait: 'waitingColor',
    surface: 'surface',
    tint: 'tint',
    glasstint: 'tint',
  }

  const colorKey = colorMap[key]
  if (colorKey) {
    if (low === 'clear' || low === 'reset' || low === 'default' || low === 'none') {
      const nextColors = { ...(current.customColors ?? {}) }
      delete nextColors[colorKey]
      const next: ThemeConfig = { ...current }
      if (Object.keys(nextColors).length > 0) next.customColors = nextColors
      else delete next.customColors
      return { ok: true, config: next, message: `Cleared custom color "${colorKey}"` }
    }
    const hex = normalizeHex(val)
    if (!hex) return { ok: false, config: current, message: `Color "${colorKey}" expects a 6-digit hex like #38bdf8 (or "clear").` }
    return {
      ok: true,
      config: { ...current, customColors: { ...(current.customColors ?? {}), [colorKey]: hex } },
      message: `Custom ${colorKey} -> ${hex}`,
    }
  }

  return {
    ok: false,
    config: current,
    message: `Unknown setting "${rawKey}". Valid keys: zone, beam, sky, core, companion, blur, opacity, speed, reactive, accent, beam1, beam2, wait, surface, tint`,
  }
}

export function cycleValue<T>(list: readonly T[], current: T): T {
  const idx = list.indexOf(current)
  return list[(idx + 1) % list.length]!
}

export const GLASS_STEPS: readonly { blur: number; opacity: number; tag: string }[] = [
  { blur: 10, opacity: 0.44, tag: 'Clear' },
  { blur: 16, opacity: 0.56, tag: 'Balanced' },
  { blur: 20, opacity: 0.62, tag: 'Frosted' },
  { blur: 24, opacity: 0.74, tag: 'Deep' },
]

export function nextGlassStep(current: ThemeConfig): { blur: number; opacity: number; tag: string } {
  const idx = GLASS_STEPS.findIndex(s => Math.abs(s.blur - current.glassBlur) <= 2 && Math.abs(s.opacity - current.glassOpacity) <= 0.05)
  return GLASS_STEPS[(idx + 1) % GLASS_STEPS.length]!
}
