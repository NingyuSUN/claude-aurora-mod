// Registers Claude Aurora Studio: modular 7-dimension Desktop themes, 4-state reactive hooks,
// /aurora slash command, compact narrow-safe AbovePrompt live switcher strip, $.store persistence
// for both active config and custom themes, plus ~/.claude/aurora-themes/*.json hot-reload.

import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { ActivatePayload, BuddyTapState, CompanionStyle, CustomThemeDef, EffectToggles, ModFilter, SidebarTaskCard, Signal, StandaloneBuddyDef, StudioTab, ThemeConfig, TrackedTask } from '../types'
import {
  applyConfigPatch,
  applySetting,
  ATMOSPHERE_STYLES,
  BEAM_STYLES,
  buddyMilestoneFor,
  COMPANION_STYLES,
  CORE_STYLES,
  CREATE_SWATCHES,
  crossedBuddyMilestone,
  cycleValue,
  DEFAULT_CONFIG,
  ECO_PRESET_OVERRIDES,
  exportConfigJson,
  GLASS_STEPS,
  GLOW_ZONES,
  isBuiltinCompanion,
  isCustomThemeDefPayload,
  isEffectOn,
  normalizeConfig,
  parseActivatePayload,
  parseCustomThemeDef,
  parseStandaloneBuddyDef,
  SPEED_MODES,
  THEME_ID_RE,
  withEffectToggle,
} from './config.js'
import { buildLook, clearLookCache, SCENE_NAME } from './look.js'
import { BUILTIN_PRESETS, canonicalPresetId, configForPreset, LEGACY_PRESET_MAP, PRESET_MAP, resolveThemePreset } from './presets.js'
import { altFor, clearSceneCache, sceneFor } from './scene/index.js'
import { INITIAL, transition, type SignalEvent } from './state.js'

const ASK_DELAY_MS = 1500
const DONE_SHOW_MS = 20_000
const MAX_TRACKED_TASKS = 6
const STORE_KEY = 'theme-config-v1'
const CUSTOM_THEMES_STORE_KEY = 'custom-themes-v1'
export const DELETED_THEME_IDS_STORE_KEY = 'deletedThemeIds'
const CUSTOM_BUDDIES_STORE_KEY = 'custom-buddies-v1'
export const DELETED_BUDDY_IDS_STORE_KEY = 'deletedBuddyIds'
const BUDDY_TAPS_STORE_KEY = 'buddy-taps-v1'
const DOCK_CARD_ID = 'aurora-dock'
const STUDIO_PANE_ID = 'aurora-studio'
const MODS_PAGE_SIZE = 6
const BUDDIES_PAGE_SIZE = 6
export const LAST_ACTIVATED_TS_STORE_KEY = 'aurora-studio.lastActivatedTs'
export const ACTIVATE_FILENAME = '.activate.json'
const PREVIEW_CYCLE = ['working', 'tool', 'waiting', 'error'] as const

// Pure read-only tools cannot write ~/.claude/aurora-themes/.activate.json, so skipping disk
// probes on them removes ~75% of mid-turn IPC/disk churn without delaying chat-to-mod creation.
const READ_ONLY_TOOLS = new Set([
  'Read',
  'Grep',
  'Glob',
  'LS',
  'WebSearch',
  'WebFetch',
  'AskUserQuestion',
  'TodoRead',
  'ListMcpResourcesTool',
  'ReadMcpResourceTool',
])

const PRESET_ALIASES: Readonly<Record<string, string>> = {
  apple: 'apple-glass',
  mac: 'apple-glass',
  liquid: 'apple-glass',
  glass: 'apple-glass',
  dark: 'apple-glass',
  braun: 'braun-industrial',
  industrial: 'braun-industrial',
  te: 'braun-industrial',
  metal: 'braun-industrial',
  charizard: 'braun-industrial',
  ember: 'braun-industrial',
  pixel: 'pixel-craft',
  retro: 'pixel-craft',
  '8bit': 'pixel-craft',
  obsidian: 'obsidian-eclipse',
  eclipse: 'obsidian-eclipse',
  minimal: 'obsidian-eclipse',
  luxury: 'obsidian-eclipse',
  moon: 'obsidian-eclipse',
  umbreon: 'obsidian-eclipse',
  linear: 'linear-cyber',
  cyber: 'linear-cyber',
  amethyst: 'linear-cyber',
  neon: 'linear-cyber',
  gengar: 'linear-cyber',
  kyoto: 'kyoto-paper',
  washi: 'kyoto-paper',
  paper: 'kyoto-paper',
  sakura: 'kyoto-paper',
  sylveon: 'kyoto-paper',
  light: 'kyoto-paper',
  day: 'kyoto-paper',
  swiss: 'swiss-bauhaus',
  bauhaus: 'swiss-bauhaus',
  editorial: 'swiss-bauhaus',
  grid: 'swiss-bauhaus',
  phosphor: 'crt-phosphor',
  crt: 'crt-phosphor',
  terminal: 'crt-phosphor',
  oscilloscope: 'crt-phosphor',
  scope: 'crt-phosphor',
  nordic: 'nordic-frost',
  frost: 'nordic-frost',
  glacier: 'nordic-frost',
  arctic: 'nordic-frost',
  ice: 'nordic-frost',
  pokemon: 'pokemon-volt',
  pika: 'pokemon-volt',
  pikachu: 'pokemon-volt',
  celestial: 'pokemon-volt',
  aurora: 'pokemon-volt',
  rayquaza: 'apple-glass',
  jade: 'apple-glass',
}

const seed = () => Math.floor(Math.random() * 2 ** 31)

const INITIAL_BUDDY_TAP: BuddyTapState = { count: 0, seq: 0, paw: 'left' }

const signal = atom({ plugin: 'aurora-studio', key: 'signal' } as const, INITIAL)
const configAtom = atom({ plugin: 'aurora-studio', key: 'config' } as const, DEFAULT_CONFIG)
const studioOpenAtom = atom({ plugin: 'aurora-studio', key: 'studioOpen' } as const, false)
const studioTabAtom = atom({ plugin: 'aurora-studio', key: 'studioTab' } as const, 'browse' as StudioTab)
const modFilterAtom = atom({ plugin: 'aurora-studio', key: 'modFilter' } as const, 'all' as ModFilter)
const modPageAtom = atom({ plugin: 'aurora-studio', key: 'modPage' } as const, 0)
const buddyPageAtom = atom({ plugin: 'aurora-studio', key: 'buddyPage' } as const, 0)
const dockPlacedAtom = atom({ plugin: 'aurora-studio', key: 'dockPlaced' } as const, false)
const buddyTapAtom = atom({ plugin: 'aurora-studio', key: 'buddyTap' } as const, INITIAL_BUDDY_TAP)
const customThemesAtom = atom(
  { plugin: 'aurora-studio', key: 'customThemes' } as const,
  {} as Record<string, CustomThemeDef>,
)
const customBuddiesAtom = atom(
  { plugin: 'aurora-studio', key: 'customBuddies' } as const,
  {} as Record<string, StandaloneBuddyDef>,
)
const tasksAtom = atom({ plugin: 'aurora-studio', key: 'tasks' } as const, [] as TrackedTask[])
const projectNameAtom = atom({ plugin: 'aurora-studio', key: 'projectName' } as const, 'Active Session')
const lastActivatedTsAtom = atom({ plugin: 'aurora-studio', key: 'lastActivatedTs' } as const, 0)

type Engine = Parameters<typeof read>[0]

async function send(engine: Engine, event: SignalEvent) {
  const before = await read(engine, signal)
  if (transition(before, event) === before) return
  await update(engine, signal, state => transition(state, event))
}

export function joinPath(base: string, ...segments: string[]): string {
  const useBackslash = (base.includes('\\') && !base.includes('/')) || /^[a-zA-Z]:$/.test(base)
  const sep = useBackslash ? '\\' : '/'
  const cleanSegs = segments.map(s => s.replace(/^[\\/]+|[\\/]+$/g, '')).filter(Boolean)
  if (/^\/+$/.test(base)) {
    return cleanSegs.length > 0 ? '/' + cleanSegs.join('/') : '/'
  }
  if (/^[a-zA-Z]:[\\/]*$/.test(base)) {
    const drive = base.slice(0, 2)
    const driveSep = base.includes('/') && !base.includes('\\') ? '/' : '\\'
    return cleanSegs.length > 0 ? `${drive}${driveSep}${cleanSegs.join(driveSep)}` : `${drive}${driveSep}`
  }
  const cleanBase = base.replace(/[\\/]+$/, '')
  return cleanSegs.length > 0 ? [cleanBase, ...cleanSegs].join(sep) : cleanBase
}

function normalizeHomeDir(raw: string): string | undefined {
  const s = raw.trim()
  if (!s) return undefined
  if (/^\/+$/.test(s)) return '/'
  if (/^[a-zA-Z]:[\\/]*$/.test(s)) {
    const sep = s.includes('/') && !s.includes('\\') ? '/' : '\\'
    return `${s.slice(0, 2)}${sep}`
  }
  return s.replace(/[\\/]+$/, '')
}

export async function safeGetHome($: any): Promise<string | undefined> {
  try {
    const [userProfileRaw, homeRaw] = await Promise.all([$.env.get('USERPROFILE'), $.env.get('HOME')])
    const userProfile = typeof userProfileRaw === 'string' ? normalizeHomeDir(userProfileRaw) : undefined
    const home = typeof homeRaw === 'string' ? normalizeHomeDir(homeRaw) : undefined
    const isWinProfile =
      userProfile !== undefined && (/^[a-zA-Z]:(?:[\\/]|$)/.test(userProfile) || userProfile.startsWith('\\\\'))
    return (isWinProfile ? userProfile : undefined) ?? home ?? userProfile
  } catch {
    return undefined
  }
}

async function customThemesDir($: any): Promise<string | undefined> {
  const home = await safeGetHome($)
  return home ? joinPath(home, '.claude', 'aurora-themes') : undefined
}

async function customBuddiesDir($: any): Promise<string | undefined> {
  const home = await safeGetHome($)
  return home ? joinPath(home, '.claude', 'aurora-buddies') : undefined
}

function isReservedPreset(id: string): boolean {
  return PRESET_MAP.has(id) || Object.hasOwn(LEGACY_PRESET_MAP, id)
}

async function readThemeJson($: any, path: string): Promise<unknown> {
  const raw = await $.fs.read(path)
  const text = typeof raw === 'string' ? raw : raw?.content ?? raw?.text
  return typeof text === 'string' ? JSON.parse(text) : undefined
}

async function loadDeletedIds($: any, storeKey: string): Promise<Record<string, number>> {
  try {
    const raw = await $.store.get(storeKey)
    if (!raw) return {}
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    const out: Record<string, number> = {}
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        const id = typeof item === 'string' ? item.trim().toLowerCase() : ''
        if (THEME_ID_RE.test(id)) out[id] = Number.MAX_SAFE_INTEGER
      }
      return out
    }
    if (!parsed || typeof parsed !== 'object') return {}
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      const id = key.trim().toLowerCase()
      const ts = typeof val === 'number' ? val : Number(val)
      if (THEME_ID_RE.test(id) && Number.isFinite(ts) && ts > 0) out[id] = ts
    }
    return out
  } catch {
    return {}
  }
}

async function saveDeletedIds($: any, storeKey: string, deleted: Record<string, number>): Promise<void> {
  try {
    await $.store.set(storeKey, deleted)
  } catch {
    // Store may be unavailable in minimal test harnesses
  }
}

async function markThemeDeleted($: any, id: string, ts = Date.now()): Promise<void> {
  const deleted = await loadDeletedIds($, DELETED_THEME_IDS_STORE_KEY)
  deleted[id] = Math.max(1, ts)
  await saveDeletedIds($, DELETED_THEME_IDS_STORE_KEY, deleted)
}

async function clearThemeDeleted($: any, id: string): Promise<void> {
  const deleted = await loadDeletedIds($, DELETED_THEME_IDS_STORE_KEY)
  if (!Object.hasOwn(deleted, id)) return
  delete deleted[id]
  await saveDeletedIds($, DELETED_THEME_IDS_STORE_KEY, deleted)
}

async function markBuddyDeleted($: any, id: string, ts = Date.now()): Promise<void> {
  const deleted = await loadDeletedIds($, DELETED_BUDDY_IDS_STORE_KEY)
  deleted[id] = Math.max(1, ts)
  await saveDeletedIds($, DELETED_BUDDY_IDS_STORE_KEY, deleted)
}

async function clearBuddyDeleted($: any, id: string): Promise<void> {
  const deleted = await loadDeletedIds($, DELETED_BUDDY_IDS_STORE_KEY)
  if (!Object.hasOwn(deleted, id)) return
  delete deleted[id]
  await saveDeletedIds($, DELETED_BUDDY_IDS_STORE_KEY, deleted)
}

