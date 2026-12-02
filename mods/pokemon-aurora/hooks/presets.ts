// Curated Luxury Anime, Celestial & Pokémon theme presets (5 Dark + 1 Editorial Light),
// each paired with WCAG-AA contrast-verified Desktop UI palettes and refined scene color harmonies.

import type {
  AtmosphereStyle,
  BeamStyle,
  ColorScheme,
  CompanionStyle,
  CoreStyle,
  CustomThemeDef,
  ThemeConfig,
} from '../types'

export interface ScenePalette {
  mode: ColorScheme
  skyCenter: string
  skyMid: string
  skyEdge: string
  skyWaitCenter: string
  skyErrCenter: string
  beamA: string
  beamB: string
  beamC: string
  beamD: string
  beamBright: string
  waitMain: string
  waitHot: string
  waitSub: string
  errMain: string
  errHot: string
  hillFarTop: string
  hillFarBot: string
  hillNearTop: string
  hillNearBot: string
  starColors: [string, string, string, string, string]
  moteColors: [string, string, string, string]
  inkDark: string
  glassTint: string
}

export interface PresetPaletteInput {
  mode: ColorScheme
  roles: {
    accent: string
    danger: string
    success: string
    warning: string
    pro: string
  }
  anchors: {
    'surface-0': string
    'surface-1': string
    'surface-2': string
    'surface-3': string
    'text-primary': string
    'text-secondary': string
    'text-muted': string
  }
}

export interface ThemePreset {
  id: string
  label: string
  shortLabel: string
  description: string
  mode: ColorScheme
  defaults: {
    beamStyle: BeamStyle
    core: CoreStyle
    companion: CompanionStyle
    atmosphere: AtmosphereStyle
    glassBlur: number
    glassOpacity: number
  }
  ui: PresetPaletteInput
  scene: ScenePalette
}

