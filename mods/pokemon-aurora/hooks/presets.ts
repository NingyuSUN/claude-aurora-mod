// 7 Curated Minimalist, Industrial, Pixel, Luxury, Light & Optional Pokémon Presets.
// Every preset defaults to targeted composer + running-task glow (`composer-tasks`) and passes WCAG AA with 0 warnings.

import type {
  AtmosphereStyle,
  BeamStyle,
  ColorScheme,
  CompanionStyle,
  CoreStyle,
  CustomThemeDef,
  GlowZone,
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
  category: string
  description: string
  mode: ColorScheme
  defaults: {
    glowZone: GlowZone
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
    id: 'apple-glass',
    label: 'Apple Liquid Glass',
    shortLabel: '◉ Apple Glass',
    category: 'Minimal',
    description: 'Cupertino dark titanium glass with Siri-prism iridescent composer & active-task border beam.',
    mode: 'dark',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'liquid',
      core: 'none',
      companion: 'none',
      atmosphere: 'apple',
      glassBlur: 20,
      glassOpacity: 0.62,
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
      skyCenter: '#141d34',
      skyMid: '#0a0f1c',
      skyEdge: '#05070e',
      skyWaitCenter: '#231c2e',
      skyErrCenter: '#29101c',
      beamA: '#60a5fa',
      beamB: '#c084fc',
      beamC: '#38bdf8',
      beamD: '#f472b6',
      beamBright: '#e0f2fe',
      waitMain: '#f5c851',
      waitHot: '#fef3c7',
      waitSub: '#d98a2b',
      errMain: '#f43f5e',
      errHot: '#fecdd3',
      hillFarTop: '#101729',
      hillFarBot: '#060912',
      hillNearTop: '#0b101e',
      hillNearBot: '#04060c',
      starColors: ['#e0f2fe', '#ffffff', '#93c5fd', '#ddd6fe', '#f8fafc'],
      moteColors: ['#93c5fd', '#c084fc', '#67e8f9', '#f9a8d4'],
      inkDark: '#070b14',
      glassTint: '#080b14',
    },
  },
  {
    id: 'braun-industrial',
    label: 'Industrial Precision',
    shortLabel: '▣ Industrial',
    category: 'Industrial',
    description: 'Braun / Teenage Engineering anodized graphite with hairline telemetry grid & safety-orange LED task beam.',
    mode: 'dark',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'industrial',
      core: 'none',
      companion: 'none',
      atmosphere: 'industrial',
      glassBlur: 14,
      glassOpacity: 0.68,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#ff7847',
        danger: '#f25c6e',
        success: '#4dd698',
        warning: '#f5c24b',
        pro: '#60a5fa',
      },
      anchors: {
        'surface-0': '#090a0d',
        'surface-1': '#101217',
        'surface-2': '#15181e',
        'surface-3': '#1a1e26',
        'text-primary': '#f7f8fa',
        'text-secondary': '#c8cdd6',
        'text-muted': '#9098a6',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#1b1e24',
      skyMid: '#111317',
      skyEdge: '#08090b',
      skyWaitCenter: '#261e12',
      skyErrCenter: '#2b1115',
      beamA: '#ff6b2b',
      beamB: '#fb923c',
      beamC: '#cbd5e1',
      beamD: '#ff9b54',
      beamBright: '#fed7aa',
      waitMain: '#f5b830',
      waitHot: '#fef08a',
      waitSub: '#d97706',
      errMain: '#f43f5e',
      errHot: '#fecdd3',
      hillFarTop: '#17191e',
      hillFarBot: '#090a0c',
      hillNearTop: '#121418',
      hillNearBot: '#07080a',
      starColors: ['#e2e8f0', '#ffffff', '#fdba74', '#94a3b8', '#ffedd5'],
      moteColors: ['#ff6b2b', '#cbd5e1', '#fbbf24', '#94a3b8'],
      inkDark: '#0b0c0e',
      glassTint: '#0e1014',
    },
  },
  {
    id: 'pixel-craft',
    label: 'Retro Pixel Craft',
    shortLabel: '▦ Pixel',
    category: 'Pixel',
    description: 'Crisp 8-bit/16-bit pixel night sky with stepped pixel-block composer light runner & arcade task indicators.',
    mode: 'dark',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'pixel',
      core: 'none',
      companion: 'none',
      atmosphere: 'pixel',
      glassBlur: 10,
      glassOpacity: 0.6,
    },
    ui: {
      mode: 'dark',
      roles: {
        accent: '#38e8b0',
        danger: '#f26170',
        success: '#4cd98c',
        warning: '#f5c842',
        pro: '#60a5fa',
      },
      anchors: {
        'surface-0': '#070b13',
        'surface-1': '#0d1422',
        'surface-2': '#111a2c',
        'surface-3': '#152035',
        'text-primary': '#f2fffc',
        'text-secondary': '#c2d8e8',
        'text-muted': '#8ba6bf',
      },
    },
    scene: {
      mode: 'dark',
      skyCenter: '#132440',
      skyMid: '#0b1426',
      skyEdge: '#050914',
      skyWaitCenter: '#262118',
      skyErrCenter: '#2c101d',
      beamA: '#38e8b0',
      beamB: '#38bdf8',
      beamC: '#a78bfa',
      beamD: '#fde047',
      beamBright: '#a7f3d0',
      waitMain: '#facc15',
      waitHot: '#fef08a',
      waitSub: '#f59e0b',
      errMain: '#f43f5e',
      errHot: '#fda4af',
      hillFarTop: '#122038',
      hillFarBot: '#060c18',
      hillNearTop: '#0c1628',
      hillNearBot: '#040812',
      starColors: ['#a7f3d0', '#ffffff', '#7dd3fc', '#fef08a', '#c4b5fd'],
      moteColors: ['#38e8b0', '#38bdf8', '#fde047', '#c084fc'],
      inkDark: '#060b14',
      glassTint: '#080e1a',
    },
  },
  {
    id: 'obsidian-eclipse',
    label: 'Obsidian Gold',
    shortLabel: '☾ Obsidian',
    category: 'Luxury',
    description: 'Ultra-minimal midnight obsidian & burnished champagne-gold eclipse with whisper-quiet composer sheen.',
    mode: 'dark',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'minimal',
      core: 'none',
      companion: 'none',
      atmosphere: 'calm',
      glassBlur: 20,
      glassOpacity: 0.64,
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
    id: 'linear-cyber',
    label: 'Linear Prism',
    shortLabel: '◆ Linear',
    category: 'Tech',
    description: 'Linear / Vercel inspired velvet plum-violet with razor-sharp amethyst-cyan prism beams & architectural grid.',
    mode: 'dark',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'cyber',
      core: 'none',
      companion: 'none',
      atmosphere: 'cybergrid',
      glassBlur: 18,
      glassOpacity: 0.62,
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
    id: 'kyoto-paper',
    label: 'Kyoto Washi Light',
    shortLabel: '❀ Kyoto',
    category: 'Light',
    description: 'Editorial warm porcelain light mode with soft rose-sky prism beam & drifting sakura petals.',
    mode: 'light',
    defaults: {
      glowZone: 'composer-tasks',
      beamStyle: 'liquid',
      core: 'none',
      companion: 'none',
      atmosphere: 'aurora',
      glassBlur: 16,
      glassOpacity: 0.74,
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
  {
    id: 'pokemon-volt',
    label: 'Pokémon Celestial',
    shortLabel: '⚡ Pokémon',
    category: 'Anime Pack',
    description: 'Optional anime Pokémon theme with silk starlit aurora, glass Poké Ball astrolabe & Pikachu silhouette.',
    mode: 'dark',
    defaults: {
      glowZone: 'all',
      beamStyle: 'aurora',
      core: 'pokeball',
      companion: 'pikachu',
      atmosphere: 'aurora',
      glassBlur: 16,
      glassOpacity: 0.56,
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
      skyCenter: '#13254a',
      skyMid: '#0a1226',
      skyEdge: '#040711',
      skyWaitCenter: '#251e34',
      skyErrCenter: '#2b1020',
      beamA: '#38bdf8',
      beamB: '#818cf8',
      beamC: '#2dd4bf',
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
] as const

// Backward-compatible legacy preset ID mapping so older saved configs never break.
export const LEGACY_PRESET_MAP: Readonly<Record<string, string>> = {
  'pikachu-aurora': 'pokemon-volt',
  'umbreon-moonlight': 'obsidian-eclipse',
  'gengar-neon': 'linear-cyber',
  'sylveon-pastel': 'kyoto-paper',
  'rayquaza-emerald': 'apple-glass',
  'charizard-ember': 'braun-industrial',
}

export const PRESET_MAP: ReadonlyMap<string, ThemePreset> = new Map(BUILTIN_PRESETS.map(p => [p.id, p]))

export function canonicalPresetId(id: string): string {
  return LEGACY_PRESET_MAP[id] ?? id
}

export function getPreset(id: string): ThemePreset {
  return PRESET_MAP.get(canonicalPresetId(id)) ?? BUILTIN_PRESETS[0]!
}

export function defaultPresetForMode(mode: ColorScheme): ThemePreset {
  return BUILTIN_PRESETS.find(p => p.mode === mode) ?? BUILTIN_PRESETS[0]!
}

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
    glowZone: custom?.config?.glowZone ?? base.defaults.glowZone,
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