async function neutralizeDiskJson($: any, dir: string | undefined, id: string, deletedAt = Date.now()): Promise<void> {
  // Claude Code Function Hooks expose $.fs.{read,write,list,exists,stat,ancestors} (no fs.unlink/rm),
  // so when the file exists and $.fs.write is permitted we write a deleted marker in addition
  // to the $.store tombstone.
  if (!dir) return
  const target = joinPath(dir, `${id}.json`)
  try {
    if (await $.fs.exists(target)) {
      await $.fs.write(target, JSON.stringify({ deleted: true, id, deletedAt }))
    }
  } catch {}
}

async function neutralizeDiskTheme($: any, id: string, deletedAt = Date.now()): Promise<void> {
  await neutralizeDiskJson($, await customThemesDir($), id, deletedAt)
}

async function neutralizeDiskBuddy($: any, id: string, deletedAt = Date.now()): Promise<void> {
  await neutralizeDiskJson($, await customBuddiesDir($), id, deletedAt)
}

async function loadStoredCustomThemes($: any): Promise<Record<string, CustomThemeDef>> {
  try {
    const raw = await $.store.get(CUSTOM_THEMES_STORE_KEY)
    if (!raw) return {}
    const parsedObj = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsedObj || typeof parsedObj !== 'object') return {}
    const loaded: Record<string, CustomThemeDef> = {}
    for (const [key, val] of Object.entries(parsedObj as Record<string, unknown>)) {
      const def = parseCustomThemeDef(val, key)
      if (def && !isReservedPreset(def.id)) loaded[def.id] = def
    }
    return loaded
  } catch {
    return {}
  }
}

async function saveStoredCustomThemes($: any, themes: Record<string, CustomThemeDef>): Promise<void> {
  try {
    await $.store.set(CUSTOM_THEMES_STORE_KEY, themes)
  } catch {
    // Store may be unavailable in minimal test harnesses
  }
}

async function loadDiskCustomThemes($: any): Promise<Record<string, CustomThemeDef>> {
  const dir = await customThemesDir($)
  if (!dir) return {}
  try {
    const [entries, deleted] = await Promise.all([$.fs.list(dir), loadDeletedIds($, DELETED_THEME_IDS_STORE_KEY)])
    if (!Array.isArray(entries)) return {}
    const loaded: Record<string, CustomThemeDef> = {}
    for (const entry of entries) {
      const name = typeof entry === 'string' ? entry : entry?.name
      if (typeof name !== 'string' || name.startsWith('.') || !name.endsWith('.json')) continue
      const rawMtime = typeof entry === 'object' && entry !== null ? (entry as { mtimeMs?: unknown }).mtimeMs : undefined
      const entryMtime = typeof rawMtime === 'number' && Number.isFinite(rawMtime) && rawMtime > 0 ? rawMtime : 0
      const fallbackId = name.slice(0, -5).toLowerCase()
      try {
        const parsed = parseCustomThemeDef(await readThemeJson($, joinPath(dir, name)), fallbackId)
        if (!parsed || isReservedPreset(parsed.id)) continue
        const deletedAt = Object.hasOwn(deleted, parsed.id) ? deleted[parsed.id] : undefined
        if (deletedAt !== undefined && !(entryMtime > deletedAt)) continue
        loaded[parsed.id] = parsed
      } catch {
        // Ignore malformed user theme JSON files gracefully
      }
    }
    return loaded
  } catch {
    return {}
  }
}

async function loadAllCustomThemes($: any): Promise<Record<string, CustomThemeDef>> {
  const [stored, disk] = await Promise.all([loadStoredCustomThemes($), loadDiskCustomThemes($)])
  // Disk files override stored copies on matching IDs so manual edits + /aurora reload always win
  return { ...stored, ...disk }
}

async function loadStoredCustomBuddies($: any): Promise<Record<string, StandaloneBuddyDef>> {
  try {
    const raw = await $.store.get(CUSTOM_BUDDIES_STORE_KEY)
    if (!raw) return {}
    const parsedObj = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsedObj || typeof parsedObj !== 'object') return {}
    const loaded: Record<string, StandaloneBuddyDef> = {}
    for (const [key, val] of Object.entries(parsedObj as Record<string, unknown>)) {
      const def = parseStandaloneBuddyDef(val, key)
      if (def) loaded[def.id] = def
    }
    return loaded
  } catch {
    return {}
  }
}

async function saveStoredCustomBuddies($: any, buddies: Record<string, StandaloneBuddyDef>): Promise<void> {
  try {
    await $.store.set(CUSTOM_BUDDIES_STORE_KEY, buddies)
  } catch {}
}

async function loadDiskCustomBuddies($: any): Promise<Record<string, StandaloneBuddyDef>> {
  const dir = await customBuddiesDir($)
  if (!dir) return {}
  try {
    const [entries, deleted] = await Promise.all([$.fs.list(dir), loadDeletedIds($, DELETED_BUDDY_IDS_STORE_KEY)])
    if (!Array.isArray(entries)) return {}
    const loaded: Record<string, StandaloneBuddyDef> = {}
    for (const entry of entries) {
      const name = typeof entry === 'string' ? entry : entry?.name
      if (typeof name !== 'string' || name.startsWith('.') || !name.endsWith('.json')) continue
      const rawMtime = typeof entry === 'object' && entry !== null ? (entry as { mtimeMs?: unknown }).mtimeMs : undefined
      const entryMtime = typeof rawMtime === 'number' && Number.isFinite(rawMtime) && rawMtime > 0 ? rawMtime : 0
      const fallbackId = name.slice(0, -5).toLowerCase()
      try {
        const parsed = parseStandaloneBuddyDef(await readThemeJson($, joinPath(dir, name)), fallbackId)
        if (!parsed) continue
        const deletedAt = Object.hasOwn(deleted, parsed.id) ? deleted[parsed.id] : undefined
        if (deletedAt !== undefined && !(entryMtime > deletedAt)) continue
        loaded[parsed.id] = parsed
      } catch {
        // Ignore malformed user buddy JSON files gracefully
      }
    }
    return loaded
  } catch {
    return {}
  }
}

async function loadAllCustomBuddies($: any): Promise<Record<string, StandaloneBuddyDef>> {
  const [stored, disk] = await Promise.all([loadStoredCustomBuddies($), loadDiskCustomBuddies($)])
  // Disk files (~/.claude/aurora-buddies/*.json) survive every plugin update and override store copies
  return { ...stored, ...disk }
}

function companionCycleList(customBuddies: Record<string, StandaloneBuddyDef>, hasThemeCustomBuddy: boolean): CompanionStyle[] {
  const base: CompanionStyle[] = COMPANION_STYLES.filter(c => c !== 'custom' || hasThemeCustomBuddy)
  const extra = Object.keys(customBuddies).sort()
  return [...base, ...extra]
}

interface ModCatalogEntry {
  id: string
  label: string
  mode: 'dark' | 'light'
  isCustom: boolean
}

function buildModCatalog(customThemes: Record<string, CustomThemeDef>, filter: ModFilter): ModCatalogEntry[] {
  const customEntries: ModCatalogEntry[] = Object.values(customThemes).map(c => ({
    id: c.id,
    label: `★ ${c.label}`,
    mode: c.mode ?? PRESET_MAP.get(canonicalPresetId(c.basePreset ?? 'apple-glass'))?.mode ?? 'dark',
    isCustom: true,
  }))
  const builtinEntries: ModCatalogEntry[] = BUILTIN_PRESETS.map(p => ({
    id: p.id,
    label: p.shortLabel,
    mode: p.mode,
    isCustom: false,
  }))
  // Show user custom mods first when browsing All or Custom so newly created mods are immediately on Page 1
  const all = [...customEntries, ...builtinEntries]
  switch (filter) {
    case 'builtin':
      return builtinEntries
    case 'custom':
      return customEntries
    case 'dark':
      return all.filter(m => m.mode === 'dark')
    case 'light':
      return all.filter(m => m.mode === 'light')
    default:
      return all
  }
}

async function loadSavedConfig($: any): Promise<ThemeConfig> {
  try {
    const saved = await $.store.get(STORE_KEY)
    if (!saved) return DEFAULT_CONFIG
    const raw = typeof saved === 'string' ? JSON.parse(saved) : saved
    return normalizeConfig(raw, DEFAULT_CONFIG)
  } catch {
    return DEFAULT_CONFIG
  }
}

async function saveConfig($: any, cfg: ThemeConfig): Promise<void> {
  try {
    await $.store.set(STORE_KEY, cfg)
  } catch {
    // Store may be unavailable in minimal test harnesses
  }
}

function buddyDisplayName(
  style: CompanionStyle,
  customLabel?: string,
  customBuddies?: Record<string, StandaloneBuddyDef>,
): string {
  switch (style) {
    case 'custom':
      return customLabel || 'My Buddy'
    case 'bongocat':
      return 'Bongo Cat'
    case 'pikachu':
      return 'Pikachu'
    case 'umbreon':
      return 'Umbreon'
    case 'gengar':
      return 'Gengar'
    case 'eevee':
      return 'Eevee'
    default:
      return customBuddies?.[style]?.label || customLabel || style || 'Buddy'
  }
}

async function loadBuddyTaps($: any): Promise<number> {
  try {
    const raw = await $.store.get(BUDDY_TAPS_STORE_KEY)
    const n = typeof raw === 'number' ? raw : Number(raw)
    return Number.isFinite(n) && n >= 0 ? Math.min(999999, Math.floor(n)) : 0
  } catch {
    return 0
  }
}

async function tapBuddy($: any, invalidate = true): Promise<BuddyTapState> {
  let prevCount = 0
  let nextTap: BuddyTapState = INITIAL_BUDDY_TAP
  await update($, buddyTapAtom, prev => {
    prevCount = prev.count
    const nextCount = Math.min(999999, prev.count + 1)
    nextTap = {
      count: nextCount,
      seq: prev.seq + 1,
      paw: prev.paw === 'left' ? 'right' : 'left',
    }
    return nextTap
  })
  try {
    await $.store.set(BUDDY_TAPS_STORE_KEY, nextTap.count)
  } catch {}
  const crossed = crossedBuddyMilestone(prevCount, nextTap.count)
  if (crossed) {
    try {
      await $.ui.toast(crossed.toast)
    } catch {}
  }
  if (invalidate) {
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
  }
  return nextTap
}

async function resetBuddyTaps($: any): Promise<void> {
  await update($, buddyTapAtom, () => INITIAL_BUDDY_TAP)
  try {
    await $.store.set(BUDDY_TAPS_STORE_KEY, 0)
  } catch {}
  try {
    await $.ui.invalidate('ui.render')
  } catch {}
}

async function saveQuickCustomMod($: any, cfg: ThemeConfig, customThemes: Record<string, CustomThemeDef>): Promise<{ id: string; label: string; target?: string }> {
  const existing = resolveThemePreset(cfg.preset, customThemes)
  const prevCustom = existing.custom
  let id = prevCustom ? prevCustom.id : ''
  if (!id || isReservedPreset(id)) {
    let n = 1
    while (customThemes[`my-aurora-${n}`] || isReservedPreset(`my-aurora-${n}`)) n++
    id = `my-aurora-${n}`
  }
  const label = prevCustom?.label ?? `My Aurora #${id.replace(/^my-aurora-/, '')}`
  const def: CustomThemeDef = {
    id,
    label,
    ...(prevCustom?.description ? { description: prevCustom.description } : { description: `Custom mod created in Aurora Studio (${cfg.beamStyle} · ${cfg.glowZone})` }),
    basePreset: existing.base.id,
    mode: existing.mode,
    ...(prevCustom?.roles ? { roles: prevCustom.roles } : {}),
    ...(prevCustom?.surfaces ? { surfaces: prevCustom.surfaces } : {}),
    ...(prevCustom?.sceneColors ? { sceneColors: prevCustom.sceneColors } : {}),
    config: {
      glowZone: cfg.glowZone,
      beamStyle: cfg.beamStyle,
      core: cfg.core,
      companion: cfg.companion,
      atmosphere: cfg.atmosphere,
      glassBlur: cfg.glassBlur,
      glassOpacity: cfg.glassOpacity,
      speed: cfg.speed,
      reactive: cfg.reactive,
      ...(cfg.customColors ? { customColors: cfg.customColors } : {}),
    },
    ...(prevCustom?.customSvg ? { customSvg: prevCustom.customSvg } : {}),
    ...(prevCustom?.customBuddy ? { customBuddy: prevCustom.customBuddy } : {}),
  }
  const nextCustom = { ...customThemes, [id]: def }
  await update($, customThemesAtom, () => nextCustom)
  await Promise.all([saveStoredCustomThemes($, nextCustom), clearThemeDeleted($, id)])
  await applyTheme($, { ...cfg, preset: id }, nextCustom, true)

  let target: string | undefined
  const dir = await customThemesDir($)
  if (dir) {
    const filePath = joinPath(dir, `${id}.json`)
    try {
      await $.fs.write(filePath, JSON.stringify(def, null, 2))
      target = filePath
    } catch {}
  }
  try {
    await $.ui.toast(`Saved custom mod: ${label} (${id})`)
  } catch {}
  return { id, label, target }
}