export const BUILTIN_PRESETS: readonly ThemePreset[] = [
  {
    id: 'pikachu-aurora',
    label: 'Celestial Volt · Pokémon',
    shortLabel: '⚡ Celestial',
    description: 'Makoto Shinkai twilight indigo with sapphire-platinum silk aurora, champagne-gold arcs & Pikachu.',
    mode: 'dark',
    defaults: {
      beamStyle: 'aurora',
      core: 'pokeball',
      companion: 'pikachu',
      atmosphere: 'aurora',
      glassBlur: 18,
      glassOpacity: 0.58,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#60a5fa',
        danger: '#f26476',
        success: '#4dd698',
        warning: '#f0c451',
        pro: '#a58bf9',
      },
      anchors: {
        'surface-0': '#070a12',
        'surface-1': '#0d121f',
        'surface-2': '#121828',
        'surface-3': '#171f33',
        'text-primary': '#f4f7ff',
        'text-secondary': '#c5d1ea',
        'text-muted': '#8f9fbf',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#13254a',
      skyMid: '#0a1226',
      skyEdge: '#040711',
      skyWaitCenter: '#251e34',
      skyErrCenter: '#2b1020',
      beamA: '#60a5fa',
      beamB: '#818cf8',
      beamC: '#38bdf8',
      beamD: '#fde68a',
      beamBright: '#bae6fd',
      waitMain: '#f6c851',
      waitHot: '#fef3c7',
      waitSub: '#d98a2b',
      errMain: '#f43f5e',
      errHot: '#fecdd3',
      hillFarTop: '#111d38',
      hillFarBot: '#060a16',
      hillNearTop: '#0c1428',
      hillNearBot: '#040710',
      starColors: ['#e0f2fe', '#ffffff', '#93c5fd', '#fef3c7', '#c7d2fe'],
      moteColors: ['#93c5fd', '#a5b4fc', '#5eead4', '#fde68a'],
      inkDark: '#070c19',
      glassTint: '#070a14',
    },
  },
  {
    id: 'umbreon-moonlight',
    label: 'Obsidian Eclipse',
    shortLabel: '☾ Eclipse',
    description: 'Minimalist obsidian & burnished champagne-gold solar eclipse over mirror water — pure luxury dark.',
    mode: 'dark',
    defaults: {
      beamStyle: 'minimal',
      core: 'none',
      companion: 'none',
      atmosphere: 'calm',
      glassBlur: 20,
      glassOpacity: 0.62,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#e8c166',
        danger: '#ef5b6c',
        success: '#4dd698',
        warning: '#f0be4a',
        pro: '#60a5fa',
      },
      anchors: {
        'surface-0': '#080b14',
        'surface-1': '#0f1422',
        'surface-2': '#141a2b',
        'surface-3': '#182034',
        'text-primary': '#f8f9fc',
        'text-secondary': '#c7cedd',
        'text-muted': '#8f99ad',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#181f33',
      skyMid: '#0b0f1b',
      skyEdge: '#04060b',
      skyWaitCenter: '#262118',
      skyErrCenter: '#291019',
      beamA: '#e8c166',
      beamB: '#94a3b8',
      beamC: '#cbd5e1',
      beamD: '#fde68a',
      beamBright: '#fef9c3',
      waitMain: '#f5c85b',
      waitHot: '#fef3c7',
      waitSub: '#d98a2b',
      errMain: '#f43f5e',
      errHot: '#fecdd3',
      hillFarTop: '#121726',
      hillFarBot: '#06080f',
      hillNearTop: '#0c101b',
      hillNearBot: '#04060b',
      starColors: ['#fef9c3', '#ffffff', '#e2e8f0', '#fde68a', '#cbd5e1'],
      moteColors: ['#fde68a', '#e2e8f0', '#93c5fd', '#fef3c7'],
      inkDark: '#06080f',
      glassTint: '#070910',
    },
  },
  {
    id: 'gengar-neon',
    label: 'Obsidian Amethyst',
    shortLabel: '◆ Amethyst',
    description: 'Velvet midnight plum with amethyst silk, rose-quartz prism beams & Master Ball cyber horizon.',
    mode: 'dark',
    defaults: {
      beamStyle: 'cyber',
      core: 'masterball',
      companion: 'gengar',
      atmosphere: 'cybergrid',
      glassBlur: 16,
      glassOpacity: 0.58,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#c084fc',
        danger: '#f2617d',
        success: '#4dd6a4',
        warning: '#f0be4a',
        pro: '#f472b6',
      },
      anchors: {
        'surface-0': '#0b0916',
        'surface-1': '#151226',
        'surface-2': '#1a162e',
        'surface-3': '#1f1a36',
        'text-primary': '#ffffff',
        'text-secondary': '#d4c8ed',
        'text-muted': '#9e8fbd',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#241442',
      skyMid: '#120a24',
      skyEdge: '#060410',
      skyWaitCenter: '#301c36',
      skyErrCenter: '#360e21',
      beamA: '#c084fc',
      beamB: '#f472b6',
      beamC: '#67e8f9',
      beamD: '#a78bfa',
      beamBright: '#f5d0fe',
      waitMain: '#f5c24b',
      waitHot: '#fef3c7',
      waitSub: '#ea7e2f',
      errMain: '#fb7185',
      errHot: '#ffe4e6',
      hillFarTop: '#1d1236',
      hillFarBot: '#090514',
      hillNearTop: '#140c26',
      hillNearBot: '#05030d',
      starColors: ['#f5d0fe', '#ffffff', '#c4b5fd', '#bae6fd', '#fbcfe8'],
      moteColors: ['#e879f9', '#a78bfa', '#67e8f9', '#f9a8d4'],
      inkDark: '#0b0718',
      glassTint: '#0b0816',
    },
  },
  {
    id: 'rayquaza-emerald',
    label: 'Nordic Jade Aurora',
    shortLabel: '✦ Jade',
    description: 'Deep abyssal fjord teal with sweeping emerald-ice northern lights & Makoto Shinkai comet shower.',
    mode: 'dark',
    defaults: {
      beamStyle: 'aurora',
      core: 'ultraball',
      companion: 'none',
      atmosphere: 'starfall',
      glassBlur: 16,
      glassOpacity: 0.56,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#34d399',
        danger: '#f26170',
        success: '#4cd98c',
        warning: '#efc147',
        pro: '#56c2f5',
      },
      anchors: {
        'surface-0': '#050d0e',
        'surface-1': '#0a1618',
        'surface-2': '#0f1e20',
        'surface-3': '#142527',
        'text-primary': '#f2fffd',
        'text-secondary': '#bedcd8',
        'text-muted': '#88ada8',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#0c3538',
      skyMid: '#071b1f',
      skyEdge: '#030b0e',
      skyWaitCenter: '#242419',
      skyErrCenter: '#2c1018',
      beamA: '#2dd4bf',
      beamB: '#38bdf8',
      beamC: '#34d399',
      beamD: '#a7f3d0',
      beamBright: '#ccfbf1',
      waitMain: '#f5c851',
      waitHot: '#fef3c7',
      waitSub: '#d98a2b',
      errMain: '#f43f5e',
      errHot: '#fecdd3',
      hillFarTop: '#0c282a',
      hillFarBot: '#040e10',
      hillNearTop: '#081d1f',
      hillNearBot: '#02090b',
      starColors: ['#ccfbf1', '#ffffff', '#5eead4', '#fef3c7', '#bae6fd'],
      moteColors: ['#5eead4', '#34d399', '#67e8f9', '#fde68a'],
      inkDark: '#051416',
      glassTint: '#051113',
    },
  },
  {
    id: 'charizard-ember',
    label: 'Crimson Sol',
    shortLabel: '▲ Crimson',
    description: 'Smoked volcanic basalt with molten copper-gold light curtains, rising embers & solar rings.',
    mode: 'dark',
    defaults: {
      beamStyle: 'pulse',
      core: 'greatball',
      companion: 'none',
      atmosphere: 'starfall',
      glassBlur: 18,
      glassOpacity: 0.6,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#f59e56',
        danger: '#f25c6e',
        success: '#4dd698',
        warning: '#f5c24b',
        pro: '#e284f5',
      },
      anchors: {
        'surface-0': '#0f0a0b',
        'surface-1': '#181113',
        'surface-2': '#1f1618',
        'surface-3': '#251b1d',
        'text-primary': '#fffaf8',
        'text-secondary': '#dec9c2',
        'text-muted': '#ad948d',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#381915',
      skyMid: '#1a0c0e',
      skyEdge: '#090406',
      skyWaitCenter: '#362612',
      skyErrCenter: '#3d0d17',
      beamA: '#fb923c',
      beamB: '#f43f5e',
      beamC: '#fbbf24',
      beamD: '#fed7aa',
      beamBright: '#ffedd5',
      waitMain: '#fbbf24',
      waitHot: '#fef3c7',
      waitSub: '#ea580c',
      errMain: '#fb7185',
      errHot: '#ffe4e6',
      hillFarTop: '#291414',
      hillFarBot: '#0d0607',
      hillNearTop: '#1d0d0e',
      hillNearBot: '#080304',
      starColors: ['#ffedd5', '#ffffff', '#fdba74', '#fef3c7', '#fecdd3'],
      moteColors: ['#fb923c', '#fbbf24', '#fb7185', '#ffedd5'],
      inkDark: '#130709',
      glassTint: '#110a0b',
    },
  },
  {
    id: 'sylveon-pastel',
    label: 'Sakura Alabaster',
    shortLabel: '❀ Sakura',
    description: 'Japanese editorial porcelain white with dusty sakura-rose & glacial sky ribbons, petals & Eevee.',
    mode: 'light',
    defaults: {
      beamStyle: 'aurora',
      core: 'pokeball',
      companion: 'eevee',
      atmosphere: 'aurora',
      glassBlur: 14,
      glassOpacity: 0.72,
    },
    ui: {
      mode: 'light',
      roles: {
        accent: '#c9387c',
        danger: '#c72c44',
        success: '#177e54',
        warning: '#9c5905',
        pro: '#6b4df5',
      },
      anchors: {
        'surface-0': '#fdfbfe',
        'surface-1': '#fefdfe',
        'surface-2': '#ffffff',
        'surface-3': '#ffffff',
        'text-primary': '#0f0a14',
        'text-secondary': '#453854',
        'text-muted': '#675878',
      },
    },
    scene: {
      mode: 'light',
      skyCenter: '#fce7f3',
      skyMid: '#eef4ff',
      skyEdge: '#f8f5fc',
      skyWaitCenter: '#fef3d8',
      skyErrCenter: '#ffe4ea',
      beamA: '#ec4899',
      beamB: '#38bdf8',
      beamC: '#a78bfa',
      beamD: '#f9a8d4',
      beamBright: '#fbcfe8',
      waitMain: '#f59e0b',
      waitHot: '#fcd34d',
      waitSub: '#d97706',
      errMain: '#e11d48',
      errHot: '#fb7185',
      hillFarTop: '#e6d7ef',
      hillFarBot: '#d7c4e6',
      hillNearTop: '#d5bce6',
      hillNearBot: '#c4a6db',
      starColors: ['#f472b6', '#38bdf8', '#a78bfa', '#f59e0b', '#ffffff'],
      moteColors: ['#f472b6', '#60a5fa', '#c084fc', '#fbbf24'],
      inkDark: '#2c1f3d',
      glassTint: '#faf5fb',
    },
  },
] as const

