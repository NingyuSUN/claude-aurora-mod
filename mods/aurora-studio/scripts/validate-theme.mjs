import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { makeColors } from '../hooks/make-colors.js'

// Read the shipped TypeScript declarations as data. The CLI needs neither a TS loader nor the plugin host.
function readSource(filename) {
  try {
    return readFileSync(new URL(filename, import.meta.url), 'utf8')
  } catch {
    return ''
  }
}

const configSource = readSource('../hooks/config.ts')
const presetSource = readSource('../hooks/presets.ts')

function enumValues(name, fallback) {
  const body = new RegExp('\\bconst\\s+' + name + '\\b[^=]*=\\s*\\[([^\\]]*)\\]').exec(configSource)?.[1] ?? ''
  const values = [...body.matchAll(/['"]([\w-]+)['"]/g)].map(match => match[1])
  return values.length ? values : fallback
}

const enums = {
  glowZone: enumValues('GLOW_ZONES', ['composer-tasks', 'composer', 'tasks', 'frame', 'all', 'off']),
  beamStyle: enumValues('BEAM_STYLES', ['liquid', 'industrial', 'pixel', 'swiss', 'phosphor', 'frost', 'aurora', 'pulse', 'cyber', 'minimal', 'off']),
  core: enumValues('CORE_STYLES', ['none', 'pokeball', 'masterball', 'greatball', 'ultraball']),
  companion: enumValues('COMPANION_STYLES', ['none', 'bongocat', 'pikachu', 'umbreon', 'gengar', 'eevee', 'custom']),
  atmosphere: enumValues('ATMOSPHERE_STYLES', ['apple', 'industrial', 'pixel', 'calm', 'cybergrid', 'aurora', 'starfall', 'swiss', 'phosphor', 'nordic']),
  speed: enumValues('SPEED_MODES', ['calm', 'normal', 'hyper', 'still']),
}

function stringPairs(body) {
  const pairs = /['"]?([\w-]+)['"]?\s*:\s*(['"])([^'"]+)\2/g
  return Object.fromEntries([...body.matchAll(pairs)].map(match => [match[1], match[3]]))
}

const fallbackAnchors = {
  dark: { 'surface-0': '#070a12', 'text-primary': '#f4f7ff' },
  light: { 'surface-0': '#f7f5f2', 'text-primary': '#211c26' },
}
const fallbackIds = [
  'apple-glass', 'braun-industrial', 'pixel-craft', 'obsidian-eclipse', 'linear-cyber',
  'kyoto-paper', 'swiss-bauhaus', 'crt-phosphor', 'nordic-frost', 'pokemon-volt',
]
const legacyBody = /\bconst\s+LEGACY_PRESET_MAP\b[^=]*=\s*\{([^}]*)\}/.exec(presetSource)?.[1] ?? ''
const legacyIds = new Map(Object.entries(legacyBody.trim() ? stringPairs(legacyBody) : {
  'pikachu-aurora': 'pokemon-volt', 'umbreon-moonlight': 'obsidian-eclipse', 'gengar-neon': 'linear-cyber',
  'sylveon-pastel': 'kyoto-paper', 'rayquaza-emerald': 'apple-glass', 'charizard-ember': 'braun-industrial',
}))

function readPresets() {
  const presets = new Map()
  const ids = [...presetSource.matchAll(/\bid\s*:\s*['"]([a-z][a-z0-9-]*)['"]/g)]
  for (const [index, match] of ids.entries()) {
    const block = presetSource.slice(match.index, ids[index + 1]?.index)
    const mode = /\bmode\s*:\s*['"](dark|light)['"]/.exec(block)?.[1] ?? 'dark'
    const roles = stringPairs(/\broles\s*:\s*\{([^}]*)\}/.exec(block)?.[1] ?? '')
    const anchors = stringPairs(/\banchors\s*:\s*\{([^}]*)\}/.exec(block)?.[1] ?? '')
    presets.set(match[1], { mode, roles, anchors: { ...fallbackAnchors[mode], ...anchors } })
  }
  if (!presets.size) {
    for (const id of fallbackIds) {
      const mode = id === 'kyoto-paper' || id === 'swiss-bauhaus' ? 'light' : 'dark'
      presets.set(id, { mode, roles: {}, anchors: fallbackAnchors[mode] })
    }
  }
  return presets
}

const presets = readPresets()
const colorKeys = {
  roles: ['accent', 'danger', 'success', 'warning', 'pro'],
  surfaces: ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted'],
  sceneColors: ['skyCenter', 'skyMid', 'skyEdge', 'beamA', 'beamB', 'beamC', 'beamD', 'waitMain', 'waitHot'],
  'config.customColors': ['accent', 'beamPrimary', 'beamSecondary', 'waitingColor', 'surface', 'tint'],
}

function isRecord(value) {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function checkHexFields(path, values, errors) {
  if (!isRecord(values)) {
    errors.push(path + ' must be an object of hex colors')
    return
  }
  for (const [key, hex] of Object.entries(values)) {
    if (!colorKeys[path].includes(key)) errors.push(path + '.' + key + ' is an unknown color')
    if (typeof hex !== 'string' || hex.length !== 7 || !/^#[\da-f]{6}$/i.test(hex)) {
      errors.push(path + '.' + key + ' must be a six-digit hex color (#rrggbb)')
    }
  }
}

function checkConfig(config, errors) {
  if (!isRecord(config)) {
    errors.push('config must be an object')
    return
  }
  for (const [key, value] of Object.entries(config)) {
    if (Object.hasOwn(enums, key)) {
      if (!enums[key].includes(value)) errors.push('config.' + key + ' must be one of ' + enums[key].join(', '))
    } else if (key === 'glassBlur') {
      if (!Number.isInteger(value) || value < 0 || value > 32) errors.push('config.glassBlur must be an integer from 0 to 32')
    } else if (key === 'glassOpacity') {
      if (!Number.isFinite(value) || value < 0.2 || value > 0.88) errors.push('config.glassOpacity must be a number from 0.20 to 0.88')
    } else if (key === 'reactive' || key === 'enabled') {
      if (typeof value !== 'boolean') errors.push('config.' + key + ' must be a boolean')
    } else if (key === 'customColors') {
      checkHexFields('config.customColors', value, errors)
    } else {
      errors.push('config.' + key + ' is an unknown setting')
    }
  }
}

const svgTags = new Set(['g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line',
  'defs', 'linearGradient', 'radialGradient', 'stop'])
const svgAttrs = new Set([
  'id', 'transform', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'fx', 'fy', 'r', 'rx', 'ry', 'fr',
  'width', 'height', 'd', 'points', 'pathLength', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width',
  'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
  'opacity', 'color', 'shape-rendering', 'gradientUnits', 'gradientTransform', 'spreadMethod', 'offset', 'stop-color', 'stop-opacity',
])

export function svgSandboxProblem(raw) {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 16384) return 'expected a static SVG fragment of 1 to 16384 characters'
  const svg = raw.trim()
  const tag = /\s*<(\/?)([a-zA-Z][\w-]*)([^<>]*?)(\/?)>/gy
  const attr = /\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gy
  const stack = []
  let cursor = 0
  while (cursor < svg.length) {
    const token = tag.exec(svg)
    if (!token) return 'malformed markup at character ' + cursor + ' (expected a balanced tag)'
    cursor = tag.lastIndex
    const [, closing, name, attrs, selfClosing] = token
    if (!svgTags.has(name)) return 'disallowed tag <' + name + '>'
    if (closing) {
      if (attrs.trim() || selfClosing || stack.pop() !== name) return 'unmatched closing tag </' + name + '>'
      continue
    }
    const seen = new Set()
    const sizes = {}
    attr.lastIndex = 0
    const attributes = attrs.trimEnd()
    while (attr.lastIndex < attributes.length) {
      const pair = attr.exec(attributes)
      if (!pair) return 'malformed or unquoted attribute on <' + name + '>'
      const key = pair[1]
      const value = pair[2] ?? pair[3]
      if (!svgAttrs.has(key) || seen.has(key)) return 'disallowed or duplicate attribute ' + key + ' on <' + name + '>'
      seen.add(key)
      // Only literal presentation values and local fragment paint references are supported.
      if (!/^[\w\s.,#%()+-]*$/.test(value) ||
          (/url\s*\(/i.test(value) && !/^url\(\s*#[\w-]+\s*\)$/i.test(value))) return 'unsafe value for ' + key
      if (key === 'width' || key === 'height') {
        const size = /^\s*(\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(?:px)?\s*$/i.exec(value)
        if (!size || !Number.isFinite(Number(size[1]))) return key + ' needs an absolute size in pixels'
        sizes[key] = Number(size[1])
      }
    }
    if (sizes.width >= 1600 && sizes.height >= 1000) return 'full-size element covers the 1600x1000 backdrop'
    if (!selfClosing) stack.push(name)
  }
  if (stack.length) return 'unclosed tag <' + stack.pop() + '>'
}
const svgProblem = svgSandboxProblem

function checkPalette(theme) {
  const base = presets.get(legacyIds.get(theme.basePreset) ?? theme.basePreset)
  const mode = theme.mode ?? base?.mode ?? 'dark'
  const ui = base?.mode === mode ? base : [...presets.values()].find(preset => preset.mode === mode)
  const overrides = theme.config?.customColors ?? {}
  const roles = { ...ui?.roles, ...theme.roles }
  if (overrides.accent) roles.accent = overrides.accent
  const anchors = { ...fallbackAnchors[mode], ...ui?.anchors, ...theme.surfaces }
  // buildLook also interpolates intermediate stops when a custom surface replaces the preset ramp.
  for (const key of ['surface-1', 'surface-2', 'surface-3']) {
    if (overrides.surface || (theme.surfaces && !Object.hasOwn(theme.surfaces, key))) delete anchors[key]
  }
  if (overrides.surface) anchors['surface-0'] = overrides.surface
  return makeColors({ label: theme.label, only: mode, roles, [mode]: { gray: { anchors } } }).problems
}

/** errors includes every rejection. problems contains the original makeColors diagnostics. */
export function validateThemeDef(raw) {
  const errors = []
  let problems = []
  if (!isRecord(raw)) return { ok: false, errors: ['theme must be a JSON object'], problems }
  if (typeof raw.id !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(raw.id) || raw.id !== raw.id.trim()) {
    errors.push('id must match ^[a-z][a-z0-9-]{0,31}$')
  } else if (presets.has(raw.id) || legacyIds.has(raw.id)) {
    errors.push('id "' + raw.id + '" is reserved by a built-in or legacy preset')
  }
  if (typeof raw.label !== 'string' || !raw.label.trim() || raw.label.length > 48) errors.push('label must contain 1 to 48 characters')
  if (raw.mode !== undefined && raw.mode !== 'dark' && raw.mode !== 'light') errors.push('mode must be dark or light')
  if (raw.basePreset !== undefined && !presets.has(raw.basePreset) && !legacyIds.has(raw.basePreset)) {
    errors.push('basePreset must name a built-in or legacy preset')
  }
  for (const path of ['roles', 'surfaces', 'sceneColors']) {
    if (raw[path] !== undefined) checkHexFields(path, raw[path], errors)
  }
  if (raw.config !== undefined) checkConfig(raw.config, errors)
  if (raw.customSvg !== undefined) {
    const problem = svgProblem(raw.customSvg)
    if (problem) errors.push('customSvg: ' + problem)
  }
  if (raw.customBuddy !== undefined) {
    if (!isRecord(raw.customBuddy)) {
      errors.push('customBuddy must be an object with svg (and optional label, tapSvg)')
    } else {
      if (raw.customBuddy.label !== undefined && (typeof raw.customBuddy.label !== 'string' || !raw.customBuddy.label.trim() || raw.customBuddy.label.length > 32)) {
        errors.push('customBuddy.label must contain 1 to 32 characters')
      }
      const pSvg = svgProblem(raw.customBuddy.svg)
      if (pSvg) errors.push('customBuddy.svg: ' + pSvg)
      if (raw.customBuddy.tapSvg !== undefined) {
        const pTap = svgProblem(raw.customBuddy.tapSvg)
        if (pTap) errors.push('customBuddy.tapSvg: ' + pTap)
      }
    }
  }
  if (!errors.length) {
    try {
      problems = checkPalette(raw)
    } catch (error) {
      problems = [error.message]
    }
    for (const problem of problems) errors.push('palette: ' + problem)
  }
  return { ok: errors.length === 0, errors, problems }
}

export function validateBuddyDef(raw) {
  const errors = []
  if (!isRecord(raw)) return { ok: false, errors: ['buddy must be a JSON object'], problems: [] }
  if (typeof raw.id !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(raw.id) || raw.id !== raw.id.trim()) {
    errors.push('id must match ^[a-z][a-z0-9-]{0,31}$')
  } else if (enums.companion.includes(raw.id)) {
    errors.push('id "' + raw.id + '" is reserved by a built-in companion')
  }
  if (raw.label !== undefined && (typeof raw.label !== 'string' || !raw.label.trim() || raw.label.length > 32)) {
    errors.push('label must contain 1 to 32 characters')
  }
  const pSvg = svgProblem(raw.svg)
  if (pSvg) errors.push('svg: ' + pSvg)
  if (raw.tapSvg !== undefined) {
    const pTap = svgProblem(raw.tapSvg)
    if (pTap) errors.push('tapSvg: ' + pTap)
  }
  return { ok: errors.length === 0, errors, problems: [] }
}

function runCli(args) {
  try {
    const isBuddy = args[0] === '--buddy'
    const rest = isBuddy ? args.slice(1) : args
    let input
    if (rest.length === 2 && rest[0] === '--json') input = rest[1]
    else if (rest.length === 1 && rest[0] !== '--json') input = readFileSync(rest[0] === '-' ? 0 : rest[0], 'utf8')
    else throw new Error("Usage: validate-theme.mjs [--buddy] <file.json | --json '<json>' | ->")
    const parsed = JSON.parse(input)
    const result = isBuddy ? validateBuddyDef(parsed) : validateThemeDef(parsed)
    if (result.ok) {
      console.log('OK: ' + (parsed.label ?? parsed.id) + ' (' + parsed.id + ')')
      return
    }
    for (const error of result.errors) console.error(error)
  } catch (error) {
    console.error(error.message)
  }
  process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) runCli(process.argv.slice(2))
