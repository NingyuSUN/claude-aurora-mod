// Configuration schema, defaults, validation, sanitization, and option mutation helpers.

import type {
  ActivatePayload,
  AtmosphereStyle,
  BeamStyle,
  BuiltinCompanionStyle,
  ColorScheme,
  CompanionStyle,
  CoreStyle,
  CustomColorOverrides,
  CustomThemeDef,
  EffectToggles,
  GlowZone,
  SpeedMode,
  StandaloneBuddyDef,
  ThemeConfig,
  ThemeConfigPatch,
} from '../types'

export const GLOW_ZONES: readonly GlowZone[] = ['composer-tasks', 'composer', 'tasks', 'frame', 'all', 'off']
export const BEAM_STYLES: readonly BeamStyle[] = [
  'liquid',
  'industrial',
  'pixel',
  'swiss',
  'phosphor',
  'frost',
  'aurora',
  'pulse',
  'cyber',
  'minimal',
  'off',
]
export const CORE_STYLES: readonly CoreStyle[] = ['none', 'pokeball', 'masterball', 'greatball', 'ultraball']
export const COMPANION_STYLES: readonly BuiltinCompanionStyle[] = ['none', 'bongocat', 'pikachu', 'umbreon', 'gengar', 'eevee', 'custom']

export function isBuiltinCompanion(value: string): value is BuiltinCompanionStyle {
  return (COMPANION_STYLES as readonly string[]).includes(value)
}

export function normalizeCompanionId(value: unknown, fallback: CompanionStyle): CompanionStyle {
  if (typeof value !== 'string') return fallback
  const low = value.trim().toLowerCase()
  if (isBuiltinCompanion(low)) return low
  if (THEME_ID_RE.test(low)) return low
  return fallback
}

export const CREATE_SWATCHES: readonly { id: string; label: string; accent: string; beamPrimary: string; beamSecondary: string }[] = [
  { id: 'cyan', label: 'Cyan', accent: '#38bdf8', beamPrimary: '#38bdf8', beamSecondary: '#818cf8' },
  { id: 'violet', label: 'Violet', accent: '#a855f7', beamPrimary: '#a855f7', beamSecondary: '#38bdf8' },
  { id: 'mint', label: 'Mint', accent: '#37e1be', beamPrimary: '#37e1be', beamSecondary: '#4d6bfe' },
  { id: 'cobalt', label: 'Cobalt', accent: '#4d6bfe', beamPrimary: '#4d6bfe', beamSecondary: '#38bdf8' },
  { id: 'amber', label: 'Amber', accent: '#f59e0b', beamPrimary: '#f59e0b', beamSecondary: '#fb923c' },
  { id: 'rose', label: 'Rose', accent: '#fb7185', beamPrimary: '#fb7185', beamSecondary: '#c084fc' },
  { id: 'orange', label: 'Orange', accent: '#ff6a00', beamPrimary: '#ff6a00', beamSecondary: '#fbbf24' },
]
export const ATMOSPHERE_STYLES: readonly AtmosphereStyle[] = [
  'apple',
  'industrial',
  'pixel',
  'calm',
  'cybergrid',
  'aurora',
  'starfall',
  'swiss',
  'phosphor',
  'nordic',
]
export const SPEED_MODES: readonly SpeedMode[] = ['calm', 'normal', 'hyper', 'still']

// Low-memory by default: 0px GPU backdrop-blur + gentle calm motion keeps Electron RAM minimal
// while preserving crisp targeted dialog & sidebar glow. Users can opt into frosted blur anytime.
export const DEFAULT_CONFIG: ThemeConfig = {
  enabled: true,
  preset: 'apple-glass',
  glowZone: 'composer-tasks',
  beamStyle: 'liquid',
  core: 'none',
  companion: 'none',
  atmosphere: 'apple',
  glassBlur: 0,
  glassOpacity: 0.72,
  speed: 'calm',
  reactive: true,
}

