// Pure WCAG-AA palette & Desktop SVG sandbox validator (zero node:* imports so both hooks/tests and CLI can use it).

import {
  ATMOSPHERE_STYLES,
  BEAM_STYLES,
  COMPANION_STYLES,
  CORE_STYLES,
  GLOW_ZONES,
  SPEED_MODES,
  THEME_ID_RE,
} from './config.js'
import { makeColors } from './make-colors.js'
import { BUILTIN_PRESETS, LEGACY_PRESET_MAP, PRESET_MAP } from './presets.js'
import { svgSandboxProblem } from './svg-sandbox.js'

export { svgSandboxProblem }

export interface ThemeValidationResult {
  ok: boolean
  errors: string[]
  problems: string[]
}

const COLOR_KEYS: Record<string, readonly string[]> = {
  roles: ['accent', 'danger', 'success', 'warning', 'pro'],
  surfaces: ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted'],
  sceneColors: ['skyCenter', 'skyMid', 'skyEdge', 'beamA', 'beamB', 'beamC', 'beamD', 'waitMain', 'waitHot'],
  'config.customColors': ['accent', 'beamPrimary', 'beamSecondary', 'waitingColor', 'surface', 'tint'],
}

const ENUMS: Record<string, readonly string[]> = {
  glowZone: GLOW_ZONES,
  beamStyle: BEAM_STYLES,
  core: CORE_STYLES,
  companion: COMPANION_STYLES,
  atmosphere: ATMOSPHERE_STYLES,
  speed: SPEED_MODES,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function checkHexFields(path: string, values: unknown, errors: string[]) {
  if (!isRecord(values)) {
    errors.push(`${path} must be an object of hex colors`)
    return
  }
  const allowed = COLOR_KEYS[path] ?? []
  for (const [key, hex] of Object.entries(values)) {
    if (!allowed.includes(key)) errors.push(`${path}.${key} is an unknown color`)
    if (typeof hex !== 'string' || hex.length !== 7 || !/^#[\da-f]{6}$/i.test(hex)) {
      errors.push(`${path}.${key} must be a six-digit hex color (#rrggbb)`)
    }
  }
}

function checkConfig(config: unknown, errors: string[]) {
  if (!isRecord(config)) {
    errors.push('config must be an object')
    return
  }
  for (const [key, value] of Object.entries(config)) {
    if (Object.hasOwn(ENUMS, key)) {
      const list = ENUMS[key]!
      if (typeof value !== 'string' || !list.includes(value)) {
        errors.push(`config.${key} must be one of ${list.join(', ')}`)
      }
    } else if (key === 'glassBlur') {
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 32) {
        errors.push('config.glassBlur must be an integer from 0 to 32')
      }
    } else if (key === 'glassOpacity') {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0.2 || value > 0.88) {
        errors.push('config.glassOpacity must be a number from 0.20 to 0.88')
      }
    } else if (key === 'reactive' || key === 'enabled') {
      if (typeof value !== 'boolean') errors.push(`config.${key} must be a boolean`)
    } else if (key === 'customColors') {
      checkHexFields('config.customColors', value, errors)
    } else {
      errors.push(`config.${key} is an unknown setting`)
    }
  }
}

function checkPalette(theme: Record<string, any>): string[] {
  const baseId = typeof theme.basePreset === 'string' ? (LEGACY_PRESET_MAP[theme.basePreset] ?? theme.basePreset) : undefined
  const base = baseId ? PRESET_MAP.get(baseId) : undefined
  const mode: 'dark' | 'light' = theme.mode ?? base?.mode ?? 'dark'
  const ui = base?.mode === mode ? base : (BUILTIN_PRESETS.find(p => p.mode === mode) ?? BUILTIN_PRESETS[0]!)
  const overrides = (theme.config?.customColors ?? {}) as Record<string, string | undefined>
  const roles = { ...ui.ui.roles, ...(theme.roles ?? {}) }
  if (overrides.accent) roles.accent = overrides.accent
  const anchors: Record<string, string> = { ...ui.ui.anchors, ...(theme.surfaces ?? {}) }
  for (const key of ['surface-1', 'surface-2', 'surface-3']) {
    if (overrides.surface || (theme.surfaces && !Object.hasOwn(theme.surfaces, key))) delete anchors[key]
  }
  if (overrides.surface) anchors['surface-0'] = overrides.surface
  const modeSpec = { gray: { anchors: anchors as any } }
  return makeColors({
    label: String(theme.label),
    only: mode,
    roles,
    ...(mode === 'dark' ? { dark: modeSpec } : { light: modeSpec }),
  }).problems
}

