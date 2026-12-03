export type ColorScheme = 'dark' | 'light'

export type BeamStyle =
  | 'liquid'
  | 'industrial'
  | 'pixel'
  | 'swiss'
  | 'phosphor'
  | 'frost'
  | 'aurora'
  | 'pulse'
  | 'cyber'
  | 'minimal'
  | 'off'

export type GlowZone = 'composer-tasks' | 'composer' | 'tasks' | 'frame' | 'all' | 'off'

export type CoreStyle = 'none' | 'pokeball' | 'masterball' | 'greatball' | 'ultraball'

export type BuiltinCompanionStyle = 'none' | 'bongocat' | 'pikachu' | 'umbreon' | 'gengar' | 'eevee' | 'custom'
export type CompanionStyle = BuiltinCompanionStyle | (string & {})

export interface CustomBuddyDef {
  label?: string
  svg: string
  tapSvg?: string
}

export interface StandaloneBuddyDef extends CustomBuddyDef {
  id: string
}

export type StudioTab = 'browse' | 'mods' | 'buddies' | 'settings' | 'create'

export type ModFilter = 'all' | 'builtin' | 'custom' | 'dark' | 'light'

export interface EffectToggles {
  background?: boolean
  composer?: boolean
  sidebar?: boolean
  buddy?: boolean
}

export interface BuddyTapState {
  count: number
  seq: number
  paw: 'left' | 'right'
}

export type AtmosphereStyle =
  | 'apple'
  | 'industrial'
  | 'pixel'
  | 'calm'
  | 'cybergrid'
  | 'aurora'
  | 'starfall'
  | 'swiss'
  | 'phosphor'
  | 'nordic'

export type SpeedMode = 'calm' | 'normal' | 'hyper' | 'still'

export type TaskStatus = 'running' | 'waiting' | 'error' | 'done'

export interface TrackedTask {
  id: string
  label: string
  kind: 'main' | 'agent'
  status: TaskStatus
  tool?: string
  tools: number
  startedAt: number
  endedAt?: number
}

export interface SidebarTaskCard {
  status: 'running' | 'waiting' | 'error'
  title: string
  subCount?: number
  steps?: number
  project?: string
}

export interface CustomColorOverrides {
  accent?: string
  beamPrimary?: string
  beamSecondary?: string
  waitingColor?: string
  surface?: string
  tint?: string
}

export interface ThemeConfig {
  enabled: boolean
  preset: string
  glowZone: GlowZone
  beamStyle: BeamStyle
  core: CoreStyle
  companion: CompanionStyle
  atmosphere: AtmosphereStyle
  glassBlur: number
  glassOpacity: number
  speed: SpeedMode
  reactive: boolean
  customColors?: CustomColorOverrides
  effects?: EffectToggles
}

export interface ThemeConfigPatch extends Partial<Omit<ThemeConfig, 'customColors' | 'effects'>> {
  customColors?: Partial<Record<keyof CustomColorOverrides, string | null>> | null
  effects?: Partial<EffectToggles> | null
}

export interface ActivatePayload {
  id?: string
  label?: string
  configPatch?: ThemeConfigPatch
  theme?: CustomThemeDef
  buddy?: StandaloneBuddyDef
  ts: number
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
    'surface-0'?: string
    'surface-1'?: string
    'surface-2'?: string
    'surface-3'?: string
    'text-primary'?: string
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
  config?: Partial<Omit<ThemeConfig, 'preset'>>
  customSvg?: string
  customBuddy?: CustomBuddyDef
}

export type Signal =
  | { mode: 'working' }
  | { mode: 'tool'; tool: string }
  | { mode: 'asking'; askId: string }
  | { mode: 'waiting'; burst: number }
  | { mode: 'error'; burst: number; detail?: string }

declare module 'claude-code' {
  interface PluginState {
    'aurora-studio': {
      signal: Signal
      config: ThemeConfig
      studioOpen: boolean
      studioTab: StudioTab
      modFilter: ModFilter
      modPage: number
      buddyPage: number
      dockPlaced: boolean
      buddyTap: BuddyTapState
      customThemes: Record<string, CustomThemeDef>
      customBuddies: Record<string, StandaloneBuddyDef>
      tasks: TrackedTask[]
      projectName: string
      lastActivatedTs: number
    }
  }
}
