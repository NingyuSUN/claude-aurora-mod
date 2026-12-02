export type Signal =
  // Claude is actively working: aurora border beams flow and the core spins.
  | { mode: 'working' }
  // Claude is actively executing a tool call: energized overdrive pulse.
  | { mode: 'tool'; tool: string }
  // A permission prompt appeared and may be auto-resolved shortly: stay calm.
  | { mode: 'asking'; askId: string }
  // Claude finished or needs your input: beams turn alert gold, core wobbles and bursts with stars.
  | { mode: 'waiting'; burst: number }
  // A tool failed or turn aborted: brief crimson shock pulse and warning wave.
  | { mode: 'error'; burst: number }

export type BeamStyle = 'aurora' | 'pulse' | 'cyber' | 'minimal' | 'off'
export type CoreStyle = 'pokeball' | 'masterball' | 'greatball' | 'ultraball' | 'none'
export type CompanionStyle = 'pikachu' | 'umbreon' | 'gengar' | 'eevee' | 'none'
export type AtmosphereStyle = 'aurora' | 'starfall' | 'cybergrid' | 'calm'
export type SpeedMode = 'calm' | 'normal' | 'hyper' | 'still'
export type ColorScheme = 'dark' | 'light'

export interface CustomPaletteOverrides {
  accent?: string
  beamPrimary?: string
  beamSecondary?: string
  waitingColor?: string
  surface?: string
  tint?: string
}

export interface ThemeConfig {
  /** Built-in preset id or user custom theme id from ~/.claude/aurora-themes/ */
  preset: string
  /** Agy-Powertools flowing border & composer beam style */
  beamStyle: BeamStyle
  /** Right-side focal anime emblem / energy core */
  core: CoreStyle
  /** Lower-right anime companion silhouette */
  companion: CompanionStyle
  /** Sky & background atmosphere layer */
  atmosphere: AtmosphereStyle
  /** Frosted glass blur radius in px (0–32) */
  glassBlur: number
  /** Frosted glass opacity (0.20–0.88) */
  glassOpacity: number
  /** Animation speed multiplier preset */
  speed: SpeedMode
  /** React live to tool calls, waiting/approval prompts, and errors */
  reactive: boolean
  /** Optional custom hex color overrides on top of any preset */
  customColors?: CustomPaletteOverrides
}

export interface CustomThemeDef {
  id: string
  label: string
  description?: string
  basePreset?: string
  mode?: ColorScheme
  roles?: {
    accent?: string
    danger?: string
    success?: string
    warning?: string
    pro?: string
  }
  surfaces?: {
    'surface-0': string
    'surface-1'?: string
    'surface-2'?: string
    'surface-3'?: string
    'text-primary': string
    'text-secondary'?: string
    'text-muted'?: string
  }
  sceneColors?: {
    skyCenter?: string
    skyMid?: string
    skyEdge?: string
    beamA?: string
    beamB?: string
    beamC?: string
    beamD?: string
    waitMain?: string
    waitHot?: string
  }
  config?: Partial<ThemeConfig>
  /** Optional sanitized SVG markup injected as a decorative overlay layer in 1600x1000 space */
  customSvg?: string
}

declare module 'claude-code' {
  interface PluginState {
    'pokemon-aurora': {
      signal: Signal
      config: ThemeConfig
      studioOpen: boolean
      customThemes: Record<string, CustomThemeDef>
    }
  }
}