export function validateThemeDef(raw: unknown): ThemeValidationResult {
  const errors: string[] = []
  let problems: string[] = []
  if (!isRecord(raw)) return { ok: false, errors: ['theme must be a JSON object'], problems }
  if (typeof raw.id !== 'string' || !THEME_ID_RE.test(raw.id) || raw.id !== raw.id.trim()) {
    errors.push('id must match ^[a-z][a-z0-9-]{0,31}$')
  } else if (PRESET_MAP.has(raw.id) || Object.hasOwn(LEGACY_PRESET_MAP, raw.id)) {
    errors.push(`id "${raw.id}" is reserved by a built-in or legacy preset`)
  }
  if (typeof raw.label !== 'string' || !raw.label.trim() || raw.label.length > 48) {
    errors.push('label must contain 1 to 48 characters')
  }
  if (raw.mode !== undefined && raw.mode !== 'dark' && raw.mode !== 'light') {
    errors.push('mode must be dark or light')
  }
  if (
    raw.basePreset !== undefined &&
    (typeof raw.basePreset !== 'string' || (!PRESET_MAP.has(raw.basePreset) && !Object.hasOwn(LEGACY_PRESET_MAP, raw.basePreset)))
  ) {
    errors.push('basePreset must name a built-in or legacy preset')
  }
  for (const path of ['roles', 'surfaces', 'sceneColors']) {
    if (raw[path] !== undefined) checkHexFields(path, raw[path], errors)
  }
  if (raw.config !== undefined) checkConfig(raw.config, errors)
  if (raw.customSvg !== undefined) {
    const problem = svgSandboxProblem(raw.customSvg)
    if (problem) errors.push(`customSvg: ${problem}`)
  }
  if (raw.customBuddy !== undefined) {
    if (!isRecord(raw.customBuddy)) {
      errors.push('customBuddy must be an object with svg (and optional label, tapSvg)')
    } else {
      if (
        raw.customBuddy.label !== undefined &&
        (typeof raw.customBuddy.label !== 'string' || !raw.customBuddy.label.trim() || raw.customBuddy.label.length > 32)
      ) {
        errors.push('customBuddy.label must contain 1 to 32 characters')
      }
      const pSvg = svgSandboxProblem(raw.customBuddy.svg)
      if (pSvg) errors.push(`customBuddy.svg: ${pSvg}`)
      if (raw.customBuddy.tapSvg !== undefined) {
        const pTap = svgSandboxProblem(raw.customBuddy.tapSvg)
        if (pTap) errors.push(`customBuddy.tapSvg: ${pTap}`)
      }
    }
  }
  if (errors.length === 0) {
    try {
      problems = checkPalette(raw)
    } catch (err: any) {
      problems = [String(err?.message ?? err)]
    }
    for (const problem of problems) errors.push(`palette: ${problem}`)
  }
  return { ok: errors.length === 0, errors, problems }
}

export function validateBuddyDef(raw: unknown): ThemeValidationResult {
  const errors: string[] = []
  if (!isRecord(raw)) return { ok: false, errors: ['buddy must be a JSON object'], problems: [] }
  if (typeof raw.id !== 'string' || !THEME_ID_RE.test(raw.id) || raw.id !== raw.id.trim()) {
    errors.push('id must match ^[a-z][a-z0-9-]{0,31}$')
  } else if ((COMPANION_STYLES as readonly string[]).includes(raw.id)) {
    errors.push(`id "${raw.id}" is reserved by a built-in companion`)
  }
  if (raw.label !== undefined && (typeof raw.label !== 'string' || !raw.label.trim() || raw.label.length > 32)) {
    errors.push('label must contain 1 to 32 characters')
  }
  const pSvg = svgSandboxProblem(raw.svg)
  if (pSvg) errors.push(`svg: ${pSvg}`)
  if (raw.tapSvg !== undefined) {
    const pTap = svgSandboxProblem(raw.tapSvg)
    if (pTap) errors.push(`tapSvg: ${pTap}`)
  }
  return { ok: errors.length === 0, errors, problems: [] }
}

export function runValidatorArgs(
  args: readonly string[],
  readInput?: (target: string) => string,
): { exitCode: 0 | 1; stdout: string[]; stderr: string[] } {
  const stdout: string[] = []
  const stderr: string[] = []
  try {
    const isBuddy = args[0] === '--buddy'
    const rest = isBuddy ? args.slice(1) : args
    let input: string
    if (rest.length === 2 && rest[0] === '--json') {
      input = rest[1]!
    } else if (rest.length === 1 && rest[0] !== '--json' && readInput) {
      input = readInput(rest[0]!)
    } else {
      throw new Error("Usage: validate-theme.mjs [--buddy] <file.json | --json '<json>' | ->")
    }
    const parsed = JSON.parse(input)
    const res = isBuddy ? validateBuddyDef(parsed) : validateThemeDef(parsed)
    if (res.ok) {
      stdout.push(`OK: ${(parsed as any).label ?? (parsed as any).id} (${(parsed as any).id})`)
      return { exitCode: 0, stdout, stderr }
    }
    stderr.push(...res.errors)
  } catch (err: any) {
    stderr.push(String(err?.message ?? err))
  }
  return { exitCode: 1, stdout, stderr }
}