export const ECO_PRESET_OVERRIDES: Pick<ThemeConfig, 'glassBlur' | 'glassOpacity' | 'speed' | 'core' | 'companion' | 'glowZone'> = {
  glassBlur: 0,
  glassOpacity: 0.72,
  speed: 'still',
  core: 'none',
  companion: 'none',
  glowZone: 'composer-tasks',
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/
export const THEME_ID_RE = /^[a-z][a-z0-9-]{0,31}$/
const ID_RE = THEME_ID_RE
const COLOR_KEYS = ['accent', 'beamPrimary', 'beamSecondary', 'waitingColor', 'surface', 'tint'] as const
const EFFECT_KEYS = ['background', 'composer', 'sidebar', 'buddy'] as const

export function isEffectOn(cfg: ThemeConfig, key: keyof EffectToggles): boolean {
  return cfg.effects?.[key] !== false
}

export function sanitizeEffects(raw: unknown): EffectToggles | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const out: EffectToggles = {}
  for (const k of EFFECT_KEYS) {
    if (obj[k] === false) out[k] = false
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function withEffectToggle(cfg: ThemeConfig, key: keyof EffectToggles, enabled: boolean): ThemeConfig {
  const nextEffects: EffectToggles = { ...(cfg.effects ?? {}) }
  if (enabled) delete nextEffects[key]
  else nextEffects[key] = false
  const next: ThemeConfig = { ...cfg }
  if (Object.keys(nextEffects).length > 0) next.effects = nextEffects
  else delete next.effects
  return next
}
const COLOR_ALIASES: Partial<Record<keyof CustomColorOverrides, string>> = {
  beamPrimary: 'beam1', beamSecondary: 'beam2', waitingColor: 'wait',
}
const CLEAR_COLOR_VALUES = ['clear', 'none', 'default', 'reset']

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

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
  for (const k of COLOR_KEYS) {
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
  const effects = sanitizeEffects(obj.effects)
  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : fallback.enabled,
    preset,
    glowZone: pickEnum(obj.glowZone, GLOW_ZONES, fallback.glowZone),
    beamStyle: pickEnum(obj.beamStyle, BEAM_STYLES, fallback.beamStyle),
    core: pickEnum(obj.core, CORE_STYLES, fallback.core),
    companion: normalizeCompanionId(obj.companion, fallback.companion),
    atmosphere: pickEnum(obj.atmosphere, ATMOSPHERE_STYLES, fallback.atmosphere),
    glassBlur: clampBlur(obj.glassBlur, fallback.glassBlur),
    glassOpacity: clampOpacity(obj.glassOpacity, fallback.glassOpacity),
    speed: pickEnum(obj.speed, SPEED_MODES, fallback.speed),
    reactive: typeof obj.reactive === 'boolean' ? obj.reactive : fallback.reactive,
    ...(customColors ? { customColors } : {}),
    ...(effects ? { effects } : {}),
  }
}

function parseColorChange(value: unknown): string | null | undefined {
  if (value === null || (typeof value === 'string' && CLEAR_COLOR_VALUES.includes(value.trim().toLowerCase()))) {
    return null
  }
  return normalizeHex(value)
}

function parseConfigPatch(raw: unknown): ThemeConfigPatch | undefined {
  if (!isPlainObject(raw)) return undefined
  const patch: ThemeConfigPatch = {}
  const preset = typeof raw.preset === 'string' ? raw.preset.trim().toLowerCase() : ''
  if (THEME_ID_RE.test(preset)) patch.preset = preset

  // Use the same units, bounds and value aliases as /aurora set.
  function setting<K extends Exclude<keyof ThemeConfig, 'preset' | 'customColors'>>(key: K, value: unknown) {
    const numeric = (key === 'glassBlur' || key === 'glassOpacity') && typeof value === 'number'
    const boolean = key === 'reactive' && typeof value === 'boolean'
    if (!numeric && !boolean && (typeof value !== 'string' || !value.trim())) return
    const result = applySetting(DEFAULT_CONFIG, key, String(value))
    if (result.ok) patch[key] = result.config[key]
  }
  setting('enabled', raw.enabled)
  setting('glowZone', raw.glowZone ?? raw.zone)
  setting('beamStyle', raw.beamStyle ?? raw.beam)
  setting('core', raw.core)
  if (typeof raw.companion === 'string' && raw.companion.trim()) {
    const low = raw.companion.trim().toLowerCase()
    const res = applySetting(DEFAULT_CONFIG, 'companion', low)
    if (res.ok) patch.companion = res.config.companion
    else if (THEME_ID_RE.test(low)) patch.companion = low
  }
  setting('atmosphere', raw.atmosphere ?? raw.sky)
  setting('glassBlur', raw.glassBlur ?? raw.blur)
  setting('glassOpacity', raw.glassOpacity ?? raw.opacity)
  setting('speed', raw.speed)
  setting('reactive', raw.reactive)

  const nested = isPlainObject(raw.customColors) ? raw.customColors : {}
  const colors: NonNullable<ThemeConfigPatch['customColors']> = {}
  for (const key of COLOR_KEYS) {
    const alias = COLOR_ALIASES[key]
    let change = parseColorChange(raw[key])
    if (change === undefined && alias) change = parseColorChange(raw[alias])
    if (change === undefined) change = raw.customColors === null ? null : parseColorChange(nested[key])
    if (change !== undefined) colors[key] = change
  }
  if (raw.customColors === null && Object.values(colors).every(color => color === null)) patch.customColors = null
  else if (Object.keys(colors).length) patch.customColors = colors

  if (raw.effects === null) {
    patch.effects = null
  } else if (isPlainObject(raw.effects)) {
    const fx: Partial<EffectToggles> = {}
    for (const k of EFFECT_KEYS) {
      if (typeof raw.effects[k] === 'boolean') fx[k] = raw.effects[k] as boolean
    }
    if (Object.keys(fx).length > 0) patch.effects = fx
  }
  return Object.keys(patch).length ? patch : undefined
}

export function applyConfigPatch(base: ThemeConfig, rawPatch: unknown): ThemeConfig | undefined {
  const patch = parseConfigPatch(rawPatch)
  if (!patch) return undefined
  const { customColors, effects, ...fields } = patch
  let next: ThemeConfig = { ...base, ...fields }
  const colors = { ...base.customColors }
  for (const key of COLOR_KEYS) {
    const value = customColors === null ? null : customColors?.[key]
    if (value === null) delete colors[key]
    else if (value !== undefined) colors[key] = value
  }
  if (Object.keys(colors).length) next.customColors = colors
  else delete next.customColors
  if (effects === null) {
    delete next.effects
  } else if (effects) {
    for (const k of EFFECT_KEYS) {
      if (typeof effects[k] === 'boolean') next = withEffectToggle(next, k, effects[k]!)
    }
  }
  return next
}

export function parseStandaloneBuddyDef(raw: unknown, fallbackId?: string): StandaloneBuddyDef | undefined {
  if (!isPlainObject(raw)) return undefined
  const idRaw = typeof raw.id === 'string' ? raw.id.trim().toLowerCase() : fallbackId?.trim().toLowerCase()
  if (!idRaw || !ID_RE.test(idRaw) || isBuiltinCompanion(idRaw)) return undefined
  const svg = sanitizeCustomSvg(raw.svg)
  if (!svg) return undefined
  const tapSvg = sanitizeCustomSvg(raw.tapSvg)
  const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim().slice(0, 32) : idRaw
  return { id: idRaw, label, svg, ...(tapSvg ? { tapSvg } : {}) }
}

export function parseActivatePayload(raw: unknown): ActivatePayload | undefined {
  if (!isPlainObject(raw) || typeof raw.ts !== 'number' || !Number.isFinite(raw.ts) || raw.ts <= 0) return undefined
  const candidate = typeof raw.id === 'string' ? raw.id.trim().toLowerCase() : ''
  const id = THEME_ID_RE.test(candidate) ? candidate : undefined
  const label = typeof raw.label === 'string' ? raw.label.trim().slice(0, 48) : ''
  const theme = parseCustomThemeDef(raw.theme, id)
  const buddy = parseStandaloneBuddyDef(raw.buddy)
  const configPatch = parseConfigPatch(raw.configPatch)
  if (!id && !theme && !buddy && !configPatch) return undefined
  return {
    ts: raw.ts,
    ...(id && { id }),
    ...(label && { label }),
    ...(theme && { theme }),
    ...(buddy && { buddy }),
    ...(configPatch && { configPatch }),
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
    if (typeof c.companion === 'string') {
      const compLow = c.companion.trim().toLowerCase()
      if (isBuiltinCompanion(compLow) || THEME_ID_RE.test(compLow)) out.companion = compLow
    }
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
  let customBuddy: CustomThemeDef['customBuddy']
  if (obj.customBuddy && typeof obj.customBuddy === 'object' && !Array.isArray(obj.customBuddy)) {
    const b = obj.customBuddy as Record<string, unknown>
    const svg = sanitizeCustomSvg(b.svg)
    if (svg) {
      const tapSvg = sanitizeCustomSvg(b.tapSvg)
      const bLabel = typeof b.label === 'string' && b.label.trim() ? b.label.trim().slice(0, 32) : undefined
      customBuddy = { ...(bLabel ? { label: bLabel } : {}), svg, ...(tapSvg ? { tapSvg } : {}) }
    }
  }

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
    ...(customBuddy ? { customBuddy } : {}),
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
      obj.customBuddy !== undefined ||
      obj.basePreset !== undefined)
  )
}

