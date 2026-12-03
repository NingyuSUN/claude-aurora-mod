// Shared coordinates, Pokémon Aurora palette constants, scene context, and SVG geometry helpers.

import type { BuddyTapState, CustomBuddyDef, SidebarTaskCard } from '../../types'
import type { ScenePalette } from '../presets.js'
import { BUILTIN_PRESETS } from '../presets.js'

export const WIDTH = 1600
export const HEIGHT = 1000

// Focal elements sit on the right half so the left/center chat column stays calm and legible.
export const BALL = { x: 1185, y: 455 }
export const PIKA = { x: 1385, y: 805 }

// Default Pikachu Aurora color constants (kept for backward compatibility)
export const CYAN = '#38bdf8'
export const CYAN_BRIGHT = '#67e8f9'
export const VIOLET = '#a855f7'
export const MINT = '#34d399'
export const CRIMSON = '#ef4444'
export const CRIMSON_DEEP = '#b91c1c'
export const GOLD = '#facc15'
export const GOLD_HOT = '#fef08a'
export const AMBER = '#f59e0b'
export const ROSE = '#fb7185'
export const ICE = '#e0f2fe'

export const DEFAULT_SCENE_PALETTE: ScenePalette = BUILTIN_PRESETS[0]!.scene

export type SceneMode = 'working' | 'tool' | 'waiting' | 'error'

export interface SceneContext {
  mode: SceneMode
  palette: ScenePalette
  /** Duration multiplier (>1 slower, <1 faster, 0 = still/no animation) */
  speedScale: number
  /** Optional interactive Bongo-Cat tap state for companion animations & counter */
  buddyTap?: BuddyTapState
  /** Optional sanitized user-authored custom SVG buddy */
  customBuddy?: CustomBuddyDef
  /** Live active sidebar task statuses (up to 3 stacked PowerTools-style glowing cards) */
  activeTasks?: readonly ('running' | 'waiting' | 'error')[]
  /** Rich PowerTools-style running task card metadata (title, N sub, N steps, project) */
  taskCards?: readonly SidebarTaskCard[]
  /** When true, embeds a monochrome count + sidebar-running sync bar inside the counter pill for buddy-tap-shader.ts */
  shaderSync?: boolean
  /** When true (with shaderSync), sets bit 14 so buddy-tap-shader.ts also animates the sidebar running aurora */
  shaderSidebarActive?: boolean
}

export interface Part {
  defs: string
  css: string
  animated: string[]
  still?: string
  svg: string
}

export const EMPTY_PART: Part = {
  defs: '',
  css: '',
  animated: [],
  svg: '',
}

export function dur(baseSeconds: number, speedScale: number): string {
  const scaled = Math.max(0.35, baseSeconds * (speedScale > 0 ? speedScale : 1))
  return `${scaled.toFixed(2)}s`
}

export function polar(r: number, deg: number): string {
  const rad = (deg * Math.PI) / 180
  return `${(r * Math.cos(rad)).toFixed(1)},${(r * Math.sin(rad)).toFixed(1)}`
}

export function seedKey(prefix: string, seed: number): string {
  return `${prefix}${(seed >>> 0).toString(36)}`
}

export function fourPointStar(rOuter: number, rInner: number): string {
  const pts: string[] = []
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOuter : rInner
    pts.push(polar(r, i * 45 - 90))
  }
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`
}