function workspaceNameFromCwd(rawCwd: unknown): string {
  if (typeof rawCwd !== 'string') return 'Active Session'
  const trimmed = rawCwd.trim().replace(/[\\/]+$/, '')
  if (!trimmed) return 'Active Session'
  const parts = trimmed.split(/[\\/]+/).filter(Boolean)
  const last = parts[parts.length - 1]?.trim()
  return last ? last.slice(0, 28) : 'Active Session'
}

async function syncStatusLine($: any): Promise<void> {
  try {
    const [cfg, allTasks, project] = await Promise.all([
      read($, configAtom),
      read($, tasksAtom),
      read($, projectNameAtom),
    ])
    const sidebarActive =
      cfg.enabled &&
      isEffectOn(cfg, 'sidebar') &&
      (cfg.glowZone === 'composer-tasks' || cfg.glowZone === 'tasks' || cfg.glowZone === 'all')
    const active = sidebarActive
      ? allTasks.filter(t => t.status === 'running' || t.status === 'waiting' || t.status === 'error')
      : []
    if (active.length === 0) {
      Promise.resolve($.ui.status(undefined)).catch(() => {})
      return
    }
    const lead = active.find(t => t.kind === 'main') ?? active[0]!
    const subCount = active.filter(t => t.kind === 'agent' && (t.status === 'running' || t.status === 'waiting')).length
    const totalSteps = allTasks.reduce((sum, t) => sum + (t.tools || 0), 0)
    const glyph = lead.status === 'waiting' ? '◐' : lead.status === 'error' ? '✕' : '●'
    const title = lead.label || project
    const activeTool = lead.tool || active.find(t => t.tool)?.tool
    const line = `${glyph} ${title}${subCount > 0 ? ` · ${subCount} sub` : ''} · ${totalSteps} steps${activeTool ? ` · ${activeTool}` : ''}`
    Promise.resolve($.ui.status(line)).catch(() => {})
  } catch {}
}

async function applyTheme($: any, nextCfg: ThemeConfig, customThemes: Record<string, CustomThemeDef>, persist = true) {
  await update($, configAtom, () => nextCfg)
  if (!nextCfg.enabled) {
    clearSceneCache()
    clearLookCache()
    try {
      await $.theme.clear()
    } catch {}
    if (persist) await saveConfig($, nextCfg)
    await syncStatusLine($)
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
    return buildLook(nextCfg, customThemes)
  }
  const built = buildLook(nextCfg, customThemes)
  if (built.unpaintable !== undefined) {
    try {
      $.ui.toast(built.unpaintable)
    } catch {}
  }
  await $.theme.set(built.look)
  if (persist) {
    await saveConfig($, nextCfg)
    await syncStatusLine($)
  }
  try {
    await $.ui.invalidate('ui.render')
  } catch {}
  return built
}

async function setPowerEnabled($: any, enabled: boolean, customThemes: Record<string, CustomThemeDef>): Promise<ThemeConfig> {
  const currentCfg = await read($, configAtom)
  const nextCfg: ThemeConfig = { ...currentCfg, enabled }
  if (!enabled) {
    await update($, studioOpenAtom, () => false)
  }
  await applyTheme($, nextCfg, customThemes, true)
  try {
    await $.ui.toast(enabled ? 'Claude Aurora turned ON' : 'Claude Aurora turned OFF (zero background overhead)')
  } catch {}
  return nextCfg
}

async function rememberActivation($: any, ts: number) {
  await update($, lastActivatedTsAtom, () => ts)
  try {
    await $.store.set(LAST_ACTIVATED_TS_STORE_KEY, ts)
  } catch {
    // The atom still prevents repeats when a session has no persistent store.
  }
}

async function activateFromDisk($: any): Promise<boolean> {
  let payload: ActivatePayload | undefined
  try {
    const dir = await customThemesDir($)
    if (!dir) return false
    payload = parseActivatePayload(await readThemeJson($, joinPath(dir, ACTIVATE_FILENAME)))
  } catch {
    return false
  }
  if (!payload) return false

  const validTs = (ts: unknown) => (typeof ts === 'number' && Number.isFinite(ts) && ts >= 0 ? ts : 0)
  // Fast-path against local state atom first so steady-state probes skip $.store.get IPC completely.
  const atomTs = validTs(await read($, lastActivatedTsAtom))
  if (!(payload.ts > atomTs)) return false
  let storedTs = 0
  try {
    storedTs = validTs(await $.store.get(LAST_ACTIVATED_TS_STORE_KEY))
  } catch {}
  const lastTs = Math.max(storedTs, atomTs)
  if (!(payload.ts > lastTs)) {
    if (storedTs > atomTs) await update($, lastActivatedTsAtom, () => storedTs)
    return false
  }

  const explicitCustomId = payload.theme && !isReservedPreset(payload.theme.id)
    ? payload.theme.id
    : payload.id && !isReservedPreset(payload.id) && !Object.hasOwn(PRESET_ALIASES, payload.id)
      ? payload.id
      : undefined
  if (explicitCustomId) await clearThemeDeleted($, explicitCustomId)
  if (payload.buddy) await clearBuddyDeleted($, payload.buddy.id)

  const needsBuddyScan =
    payload.buddy !== undefined ||
    (typeof payload.configPatch?.companion === 'string' && !isBuiltinCompanion(payload.configPatch.companion))
  const [mem, fresh, memBuddies, freshBuddies, currentCfg] = await Promise.all([
    read($, customThemesAtom),
    loadAllCustomThemes($),
    read($, customBuddiesAtom),
    needsBuddyScan ? loadAllCustomBuddies($) : Promise.resolve({} as Record<string, StandaloneBuddyDef>),
    read($, configAtom),
  ])
  const nextCustom = { ...mem, ...fresh }
  const nextBuddies = { ...memBuddies, ...freshBuddies }
  if (payload.buddy) {
    nextBuddies[payload.buddy.id] = payload.buddy
    // Also persist standalone buddy to ~/.claude/aurora-buddies/<id>.json so plugin updates never wipe it
    const bDir = await customBuddiesDir($)
    if (bDir) {
      try {
        await $.fs.write(joinPath(bDir, `${payload.buddy.id}.json`), JSON.stringify(payload.buddy, null, 2))
      } catch {}
    }
  }
  let baseCfg: ThemeConfig | undefined
  if (payload.theme) {
    if (!isReservedPreset(payload.theme.id)) nextCustom[payload.theme.id] = payload.theme
    baseCfg = configForPreset(payload.theme.id, nextCustom, currentCfg.reactive)
  } else if (payload.id) {
    const id = payload.id
    const preset = PRESET_MAP.get(canonicalPresetId(id))
    const alias = Object.hasOwn(PRESET_ALIASES, id) ? PRESET_ALIASES[id] : undefined
    const target = Object.hasOwn(nextCustom, id) ? id : preset?.id ?? alias
    if (!target) {
      await rememberActivation($, payload.ts)
      return false
    }
    baseCfg = configForPreset(target, nextCustom, currentCfg.reactive)
  } else if (payload.buddy) {
    baseCfg = { ...currentCfg, companion: payload.buddy.id }
  }

  let finalCfg = payload.configPatch ? applyConfigPatch(baseCfg ?? currentCfg, payload.configPatch) ?? baseCfg : baseCfg
  if (finalCfg && !isBuiltinCompanion(finalCfg.companion) && !Object.hasOwn(nextBuddies, finalCfg.companion)) {
    // Unknown standalone companion ID — ignore invalid buddy change instead of rendering a missing buddy
    finalCfg = { ...finalCfg, companion: currentCfg.companion }
  }
  if (!finalCfg) {
    await rememberActivation($, payload.ts)
    return false
  }
  await update($, customThemesAtom, () => nextCustom)
  await saveStoredCustomThemes($, nextCustom)
  await update($, customBuddiesAtom, () => nextBuddies)
  await saveStoredCustomBuddies($, nextBuddies)
  await rememberActivation($, payload.ts)
  await applyTheme($, finalCfg, nextCustom, true)
  const toastLabel = payload.label ?? (payload.buddy ? `${payload.buddy.label} Buddy` : resolveThemePreset(finalCfg.preset, nextCustom).label)
  try {
    await $.ui.toast(`Applied custom mod: ${toastLabel}`)
  } catch {}
  return true
}

// A tool and a turn can finish together. Check the watermark inside the queue.
let activationQueue = Promise.resolve()
export function maybeAutoActivate($: any): Promise<boolean> {
  const result = activationQueue.then(() => activateFromDisk($))
  activationQueue = result.then(() => {}, () => {})
  return result
}

export function findPresetId(query: string, customThemes: Record<string, CustomThemeDef>): string | undefined {
  const q = query.trim().toLowerCase()
  if (!q) return undefined
  if (Object.hasOwn(LEGACY_PRESET_MAP, q)) return LEGACY_PRESET_MAP[q]
  if (PRESET_MAP.has(q) || Object.hasOwn(customThemes, q)) return q
  if (Object.hasOwn(PRESET_ALIASES, q)) return PRESET_ALIASES[q]
  if (q.length < 2) return undefined
  const builtMatch = BUILTIN_PRESETS.find(p => p.id.startsWith(q))
  if (builtMatch) return builtMatch.id
  const customMatch = Object.keys(customThemes).find(id => id.startsWith(q))
  return customMatch
}

function formatSummary(
  cfg: ThemeConfig,
  customThemes: Record<string, CustomThemeDef>,
  customBuddies: Record<string, StandaloneBuddyDef> = {},
): string {
  const { label, mode } = resolveThemePreset(cfg.preset, customThemes)
  const builtList = BUILTIN_PRESETS.map(p => `  - ${p.id} (${p.mode}): ${p.label} — ${p.description}`).join('\n')
  const customIds = Object.keys(customThemes)
  const customSection =
    customIds.length > 0
      ? `\nUser custom themes (update-safe in ~/.claude/aurora-themes/ + store):\n` +
        customIds.map(id => `  - ${id}: ${customThemes[id]!.label}`).join('\n')
      : `\nUser custom themes: none yet (saved safely outside plugin cache in ~/.claude/aurora-themes/*.json)`
  const buddyIds = Object.keys(customBuddies)
  const buddySection =
    buddyIds.length > 0
      ? `\nUser custom buddies (update-safe in ~/.claude/aurora-buddies/ + store):\n` +
        buddyIds.map(id => `  - ${id}: ${customBuddies[id]!.label || id}`).join('\n')
      : `\nUser custom buddies: none yet (add ~/.claude/aurora-buddies/<id>.json or ask Claude in chat — survives every plugin update!)`
  return [
    `Claude Aurora Mod — Active: ${label} (${cfg.preset}, ${mode})`,
    `Glow zone: ${cfg.glowZone} | Layers: beam=${cfg.beamStyle} | sky=${cfg.atmosphere} | core=${cfg.core} | companion=${cfg.companion} | speed=${cfg.speed} | glass=${cfg.glassBlur}px/${Math.round(cfg.glassOpacity * 100)}% | reactive=${cfg.reactive ? 'on' : 'off'}`,
    cfg.customColors ? `Custom colors: ${JSON.stringify(cfg.customColors)}` : '',
    '',
    'Built-in styles:',
    builtList,
    customSection,
    buddySection,
    '',
    'Commands:',
    '  /aurora                  Toggle interactive Studio Strip (or click [✦ Aurora])',
    '  /aurora mods             Open paginated Mod Library (or click [◫ Mods])',
    '  /aurora buddies          Open clickable Buddy Gallery (or click [🐾 Buddies]; alias: buddy)',
    '  /aurora pane             Open dedicated Aurora Studio side pane',
    '  /aurora on | off         Master power switch — turn Claude Aurora completely ON or OFF',
    '  /aurora create [idea]    Open visual Create / Edit Mode (or click [✦ Create])',
    '  /aurora tap [reset]      Tap your Buddy (10/100/200/500 milestone FX + counter; aliases: pet, bongo)',
    '  /aurora eco [on|off]     Toggle 0fps static Eco mode (default is already 0px-blur low-memory mode)',
    '  /aurora <preset>         Switch style (apple, industrial, pixel, obsidian, linear, kyoto/light, swiss, phosphor, nordic, pokemon, or custom id)',
    '  /aurora set <key> <val>  Mix any layer: zone, beam, sky, core, companion (<builtin|custom-buddy-id>), speed, blur, opacity, reactive, accent, beam1, beam2, wait, surface, tint',
    '  /aurora save <id> [name] Save current mix (update-safe in ~/.claude/aurora-themes/<id>.json + store)',
    '  /aurora delete <id>      Remove a saved custom theme',
    '  /aurora delete-buddy <id> Remove a saved custom buddy',
    '  /aurora reload           Hot-reload ~/.claude/aurora-themes/*.json & ~/.claude/aurora-buddies/*.json',
    '  /aurora test <mode>      Preview reactive state: working | tool | waiting | error',
    '  /aurora export           Export portable JSON config to share',
    '  /aurora import <json>    Import shared ThemeConfig OR full CustomThemeDef JSON',
    '  /aurora reset            Reset to default Apple Liquid Glass',
  ]
    .filter(Boolean)
    .join('\n')
}

