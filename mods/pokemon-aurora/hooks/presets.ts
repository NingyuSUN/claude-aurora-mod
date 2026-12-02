// Curated Anime & Pokémon theme presets (5 Dark + 1 Light), each paired with
// WCAG-AA contrast-verified Desktop UI palettes and rich SVG scene color tokens.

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
    label: 'Pokémon Aurora',
    shortLabel: '⚡ Pikachu',
    description: 'Starlit indigo with Agy-Powertools cyan-violet aurora beams, Poké Ball core & Pikachu.',
    mode: 'dark',
    defaults: {
      beamStyle: 'aurora',
      core: 'pokeball',
      companion: 'pikachu',
      atmosphere: 'aurora',
      glassBlur: 16,
      glassOpacity: 0.6,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#38bdf8',
        danger: '#ef4e5e',
        success: '#4cd98c',
        warning: '#f2b830',
        pro: '#a777f5',
      },
      anchors: {
        'surface-0': '#080b15',
        'surface-1': '#0e1321',
        'surface-2': '#13192a',
        'surface-3': '#171f32',
        'text-primary': '#f2f6ff',
        'text-secondary': '#c2d0ea',
        'text-muted': '#90a2c4',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#13244a',
      skyMid: '#0a1126',
      skyEdge: '#050814',
      skyWaitCenter: '#241c38',
      skyErrCenter: '#2d1020',
      beamA: '#38bdf8',
      beamB: '#a855f7',
      beamC: '#ef4444',
      beamD: '#facc15',
      beamBright: '#67e8f9',
      waitMain: '#facc15',
      waitHot: '#fef08a',
      waitSub: '#f59e0b',
      errMain: '#f43f5e',
      errHot: '#fda4af',
      hillFarTop: '#141e3c',
      hillFarBot: '#070b17',
      hillNearTop: '#101830',
      hillNearBot: '#050812',
      starColors: ['#e0f2fe', '#ffffff', '#38bdf8', '#fef08a', '#ddd6fe'],
      moteColors: ['#67e8f9', '#a855f7', '#34d399', '#fef08a'],
      inkDark: '#0b1120',
      glassTint: '#080c18',
    },
  },
  {
    id: 'gengar-neon',
    label: 'Gengar Phantom Neon',
    shortLabel: '👻 Gengar',
    description: 'Cyber-phantom violet night with Master Ball psychic rings & mischievous Gengar.',
    mode: 'dark',
    defaults: {
      beamStyle: 'cyber',
      core: 'masterball',
      companion: 'gengar',
      atmosphere: 'cybergrid',
      glassBlur: 14,
      glassOpacity: 0.58,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#c084fc',
        danger: '#f45d7a',
        success: '#4cd9a0',
        warning: '#f3bd3c',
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
      skyCenter: '#261447',
      skyMid: '#120a26',
      skyEdge: '#070412',
      skyWaitCenter: '#331d3d',
      skyErrCenter: '#3a0e24',
      beamA: '#c084fc',
      beamB: '#ec4899',
      beamC: '#22d3ee',
      beamD: '#a855f7',
      beamBright: '#f0abfc',
      waitMain: '#fbbf24',
      waitHot: '#fef08a',
      waitSub: '#f97316',
      errMain: '#fb7185',
      errHot: '#fecdd3',
      hillFarTop: '#21133a',
      hillFarBot: '#090514',
      hillNearTop: '#180d2c',
      hillNearBot: '#06030d',
      starColors: ['#f5d0fe', '#ffffff', '#c084fc', '#67e8f9', '#fbcfe8'],
      moteColors: ['#e879f9', '#a855f7', '#22d3ee', '#fb7185'],
      inkDark: '#0f081e',
      glassTint: '#0d081a',
    },
  },
  {
    id: 'rayquaza-emerald',
    label: 'Rayquaza Sky Aurora',
    shortLabel: '🐉 Rayquaza',
    description: 'Stratosphere emerald jade aurora with Ultra Ball orbital core & starfall meteors.',
    mode: 'dark',
    defaults: {
      beamStyle: 'aurora',
      core: 'ultraball',
      companion: 'none',
      atmosphere: 'starfall',
      glassBlur: 15,
      glassOpacity: 0.56,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#34d399',
        danger: '#f25c6b',
        success: '#4cd98c',
        warning: '#f2c138',
        pro: '#38bdf8',
      },
      anchors: {
        'surface-0': '#060f0e',
        'surface-1': '#0a1615',
        'surface-2': '#0f1d1b',
        'surface-3': '#132321',
        'text-primary': '#f2fffb',
        'text-secondary': '#c2ded6',
        'text-muted': '#8bafa5',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#0d3632',
      skyMid: '#071c1b',
      skyEdge: '#030c0d',
      skyWaitCenter: '#272617',
      skyErrCenter: '#2e1118',
      beamA: '#34d399',
      beamB: '#22d3ee',
      beamC: '#facc15',
      beamD: '#10b981',
      beamBright: '#6ee7b7',
      waitMain: '#facc15',
      waitHot: '#fef08a',
      waitSub: '#f59e0b',
      errMain: '#f43f5e',
      errHot: '#fda4af',
      hillFarTop: '#0d2a27',
      hillFarBot: '#040e0d',
      hillNearTop: '#09201e',
      hillNearBot: '#030a0a',
      starColors: ['#d1fae5', '#ffffff', '#34d399', '#fef08a', '#a5f3fc'],
      moteColors: ['#34d399', '#2dd4bf', '#facc15', '#67e8f9'],
      inkDark: '#061614',
      glassTint: '#061412',
    },
  },
  {
    id: 'charizard-ember',
    label: 'Charizard Solar Ember',
    shortLabel: '🔥 Charizard',
    description: 'Volcanic obsidian dusk with blazing orange-gold pulse beams & Great Ball core.',
    mode: 'dark',
    defaults: {
      beamStyle: 'pulse',
      core: 'greatball',
      companion: 'pikachu',
      atmosphere: 'starfall',
      glassBlur: 16,
      glassOpacity: 0.62,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#fb923c',
        danger: '#f25767',
        success: '#4cd98c',
        warning: '#f5c23b',
        pro: '#e879f9',
      },
      anchors: {
        'surface-0': '#120c0c',
        'surface-1': '#1b1414',
        'surface-2': '#211919',
        'surface-3': '#261d1d',
        'text-primary': '#ffffff',
        'text-secondary': '#e0c8be',
        'text-muted': '#b3958a',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#3d1912',
      skyMid: '#1d0d0c',
      skyEdge: '#0b0506',
      skyWaitCenter: '#3b280f',
      skyErrCenter: '#450d16',
      beamA: '#fb923c',
      beamB: '#ef4444',
      beamC: '#facc15',
      beamD: '#f97316',
      beamBright: '#fed7aa',
      waitMain: '#facc15',
      waitHot: '#fef08a',
      waitSub: '#f59e0b',
      errMain: '#fb7185',
      errHot: '#fecdd3',
      hillFarTop: '#2d1512',
      hillFarBot: '#0f0606',
      hillNearTop: '#210f0d',
      hillNearBot: '#090404',
      starColors: ['#ffedd5', '#ffffff', '#fdba74', '#fef08a', '#fda4af'],
      moteColors: ['#fb923c', '#facc15', '#f43f5e', '#fed7aa'],
      inkDark: '#160909',
      glassTint: '#140b0a',
    },
  },
  {
    id: 'umbreon-moonlight',
    label: 'Umbreon Eclipse',
    shortLabel: '🌙 Umbreon',
    description: 'Ultra-calm midnight eclipse with golden moon rings, minimal shimmer & Umbreon.',
    mode: 'dark',
    defaults: {
      beamStyle: 'minimal',
      core: 'ultraball',
      companion: 'umbreon',
      atmosphere: 'calm',
      glassBlur: 18,
      glassOpacity: 0.64,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#f5c542',
        danger: '#ef5365',
        success: '#4cd98c',
        warning: '#f5b83d',
        pro: '#60a5fa',
      },
      anchors: {
        'surface-0': '#080b15',
        'surface-1': '#0f1423',
        'surface-2': '#141a2c',
        'surface-3': '#182035',
        'text-primary': '#f8faff',
        'text-secondary': '#c8d1e6',
        'text-muted': '#92a0bd',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#131d38',
      skyMid: '#090e1e',
      skyEdge: '#04060d',
      skyWaitCenter: '#262018',
      skyErrCenter: '#2a0f1b',
      beamA: '#facc15',
      beamB: '#38bdf8',
      beamC: '#818cf8',
      beamD: '#fde047',
      beamBright: '#fef08a',
      waitMain: '#fde047',
      waitHot: '#fef9c3',
      waitSub: '#f59e0b',
      errMain: '#f43f5e',
      errHot: '#fda4af',
      hillFarTop: '#121a30',
      hillFarBot: '#050812',
      hillNearTop: '#0d1426',
      hillNearBot: '#04060d',
      starColors: ['#fef9c3', '#ffffff', '#bae6fd', '#fde047', '#c7d2fe'],
      moteColors: ['#fde047', '#38bdf8', '#818cf8', '#fef08a'],
      inkDark: '#070a14',
      glassTint: '#080b16',
    },
  },
  {
    id: 'sylveon-pastel',
    label: 'Sylveon Sakura Light',
    shortLabel: '🎀 Sylveon',
    description: 'Daylight anime pastel pearl with sakura-rose & sky-blue aurora ribbons & Eevee.',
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
        accent: '#d63384',
        danger: '#c92a42',
        success: '#168052',
        warning: '#9e5800',
        pro: '#6d4aff',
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
      skyCenter: '#ffe4f2',
      skyMid: '#eef4ff',
      skyEdge: '#f8f2fc',
      skyWaitCenter: '#fff3d6',
      skyErrCenter: '#ffe0e8',
      beamA: '#ec4899',
      beamB: '#38bdf8',
      beamC: '#a855f7',
      beamD: '#f472b6',
      beamBright: '#f9a8d4',
      waitMain: '#f59e0b',
      waitHot: '#fbbf24',
      waitSub: '#ea580c',
      errMain: '#e11d48',
      errHot: '#fb7185',
      hillFarTop: '#e7d5f0',
      hillFarBot: '#d7c2e8',
      hillNearTop: '#d7b8e6',
      hillNearBot: '#c49fd9',
      starColors: ['#f472b6', '#38bdf8', '#a855f7', '#fbbf24', '#ffffff'],
      moteColors: ['#f472b6', '#38bdf8', '#c084fc', '#fbbf24'],
      inkDark: '#2d1e3e',
      glassTint: '#fbf5fc',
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