export function applySetting(
  current: ThemeConfig,
  rawKey: string,
  rawValue: string,
  customBuddyIds: readonly string[] = [],
): { ok: boolean; config: ThemeConfig; message: string } {
  const key = rawKey.trim().toLowerCase()
  const val = rawValue.trim()
  const low = val.toLowerCase()

  if (key === 'enabled' || key === 'power' || key === 'on') {
    if (!['on', 'off', 'true', 'false', '1', '0'].includes(low)) {
      return { ok: false, config: current, message: `Enabled must be on/off (got "${val}").` }
    }
    const enabled = low === 'on' || low === 'true' || low === '1'
    return { ok: true, config: { ...current, enabled }, message: `Claude Aurora -> ${enabled ? 'ON' : 'OFF'}` }
  }

  const effectAliasMap: Record<string, keyof EffectToggles> = {
    bg: 'background',
    background: 'background',
    fxbackground: 'background',
    chat: 'composer',
    composer: 'composer',
    dialog: 'composer',
    fxcomposer: 'composer',
    sidebar: 'sidebar',
    tasks: 'sidebar',
    running: 'sidebar',
    fxsidebar: 'sidebar',
    fxbuddy: 'buddy',
    buddytoggle: 'buddy',
  }
  const fxKey = Object.hasOwn(effectAliasMap, key) ? effectAliasMap[key] : undefined
  if (fxKey) {
    if (!['on', 'off', 'true', 'false', '1', '0', 'toggle'].includes(low)) {
      return { ok: false, config: current, message: `Effect "${fxKey}" must be on, off, or toggle (got "${val}").` }
    }
    const nextVal = low === 'toggle' ? !isEffectOn(current, fxKey) : low === 'on' || low === 'true' || low === '1'
    return {
      ok: true,
      config: withEffectToggle(current, fxKey, nextVal),
      message: `Effect ${fxKey} -> ${nextVal ? 'ON' : 'OFF'}`,
    }
  }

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
    const aliasMap: Record<string, CompanionStyle> = {
      bongo: 'bongocat',
      cat: 'bongocat',
      'bongo-cat': 'bongocat',
      pika: 'pikachu',
      umb: 'umbreon',
      gen: 'gengar',
      off: 'none',
    }
    const mapped = aliasMap[low] ?? low
    const valid = isBuiltinCompanion(mapped) || customBuddyIds.includes(mapped)
    if (!valid) {
      const choices = [...COMPANION_STYLES, ...customBuddyIds]
      return { ok: false, config: current, message: `Unknown companion "${val}". Choose: ${choices.join(', ')}` }
    }
    return { ok: true, config: { ...current, companion: mapped }, message: `Companion -> ${mapped}` }
  }

  if (key === 'atmosphere' || key === 'sky' || key === 'bg' || key === 'style') {
    if (!(ATMOSPHERE_STYLES as readonly string[]).includes(low)) {
      return { ok: false, config: current, message: `Unknown sky atmosphere "${val}". Choose: ${ATMOSPHERE_STYLES.join(', ')}` }
    }
    return { ok: true, config: { ...current, atmosphere: low as AtmosphereStyle }, message: `Atmosphere -> ${low}` }
  }

  if (key === 'blur' || key === 'glassblur') {
    const amount = val.replace(/px$/i, '').trim()
    const n = amount ? Number(amount) : NaN
    if (!Number.isFinite(n)) return { ok: false, config: current, message: `Blur must be a number between 0 and 32 (got "${val}").` }
    const blur = clampBlur(n)
    return { ok: true, config: { ...current, glassBlur: blur }, message: `Glass blur -> ${blur}px` }
  }

  if (key === 'opacity' || key === 'glassopacity' || key === 'glass') {
    const amount = val.replace(/%$/, '').trim()
    const n = amount ? Number(amount) : NaN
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

  const colorKey = Object.hasOwn(colorMap, key) ? colorMap[key] : undefined
  if (colorKey) {
    if (CLEAR_COLOR_VALUES.includes(low)) {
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
  { blur: 0, opacity: 0.72, tag: 'Eco' },
  { blur: 6, opacity: 0.52, tag: 'Crisp' },
  { blur: 12, opacity: 0.62, tag: 'Balanced' },
  { blur: 16, opacity: 0.7, tag: 'Frosted' },
]

export function nextGlassStep(current: ThemeConfig): { blur: number; opacity: number; tag: string } {
  const idx = GLASS_STEPS.findIndex(s => Math.abs(s.blur - current.glassBlur) <= 2 && Math.abs(s.opacity - current.glassOpacity) <= 0.05)
  return GLASS_STEPS[(idx + 1) % GLASS_STEPS.length]!
}

export type BuddyMilestoneTier = 0 | 1 | 2 | 3 | 4

export interface BuddyMilestoneInfo {
  tier: BuddyMilestoneTier
  name: string
  badge: string
  nextAt: number
}

export interface BuddyMilestoneCrossing {
  threshold: number
  tier: 1 | 2 | 3 | 4
  name: string
  toast: string
}

export function buddyMilestoneRank(rawCount: number): number {
  const n = Math.max(0, Math.floor(rawCount))
  if (n < 10) return 0
  if (n < 100) return 1
  if (n < 200) return 2
  if (n < 500) return 3
  return 4 + Math.floor((n - 500) / 500)
}

export function buddyMilestoneFor(rawCount: number): BuddyMilestoneInfo {
  const n = Math.max(0, Math.floor(rawCount))
  if (n >= 500) {
    const milestoneStep = Math.floor(n / 500) * 500
    return {
      tier: 4,
      name: 'Celestial Supernova',
      badge: `★ Tier 4 · ${milestoneStep}+`,
      nextAt: milestoneStep + 500,
    }
  }
  if (n >= 200) {
    return { tier: 3, name: 'Solar Crown', badge: '★ Tier 3 · 200+', nextAt: 500 }
  }
  if (n >= 100) {
    return { tier: 2, name: 'Neon Prism', badge: '★ Tier 2 · 100+', nextAt: 200 }
  }
  if (n >= 10) {
    return { tier: 1, name: 'Golden Spark', badge: '★ Tier 1 · 10+', nextAt: 100 }
  }
  return { tier: 0, name: 'Starter', badge: 'Next: 10', nextAt: 10 }
}

export function crossedBuddyMilestone(prevRaw: number, nextRaw: number): BuddyMilestoneCrossing | undefined {
  const prevRank = buddyMilestoneRank(prevRaw)
  const nextRank = buddyMilestoneRank(nextRaw)
  if (nextRank <= prevRank) return undefined
  if (nextRank === 1) {
    return {
      threshold: 10,
      tier: 1,
      name: 'Golden Spark',
      toast: '✦ 10 Taps! Tier 1 Unlocked: Golden Spark (Golden LED Rim)',
    }
  }
  if (nextRank === 2) {
    return {
      threshold: 100,
      tier: 2,
      name: 'Neon Prism',
      toast: '✦ 100 Taps! Tier 2 Unlocked: Neon Prism (Cyan-Violet Prism Aura)',
    }
  }
  if (nextRank === 3) {
    return {
      threshold: 200,
      tier: 3,
      name: 'Solar Crown',
      toast: '👑 200 Taps! Tier 3 Unlocked: Solar Crown (Floating Golden Crown!)',
    }
  }
  if (nextRank === 4) {
    return {
      threshold: 500,
      tier: 4,
      name: 'Celestial Supernova',
      toast: '🌟 500 Taps! Tier 4 Unlocked: Celestial Supernova (Rainbow Crown & Prismatic Glow!)',
    }
  }
  const threshold = (nextRank - 3) * 500
  return {
    threshold,
    tier: 4,
    name: 'Celestial Supernova',
    toast: `🌌 ${threshold} Taps! Legendary Celestial Supernova Encore!`,
  }
}