function isTaskActiveOrRecent(t: TrackedTask, now: number): boolean {
  return t.status === 'running' || t.status === 'waiting' || t.status === 'error' || (t.endedAt !== undefined && now - t.endedAt < DONE_SHOW_MS)
}

async function upsertTask(engine: Engine, id: string, patch: Partial<TrackedTask> & { label?: string; kind?: 'main' | 'agent' }) {
  await update(engine, tasksAtom, list => {
    const now = Date.now()
    const existing = list.find(t => t.id === id)
    const merged: Record<string, unknown> = existing
      ? { ...existing, ...patch }
      : {
          id,
          label: patch.label ?? (id === 'main' ? 'Main Dialog' : id),
          kind: patch.kind ?? (id === 'main' ? 'main' : 'agent'),
          status: patch.status ?? 'running',
          tools: patch.tools ?? 0,
          startedAt: patch.startedAt ?? now,
          ...(patch.tool !== undefined ? { tool: patch.tool } : {}),
          ...(patch.endedAt !== undefined ? { endedAt: patch.endedAt } : {}),
        }
    // Claude Code $.state.set requires strict JSON data with zero undefined properties
    for (const k of Object.keys(merged)) {
      if (merged[k] === undefined) delete merged[k]
    }
    const others = list.filter(t => t.id !== id && isTaskActiveOrRecent(t, now))
    return [merged as unknown as TrackedTask, ...others].slice(0, MAX_TRACKED_TASKS)
  })
}

function visibleTasks(list: readonly TrackedTask[], now = Date.now()): TrackedTask[] {
  return list.filter(t => isTaskActiveOrRecent(t, now))
}

function isEcoActive(cfg: ThemeConfig): boolean {
  return cfg.glassBlur === 0 && cfg.speed === 'still'
}

function nextGlassStep(cfg: ThemeConfig): { blur: number; opacity: number; tag: string } {
  const idx = GLASS_STEPS.findIndex(s => s.blur === cfg.glassBlur && Math.abs(s.opacity - cfg.glassOpacity) < 0.03)
  return GLASS_STEPS[(idx + 1) % GLASS_STEPS.length]!
}

function activePreviewMode(s: Signal): 'working' | 'tool' | 'waiting' | 'error' {
  return s.mode === 'asking' ? 'working' : s.mode
}

async function placeDockCard($: any): Promise<boolean> {
  try {
    const placed = await $.ui.place({ id: DOCK_CARD_ID })
    const isPlaced = Boolean(placed?.isPlaced)
    await update($, dockPlacedAtom, () => isPlaced)
    return isPlaced
  } catch {
    return false
  }
}