export const PRESET_MAP: ReadonlyMap<string, ThemePreset> = new Map(BUILTIN_PRESETS.map(p => [p.id, p]))

export function getPreset(id: string): ThemePreset {
  return PRESET_MAP.get(id) ?? BUILTIN_PRESETS[0]!
}

export function defaultPresetForMode(mode: ColorScheme): ThemePreset {
  return BUILTIN_PRESETS.find(p => p.mode === mode) ?? BUILTIN_PRESETS[0]!
}

/** Resolves effective preset + scene palette + config for any built-in or user custom theme. */
export function resolveThemePreset(
  presetId: string,
  customThemes?: Record<string, CustomThemeDef>,
): {
  base: ThemePreset
  uiBase: ThemePreset
  custom?: CustomThemeDef
  scene: ScenePalette
  mode: ColorScheme
  label: string
} {
  const custom = customThemes?.[presetId]
  const base = custom?.basePreset
    ? getPreset(custom.basePreset)
    : custom?.mode
      ? defaultPresetForMode(custom.mode)
      : getPreset(presetId)
  const mode = custom?.mode ?? base.mode
  const uiBase = base.mode === mode ? base : defaultPresetForMode(mode)
  const sc = custom?.sceneColors
  const scene: ScenePalette = {
    ...(base.mode === mode ? base.scene : uiBase.scene),
    mode,
    ...(sc?.skyCenter ? { skyCenter: sc.skyCenter } : {}),
    ...(sc?.skyMid ? { skyMid: sc.skyMid } : {}),
    ...(sc?.skyEdge ? { skyEdge: sc.skyEdge } : {}),
    ...(sc?.beamA ? { beamA: sc.beamA } : {}),
    ...(sc?.beamB ? { beamB: sc.beamB } : {}),
    ...(sc?.beamC ? { beamC: sc.beamC } : {}),
    ...(sc?.beamD ? { beamD: sc.beamD } : {}),
    ...(sc?.waitMain ? { waitMain: sc.waitMain } : {}),
    ...(sc?.waitHot ? { waitHot: sc.waitHot } : {}),
  }
  return {
    base,
    uiBase,
    custom,
    scene,
    mode,
    label: custom?.label ?? base.label,
  }
}

/** Builds a fresh ThemeConfig initialized to a preset's curated defaults (built-in or user custom). */
export function configForPreset(
  presetId: string,
  customThemes?: Record<string, CustomThemeDef>,
  keepReactive = true,
): ThemeConfig {
  const custom = customThemes?.[presetId]
  const base = custom?.basePreset
    ? getPreset(custom.basePreset)
    : custom?.mode
      ? defaultPresetForMode(custom.mode)
      : getPreset(presetId)
  return {
    preset: custom ? custom.id : base.id,
    beamStyle: custom?.config?.beamStyle ?? base.defaults.beamStyle,
    core: custom?.config?.core ?? base.defaults.core,
    companion: custom?.config?.companion ?? base.defaults.companion,
    atmosphere: custom?.config?.atmosphere ?? base.defaults.atmosphere,
    glassBlur: custom?.config?.glassBlur ?? base.defaults.glassBlur,
    glassOpacity: custom?.config?.glassOpacity ?? base.defaults.glassOpacity,
    speed: custom?.config?.speed ?? 'normal',
    reactive: custom?.config?.reactive ?? keepReactive,
    ...(custom?.config?.customColors ? { customColors: custom.config.customColors } : {}),
  }
}
