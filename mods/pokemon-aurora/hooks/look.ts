// Desktop palette and translucent frosted-glass backdrop configuration builder.
// Supports all 6 built-in presets (Dark + Light), user custom themes, and live custom hex overrides.

import type { ThemeSetArgs } from 'claude-code'

import type { CustomThemeDef, ThemeConfig } from '../types'
import { DEFAULT_CONFIG } from './config.js'
import { makeColors } from './make-colors.js'
import { BUILTIN_PRESETS, resolveThemePreset, type ThemePreset } from './presets.js'

export const SCENE_NAME = 'pokemon-aurora'

export interface BuiltLook {
  look: ThemeSetArgs
  problems: string[]
  unpaintable?: string
  fellBackToBase: boolean
}

function buildPaletteFor(
  label: string,
  uiBase: ThemePreset,
  mode: 'dark' | 'light',
  custom?: CustomThemeDef,
  config?: ThemeConfig,
) {
  const roles = {
    ...uiBase.ui.roles,
    ...(custom?.roles ?? {}),
    ...(config?.customColors?.accent ? { accent: config.customColors.accent } : {}),
  }

  // When custom.surfaces or config.customColors.surface overrides surface-0, omit intermediate
  // surface-1..3 unless explicitly provided so makeColors interpolates a monotonic OKLab gray ramp.
  const hasCustomSurface = Boolean(config?.customColors?.surface)
  const anchors: { 'surface-0': string; 'text-primary': string } & Partial<
    Record<'surface-1' | 'surface-2' | 'surface-3' | 'text-secondary' | 'text-muted', string>
  > = custom?.surfaces
    ? {
        'surface-0': custom.surfaces['surface-0'] ?? uiBase.ui.anchors['surface-0'],
        'text-primary': custom.surfaces['text-primary'] ?? uiBase.ui.anchors['text-primary'],
        ...(custom.surfaces['surface-1'] ? { 'surface-1': custom.surfaces['surface-1'] } : {}),
        ...(custom.surfaces['surface-2'] ? { 'surface-2': custom.surfaces['surface-2'] } : {}),
        ...(custom.surfaces['surface-3'] ? { 'surface-3': custom.surfaces['surface-3'] } : {}),
        ...(custom.surfaces['text-secondary']
          ? { 'text-secondary': custom.surfaces['text-secondary'] }
          : { 'text-secondary': uiBase.ui.anchors['text-secondary'] }),
        ...(custom.surfaces['text-muted']
          ? { 'text-muted': custom.surfaces['text-muted'] }
          : { 'text-muted': uiBase.ui.anchors['text-muted'] }),
      }
    : { ...uiBase.ui.anchors }

  if (hasCustomSurface && config?.customColors?.surface) {
    anchors['surface-0'] = config.customColors.surface
    delete anchors['surface-1']
    delete anchors['surface-2']
    delete anchors['surface-3']
  }

  const modeSpec = { gray: { anchors } }
  return makeColors({
    label,
    only: mode,
    roles,
    ...(mode === 'dark' ? { dark: modeSpec } : { light: modeSpec }),
  })
}

export function buildLook(
  config: ThemeConfig = DEFAULT_CONFIG,
  customThemes?: Record<string, CustomThemeDef>,
): BuiltLook {
  const { uiBase, custom, scene, mode, label } = resolveThemePreset(config.preset, customThemes)
  const glassTint = config.customColors?.tint ?? scene.glassTint

  let result: ReturnType<typeof makeColors>
  let fellBackToBase = false
  try {
    result = buildPaletteFor(label, uiBase, mode, custom, config)
    const unpaintable = result.problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpaintable !== undefined) {
      // Fall back cleanly to the guaranteed-valid matching-mode base palette so Desktop never rejects the theme.
      result = buildPaletteFor(uiBase.label, uiBase, uiBase.mode)
      fellBackToBase = true
    }
  } catch {
    result = buildPaletteFor(uiBase.label, uiBase, uiBase.mode)
    fellBackToBase = true
  }

  const unpaintable = result.problems.find(line => line.startsWith("Desktop won't paint"))
  return {
    look: {
      colors: result.theme,
      backdrop: {
        scene: SCENE_NAME,
        glass: {
          blur: config.glassBlur,
          tint: glassTint,
          opacity: config.glassOpacity,
        },
      },
      overrideColorScheme: fellBackToBase ? uiBase.mode : mode,
    },
    problems: result.problems,
    unpaintable,
    fellBackToBase,
  }
}

/** Validates every built-in preset at load/test time. */
export function auditBuiltinPresets(): { id: string; problems: string[]; unpaintable?: string }[] {
  return BUILTIN_PRESETS.map(preset => {
    const modeSpec = { gray: { anchors: preset.ui.anchors } }
    const { problems } = makeColors({
      label: preset.label,
      only: preset.mode,
      roles: preset.ui.roles,
      ...(preset.mode === 'dark' ? { dark: modeSpec } : { light: modeSpec }),
    })
    return {
      id: preset.id,
      problems,
      unpaintable: problems.find(line => line.startsWith("Desktop won't paint")),
    }
  })
}

// Backward-compatible default exports (preserving existing tests & imports).
const defaultBuilt = buildLook(DEFAULT_CONFIG)
export const COLOR_PROBLEMS = defaultBuilt.problems
export const UNPAINTABLE = defaultBuilt.unpaintable
export const LOOK: ThemeSetArgs = defaultBuilt.look