async function renderStudioCard($: any, e: any, isPlacedSurface: boolean) {
  // Fast path: avoid reading customThemesAtom (potentially multi-KB SVGs) or signal while Studio is closed.
  const [open, cfg, allTasks, tapState, customBuddies, projectName] = await Promise.all([
    read($, studioOpenAtom),
    read($, configAtom),
    read($, tasksAtom),
    read($, buddyTapAtom),
    read($, customBuddiesAtom),
    read($, projectNameAtom),
  ])

  const { Box, Text, Button } = $.ui.resolve(e)
  // Desktop draws Button's `label`; terminal/other surfaces draw its children — pass both (official theme-examples rule).
  const btn = (key: string, label: string, onPress: () => void) => (
    <Button key={key} label={label} onPress={onPress}>
      {label}
    </Button>
  )

  // Master OFF state: show ONLY a single whisper-minimal Turn On button (zero other work!)
  if (!cfg.enabled) {
    return (
      <Box flexDirection="row" gap={1}>
        {btn('power-toggle', '○ Aurora OFF · Turn On', () => {
          read($, customThemesAtom)
            .then(freshCustom => setPowerEnabled($, true, freshCustom))
            .catch(() => {})
        })}
      </Box>
    )
  }

  const showTaskBar = isEffectOn(cfg, 'sidebar') && (cfg.glowZone === 'composer-tasks' || cfg.glowZone === 'tasks' || cfg.glowZone === 'all')
  const liveTasks = showTaskBar ? visibleTasks(allTasks) : []
  const hasBuddy = isEffectOn(cfg, 'buddy') && cfg.companion !== 'none'

  const customBuddyLabel =
    cfg.companion === 'custom'
      ? (await read($, customThemesAtom).catch(() => ({} as Record<string, CustomThemeDef>)))[cfg.preset]?.customBuddy?.label
      : customBuddies[cfg.companion]?.label

  const subCount = liveTasks.filter(t => t.kind === 'agent' && (t.status === 'running' || t.status === 'waiting')).length
  const tapMilestone = buddyMilestoneFor(tapState.count)
  const tapTierSuffix = tapMilestone.tier > 0 ? ` · ★T${tapMilestone.tier}` : ''
  const buddyTapPill = hasBuddy
    ? btn('buddy-tap', `✦ ${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)} · Tap ${tapState.count}${tapTierSuffix}`, () => {
        tapBuddy($, true).catch(() => {})
      })
    : null

  const totalSteps = allTasks.reduce((sum, t) => sum + (t.tools || 0), 0)
  const taskLines =
    liveTasks.length > 0 ? (
      <Box key="task-lines" flexDirection="column">
        {liveTasks.slice(0, 3).map(t => {
          const color = t.status === 'waiting' ? 'yellow' : t.status === 'error' ? 'red' : t.status === 'done' ? 'green' : 'cyan'
          const glyph = t.status === 'waiting' ? '◐' : t.status === 'error' ? '✕' : t.status === 'done' ? '✓' : '●'
          const tag = t.status === 'waiting' ? 'WAITING' : t.status === 'error' ? 'ERROR' : t.status === 'done' ? 'DONE' : 'RUNNING'
          const subBadge = t.kind === 'main' && subCount > 0 ? ` [${subCount} sub]` : ''
          const stepsShown = t.kind === 'main' ? totalSteps : t.tools
          return (
            <Text key={`task-${t.id}`} wrap="truncate-end">
              <Text color={color} bold>{`${glyph} ${t.label}`}</Text>
              <Text dimColor>{`  [${tag}]${subBadge} · ${projectName}${t.tool ? ` · ${t.tool}` : ''} · ${stepsShown} steps`}</Text>
            </Text>
          )
        })}
      </Box>
    ) : null

  const dockButtons = [
    btn('dock-open', '✦ Aurora', () => {
      Promise.all([update($, studioOpenAtom, () => true), update($, studioTabAtom, () => 'browse')])
        .then(() => $.ui.invalidate('ui.render'))
        .catch(() => {})
    }),
    btn('dock-mods', '◫ Mods', () => {
      Promise.all([update($, studioOpenAtom, () => true), update($, studioTabAtom, () => 'mods'), update($, modPageAtom, () => 0)])
        .then(() => $.ui.invalidate('ui.render'))
        .catch(() => {})
    }),
    btn('dock-buddies', '🐾 Buddies', () => {
      Promise.all([update($, studioOpenAtom, () => true), update($, studioTabAtom, () => 'buddies'), update($, buddyPageAtom, () => 0)])
        .then(() => $.ui.invalidate('ui.render'))
        .catch(() => {})
    }),
    btn('dock-create', '✦ Create', () => {
      Promise.all([update($, studioOpenAtom, () => true), update($, studioTabAtom, () => 'create')])
        .then(() => $.ui.invalidate('ui.render'))
        .catch(() => {})
    }),
    btn('power-toggle', '● ON', () => {
      read($, customThemesAtom)
        .then(freshCustom => setPowerEnabled($, false, freshCustom))
        .catch(() => {})
    }),
    ...(buddyTapPill ? [buddyTapPill] : []),
  ]

  // Always-visible 1-line Quick Dock when full Studio is collapsed — flat tree with zero null/false children!
  if (!open) {
    if (!taskLines) {
      return (
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {dockButtons}
        </Box>
      )
    }
    return (
      <Box flexDirection="column">
        {taskLines}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {dockButtons}
        </Box>
      </Box>
    )
  }

  const headerStatusItems = [
    ...(taskLines ? [taskLines] : []),
    ...(buddyTapPill ? [<Box key="buddy-row" flexDirection="row" gap={1}>{buddyTapPill}</Box>] : []),
  ]

  const [tab, modFilter, modPageRaw, buddyPageRaw, customThemes, sig] = await Promise.all([
    read($, studioTabAtom),
    read($, modFilterAtom),
    read($, modPageAtom),
    read($, buddyPageAtom),
    read($, customThemesAtom),
    read($, signal),
  ])
  const { label, mode } = resolveThemePreset(cfg.preset, customThemes)
  const customCount = Object.keys(customThemes).length
  const totalModsCount = BUILTIN_PRESETS.length + customCount

  const selectPreset = async (id: string) => {
    const [freshCfg, freshCustom] = await Promise.all([read($, configAtom), read($, customThemesAtom)])
    const nextCfg = configForPreset(id, freshCustom, freshCfg.reactive)
    await applyTheme($, nextCfg, freshCustom, true)
  }

  const updateLayer = async (updater: (cur: ThemeConfig) => Partial<ThemeConfig>) => {
    const [freshCfg, freshCustom] = await Promise.all([read($, configAtom), read($, customThemesAtom)])
    const nextCfg = { ...freshCfg, ...updater(freshCfg) }
    await applyTheme($, nextCfg, freshCustom, true)
  }

  const switchTab = async (nextTab: StudioTab) => {
    await update($, studioTabAtom, () => nextTab)
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
  }

  const setFilter = async (nextFilter: ModFilter) => {
    await Promise.all([update($, modFilterAtom, () => nextFilter), update($, modPageAtom, () => 0)])
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
  }

  const setPage = async (nextPage: number) => {
    await update($, modPageAtom, () => Math.max(0, nextPage))
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
  }

  const setBuddyPage = async (nextPage: number) => {
    await update($, buddyPageAtom, () => Math.max(0, nextPage))
    try {
      await $.ui.invalidate('ui.render')
    } catch {}
  }

  const selectBuddy = async (companionId: CompanionStyle) => {
    const [freshCfg, freshCustom] = await Promise.all([read($, configAtom), read($, customThemesAtom)])
    const nextCfg: ThemeConfig = {
      ...withEffectToggle(freshCfg, 'buddy', true),
      companion: companionId,
    }
    await applyTheme($, nextCfg, freshCustom, true)
  }

  const curPreview = activePreviewMode(sig)
  const cardFrameProps = isPlacedSurface ? { borderStyle: 'round' as const, paddingX: 1 } : {}

  // ── DEDICATED SCALABLE MOD LIBRARY (supports 100+ built-in & custom mods with categories + pagination) ──
  if (tab === 'mods') {
    const filtered = buildModCatalog(customThemes, modFilter)
    const totalPages = Math.max(1, Math.ceil(filtered.length / MODS_PAGE_SIZE))
    const page = Math.min(Math.max(0, modPageRaw), totalPages - 1)
    const pageItems = filtered.slice(page * MODS_PAGE_SIZE, (page + 1) * MODS_PAGE_SIZE)

    const filters: readonly { id: ModFilter; label: string }[] = [
      { id: 'all', label: `All (${totalModsCount})` },
      { id: 'builtin', label: `Built-in (${BUILTIN_PRESETS.length})` },
      { id: 'custom', label: `★ My Mods (${customCount})` },
      { id: 'dark', label: 'Dark' },
      { id: 'light', label: 'Light' },
    ]

    const paginationRows =
      totalPages > 1
        ? [
            <Box key="mods-pagination" flexDirection="row" flexWrap="wrap" gap={1}>
              {btn('mods-prev', '← Prev', () => {
                setPage(page > 0 ? page - 1 : totalPages - 1).catch(() => {})
              })}
              <Text dimColor>{`Page ${page + 1} / ${totalPages} (${filtered.length} mods)`}</Text>
              {btn('mods-next', 'Next →', () => {
                setPage((page + 1) % totalPages).catch(() => {})
              })}
            </Box>,
          ]
        : []

    return (
      <Box flexDirection="column" gap={1} {...cardFrameProps}>
        {headerStatusItems}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Text bold>◫ Mod Library</Text>
          <Text dimColor>{`${label} (${mode})`}</Text>
          {btn('studio-tab-browse', '← Studio', () => {
            switchTab('browse').catch(() => {})
          })}
          {btn('studio-tab-create', '✦ Create', () => {
            switchTab('create').catch(() => {})
          })}
          {btn('studio-close', '✕', () => {
            update($, studioOpenAtom, () => false)
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {filters.map(f =>
            btn(`filter-${f.id}`, modFilter === f.id ? `✓ ${f.label}` : f.label, () => {
              setFilter(f.id).catch(() => {})
            }),
          )}
        </Box>
        {pageItems.length > 0 ? (
          <Box flexDirection="row" flexWrap="wrap" gap={1}>
            {pageItems.map(m =>
              btn(
                m.isCustom ? `custom-${m.id}` : `preset-${m.id}`,
                cfg.preset === m.id ? `✓ ${m.label}` : m.label,
                () => {
                  selectPreset(m.id).catch(() => {})
                },
              ),
            )}
          </Box>
        ) : (
          <Box flexDirection="row" gap={1}>
            <Text dimColor>No custom mods yet — click [✦ Create] or describe a style in chat to generate one!</Text>
          </Box>
        )}
        {paginationRows}
      </Box>
    )
  }

  // ── CREATE / EDIT MODE inside Studio ──
  if (tab === 'create') {
    const starterIds = ['apple-glass', 'braun-industrial', 'pixel-craft', 'swiss-bauhaus', 'crt-phosphor', 'nordic-frost']
    const starters = starterIds.map(id => PRESET_MAP.get(id)!).filter(Boolean)
    const activeAccent = cfg.customColors?.accent?.toLowerCase()

    return (
      <Box flexDirection="column" gap={1} {...cardFrameProps}>
        {headerStatusItems}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Text bold>✦ Create / Edit Mod</Text>
          <Text dimColor>{`${label} (${mode})`}</Text>
          {btn('studio-tab-browse', '← Studio', () => {
            switchTab('browse').catch(() => {})
          })}
          {btn('studio-tab-mods', `◫ Mods (${totalModsCount})`, () => {
            switchTab('mods').catch(() => {})
          })}
          {btn('create-save', 'Save Mod', () => {
            Promise.all([read($, configAtom), read($, customThemesAtom)])
              .then(([freshCfg, freshCustom]) => saveQuickCustomMod($, freshCfg, freshCustom))
              .catch(() => {})
          })}
          {btn('power-toggle', '● ON', () => {
            read($, customThemesAtom)
              .then(freshCustom => setPowerEnabled($, false, freshCustom))
              .catch(() => {})
          })}
          {btn('studio-close', '✕', () => {
            update($, studioOpenAtom, () => false)
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {starters.map(p =>
            btn(`create-base-${p.id}`, cfg.preset === p.id ? `✓ ${p.shortLabel}` : p.shortLabel, () => {
              selectPreset(p.id).catch(() => {})
            }),
          )}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {[
            ...CREATE_SWATCHES.map(sw =>
              btn(`swatch-${sw.id}`, activeAccent === sw.accent ? `✓ ${sw.label}` : sw.label, () => {
                updateLayer(cur => ({
                  customColors: {
                    ...(cur.customColors ?? {}),
                    accent: sw.accent,
                    beamPrimary: sw.beamPrimary,
                    beamSecondary: sw.beamSecondary,
                  },
                })).catch(() => {})
              }),
            ),
            btn('swatch-clear', 'Reset Color', () => {
              Promise.all([read($, configAtom), read($, customThemesAtom)])
                .then(([freshCfg, freshCustom]) => {
                  const nextCfg: ThemeConfig = { ...freshCfg }
                  delete nextCfg.customColors
                  return applyTheme($, nextCfg, freshCustom, true)
                })
                .catch(() => {})
            }),
          ]}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('cyc-zone', `Zone:${cfg.glowZone}`, () => {
            updateLayer(cur => ({ glowZone: cycleValue(GLOW_ZONES, cur.glowZone) })).catch(() => {})
          })}
          {btn('cyc-beam', `Beam:${cfg.beamStyle}`, () => {
            updateLayer(cur => ({ beamStyle: cycleValue(BEAM_STYLES, cur.beamStyle) })).catch(() => {})
          })}
          {btn('cyc-sky', `Style:${cfg.atmosphere}`, () => {
            updateLayer(cur => ({ atmosphere: cycleValue(ATMOSPHERE_STYLES, cur.atmosphere) })).catch(() => {})
          })}
          {btn('cyc-companion', `Buddy:${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)}`, () => {
            updateLayer(cur => ({
              companion: cycleValue(
                companionCycleList(customBuddies, Boolean(customThemes[cur.preset]?.customBuddy)),
                cur.companion,
              ),
            })).catch(() => {})
          })}
          {btn('cyc-glass', `Glass:${cfg.glassBlur}px/${Math.round(cfg.glassOpacity * 100)}%`, () => {
            updateLayer(cur => {
              const g = nextGlassStep(cur)
              return { glassBlur: g.blur, glassOpacity: g.opacity }
            }).catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('create-surprise', '✦ Surprise Mix', () => {
            Promise.all([read($, configAtom), read($, customThemesAtom)])
              .then(([freshCfg, freshCustom]) => {
                const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)]!
                const base = pick(BUILTIN_PRESETS.slice(0, 9))
                const sw = pick(CREATE_SWATCHES)
                const nextCfg: ThemeConfig = {
                  ...configForPreset(base.id, freshCustom, freshCfg.reactive),
                  glowZone: 'composer-tasks',
                  customColors: { accent: sw.accent, beamPrimary: sw.beamPrimary, beamSecondary: sw.beamSecondary },
                }
                return applyTheme($, nextCfg, freshCustom, true)
              })
              .catch(() => {})
          })}
          {btn('create-buddy-tip', '✦ Custom Buddy Tip', () => {
            try {
              $.ui.toast('Chat example: "帮我画一只柴犬/招财猫可点击 Buddy + 赛博紫蓝流光 Mod 并立刻启用"')
            } catch {}
          })}
          {btn('create-export', 'Export JSON', () => {
            read($, configAtom)
              .then(freshCfg => $.ui.toast(`/aurora import ${exportConfigJson(freshCfg)}`))
              .catch(() => {})
          })}
          <Text dimColor>Or describe any style/buddy in chat — Claude builds &amp; auto-applies it live!</Text>
        </Box>
      </Box>
    )
  }

  const toggleEffect = async (key: keyof EffectToggles) => {
    const [freshCfg, freshCustom, freshBuddies] = await Promise.all([
      read($, configAtom),
      read($, customThemesAtom),
      read($, customBuddiesAtom),
    ])
    const currentlyOn = key === 'buddy' ? isEffectOn(freshCfg, 'buddy') && freshCfg.companion !== 'none' : isEffectOn(freshCfg, key)
    let nextCfg = withEffectToggle(freshCfg, key, !currentlyOn)
    if (key === 'buddy' && !currentlyOn && nextCfg.companion === 'none') {
      const firstCustomBuddy = Object.keys(freshBuddies)[0]
      nextCfg = { ...nextCfg, companion: firstCustomBuddy ?? 'bongocat' }
    }
    await applyTheme($, nextCfg, freshCustom, true)
  }

  // ── DEDICATED CLICKABLE BUDDY GALLERY (`🐾 Buddies` tab) ──
  if (tab === 'buddies') {
    const buddyOn = isEffectOn(cfg, 'buddy') && cfg.companion !== 'none'
    const activeBuddyName = buddyOn ? buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies) : 'Off'
    const builtinBuddies: readonly { id: CompanionStyle; label: string }[] = [
      { id: 'bongocat', label: 'Bongo Cat' },
      { id: 'pikachu', label: 'Pikachu' },
      { id: 'umbreon', label: 'Umbreon' },
      { id: 'gengar', label: 'Gengar' },
      { id: 'eevee', label: 'Eevee' },
      { id: 'none', label: 'None' },
    ]
    const themeCustomBuddy = customThemes[cfg.preset]?.customBuddy
    const customBuddyEntries: { id: CompanionStyle; label: string }[] = [
      ...(themeCustomBuddy
        ? [
            {
              id: 'custom' as CompanionStyle,
              label: themeCustomBuddy.label ? `★ Theme Buddy (${themeCustomBuddy.label})` : '★ Theme Buddy',
            },
          ]
        : []),
      ...Object.keys(customBuddies)
        .sort()
        .map(id => ({
          id: id as CompanionStyle,
          label: `★ ${customBuddies[id]!.label || id}`,
        })),
    ]
    const bTotalPages = Math.max(1, Math.ceil(customBuddyEntries.length / BUDDIES_PAGE_SIZE))
    const bPage = Math.min(Math.max(0, buddyPageRaw), bTotalPages - 1)
    const bPageItems = customBuddyEntries.slice(bPage * BUDDIES_PAGE_SIZE, (bPage + 1) * BUDDIES_PAGE_SIZE)
    const buddyPaginationRows =
      bTotalPages > 1
        ? [
            <Box key="buddies-pagination" flexDirection="row" flexWrap="wrap" gap={1}>
              {btn('buddies-prev', '← Prev', () => {
                setBuddyPage(bPage > 0 ? bPage - 1 : bTotalPages - 1).catch(() => {})
              })}
              <Text dimColor>{`Page ${bPage + 1} / ${bTotalPages} (${customBuddyEntries.length} custom)`}</Text>
              {btn('buddies-next', 'Next →', () => {
                setBuddyPage((bPage + 1) % bTotalPages).catch(() => {})
              })}
            </Box>,
          ]
        : []

    return (
      <Box flexDirection="column" gap={1} {...cardFrameProps}>
        {headerStatusItems}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Text bold>🐾 Buddy Gallery</Text>
          <Text dimColor>{`${activeBuddyName} · ${tapState.count} taps · ${tapMilestone.badge}`}</Text>
          {btn('studio-tab-browse', '← Home', () => {
            switchTab('browse').catch(() => {})
          })}
          {btn('buddy-toggle', buddyOn ? '● ON' : '○ OFF', () => {
            toggleEffect('buddy').catch(() => {})
          })}
          {btn('studio-close', '✕', () => {
            update($, studioOpenAtom, () => false)
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {builtinBuddies.map(b => {
            const selected = b.id === 'none' ? !buddyOn : buddyOn && cfg.companion === b.id
            return btn(`buddy-pick-${b.id}`, selected ? `✓ ${b.label}` : b.label, () => {
              selectBuddy(b.id).catch(() => {})
            })
          })}
        </Box>
        {bPageItems.length > 0 ? (
          <Box flexDirection="row" flexWrap="wrap" gap={1}>
            {bPageItems.map(entry =>
              btn(
                `buddy-pick-${entry.id}`,
                buddyOn && cfg.companion === entry.id ? `✓ ${entry.label}` : entry.label,
                () => {
                  selectBuddy(entry.id).catch(() => {})
                },
              ),
            )}
          </Box>
        ) : (
          <Box flexDirection="row" gap={1}>
            <Text dimColor>Custom Buddies (~/.claude/aurora-buddies/*.json): none yet — ask Claude in chat to draw one!</Text>
          </Box>
        )}
        {buddyPaginationRows}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('buddy-action-tap', '✦ Tap +1', () => {
            Promise.all([read($, configAtom), read($, customThemesAtom), read($, customBuddiesAtom)])
              .then(async ([freshCfg, freshCustom, freshBuddies]) => {
                if (!isEffectOn(freshCfg, 'buddy') || freshCfg.companion === 'none') {
                  const chosen = freshCfg.companion === 'none' ? (Object.keys(freshBuddies)[0] ?? 'bongocat') : freshCfg.companion
                  await applyTheme($, { ...withEffectToggle(freshCfg, 'buddy', true), companion: chosen }, freshCustom, true)
                }
                return tapBuddy($, true)
              })
              .catch(() => {})
          })}
          {btn('buddy-action-reset', '↺ Reset Taps', () => {
            resetBuddyTaps($)
              .then(() => $.ui.toast('Reset Buddy tap counter to 0'))
              .catch(() => {})
          })}
          {btn('buddy-action-tip', '+ Create Buddy Tip', () => {
            try {
              $.ui.toast('Ask Claude in chat (e.g. "Make me a cute Shiba Buddy") — saved update-safe to ~/.claude/aurora-buddies/<id>.json!')
            } catch {}
          })}
          <Text dimColor>Milestones: 10 Gold · 100 Prism · 200 Crown · 500 Supernova</Text>
        </Box>
      </Box>
    )
  }

  // ── DEDICATED SETTINGS SUB-PAGE (Style, Beam, Speed, Glass, Zone, Core, Buddy picker, Reactive, State) ──
  if (tab === 'settings') {
    return (
      <Box flexDirection="column" gap={1} {...cardFrameProps}>
        {headerStatusItems}
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Text bold>⚙ Style &amp; Motion</Text>
          <Text dimColor>{`${label} (${mode})`}</Text>
          {btn('studio-tab-browse', '← Home', () => {
            switchTab('browse').catch(() => {})
          })}
          {btn('studio-tab-mods', `◫ Mods (${totalModsCount})`, () => {
            switchTab('mods').catch(() => {})
          })}
          {btn('studio-close', '✕', () => {
            update($, studioOpenAtom, () => false)
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('cyc-sky', `Style:${cfg.atmosphere}`, () => {
            updateLayer(cur => ({ atmosphere: cycleValue(ATMOSPHERE_STYLES, cur.atmosphere) })).catch(() => {})
          })}
          {btn('cyc-beam', `Beam:${cfg.beamStyle}`, () => {
            updateLayer(cur => ({ beamStyle: cycleValue(BEAM_STYLES, cur.beamStyle) })).catch(() => {})
          })}
          {btn('cyc-speed', `Speed:${cfg.speed}`, () => {
            updateLayer(cur => ({ speed: cycleValue(SPEED_MODES, cur.speed) })).catch(() => {})
          })}
          {btn('cyc-glass', `Glass:${cfg.glassBlur}px/${Math.round(cfg.glassOpacity * 100)}%`, () => {
            updateLayer(cur => {
              const g = nextGlassStep(cur)
              return { glassBlur: g.blur, glassOpacity: g.opacity }
            }).catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('cyc-zone', `Zone:${cfg.glowZone}`, () => {
            updateLayer(cur => ({ glowZone: cycleValue(GLOW_ZONES, cur.glowZone) })).catch(() => {})
          })}
          {btn('cyc-companion', `Buddy:${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)}`, () => {
            updateLayer(cur => ({
              companion: cycleValue(
                companionCycleList(customBuddies, Boolean(customThemes[cur.preset]?.customBuddy)),
                cur.companion,
              ),
            })).catch(() => {})
          })}
          {btn('cyc-core', `Core:${cfg.core}`, () => {
            updateLayer(cur => ({ core: cycleValue(CORE_STYLES, cur.core) })).catch(() => {})
          })}
          {btn('cyc-reactive', `Reactive:${cfg.reactive ? 'on' : 'off'}`, () => {
            updateLayer(cur => ({ reactive: !cur.reactive })).catch(() => {})
          })}
          {btn('cyc-preview', `State:${curPreview}`, () => {
            read($, signal)
              .then(freshSig => {
                const nextPreview = cycleValue(PREVIEW_CYCLE, activePreviewMode(freshSig))
                return send($, { type: 'preview', mode: nextPreview, seed: seed() })
              })
              .catch(() => {})
          })}
        </Box>
      </Box>
    )
  }

  // ── CLEAN MAIN STUDIO HOME: Module Portals + Independent Per-Effect ON/OFF Toggles ──
  const bgOn = isEffectOn(cfg, 'background')
  const chatOn = isEffectOn(cfg, 'composer')
  const sideOn = isEffectOn(cfg, 'sidebar')
  const buddyOn = isEffectOn(cfg, 'buddy') && cfg.companion !== 'none'

  return (
    <Box flexDirection="column" gap={1} {...cardFrameProps}>
      {headerStatusItems}
      <Box flexDirection="row" flexWrap="wrap" gap={1}>
        <Text bold>✦ Claude Aurora</Text>
        <Text dimColor>{`${label} (${mode})`}</Text>
        {btn('power-toggle', '● ON', () => {
          read($, customThemesAtom)
            .then(freshCustom => setPowerEnabled($, false, freshCustom))
            .catch(() => {})
        })}
        {btn('studio-eco', isEcoActive(cfg) ? '✓ Eco' : 'Eco', () => {
          Promise.all([read($, configAtom), read($, customThemesAtom)])
            .then(([freshCfg, freshCustom]) => {
              const nextCfg: ThemeConfig = isEcoActive(freshCfg)
                ? {
                    ...freshCfg,
                    glassBlur: configForPreset(freshCfg.preset, freshCustom, freshCfg.reactive).glassBlur,
                    glassOpacity: configForPreset(freshCfg.preset, freshCustom, freshCfg.reactive).glassOpacity,
                    speed: 'normal',
                  }
                : { ...freshCfg, ...ECO_PRESET_OVERRIDES }
              return applyTheme($, nextCfg, freshCustom, true)
            })
            .catch(() => {})
        })}
        {btn('studio-reset', '↺ Reset', () => {
          read($, customThemesAtom)
            .then(freshCustom => applyTheme($, DEFAULT_CONFIG, freshCustom, true))
            .catch(() => {})
        })}
        {btn('studio-close', '✕', () => {
          update($, studioOpenAtom, () => false)
            .then(() => $.ui.invalidate('ui.render'))
            .catch(() => {})
        })}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" gap={1}>
        {btn('studio-tab-mods', `◫ Mods (${totalModsCount})`, () => {
          switchTab('mods').catch(() => {})
        })}
        {btn('studio-tab-buddies', '🐾 Buddies', () => {
          switchTab('buddies').catch(() => {})
        })}
        {btn('studio-tab-settings', '⚙ Style & Motion', () => {
          switchTab('settings').catch(() => {})
        })}
        {btn('studio-tab-create', '✦ Create', () => {
          switchTab('create').catch(() => {})
        })}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" gap={1}>
        {btn('fx-background', bgOn ? '● Bg' : '○ Bg', () => {
          toggleEffect('background').catch(() => {})
        })}
        {btn('fx-composer', chatOn ? '● Chat' : '○ Chat', () => {
          toggleEffect('composer').catch(() => {})
        })}
        {btn('fx-sidebar', sideOn ? '● Tasks' : '○ Tasks', () => {
          toggleEffect('sidebar').catch(() => {})
        })}
        {btn('fx-buddy', buddyOn ? `● Buddy:${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)}` : '○ Buddy', () => {
          toggleEffect('buddy').catch(() => {})
        })}
      </Box>
    </Box>
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const proj = workspaceNameFromCwd((e as any)?.cwd)
    await update($, projectNameAtom, () => proj)
    try {
      await $.command.register({
        name: 'aurora',
        description: 'Open Claude Aurora Theme Studio, build a mod in chat, or adjust dialog and running-task glow',
        argumentHint:
          '[preset | buddies | mods | create | pane | on | off | eco | tap | make <idea> | set <key> <val> | save <id> | list | reset]',
        immediate: true,
      })
    } catch {
      // Tolerate environments or minimal tests where command.register is not implemented
    }

    const [customThemes, customBuddies] = await Promise.all([loadAllCustomThemes($), loadAllCustomBuddies($)])
    if (Object.keys(customThemes).length > 0) {
      await update($, customThemesAtom, () => customThemes)
    }
    if (Object.keys(customBuddies).length > 0) {
      await update($, customBuddiesAtom, () => customBuddies)
    }

    const savedCfg = await loadSavedConfig($)
    await update($, configAtom, () => savedCfg)
    const savedTaps = await loadBuddyTaps($)
    if (savedTaps > 0) {
      await update($, buddyTapAtom, () => ({ count: savedTaps, seq: 0, paw: savedTaps % 2 === 0 ? 'left' : 'right' }))
    }
    const activated = await maybeAutoActivate($)
    if (!activated && savedCfg.enabled) await applyTheme($, savedCfg, customThemes, false)
    // Place the compact 1-line Quick Dock natively on Desktop (falls back to AbovePrompt on terminal)
    await placeDockCard($)
    return next(e)
  })

  // Release cached SVG / OKLab palette memory when a Claude Code 2.1.332+ session stops.
  on('session.stop', async ($, e, next) => {
    clearSceneCache()
    clearLookCache()
    try {
      Promise.resolve($.ui.status(undefined)).catch(() => {})
    } catch {}
    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    const r = await next(e)
    try {
      const cfg = await read($, configAtom)
      if (!cfg.enabled) return r
      const id = (r as any)?.agentId
      if (typeof id === 'string' && id) {
        const rawLabel = String((e as any).description || (e as any).name || (e as any).subagentType || 'Subagent').trim()
        await upsertTask($, id, { label: rawLabel.slice(0, 32), kind: 'agent', status: 'running', tools: 0, startedAt: Date.now() })
        await syncStatusLine($)
        try {
          await $.ui.invalidate('ui.render')
        } catch {}
      }
    } catch {}
    return r
  })

  on('turn.start', async ($, e, next) => {
    const cfg = await read($, configAtom).catch(() => DEFAULT_CONFIG)
    if (!cfg.enabled) return next(e)
    if (e.agentId === undefined) {
      const proj = await read($, projectNameAtom).catch(() => 'Active Session')
      await send($, { type: 'turnStarted' }).catch(() => {})
      await upsertTask($, 'main', { label: proj, kind: 'main', status: 'running', startedAt: Date.now(), endedAt: undefined }).catch(() => {})
      await syncStatusLine($)
      if (isEffectOn(cfg, 'buddy') && cfg.companion !== 'none') await tapBuddy($, false).catch(() => {})
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const evAny = e as any
    const interrupted = Boolean(
      e.isAborted ||
        evAny?.interrupted ||
        evAny?.stopReason === 'interrupted' ||
        evAny?.reason === 'aborted',
    )
    const failed = Boolean(interrupted || evAny?.reason === 'error' || evAny?.stopReason === 'error')
    if (e.agentId === undefined) {
      const ev: SignalEvent = interrupted || failed
        ? { type: 'turnAborted', seed: seed() }
        : { type: 'turnEnded', seed: seed() }
      await send($, ev).catch(() => {})
      await upsertTask($, 'main', { status: failed ? 'error' : 'done', tool: undefined, endedAt: Date.now() }).catch(() => {})
    } else {
      await upsertTask($, e.agentId, { status: failed ? 'error' : 'done', tool: undefined, endedAt: Date.now() }).catch(() => {})
    }
    await syncStatusLine($)
    try {
      $.clock.after(DONE_SHOW_MS + 50, () => {
        try {
          Promise.resolve($.ui.invalidate('ui.render')).catch(() => {})
        } catch {}
      })
    } catch {}
    const activated = await maybeAutoActivate($).catch(() => false)
    if (!activated) {
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
    }
    return next(e)
  })

  on('tool.check', async ($, e, next) => {
    const verdict = await next(e)
    try {
      const askId = e?.tool_use_id
      const asksYou = e?.approver === 'person' && verdict?.decision === 'ask'
      const fromClaude = e?.agentId === undefined && next?.origin?.plugin === 'engine'
      if (askId !== undefined && fromClaude && asksYou) {
        await send($, { type: 'askRaised', askId }).catch(() => {})
        $.clock.after(ASK_DELAY_MS, () => {
          read($, signal)
            .then(async sig => {
              if (sig.mode !== 'asking' || sig.askId !== askId) return
              await send($, { type: 'askUnanswered', askId, seed: seed() }).catch(() => {})
              await upsertTask($, 'main', { status: 'waiting', tool: String(e.tool ?? 'Approval'), endedAt: undefined }).catch(() => {})
              await syncStatusLine($).catch(() => {})
              try {
                await $.ui.invalidate('ui.render')
              } catch {}
            })
            .catch(() => {})
        })
      }
    } catch {
      // Never block tool checks on visual hook failure
    }
    return verdict
  })

  on('tool.call', async ($, e, next) => {
    const toolName = String(e?.tool ?? 'Tool')
    const canWriteTheme = !READ_ONLY_TOOLS.has(toolName)
    const runTool = async () => {
      const result = await next(e)
      if (canWriteTheme) await maybeAutoActivate($).catch(() => {})
      return result
    }
    if (next?.origin?.plugin !== 'engine') return runTool()
    if (e.agentId !== undefined) {
      await update($, tasksAtom, list => {
        if (!list.some(t => t.id === e.agentId)) return list
        return list.map(t => (t.id === e.agentId ? { ...t, status: 'running' as const, tool: toolName, tools: t.tools + 1 } : t))
      }).catch(() => {})
      await syncStatusLine($)
      return runTool()
    }
    const question = e.tool === 'AskUserQuestion'
    if (question) {
      await send($, { type: 'questionOpened', seed: seed() }).catch(() => {})
      await upsertTask($, 'main', { status: 'waiting', tool: 'Question' }).catch(() => {})
      await syncStatusLine($)
    } else {
      const proj = await read($, projectNameAtom).catch(() => 'Active Session')
      await send($, { type: 'toolStarted', tool: toolName }).catch(() => {})
      await update($, tasksAtom, list => {
        const now = Date.now()
        const cur = list.find(t => t.id === 'main')
        const nextMain: TrackedTask = cur
          ? { ...cur, status: 'running', tool: toolName, tools: cur.tools + 1 }
          : { id: 'main', label: proj, kind: 'main', status: 'running', tool: toolName, tools: 1, startedAt: now }
        delete nextMain.endedAt
        const others = list.filter(t => t.id !== 'main' && isTaskActiveOrRecent(t, now))
        return [nextMain, ...others].slice(0, MAX_TRACKED_TASKS)
      }).catch(() => {})
      await syncStatusLine($)
    }
    let result: Awaited<ReturnType<typeof next>>
    try {
      result = await runTool()
    } catch (err) {
      await send($, { type: 'toolFailed', seed: seed() }).catch(() => {})
      await upsertTask($, 'main', { status: 'error', tool: toolName }).catch(() => {})
      await syncStatusLine($)
      throw err
    }
    const isErr = Boolean((result as any)?.isError || (result as any)?.result?.isError)
    await send(
      $,
      question
        ? { type: 'questionAnswered' }
        : isErr
          ? { type: 'toolFailed', seed: seed() }
          : { type: 'toolRan' },
    ).catch(() => {})
    await upsertTask($, 'main', { status: isErr ? 'error' : 'running', tool: isErr ? toolName : undefined }).catch(() => {})
    await syncStatusLine($)
    return result
  })

  on('command.run', { command: 'aurora' }, async ($, e) => {
    const rawArgs = typeof (e as any).args === 'string' ? (e as any).args.trim() : ''
    const [customThemes, customBuddies, currentCfg] = await Promise.all([
      read($, customThemesAtom),
      read($, customBuddiesAtom),
      read($, configAtom),
    ])

    if (rawArgs === '' || rawArgs === 'studio' || rawArgs === 'ui' || rawArgs === 'toggle') {
      const wasOpen = await read($, studioOpenAtom)
      const nextOpen = !wasOpen
      await update($, studioOpenAtom, () => nextOpen)
      if (nextOpen) {
        await update($, studioTabAtom, () => 'browse')
        await placeDockCard($)
      }
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return {
        text: nextOpen
          ? 'Aurora Theme Studio opened! Click presets, switch to ✦ Create to design your own mod, or run `/aurora list`.'
          : 'Aurora Theme Studio closed (Quick Dock stays ready).',
      }
    }

    if (rawArgs === 'off' || rawArgs === 'disable') {
      await setPowerEnabled($, false, customThemes)
      return { text: 'Claude Aurora turned OFF (restored native look with zero background overhead). Click [○ Aurora OFF · Turn On] or run `/aurora on` anytime.' }
    }

    if (rawArgs === 'on' || rawArgs === 'enable') {
      await setPowerEnabled($, true, customThemes)
      return { text: 'Claude Aurora turned ON!' }
    }

    if (rawArgs === 'pane' || rawArgs === 'panel') {
      try {
        const opened = await $.ui.open({ id: STUDIO_PANE_ID, title: 'Claude Aurora Studio', closeOnEscape: true })
        if (opened?.isPlaced !== false) {
          return { text: 'Opened Claude Aurora Studio side pane.' }
        }
      } catch {}
      await update($, studioOpenAtom, () => true)
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: 'Opened Claude Aurora Studio card.' }
    }

    if (rawArgs === 'sidebar' || rawArgs === 'tasks' || /^sidebar\s+(on|off|true|false|1|0)$/i.test(rawArgs) || /^tasks\s+(on|off|true|false|1|0)$/i.test(rawArgs)) {
      const arg = rawArgs.split(/\s+/)[1]?.toLowerCase() ?? ''
      const nextOn =
        arg === 'off' || arg === 'false' || arg === '0'
          ? false
          : arg === 'on' || arg === 'true' || arg === '1'
            ? true
            : !isEffectOn(currentCfg, 'sidebar')
      await applyTheme($, withEffectToggle(currentCfg, 'sidebar', nextOn), customThemes, true)
      return {
        text: nextOn
          ? 'Enabled running-task glow in existing chat status bar & left sidebar.'
          : 'Disabled running-task glow in existing chat status bar & left sidebar.',
      }
    }

    if (rawArgs === 'mods' || rawArgs === 'themes' || rawArgs === 'library' || rawArgs === 'presets') {
      await Promise.all([
        update($, studioOpenAtom, () => true),
        update($, studioTabAtom, () => 'mods'),
        update($, modPageAtom, () => 0),
      ])
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: 'Opened Aurora Mod Library (filter by All / Built-in / My Mods / Dark / Light with pagination).' }
    }

    if (rawArgs === 'buddies' || rawArgs === 'buddy' || rawArgs === 'companions' || rawArgs === 'pets') {
      await Promise.all([
        update($, studioOpenAtom, () => true),
        update($, studioTabAtom, () => 'buddies'),
        update($, buddyPageAtom, () => 0),
      ])
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return {
        text: 'Opened Aurora Buddy Gallery (1-click Bongo Cat, Pikachu, Umbreon, Gengar, Eevee, or ~/.claude/aurora-buddies/*.json custom buddies + 10/100/200/500 tap milestones).',
      }
    }

    if (rawArgs === 'settings' || rawArgs === 'style' || rawArgs === 'motion' || rawArgs === 'fx') {
      await Promise.all([update($, studioOpenAtom, () => true), update($, studioTabAtom, () => 'settings')])
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: 'Opened Aurora Style & Motion settings.' }
    }

    if (rawArgs === 'open') {
      await update($, studioOpenAtom, () => true)
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: 'Aurora Theme Studio opened.' }
    }

    if (rawArgs === 'close' || rawArgs === 'hide') {
      await update($, studioOpenAtom, () => false)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: 'Aurora Theme Studio closed.' }
    }

    const parts = rawArgs.split(/\s+/)
    const sub = parts[0]!.toLowerCase()

    if (sub === 'eco' || sub === 'lite' || sub === 'lowmem') {
      const arg = (parts[1] ?? '').toLowerCase()
      const enable = arg === 'off' || arg === 'false' || arg === '0' ? false : arg === 'on' || arg === 'true' || arg === '1' ? true : !isEcoActive(currentCfg)
      if (enable) {
        const ecoCfg: ThemeConfig = { ...currentCfg, ...ECO_PRESET_OVERRIDES }
        await applyTheme($, ecoCfg, customThemes, true)
        return {
          text: 'Eco low-memory mode enabled (glassBlur=0px, speed=still, zero CSS animation timers). Run `/aurora eco off` anytime to restore full motion.',
        }
      }
      const normalCfg: ThemeConfig = {
        ...currentCfg,
        enabled: true,
        glassBlur: 12,
        glassOpacity: 0.62,
        speed: 'normal',
      }
      await applyTheme($, normalCfg, customThemes, true)
      return {
        text: `Eco mode disabled (restored glassBlur=${normalCfg.glassBlur}px, speed=normal).`,
      }
    }

    if (sub === 'tap' || sub === 'pet' || sub === 'bongo' || sub === 'boop') {
      const arg = (parts[1] ?? '').toLowerCase()
      if (arg === 'reset' || arg === 'clear') {
        await resetBuddyTaps($)
        return { text: 'Reset Buddy tap counter to 0.' }
      }
      const prevTaps = (await read($, buddyTapAtom)).count
      let activeCompanion = currentCfg.companion
      if (activeCompanion === 'none' || !isEffectOn(currentCfg, 'buddy')) {
        if (activeCompanion === 'none') activeCompanion = 'bongocat'
        await applyTheme($, { ...withEffectToggle(currentCfg, 'buddy', true), companion: activeCompanion }, customThemes, true)
      }
      const nextTap = await tapBuddy($, true)
      const crossed = crossedBuddyMilestone(prevTaps, nextTap.count)
      const milestoneNote = crossed ? ` · ${crossed.toast}` : ''
      const customLbl = activeCompanion === 'custom' ? customThemes[currentCfg.preset]?.customBuddy?.label : undefined
      return {
        text: `Tapped ${buddyDisplayName(activeCompanion, customLbl, customBuddies)} (${nextTap.paw} paw)! Total taps: ${nextTap.count}${milestoneNote}`,
      }
    }

    if (sub === 'make' || sub === 'create' || sub === 'build') {
      const idea = rawArgs.slice(sub.length).trim()
      await update($, studioOpenAtom, () => true)
      await update($, studioTabAtom, () => 'create')
      await placeDockCard($)
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return {
        text: [
          idea ? `Opened Aurora Create Mode — your mod idea: ${idea}` : 'Opened Aurora Create Mode right above your prompt! Pick a base, click color swatches, mix layers & click Save Mod.',
          'Or describe any look directly to Claude in chat — the create-aurora-theme skill builds your mod and writes .activate.json to apply it instantly in this session.',
          'You can also tune any layer with /aurora set <key> <value> and keep your mix with /aurora save <id>.',
        ].join('\n'),
      }
    }

    if (sub === 'list' || sub === 'ls' || sub === 'help' || sub === 'status') {
      return { text: formatSummary(currentCfg, customThemes, customBuddies) }
    }

    if (sub === 'reset') {
      await applyTheme($, DEFAULT_CONFIG, customThemes, true)
      await send($, { type: 'preview', mode: 'working', seed: seed() })
      return { text: 'Reset theme to default Claude Aurora.' }
    }

    if (sub === 'export') {
      const json = exportConfigJson(currentCfg)
      return { text: `Shareable config:\n${json}\n\nApply anywhere with:\n/aurora import ${json}` }
    }

    if (sub === 'import') {
      const payload = rawArgs.slice(sub.length).trim()
      if (!payload) {
        return {
          text: 'Usage: /aurora import <json> — accepts either a config from `/aurora export` or a full custom theme JSON (e.g. from preview.html).',
        }
      }
      try {
        const parsed = JSON.parse(payload)
        if (isCustomThemeDefPayload(parsed)) {
          const def = parseCustomThemeDef(parsed)
          if (!def) {
            return { text: 'Invalid custom theme JSON. Check that `id` starts with a-z and uses lowercase letters, digits, or hyphens.' }
          }
          if (isReservedPreset(def.id)) {
            return { text: `Cannot import custom theme with reserved built-in preset id "${def.id}". Rename its id first.` }
          }
          const nextCustom = { ...customThemes, [def.id]: def }
          await update($, customThemesAtom, () => nextCustom)
          await Promise.all([saveStoredCustomThemes($, nextCustom), clearThemeDeleted($, def.id)])
          const nextCfg = configForPreset(def.id, nextCustom, currentCfg.reactive)
          const built = await applyTheme($, nextCfg, nextCustom, true)
          const note = built.fellBackToBase ? ' (palette fell back to base preset for contrast safety)' : ''
          return {
            text: `Imported & activated custom theme "${def.label}" (${def.id}, beam=${nextCfg.beamStyle}, core=${nextCfg.core}, companion=${nextCfg.companion})${note}.`,
          }
        }

        const nextCfg = normalizeConfig(parsed, currentCfg)
        const missingPreset =
          !PRESET_MAP.has(nextCfg.preset) && !Object.hasOwn(LEGACY_PRESET_MAP, nextCfg.preset) && !customThemes[nextCfg.preset]
        const built = await applyTheme($, nextCfg, customThemes, true)
        const notes: string[] = []
        if (missingPreset) {
          notes.push(`preset "${nextCfg.preset}" is not installed locally, using default palette`)
        }
        if (built.fellBackToBase) {
          notes.push('custom color fell back to base palette for contrast safety')
        }
        const suffix = notes.length > 0 ? ` (${notes.join('; ')})` : ''
        return {
          text: `Imported Aurora config (${nextCfg.preset}, beam=${nextCfg.beamStyle}, core=${nextCfg.core}, companion=${nextCfg.companion})${suffix}.`,
        }
      } catch {
        return {
          text: 'Could not parse JSON. Pass a valid JSON object exported by `/aurora export` or the browser Studio.',
        }
      }
    }

    if (sub === 'set') {
      const key = parts[1]
      const val = parts.slice(2).join(' ')
      if (!key || !val) {
        return {
          text: 'Usage: /aurora set <key> <value>\nKeys: enabled, zone, beam, core, companion, sky, speed, blur, opacity, reactive, bg, chat, sidebar, accent, beamPrimary, beamSecondary, waitingColor, surface, tint',
        }
      }
      const res = applySetting(currentCfg, key, val, Object.keys(customBuddies))
      if (!res.ok) return { text: res.message }
      const built = await applyTheme($, res.config, customThemes, true)
      const warn = built.fellBackToBase
        ? '\nNote: Custom color failed Desktop contrast checks, so UI palette stayed on base preset while scene updated.'
        : ''
      return { text: `Updated: ${res.message}${warn}` }
    }

    if (sub === 'test' || sub === 'preview') {
      const mode = (parts[1] ?? 'waiting').toLowerCase()
      if (mode !== 'working' && mode !== 'tool' && mode !== 'waiting' && mode !== 'error') {
        return { text: 'Usage: /aurora test <working|tool|waiting|error>' }
      }
      await send($, { type: 'preview', mode, seed: seed() })
      return { text: `Previewing reactive state: ${mode}` }
    }

    if (sub === 'reload') {
      const [fresh, freshBuddies] = await Promise.all([loadAllCustomThemes($), loadAllCustomBuddies($)])
      await update($, customThemesAtom, () => fresh)
      await update($, customBuddiesAtom, () => freshBuddies)
      await applyTheme($, currentCfg, fresh, false)
      const tCount = Object.keys(fresh).length
      const bCount = Object.keys(freshBuddies).length
      return {
        text: `Reloaded ${tCount} custom theme${tCount === 1 ? '' : 's'} (~/.claude/aurora-themes/) & ${bCount} custom budd${bCount === 1 ? 'y' : 'ies'} (~/.claude/aurora-buddies/).`,
      }
    }

    if (sub === 'save') {
      const id = (parts[1] ?? '').trim().toLowerCase()
      if (!THEME_ID_RE.test(id)) {
        return {
          text: 'Usage: /aurora save <id> [label] — id must start with a-z and use only lowercase letters, digits, hyphens.',
        }
      }
      if (isReservedPreset(id)) {
        return {
          text: `"${id}" is a built-in preset name and cannot be overwritten. Choose a custom id such as "my-${id.split('-')[0]}".`,
        }
      }
      const label = parts.slice(2).join(' ').trim() || id
      const existing = resolveThemePreset(currentCfg.preset, customThemes)
      const prevCustom = existing.custom
      const def: CustomThemeDef = {
        id,
        label,
        ...(prevCustom?.description ? { description: prevCustom.description } : {}),
        basePreset: existing.base.id,
        mode: existing.mode,
        ...(prevCustom?.roles ? { roles: prevCustom.roles } : {}),
        ...(prevCustom?.surfaces ? { surfaces: prevCustom.surfaces } : {}),
        ...(prevCustom?.sceneColors ? { sceneColors: prevCustom.sceneColors } : {}),
        config: {
          glowZone: currentCfg.glowZone,
          beamStyle: currentCfg.beamStyle,
          core: currentCfg.core,
          companion: currentCfg.companion,
          atmosphere: currentCfg.atmosphere,
          glassBlur: currentCfg.glassBlur,
          glassOpacity: currentCfg.glassOpacity,
          speed: currentCfg.speed,
          reactive: currentCfg.reactive,
          ...(currentCfg.customColors ? { customColors: currentCfg.customColors } : {}),
        },
        ...(prevCustom?.customSvg ? { customSvg: prevCustom.customSvg } : {}),
        ...(prevCustom?.customBuddy ? { customBuddy: prevCustom.customBuddy } : {}),
      }

      // Always persist in $.store first so saving works even if ~/.claude/aurora-themes/ does not exist yet
      const nextCustom = { ...customThemes, [id]: def }
      await update($, customThemesAtom, () => nextCustom)
      await Promise.all([saveStoredCustomThemes($, nextCustom), clearThemeDeleted($, id)])
      await applyTheme($, { ...currentCfg, preset: id }, nextCustom, true)

      const dir = await customThemesDir($)
      if (dir) {
        const target = joinPath(dir, `${id}.json`)
        try {
          await $.fs.write(target, JSON.stringify(def, null, 2))
          return { text: `Saved custom theme "${label}" (${id}) to ${target} and activated it!` }
        } catch {
          return {
            text: `Saved custom theme "${label}" (${id}) to Studio store and activated it! (To also export a file to disk, create ${dir} and re-run \`/aurora save ${id}\`.)`,
          }
        }
      }
      return { text: `Saved custom theme "${label}" (${id}) to Studio store and activated it!` }
    }

    if (sub === 'delete-buddy' || sub === 'rm-buddy') {
      const id = (parts[1] ?? '').trim().toLowerCase()
      if (!id) return { text: 'Usage: /aurora delete-buddy <custom-buddy-id>' }
      if (isBuiltinCompanion(id)) {
        return { text: `"${id}" is a built-in companion and cannot be deleted.` }
      }
      if (!customBuddies[id]) {
        return { text: `Custom buddy "${id}" was not found. Run \`/aurora list\` to view saved buddies.` }
      }
      const deletedAt = Date.now()
      const nextBuddies = { ...customBuddies }
      delete nextBuddies[id]
      await update($, customBuddiesAtom, () => nextBuddies)
      await Promise.all([
        saveStoredCustomBuddies($, nextBuddies),
        markBuddyDeleted($, id, deletedAt),
        neutralizeDiskBuddy($, id, deletedAt),
      ])
      if (currentCfg.companion === id) {
        await applyTheme($, { ...currentCfg, companion: 'none' }, customThemes, true)
        return { text: `Deleted custom buddy "${id}" from Studio store and turned companion off.` }
      }
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: `Deleted custom buddy "${id}" from Studio store.` }
    }

    if (sub === 'delete' || sub === 'rm' || sub === 'remove') {
      const id = (parts[1] ?? '').trim().toLowerCase()
      if (!id) return { text: 'Usage: /aurora delete <custom-theme-id>' }
      if (isReservedPreset(id)) {
        return { text: `"${id}" is a built-in preset and cannot be deleted.` }
      }
      if (!customThemes[id]) {
        return { text: `Custom theme "${id}" was not found. Run \`/aurora list\` to view saved themes.` }
      }
      const deletedAt = Date.now()
      const nextCustom = { ...customThemes }
      delete nextCustom[id]
      await update($, customThemesAtom, () => nextCustom)
      await Promise.all([
        saveStoredCustomThemes($, nextCustom),
        markThemeDeleted($, id, deletedAt),
        neutralizeDiskTheme($, id, deletedAt),
      ])
      if (currentCfg.preset === id) {
        await applyTheme($, DEFAULT_CONFIG, nextCustom, true)
        return { text: `Deleted custom theme "${id}" and switched back to default Claude Aurora.` }
      }
      try {
        await $.ui.invalidate('ui.render')
      } catch {}
      return { text: `Deleted custom theme "${id}" from Studio.` }
    }

    // Otherwise treat argument as preset id or alias
    const matched = findPresetId(rawArgs, customThemes)
    if (matched) {
      const nextCfg = configForPreset(matched, customThemes, currentCfg.reactive)
      await applyTheme($, nextCfg, customThemes, true)
      const info = resolveThemePreset(matched, customThemes)
      return { text: `Switched theme to ${info.label} (${matched}, ${info.mode} mode).` }
    }

    return {
      text: `Unknown command or preset "${rawArgs}". Run \`/aurora list\` to see available presets and options.`,
    }
  })

  // Claude Desktop native interactive Placed card (identical to official theme-examples pattern)
  on('ui.render', { component: 'Placed' }, async ($, e, next) => {
    if (!e.props || e.props.plugin !== $.plugin.name || e.props.id !== DOCK_CARD_ID) return next(e)
    return renderStudioCard($, e, true)
  })

  // Terminal / CLI (and fallback when Placed is unsupported) AbovePrompt Quick Dock + Studio
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const isPlaced = await read($, dockPlacedAtom)
    if (isPlaced && e.surface === 'desktop') return next(e)
    return renderStudioCard($, e, false)
  })

  // Dedicated side/widget pane via `/aurora pane`
  on('ui.render', { component: 'Pane', requestId: STUDIO_PANE_ID }, async ($, e, next) => {
    const [cfg, customThemes, customBuddies, tapState, modPageRaw] = await Promise.all([
      read($, configAtom),
      read($, customThemesAtom),
      read($, customBuddiesAtom),
      read($, buddyTapAtom),
      read($, modPageAtom),
    ])
    const { Box, Text, Button } = $.ui.resolve(e)
    const btn = (key: string, label: string, onPress: () => void) => (
      <Button key={key} label={label} onPress={onPress}>
        {label}
      </Button>
    )
    const { label, mode } = resolveThemePreset(cfg.preset, customThemes)
    const customBuddyLabel =
      cfg.companion === 'custom' ? customThemes[cfg.preset]?.customBuddy?.label : customBuddies[cfg.companion]?.label
    const catalog = buildModCatalog(customThemes, 'all')
    const totalPages = Math.max(1, Math.ceil(catalog.length / MODS_PAGE_SIZE))
    const page = Math.min(Math.max(0, modPageRaw), totalPages - 1)
    const pageItems = catalog.slice(page * MODS_PAGE_SIZE, (page + 1) * MODS_PAGE_SIZE)

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Text bold>✦ Claude Aurora Studio</Text>
          <Text dimColor>{`${label} (${mode})`}</Text>
          {btn('pane-power', cfg.enabled ? '● ON' : '○ OFF', () => {
            read($, customThemesAtom)
              .then(fresh => setPowerEnabled($, !cfg.enabled, fresh))
              .catch(() => {})
          })}
          {btn('pane-close', '✕', () => {
            try {
              Promise.resolve($.ui.close({ id: STUDIO_PANE_ID })).catch(() => {})
            } catch {}
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {pageItems.map(m =>
            btn(`pane-p-${m.id}`, cfg.preset === m.id ? `✓ ${m.label}` : m.label, () => {
              Promise.all([read($, configAtom), read($, customThemesAtom)])
                .then(([cur, fresh]) => applyTheme($, configForPreset(m.id, fresh, cur.reactive), fresh, true))
                .catch(() => {})
            }),
          )}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('pane-prev', '← Prev', () => {
            update($, modPageAtom, () => (page > 0 ? page - 1 : totalPages - 1))
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
          <Text dimColor>{`Mods ${page + 1}/${totalPages} (${catalog.length})`}</Text>
          {btn('pane-next', 'Next →', () => {
            update($, modPageAtom, () => (page + 1) % totalPages)
              .then(() => $.ui.invalidate('ui.render'))
              .catch(() => {})
          })}
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          {btn('pane-zone', `Zone:${cfg.glowZone}`, () => {
            Promise.all([read($, configAtom), read($, customThemesAtom)])
              .then(([cur, fresh]) => applyTheme($, { ...cur, glowZone: cycleValue(GLOW_ZONES, cur.glowZone) }, fresh, true))
              .catch(() => {})
          })}
          {btn('pane-buddy', `Buddy:${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)}`, () => {
            Promise.all([read($, configAtom), read($, customThemesAtom), read($, customBuddiesAtom)])
              .then(([cur, fresh, freshB]) =>
                applyTheme(
                  $,
                  { ...cur, companion: cycleValue(companionCycleList(freshB, Boolean(fresh[cur.preset]?.customBuddy)), cur.companion) },
                  fresh,
                  true,
                ),
              )
              .catch(() => {})
          })}
          {btn('pane-tap', `✦ ${buddyDisplayName(cfg.companion, customBuddyLabel, customBuddies)} · Tap ${tapState.count}`, () => {
            tapBuddy($, true).catch(() => {})
          })}
          {btn('pane-save', 'Save Mod', () => {
            Promise.all([read($, configAtom), read($, customThemesAtom)])
              .then(([cur, fresh]) => saveQuickCustomMod($, cur, fresh))
              .catch(() => {})
          })}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (!e.props || e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_NAME) return next(e)
    const cfg = await read($, configAtom)
    if (!cfg.enabled) return next(e)
    const [now, customThemes, customBuddies, tapState, allTasks, projectName] = await Promise.all([
      read($, signal),
      read($, customThemesAtom),
      read($, customBuddiesAtom),
      read($, buddyTapAtom),
      read($, tasksAtom),
      read($, projectNameAtom),
    ])
    const activeItems = allTasks.filter(
      (t): t is TrackedTask & { status: 'running' | 'waiting' | 'error' } =>
        t.status === 'running' || t.status === 'waiting' || t.status === 'error',
    )
    const activeStatuses = activeItems.length > 0 ? activeItems.slice(0, 3).map(t => t.status) : undefined
    const subRunningCount = activeItems.filter(t => t.kind === 'agent' && (t.status === 'running' || t.status === 'waiting')).length
    const totalStepCount = allTasks.reduce((sum, t) => sum + (t.tools || 0), 0)
    const taskCards: SidebarTaskCard[] | undefined =
      activeItems.length > 0
        ? activeItems.slice(0, 3).map(t => ({
            status: t.status,
            title: t.label || projectName,
            subCount: t.kind === 'main' ? subRunningCount : 0,
            steps: t.kind === 'main' ? totalStepCount : t.tools,
            project: t.tool ? `${projectName} · ${t.tool}` : projectName,
          }))
        : undefined
    const { Svg, Shader } = $.ui.resolve(e) as any
    const buddyActive = isEffectOn(cfg, 'buddy') && cfg.companion !== 'none'
    const useTapShader = Shader !== undefined && buddyActive && cfg.speed !== 'still'
    const svgEl = (
      <Svg
        source={sceneFor(now, cfg, customThemes, buddyActive ? tapState : undefined, activeStatuses, customBuddies, useTapShader, taskCards)}
        alt={altFor(now, cfg, customThemes)}
        isInteractive
      />
    )
    // Wrap with interactive GPU tap shader when a Buddy is active so clicking the Buddy directly
    // bounces it, triggers paw-slap ripples + sparks, and increments the LED counter at 30fps!
    if (useTapShader) {
      return <Shader module="./scene/buddy-tap-shader.ts">{svgEl}</Shader>
    }
    return svgEl
  })
}
