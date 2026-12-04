import { expect, test } from 'claude-code/testing'

import {
  applyConfigPatch,
  applySetting,
  ATMOSPHERE_STYLES,
  BEAM_STYLES,
  buddyMilestoneFor,
  buddyMilestoneRank,
  COMPANION_STYLES,
  CORE_STYLES,
  crossedBuddyMilestone,
  DEFAULT_CONFIG,
  normalizeConfig,
  parseActivatePayload,
  parseCustomThemeDef,
  parseStandaloneBuddyDef,
  sanitizeCustomSvg,
  SPEED_MODES,
} from '../hooks/config.js'
import { auditBuiltinPresets, buildLook, SCENE_NAME } from '../hooks/look.js'
import { BUILTIN_PRESETS, configForPreset } from '../hooks/presets.js'
import {
  ACTIVATE_FILENAME,
  DELETED_BUDDY_IDS_STORE_KEY,
  DELETED_THEME_IDS_STORE_KEY,
  findPresetId,
  joinPath,
  LAST_ACTIVATED_TS_STORE_KEY,
  safeGetHome,
} from '../hooks/register.js'
import { buildScene, sceneFor } from '../hooks/scene/index.js'
import { INITIAL, transition } from '../hooks/state.js'
import { runValidatorArgs, validateThemeDef } from '../hooks/validate.js'

const BANNED_CSS_TOKENS = [
  'forwards',
  'backwards',
  'cubic-bezier',
  'vector-effect',
  'clip-path',
  'animation-fill-mode',
  'animation-name',
  'animation-iteration-count',
  'animation-timing-function',
]

function cssBlocks(css: string): [string, string][] {
  const out: [string, string][] = []
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open < 0) break
    let depth = 1
    let j = open + 1
    for (; depth > 0 && j < css.length; j++) depth += css[j] === '{' ? 1 : css[j] === '}' ? -1 : 0
    out.push([css.slice(i, open).trim(), css.slice(open + 1, j - 1)])
    i = j
  }
  return out
}

const classesIn = (selector: string) => [...selector.matchAll(/\.([\w-]+)/g)].map(m => m[1]!)
const styleOf = (svg: string) => svg.slice(svg.indexOf('<style>') + 7, svg.indexOf('</style>'))
const REDUCED = '@media (prefers-reduced-motion'

function animatedClasses(css: string): Set<string> {
  const found = new Set<string>()
  for (const [prelude, body] of cssBlocks(css)) {
    if (prelude.startsWith('@keyframes') || prelude.startsWith(REDUCED)) continue
    if (prelude.startsWith('@')) animatedClasses(body).forEach(c => found.add(c))
    else if (/animation(-name)?\s*:/.test(body)) classesIn(prelude).forEach(c => found.add(c))
  }
  return found
}

function staticTransforms(css: string): string[] {
  return cssBlocks(css).flatMap(([prelude, body]) =>
    prelude.startsWith('@keyframes')
      ? []
      : prelude.startsWith('@')
        ? staticTransforms(body)
        : /(^|[;\s])transform\s*:/.test(body)
          ? [prelude]
          : [],
  )
}

function assertValidDesktopSvg(svg: string, label: string) {
  expect([label, svg.length < 131072]).toEqual([label, true])
  expect(svg).toContain('preserveAspectRatio="xMidYMid slice"')
  expect(svg).not.toContain('<script')
  expect(svg).not.toContain('clipPath')
  const css = styleOf(svg)
  expect([label, css.match(/@media/g)?.length]).toEqual([label, 1])
  for (const banned of BANNED_CSS_TOKENS) {
    expect([label, banned, css.includes(banned)]).toEqual([label, banned, false])
  }
  expect([label, /\breverse\b/.test(css)]).toEqual([label, false])
  expect([label, staticTransforms(css)]).toEqual([label, []])

  const animated = animatedClasses(css)
  const media = cssBlocks(css).filter(([prelude]) => prelude.startsWith(REDUCED))
  const stilled = new Set(cssBlocks(media[0]![1]).flatMap(([prelude]) => classesIn(prelude)))
  const body = svg.replace(/<style>[\s\S]*?<\/style>/, '')
  const elements: string[][] = []
  for (const m of body.matchAll(/<([a-zA-Z][\w:-]*)([^>]*?)\/?>/g)) {
    const classes = /class="([^"]+)"/.exec(m[2]!)?.[1]!.split(/\s+/) ?? []
    elements.push(classes)
  }
  for (const cls of animated) {
    const covered =
      stilled.has(cls) || elements.filter(c => c.includes(cls)).every(c => c.some(x => stilled.has(x)))
    expect([label, cls, covered]).toEqual([label, cls, true])
  }
}

test('all 10 built-in presets (Dark + Light) pass makeColors with zero contrast problems', () => {
  const audit = auditBuiltinPresets()
  expect(audit.length).toBe(10)
  for (const row of audit) {
    expect([row.id, row.unpaintable]).toEqual([row.id, undefined])
    expect([row.id, row.problems]).toEqual([row.id, []])
  }
  const sylveon = buildLook(configForPreset('sylveon-pastel'))
  expect(sylveon.look.overrideColorScheme).toBe('light')
  expect(sylveon.fellBackToBase).toBe(false)
  const swiss = buildLook(configForPreset('swiss-bauhaus'))
  expect(swiss.look.overrideColorScheme).toBe('light')
  expect(swiss.fellBackToBase).toBe(false)
})

test('every preset, beam, core, companion, atmosphere, speed and state produces sanitizer-clean SVG under 128KB', () => {
  for (const preset of BUILTIN_PRESETS) {
    for (const mode of ['working', 'tool', 'waiting', 'error'] as const) {
      const cfg = configForPreset(preset.id)
      const svg = buildScene({ mode, burst: mode === 'waiting' || mode === 'error' ? 777 : undefined, config: cfg })
      assertValidDesktopSvg(svg, `${preset.id}:${mode}`)
    }
  }
  for (const beamStyle of BEAM_STYLES) {
    assertValidDesktopSvg(buildScene({ config: { ...DEFAULT_CONFIG, beamStyle } }), `beam:${beamStyle}`)
  }
  for (const core of CORE_STYLES) {
    assertValidDesktopSvg(buildScene({ mode: 'waiting', burst: 42, config: { ...DEFAULT_CONFIG, core } }), `core:${core}`)
  }
  for (const companion of COMPANION_STYLES) {
    assertValidDesktopSvg(buildScene({ config: { ...DEFAULT_CONFIG, companion } }), `companion:${companion}`)
  }
  for (const atmosphere of ATMOSPHERE_STYLES) {
    assertValidDesktopSvg(buildScene({ config: { ...DEFAULT_CONFIG, atmosphere } }), `sky:${atmosphere}`)
  }
  for (const speed of SPEED_MODES) {
    const svg = buildScene({ mode: 'waiting', burst: 99, config: { ...DEFAULT_CONFIG, speed } })
    assertValidDesktopSvg(svg, `speed:${speed}`)
    if (speed === 'still') {
      expect(animatedClasses(styleOf(svg)).size).toBe(0)
    }
  }
})

test('4-state signal machine handles tool surge, tool error, turn abort, and preview modes', () => {
  const tool = transition(INITIAL, { type: 'toolStarted', tool: 'Bash' })
  expect(tool).toEqual({ mode: 'tool', tool: 'Bash' })
  expect(transition(tool, { type: 'toolRan' })).toEqual({ mode: 'working' })

  const err = transition(tool, { type: 'toolFailed', seed: 13 })
  expect(err).toEqual({ mode: 'error', burst: 13 })
  expect(transition(err, { type: 'turnStarted' })).toEqual({ mode: 'working' })

  const aborted = transition(INITIAL, { type: 'turnAborted', seed: 99 })
  expect(aborted).toEqual({ mode: 'error', burst: 99 })

  expect(transition(INITIAL, { type: 'preview', mode: 'waiting', seed: 55 })).toEqual({ mode: 'waiting', burst: 55 })
  expect(transition(INITIAL, { type: 'preview', mode: 'error', seed: 56 })).toEqual({ mode: 'error', burst: 56 })
})

test('config parsing, setting mutations, custom color fallback, and custom SVG sanitization', () => {
  const s1 = applySetting(DEFAULT_CONFIG, 'companion', 'umbreon')
  expect(s1.ok).toBe(true)
  expect(s1.config.companion).toBe('umbreon')

  const s2 = applySetting(s1.config, 'opacity', '45%')
  expect(s2.ok).toBe(true)
  expect(s2.config.glassOpacity).toBe(0.45)

  const s3 = applySetting(s2.config, 'blur', '999')
  expect(s3.ok).toBe(true)
  expect(s3.config.glassBlur).toBe(32)

  const bad = applySetting(DEFAULT_CONFIG, 'beam', 'invalid-style')
  expect(bad.ok).toBe(false)
  expect(bad.config).toBe(DEFAULT_CONFIG)

  // Unpaintable custom surface (lighter than text in dark mode) falls back cleanly instead of throwing
  const brokenLook = buildLook({
    ...DEFAULT_CONFIG,
    customColors: { surface: '#ffffff' },
  })
  expect(brokenLook.fellBackToBase).toBe(true)
  expect(brokenLook.unpaintable).toBe(undefined)

  // Malicious custom SVG is strictly rejected by the whitelist sandbox parser
  const dirty =
    `<svg><script>alert(1)</script><foreignObject>bad</foreignObject>` +
    `<rect width="1600" height="1000" fill="red"/>` +
    `<circle cx="1200" cy="300" r="24" onclick="evil()" clip-path="url(#x)" fill="#38bdf8"/></svg>`
  expect(sanitizeCustomSvg(dirty)).toBe(undefined)
  const validFragment = '  <circle cx="1200" cy="300" r="24" fill="#38bdf8"/>  '
  expect(sanitizeCustomSvg(validFragment)).toBe('<circle cx="1200" cy="300" r="24" fill="#38bdf8"/>')

  const parsed = parseCustomThemeDef({
    id: 'miku-neon',
    label: 'Miku Neon',
    basePreset: 'pikachu-aurora',
    config: { beamStyle: 'cyber', companion: 'none', glassBlur: 12 },
    customSvg: '<circle cx="1300" cy="200" r="18" fill="#39c5bb"/>',
  })
  expect(parsed?.id).toBe('miku-neon')
  expect(parsed?.config?.beamStyle).toBe('cyber')
  expect(normalizeConfig({ glassBlur: -5, glassOpacity: 5, speed: 'hyper' }).glassBlur).toBe(0)
})

test('end-to-end: /aurora commands, AbovePrompt Studio buttons, store persistence, and custom theme folder', async ($, on) => {
  const registeredCmds: any[] = []
  const themeCalls: any[] = []
  const store = new Map<string, any>()
  const files = new Map<string, string>([
    [
      '/home/tester/.claude/aurora-themes/miku-cyber.json',
      JSON.stringify({
        id: 'miku-cyber',
        label: 'Miku Cyber',
        basePreset: 'rayquaza-emerald',
        mode: 'dark',
        config: { beamStyle: 'cyber', core: 'masterball', companion: 'none', atmosphere: 'cybergrid' },
        customSvg: '<circle cx="1280" cy="240" r="16" fill="#39c5bb"/>',
      }),
    ],
  ])

  on('command.register', (_$: unknown, e: any) => {
    registeredCmds.push(e)
    return { value: {} as any }
  })
  on('env.get', (_$: unknown, e: any) => ({ value: e.name === 'HOME' ? '/home/tester' : undefined }))
  on('fs.list', (_$: unknown, e: any) => ({
    value:
      e.path === '/home/tester/.claude/aurora-themes'
        ? [...files.keys()].map(p => ({
            name: p.split('/').pop()!,
            kind: 'file' as const,
            size: (files.get(p) ?? '').length,
            mtimeMs: 0,
            isLink: false,
          }))
        : [],
  }))
  on('fs.read', (_$: unknown, e: any) => ({ value: files.get(e.path) ?? '' }))
  on('fs.write', (_$: unknown, e: any) => {
    files.set(e.path, e.text ?? e.content ?? e.data ?? '')
    return { value: undefined }
  })
  on('store.get', (_$: unknown, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_$: unknown, e: any) => {
    store.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', (_$: unknown, e: any) => {
    themeCalls.push(e)
    return { value: { isDrawn: true } as any }
  })
  on('ui.invalidate', () => ({ value: undefined }))
  on('session.start', () => ({ cwd: '/work' }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  expect(registeredCmds.some(c => c.name === 'aurora')).toBe(true)
  expect(themeCalls.length).toBe(1)

  // Mount Backdrop
  const backdrop = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Backdrop',
    requestId: 'bg',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'aurora-studio', plugin: 'aurora-studio', glass: false },
  } as any)
  const readSvg = async () => ((await backdrop.find({ type: 'Svg' })) as any).props.source as string

  // Switch to custom user theme loaded from ~/.claude/aurora-themes/
  const swCustom = await $.command.run({ command: 'aurora', args: 'miku-cyber' } as any)
  expect(swCustom.text).toContain('Miku Cyber')
  expect(await readSvg()).toContain('id="custom-theme-layer"')
  expect(store.get('theme-config-v1').preset).toBe('miku-cyber')

  // Switch to Light Mode preset via friendly alias
  const swLight = await $.command.run({ command: 'aurora', args: 'sylveon' } as any)
  expect(swLight.text).toContain('light mode')
  expect(themeCalls[themeCalls.length - 1].overrideColorScheme).toBe('light')

  // Mix individual layers live via /aurora set
  const setBuddy = await $.command.run({ command: 'aurora', args: 'set companion gengar' } as any)
  expect(setBuddy.text).toContain('Companion -> gengar')
  expect(await readSvg()).toContain('gen-body')

  // Test reactive error preview (Kyoto Washi error color #e11d48 on targeted composer/task beams)
  const testErr = await $.command.run({ command: 'aurora', args: 'test error' } as any)
  expect(testErr.text).toContain('error')
  expect(await readSvg()).toContain('#e11d48')

  // Export & import round-trip
  const exp = await $.command.run({ command: 'aurora', args: 'export' } as any)
  expect(exp.text).toContain('/aurora import ')
  const imp = await $.command.run({
    command: 'aurora',
    args: 'import {"preset":"obsidian-eclipse","beamStyle":"minimal","core":"ultraball","companion":"umbreon","glassBlur":20,"glassOpacity":0.5}',
  } as any)
  expect(imp.text).toContain('obsidian-eclipse')
  expect(themeCalls[themeCalls.length - 1].backdrop.glass.blur).toBe(20)

  // Save current mix to ~/.claude/aurora-themes/my-mix.json
  const saved = await $.command.run({ command: 'aurora', args: 'save my-mix My Custom Mix' } as any)
  expect(saved.text).toContain('My Custom Mix')
  expect(files.has('/home/tester/.claude/aurora-themes/my-mix.json')).toBe(true)

  // Open AbovePrompt Studio Strip, enter dedicated Mod Library (◫ Mods), and interact with buttons
  const openRes = await $.command.run({ command: 'aurora', args: '' } as any)
  expect(openRes.text).toContain('opened')

  const strip = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const modsTabBtn = (await strip.find({ key: 'studio-tab-mods' })) as any
  expect(modsTabBtn).toBeTruthy()
  await (strip as any).press(modsTabBtn)

  const builtinFilter = (await strip.find({ key: 'filter-builtin' })) as any
  expect(builtinFilter).toBeTruthy()
  await (strip as any).press(builtinFilter)

  const linearBtn = (await strip.find({ key: 'preset-linear-cyber' })) as any
  expect(linearBtn).toBeTruthy()
  expect(linearBtn.props.label).toBe('◆ Linear')
  await (strip as any).press(linearBtn)
  expect(store.get('theme-config-v1').preset).toBe('linear-cyber')

  // Page 2 of Built-in mods shows Swiss, Phosphor, Nordic, Pokemon cleanly via pagination
  const nextPageBtn = (await strip.find({ key: 'mods-next' })) as any
  expect(nextPageBtn).toBeTruthy()
  await (strip as any).press(nextPageBtn)
  const swissBtn = (await strip.find({ key: 'preset-swiss-bauhaus' })) as any
  expect(swissBtn).toBeTruthy()
  const phosphorBtn = (await strip.find({ key: 'preset-crt-phosphor' })) as any
  expect(phosphorBtn).toBeTruthy()
  const nordicBtn = (await strip.find({ key: 'preset-nordic-frost' })) as any
  expect(nordicBtn).toBeTruthy()

  // Return to Studio Home, enter ⚙ Style & Motion settings, and cycle beam style + glow zone
  const backBtn = (await strip.find({ key: 'studio-tab-browse' })) as any
  expect(backBtn).toBeTruthy()
  await (strip as any).press(backBtn)

  const settingsTabBtn = (await strip.find({ key: 'studio-tab-settings' })) as any
  expect(settingsTabBtn).toBeTruthy()
  await (strip as any).press(settingsTabBtn)

  // Cycle beam style via Settings button
  const beamBtn = (await strip.find({ key: 'cyc-beam' })) as any
  expect(beamBtn).toBeTruthy()
  await (strip as any).press(beamBtn)
  expect(store.get('theme-config-v1').beamStyle).toBe('minimal')

  // Cycle glow zone via AbovePrompt button
  const zoneBtn = (await strip.find({ key: 'cyc-zone' })) as any
  expect(zoneBtn).toBeTruthy()
  await (strip as any).press(zoneBtn)
  expect(store.get('theme-config-v1').glowZone).toBe('composer')

  // Close Studio Strip via ✕ button
  const closeBtn = (await strip.find({ key: 'studio-close' })) as any
  expect(closeBtn).toBeTruthy()
  await (strip as any).press(closeBtn)

  // Reset back to default (Apple Liquid Glass)
  const resetRes = await $.command.run({ command: 'aurora', args: 'reset' } as any)
  expect(resetRes.text).toContain('Reset')
  expect(store.get('theme-config-v1').preset).toBe('apple-glass')

  // Verify reactive=off suppresses waiting/error crimson beam switch
  await $.command.run({ command: 'aurora', args: 'set reactive off' } as any)
  await $.command.run({ command: 'aurora', args: 'test error' } as any)
  expect(await readSvg()).not.toContain('#f43f5e')
  await $.command.run({ command: 'aurora', args: 'set reactive on' } as any)
  expect(await readSvg()).toContain('#f43f5e')
})

test('tool error and aborted turn trigger crimson error pulse without breaking tool execution', async ($, on) => {
  on('theme.set', () => ({ value: { isDrawn: true } as any }))
  on('session.start', () => ({ cwd: '/work' }))
  on('turn.start', (_$: unknown, e: { turnId: string }) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', () => ({ result: { isError: true, content: 'boom' } }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  const backdrop = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Backdrop',
    requestId: 'bg-err',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'aurora-studio', plugin: 'aurora-studio', glass: false },
  } as any)
  const readSvg = async () => ((await backdrop.find({ type: 'Svg' })) as any).props.source as string

  await $.turn.start({ turnId: 't-err', prompt: 'run' } as any)
  const toolRes = await $.tool.call({ tool: 'Bash', command: 'false' } as any)
  expect((toolRes as any).result.isError).toBe(true)
  expect(await readSvg()).toContain('#f43f5e')

  // Next turn resets back to working, aborted turn triggers error again
  await $.turn.start({ turnId: 't-abort', prompt: 'stop' } as any)
  expect(await readSvg()).not.toContain('#f43f5e')
  await $.turn.complete({ turnId: 't-abort', answer: '', durationMs: 5, isAborted: true, usage: null } as any)
  expect(await readSvg()).toContain('#f43f5e')
})

test('regression: lucario-aura contrast, custom surface, custom light theme, SVG sanitizer hardening, cache invalidation, and asking->toolStarted', () => {
  // 1. Shipped examples/lucario-aura.json palette must pass makeColors with zero problems
  const lucario = parseCustomThemeDef({
    id: 'lucario-aura',
    label: 'Lucario Wave Aura',
    basePreset: 'pikachu-aurora',
    mode: 'dark',
    roles: {
      accent: '#38bdf8',
      danger: '#f25767',
      success: '#4cd98c',
      warning: '#f5c23b',
      pro: '#7c83f8',
    },
    surfaces: {
      'surface-0': '#070c18',
      'surface-1': '#0c1324',
      'surface-2': '#10182b',
      'surface-3': '#141f35',
      'text-primary': '#f5f9ff',
      'text-secondary': '#c2d4f0',
      'text-muted': '#8ea5c9',
    },
    config: { beamStyle: 'cyber', core: 'greatball', companion: 'none', atmosphere: 'starfall' },
  })!
  const lucarioLook = buildLook(
    { ...DEFAULT_CONFIG, preset: lucario.id, ...lucario.config },
    { [lucario.id]: lucario },
  )
  expect(lucarioLook.unpaintable).toBe(undefined)
  expect(lucarioLook.problems).toEqual([])
  expect(lucarioLook.fellBackToBase).toBe(false)

  // 2. Valid dark custom surface slightly lighter than preset surface-1 interpolates cleanly instead of falling back
  const surfLook = buildLook({ ...DEFAULT_CONFIG, customColors: { surface: '#141c30' } })
  expect(surfLook.fellBackToBase).toBe(false)
  expect(surfLook.unpaintable).toBe(undefined)

  // 3. Custom light theme without basePreset (and only required surface-0 + text-primary) builds Light Mode
  const customLight = parseCustomThemeDef({
    id: 'sakura-custom',
    label: 'Sakura Custom',
    mode: 'light',
    surfaces: { 'surface-0': '#fff7fb', 'text-primary': '#1a1025' },
  })!
  const customLightLook = buildLook({ ...DEFAULT_CONFIG, preset: 'sakura-custom' }, { 'sakura-custom': customLight })
  expect(customLightLook.fellBackToBase).toBe(false)
  expect(customLightLook.look.overrideColorScheme).toBe('light')

  // 4. sceneFor cache invalidates when custom theme sceneColors or same-length customSvg change
  const t1 = {
    miku: parseCustomThemeDef({
      id: 'miku',
      label: 'Miku',
      sceneColors: { beamA: '#112233' },
      customSvg: '<circle cx="1200" cy="200" r="10" fill="#112233"/>',
    })!,
  }
  const t2 = {
    miku: parseCustomThemeDef({
      id: 'miku',
      label: 'Miku',
      sceneColors: { beamA: '#ff00aa' },
      customSvg: '<circle cx="1200" cy="200" r="10" fill="#ff00aa"/>',
    })!,
  }
  const cfg = { ...DEFAULT_CONFIG, preset: 'miku' }
  const svg1 = sceneFor({ mode: 'working' }, cfg, t1)
  const svg2 = sceneFor({ mode: 'working' }, cfg, t2)
  expect(svg1).toContain('#112233')
  expect(svg2).toContain('#ff00aa')
  expect(svg2).not.toBe(svg1)

  // 5. toolStarted during asking/waiting enters tool overdrive and neutralizes stale askUnanswered timer
  const asking = transition({ mode: 'working' }, { type: 'askRaised', askId: 'a1' })
  const toolActive = transition(asking, { type: 'toolStarted', tool: 'Bash' })
  expect(toolActive).toEqual({ mode: 'tool', tool: 'Bash' })
  expect(transition(toolActive, { type: 'askUnanswered', askId: 'a1', seed: 42 })).toEqual({
    mode: 'tool',
    tool: 'Bash',
  })
  const fromWaiting = transition({ mode: 'waiting', burst: 9 }, { type: 'toolStarted', tool: 'Edit' })
  expect(fromWaiting).toEqual({ mode: 'tool', tool: 'Edit' })

  // 6. Strict whitelist sanitizeCustomSvg rejects inline styles, SMIL animations, whitespace javascript:, nested scripts, full rects, and class hijacks
  expect(sanitizeCustomSvg('<circle cx="1200" cy="200" r="10" style="animation: x 1s; clip-path: url(#a)"/>')).toBe(undefined)
  expect(
    sanitizeCustomSvg('<circle cx="1200" cy="200" r="10"><animate attributeName="r" from="10" to="50" dur="1s"/></circle>'),
  ).toBe(undefined)
  expect(sanitizeCustomSvg('<a href="  javascript:alert(1)"><circle cx="1200" cy="200" r="10"/></a>')).toBe(undefined)
  expect(sanitizeCustomSvg('<scr<script></script>ipt>alert(1)</scr<script></script>ipt>')).toBe(undefined)
  expect(sanitizeCustomSvg(`<rect width='100%' height='100%' fill="red"/>`)).toBe(undefined)
  expect(sanitizeCustomSvg('<circle class="pb-body" cx="1200" cy="200" r="10"/>')).toBe(undefined)

  // 7. findPresetId handles friendly aliases and rejects single-letter / substring typos
  expect(findPresetId('light', {})).toBe('kyoto-paper')
  expect(findPresetId('dark', {})).toBe('apple-glass')
  expect(findPresetId('apple', {})).toBe('apple-glass')
  expect(findPresetId('industrial', {})).toBe('braun-industrial')
  expect(findPresetId('pixel', {})).toBe('pixel-craft')
  expect(findPresetId('swiss', {})).toBe('swiss-bauhaus')
  expect(findPresetId('phosphor', {})).toBe('crt-phosphor')
  expect(findPresetId('nordic', {})).toBe('nordic-frost')
  expect(findPresetId('pokemon', {})).toBe('pokemon-volt')
  expect(findPresetId('a', {})).toBe(undefined)
  expect(findPresetId('stat', {})).toBe(undefined)
})

test('regression: /aurora import CustomThemeDef, /aurora save preserves custom fields + survives fs.write failure, /aurora delete, Windows paths, and AbovePrompt custom cycling', async ($, on) => {
  const store = new Map<string, any>()
  const files = new Map<string, string>()
  let failFsWrite = false

  on('command.register', () => ({ value: {} as any }))
  on('env.get', (_$: unknown, e: any) => ({
    value: e.name === 'USERPROFILE' ? 'C:\\Users\\Alice' : undefined,
  }))
  on('fs.list', () => ({ value: [] }))
  on('fs.read', (_$: unknown, e: any) => ({ value: files.get(e.path) ?? '' }))
  on('fs.write', (_$: unknown, e: any) => {
    if (failFsWrite) throw new Error('ENOENT: directory missing')
    files.set(e.path, e.text ?? '')
    return { value: undefined }
  })
  on('store.get', (_$: unknown, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_$: unknown, e: any) => {
    store.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', () => ({ value: { isDrawn: true } as any }))
  on('ui.invalidate', () => ({ value: undefined }))
  on('session.start', () => ({ cwd: '/work' }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })

  // 1. /aurora import full CustomThemeDef (including customSvg + sceneColors + config)
  const fullTheme = {
    id: 'lucario-aura',
    label: 'Lucario Wave Aura',
    basePreset: 'pikachu-aurora',
    mode: 'dark',
    sceneColors: { beamA: '#22d3ee' },
    customSvg: '<circle cx="1220" cy="260" r="14" fill="#22d3ee"/>',
    config: { beamStyle: 'cyber', core: 'greatball', companion: 'none', atmosphere: 'starfall' },
  }
  const impDef = await $.command.run({ command: 'aurora', args: `import ${JSON.stringify(fullTheme)}` } as any)
  expect(impDef.text).toContain('Lucario Wave Aura')
  expect(impDef.text).toContain('beam=cyber')
  expect(store.get('theme-config-v1').preset).toBe('lucario-aura')
  expect(store.get('custom-themes-v1')['lucario-aura'].customSvg).toContain('fill="#22d3ee"')

  // 2. /aurora save from a custom theme preserves customSvg & sceneColors AND uses clean Windows path separators
  const saveOk = await $.command.run({ command: 'aurora', args: 'save lucario-v2 Lucario V2' } as any)
  expect(saveOk.text).toContain('C:\\Users\\Alice\\.claude\\aurora-themes\\lucario-v2.json')
  const savedKey = [...files.keys()].find(k => k.endsWith('C:\\Users\\Alice\\.claude\\aurora-themes\\lucario-v2.json'))!
  expect(savedKey).toBeTruthy()
  const savedDisk = JSON.parse(files.get(savedKey)!)
  expect(savedDisk.sceneColors.beamA).toBe('#22d3ee')
  expect(savedDisk.customSvg).toContain('fill="#22d3ee"')

  // 3. /aurora save rejects shadowing built-in preset IDs
  const saveBuiltin = await $.command.run({ command: 'aurora', args: 'save pikachu-aurora Hijack' } as any)
  expect(saveBuiltin.text).toContain('cannot be overwritten')

  // 4. /aurora save STILL succeeds and persists to $.store when $.fs.write fails (e.g. missing directory)
  failFsWrite = true
  const saveFallback = await $.command.run({ command: 'aurora', args: 'save pocket-mix Pocket Mix' } as any)
  expect(saveFallback.text).toContain('Studio store')
  expect(store.get('custom-themes-v1')['pocket-mix'].label).toBe('Pocket Mix')
  failFsWrite = false

  // Add a 4th custom theme and browse My Mods inside the dedicated Mod Library
  await $.command.run({ command: 'aurora', args: 'save fourth-mix Fourth Mix' } as any)
  await $.command.run({ command: 'aurora', args: 'mods' } as any)
  const strip = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-narrow',
    surface: 'desktop',
    viewport: { columns: 80, rows: 24 },
    props: {},
  } as any)
  const customFilter = (await strip.find({ key: 'filter-custom' })) as any
  expect(customFilter).toBeTruthy()
  await (strip as any).press(customFilter)
  const lucarioBtn = (await strip.find({ key: 'custom-lucario-aura' })) as any
  expect(lucarioBtn).toBeTruthy()
  await (strip as any).press(lucarioBtn)
  expect(store.get('theme-config-v1').preset).toBe('lucario-aura')

  // 5. /aurora delete removes active custom theme and switches back to default
  const delBuiltin = await $.command.run({ command: 'aurora', args: 'delete gengar-neon' } as any)
  expect(delBuiltin.text).toContain('cannot be deleted')
  const delActive = await $.command.run({ command: 'aurora', args: 'delete lucario-aura' } as any)
  expect(delActive.text).toContain('switched back to default')
  expect(store.get('theme-config-v1').preset).toBe('apple-glass')
  expect(store.get('custom-themes-v1')['lucario-aura']).toBe(undefined)
})

test('selectable glowZone targets only chosen regions and live task tracker distinguishes running vs done subagents', async ($, on) => {
  on('command.register', () => ({ value: {} as any }))
  on('theme.set', () => ({ value: { isDrawn: true } as any }))
  on('ui.invalidate', () => ({ value: undefined }))
  on('session.start', () => ({ cwd: '/work' }))
  on('turn.start', () => ({ turnId: 't-zone' }))
  on('agent.spawn', () => ({ agentId: 'sub-1', model: 'sonnet' } as any))
  on('turn.complete', () => ({ text: '' }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  await $.turn.start({ turnId: 't-zone' } as any)
  const backdrop = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Backdrop',
    requestId: 'bg-zone',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'aurora-studio', plugin: 'aurora-studio', glass: false },
  } as any)
  const readSvg = async () => ((await backdrop.find({ type: 'Svg' })) as any).props.source as string

  // Default composer-tasks: composer + task rail glow, NO full-window frame beam
  const defSvg = await readSvg()
  expect(defSvg).toContain('class="cmp-top"')
  expect(defSvg).toContain('class="tsk-sweep"')
  expect(defSvg).not.toContain('class="b-top"')

  // Switch to composer-only: task rail turns off
  await $.command.run({ command: 'aurora', args: 'set zone composer' } as any)
  const cmpOnly = await readSvg()
  expect(cmpOnly).toContain('class="cmp-top"')
  expect(cmpOnly).not.toContain('class="tsk-sweep"')

  // Switch to tasks-only: composer beam turns off
  await $.command.run({ command: 'aurora', args: 'set zone tasks' } as any)
  const tskOnly = await readSvg()
  expect(tskOnly).not.toContain('class="cmp-top"')
  expect(tskOnly).toContain('class="tsk-sweep"')

  // Switch to all: composer + tasks + full frame all active
  await $.command.run({ command: 'aurora', args: 'set zone all' } as any)
  const allSvg = await readSvg()
  expect(allSvg).toContain('class="cmp-top"')
  expect(allSvg).toContain('class="tsk-sweep"')
  expect(allSvg).toContain('class="b-top"')

  // Spawn a background subagent and verify AbovePrompt renders its live RUNNING badge
  await ($.agent as any).spawn({ description: 'Audit API auth', subagentType: 'general' })
  const strip = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-tasks',
    surface: 'desktop',
    viewport: { columns: 100, rows: 24 },
    props: {},
  } as any)
  const runningText = JSON.stringify(await strip.find({ type: 'Text' }))
  expect(runningText).toContain('Audit API auth')
  expect(runningText).toContain('RUNNING')

  // Complete the subagent and verify status switches to DONE
  await $.turn.complete({ agentId: 'sub-1', turnId: 't-sub', answer: 'done', durationMs: 5, isAborted: false, usage: null } as any)
  const doneText = JSON.stringify(await strip.find({ type: 'Text' }))
  expect(doneText).toContain('DONE')
})

test('activation payloads normalize sparse patches and preserve explicit color resets', () => {
  const base = { ...DEFAULT_CONFIG, reactive: false, customColors: { accent: '#abcdef', tint: '#223344' } }
  const patch = {
    preset: ' Pixel-Craft ', zone: 'tasks', beam: 'pixel', sky: 'starfall', blur: '12px', opacity: '45%',
    core: 'greatball', companion: 'eevee', speed: 'hyper', reactive: true,
    beam1: 'AABBCC', beam2: '#ABCDEF', wait: '#DDEEFF', surface: '#001122', tint: 'reset',
    customColors: { accent: '#FFCC99', beamPrimary: '#333333' },
  }
  const expectedColors = {
    accent: '#ffcc99', beamPrimary: '#aabbcc', beamSecondary: '#abcdef', waitingColor: '#ddeeff', surface: '#001122',
  }
  const expected = {
    enabled: true,
    preset: 'pixel-craft', glowZone: 'tasks', beamStyle: 'pixel', atmosphere: 'starfall', glassBlur: 12,
    glassOpacity: 0.45, core: 'greatball', companion: 'eevee', speed: 'hyper', reactive: true, customColors: expectedColors,
  }
  expect(applyConfigPatch(base, patch)).toEqual(expected)
  expect(base.customColors).toEqual({ accent: '#abcdef', tint: '#223344' })
  const payload = parseActivatePayload({ ts: 1, label: ' Quiet tasks ', configPatch: patch })
  expect(payload?.label).toBe('Quiet tasks')
  expect(applyConfigPatch(base, payload?.configPatch)).toEqual(expected)
  for (const clear of [null, 'clear', 'none', 'default', 'reset']) {
    expect(applyConfigPatch(base, { customColors: { accent: clear } })?.customColors).toEqual({ tint: '#223344' })
    expect(applyConfigPatch(base, { accent: clear, tint: clear })).toEqual({ ...DEFAULT_CONFIG, reactive: false })
  }
  expect(Object.hasOwn(applyConfigPatch(base, { customColors: null })!, 'customColors')).toBe(false)
  expect(applyConfigPatch(base, { customColors: null, wait: '#abcdef' })?.customColors).toEqual({ waitingColor: '#abcdef' })
  expect(applyConfigPatch(base, { glowZone: 'frame', garbage: true, speed: 'bad' })).toEqual({ ...base, glowZone: 'frame' })
  for (const invalid of [null, [], new Date(), {}, { bogus: 5 }, { opacity: '%' }, { blur: NaN }, { reactive: {} },
    { customColors: { accent: 'nope' } }, { tint: 123456 }, { glowZone: 'everywhere' }]) {
    expect(applyConfigPatch(base, invalid)).toBe(undefined)
    expect(parseActivatePayload({ ts: 1, configPatch: invalid })).toBe(undefined)
  }
  for (const ts of [0, -1, NaN, Infinity, '1', null]) expect(parseActivatePayload({ ts, id: 'apple-glass' })).toBe(undefined)
  for (const raw of [[], null, { ts: 1, id: 'bad id' }, { ts: 1, label: 'label only' }]) expect(parseActivatePayload(raw)).toBe(undefined)
  expect(parseActivatePayload({ ts: 2, id: ' Copper ', label: 'x'.repeat(60), theme: { label: 'Inline' } })).toEqual({
    ts: 2, id: 'copper', label: 'x'.repeat(48), theme: { id: 'copper', label: 'Inline' },
  })
})

const COPPER = {
  id: 'copper-night', label: 'Copper Night', mode: 'dark', basePreset: 'apple-glass',
  roles: { accent: '#ffba83' }, sceneColors: { beamA: '#ffba83' },
  config: { glowZone: 'composer-tasks', beamStyle: 'liquid', speed: 'calm' },
  customSvg: '<circle cx="1270" cy="240" r="18" fill="#ffba83"/>',
} as const

function activationSession($: any, on: any) {
  const dir = '/home/tester/.claude/aurora-themes'
  const buddyDir = '/home/tester/.claude/aurora-buddies'
  const store = new Map<string, any>()
  const files = new Map<string, string | { content: string } | { text: string }>()
  const buddyFiles = new Map<string, string>()
  const scans: string[] = []
  const reads: string[] = []
  const themes: any[] = []
  const toasts: string[] = []
  const invalidations: any[] = []
  const completedAt: number[] = []
  const atoms = new Map<string, any>()
  let backdrop: any
  let writeDuringTool: (() => void) | undefined

  on('env.get', (_$: any, e: any) => ({ value: e.name === 'HOME' ? '/home/tester' : undefined }))
  on('fs.list', (_$: any, e: any) => {
    scans.push(e.path)
    if (e.path === dir) return { value: [...files.keys()].map(name => ({ name, kind: 'file' })) }
    if (e.path === buddyDir) return { value: [...buddyFiles.keys()].map(name => ({ name, kind: 'file' })) }
    return { value: [] }
  })
  on('fs.read', (_$: any, e: any) => {
    reads.push(e.path)
    if (e.path.startsWith(`${buddyDir}/`)) {
      return { value: buddyFiles.get(e.path.slice(buddyDir.length + 1)) ?? '' }
    }
    const contents = files.get(e.path.slice(dir.length + 1))
    return { value: contents ?? '' }
  })
  on('store.get', (_$: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_$: any, e: any) => {
    store.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', (_$: any, e: any) => {
    themes.push(e)
    return { value: { isDrawn: true } }
  })
  on('ui.toast', (_$: any, e: any) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  on('ui.invalidate', (_$: any, e: any) => {
    invalidations.push(e)
    return { value: undefined }
  })
  on('command.register', () => ({ value: {} }))
  on('state.set', async (_$: any, e: any, next: any) => {
    const result = await next(e)
    if (e.plugin === 'aurora-studio') atoms.set(e.key, e.value)
    return result
  })
  on('session.start', () => ({ cwd: '/work' }))
  on('tool.call', () => {
    writeDuringTool?.()
    return { result: { content: 'tool completed' } }
  })
  on('turn.complete', () => {
    completedAt.push(store.get(LAST_ACTIVATED_TS_STORE_KEY))
    return { text: 'turn completed' }
  })
  return {
    store, files, buddyFiles, scans, reads, themes, toasts, invalidations, completedAt,
    start: () => $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' }),
    atoms,
    activate: (payload: unknown) => files.set(ACTIVATE_FILENAME, JSON.stringify(payload)),
    tool: (write?: () => void, agentId?: string) => {
      writeDuringTool = write
      return $.tool.call({ tool: 'Write', ...(agentId ? { agentId } : {}) })
    },
    complete: () => $.turn.complete({ turnId: 't', answer: 'ok', durationMs: 1, isAborted: false, usage: null }),
    svg: async () => {
      backdrop ??= await $.ui.mount({
        plugin: 'aurora-studio', component: 'Backdrop', requestId: 'activation-backdrop', surface: 'desktop',
        viewport: { columns: 100, rows: 30 }, props: { plugin: 'aurora-studio', scene: SCENE_NAME, glass: false },
      })
      return (await backdrop.find({ type: 'Svg' })).props.source as string
    },
  }
}

test('Claude Aurora registers its state and guides make, create and build from the Studio command', async ($, on) => {
  const h = activationSession($, on)
  await h.start()
  expect(SCENE_NAME).toBe('aurora-studio')
  expect(ACTIVATE_FILENAME).toBe('.activate.json')
  expect(LAST_ACTIVATED_TS_STORE_KEY).toBe('aurora-studio.lastActivatedTs')
  for (const args of ['make copper at dusk', 'create', 'build 只让任务发光']) {
    const result = await $.command.run({ command: 'aurora', args } as any)
    for (const phrase of ['in chat', '.activate.json', '/aurora set', '/aurora save']) expect(result.text).toContain(phrase)
    if (args.includes(' ')) expect(result.text).toContain(args.slice(args.indexOf(' ') + 1))
  }
  await $.command.run({ command: 'aurora', args: 'open' } as any)
  expect(h.atoms.get('studioOpen')).toBe(true)
  expect(h.atoms.get('config')).toEqual(DEFAULT_CONFIG)
  expect(h.themes.length).toBe(1)
  await h.tool(() => h.activate({ ts: 10, id: 'apple' }))
  expect(h.atoms.get('lastActivatedTs')).toBe(10)
  expect(h.atoms.get('customThemes')).toEqual({})
  expect(h.atoms.get('signal')).toEqual({ mode: 'working' })
  expect(h.atoms.get('tasks')[0].tools).toBe(1)
})

test('session.start paints a pending disk theme once and restores a saved config for patch-only activation', async ($, on) => {
  const h = activationSession($, on)
  h.files.set('copper-night.json', { text: JSON.stringify(COPPER) })
  h.files.set('.hidden.json', JSON.stringify({ id: 'hidden-mod', label: 'Hidden' }))
  h.files.set(ACTIVATE_FILENAME, { content: JSON.stringify({ ts: 100, id: ' COPPER-NIGHT ' }) })
  h.store.set('theme-config-v1', { ...DEFAULT_CONFIG, reactive: false })
  h.store.set('custom-themes-v1', { [COPPER.id]: { ...COPPER, label: 'Older stored copy' } })
  await h.start()

  const cfg = h.store.get('theme-config-v1')
  expect(cfg.preset).toBe(COPPER.id)
  expect(cfg.reactive).toBe(false)
  expect(h.themes.length).toBe(1)
  expect(h.themes[0].colors).toEqual(buildLook(cfg, { [COPPER.id]: COPPER }).look.colors)
  expect(h.themes[0].backdrop.scene).toBe(SCENE_NAME)
  expect(await h.svg()).toContain(COPPER.customSvg)
  expect(h.store.get('aurora-studio.lastActivatedTs')).toBe(100)
  expect(h.atoms.get('config')).toEqual(cfg)
  expect(h.atoms.get('customThemes')).toEqual({ [COPPER.id]: COPPER })
  expect(h.store.get('custom-themes-v1')).toEqual({ [COPPER.id]: COPPER })
  expect(h.reads.filter(path => path.endsWith('/.activate.json')).length).toBe(1)
  expect(h.reads.some(path => path.endsWith('/.hidden.json'))).toBe(false)
  expect(h.toasts).toEqual(['Applied custom mod: Copper Night'])
  expect(h.invalidations.length).toBe(1)

  h.store.set('theme-config-v1', { ...cfg, glassBlur: 7, customColors: { tint: '#123456' } })
  h.activate({ ts: 101, configPatch: { glowZone: 'composer' } })
  await h.start()
  expect(h.themes.length).toBe(2)
  expect(h.store.get('theme-config-v1')).toEqual({ ...cfg, glassBlur: 7, glowZone: 'composer', customColors: { tint: '#123456' } })
})

test('main and subagent tool results and turn completion activate live changes exactly once per timestamp', async ($, on) => {
  const h = activationSession($, on)
  await h.start()
  const initialColors = h.themes[0].colors
  const result = await h.tool(() => {
    h.files.set('copper-night.json', JSON.stringify(COPPER))
    h.activate({ ts: 20, id: COPPER.id, label: 'Made in chat' })
  })
  expect(result.result.content).toBe('tool completed')
  expect(h.themes.length).toBe(2)
  expect(h.themes[1].colors).not.toEqual(initialColors)
  expect(await h.svg()).toContain(COPPER.customSvg)
  expect(h.toasts).toEqual(['Applied custom mod: Made in chat'])
  const cfg = h.store.get('theme-config-v1')
  expect(cfg.preset).toBe(COPPER.id)
  const scans = h.scans.length
  await h.tool()
  h.activate({ ts: 19, id: 'kyoto' })
  await h.complete()
  expect(h.scans.length).toBe(scans)
  expect(h.themes.length).toBe(2)
  expect(h.toasts.length).toBe(1)

  await h.tool(() => h.activate({ ts: 21, label: 'Quiet tasks', configPatch: {
    zone: 'tasks', beam: 'pulse', customColors: { beamPrimary: '#aabbcc', tint: '#202030' },
  } }), 'sub-1')
  expect(h.store.get('theme-config-v1')).toEqual({
    ...cfg, glowZone: 'tasks', beamStyle: 'pulse', customColors: { beamPrimary: '#aabbcc', tint: '#202030' },
  })
  expect(await h.svg()).not.toContain('class="cmp-top"')
  expect(h.themes[2].backdrop.glass.tint).toBe('#202030')
  expect(h.toasts[1]).toBe('Applied custom mod: Quiet tasks')

  h.files.set(ACTIVATE_FILENAME, { text: JSON.stringify({ ts: 22, configPatch: { glowZone: 'all', tint: null } }) })
  await h.complete()
  expect(h.completedAt).toEqual([20, 22])
  expect(h.store.get('theme-config-v1').glowZone).toBe('all')
  expect(h.store.get('theme-config-v1').customColors).toEqual({ beamPrimary: '#aabbcc' })
  expect(h.toasts[2]).toBe('Applied custom mod: Copper Night')
  expect(h.atoms.get('customThemes')[COPPER.id]).toEqual(COPPER)
  expect(h.atoms.get('lastActivatedTs')).toBe(22)
})

test('malformed and unknown activations preserve the theme and the newer of the two timestamp records wins', async ($, on) => {
  const h = activationSession($, on)
  const saved = { ...DEFAULT_CONFIG, beamStyle: 'minimal', reactive: false }
  h.store.set('theme-config-v1', saved)
  h.store.set(LAST_ACTIVATED_TS_STORE_KEY, 50)
  h.activate({ ts: 50, id: 'kyoto' })
  await h.start()
  const startupScans = h.scans.length
  expect(h.toasts).toEqual([])
  for (const contents of ['{', 'null', '[]', '{"ts":51,"label":"missing target"}', '{"id":"apple","ts":"52"}']) {
    h.files.set(ACTIVATE_FILENAME, contents)
    await h.complete()
  }
  expect(h.scans.length).toBe(startupScans)
  expect(h.store.get(LAST_ACTIVATED_TS_STORE_KEY)).toBe(50)

  h.activate({ ts: 52, id: 'does-not-exist', label: 'Must not become a theme', configPatch: { speed: 'hyper' } })
  await h.tool()
  expect(h.atoms.get('customThemes') ?? {}).toEqual({})
  expect(h.atoms.get('lastActivatedTs')).toBe(52)
  expect(h.store.get(LAST_ACTIVATED_TS_STORE_KEY)).toBe(52)
  expect(h.store.get('theme-config-v1')).toEqual(saved)
  expect(h.themes.length).toBe(1)
  expect(h.toasts).toEqual([])
  const afterUnknown = h.scans.length
  h.store.set(LAST_ACTIVATED_TS_STORE_KEY, 'bad persisted timestamp')
  await h.complete()
  expect(h.scans.length).toBe(afterUnknown)

  h.activate({ ts: 53, theme: COPPER, configPatch: { opacity: 0.4 } })
  await Promise.all([h.tool(), h.complete()])
  expect(h.scans.length).toBe(afterUnknown + 1)
  expect(h.store.get('theme-config-v1').glassOpacity).toBe(0.4)
  expect(h.toasts).toEqual(['Applied custom mod: Copper Night'])
  expect(await h.svg()).toContain(COPPER.customSvg)

  h.activate({ ts: 54, id: 'sylveon-pastel' })
  await h.complete()
  expect(h.store.get('theme-config-v1').preset).toBe('kyoto-paper')
  h.activate({ ts: 55, theme: { id: 'pikachu-aurora', label: 'Reserved' } })
  await h.tool()
  expect(Object.keys(h.store.get('custom-themes-v1'))).toEqual([COPPER.id])
})

test('theme validator API and CLI runner enforce WCAG AA contrast, preset reservation, and SVG sandbox rules', () => {
  const runCli = (payload: unknown) => {
    const res = runValidatorArgs(['--json', JSON.stringify(payload)])
    return { ok: res.exitCode === 0, stdout: res.stdout.join('\n'), stderr: res.stderr.join('\n') }
  }

  // Valid dark custom theme passes both API and CLI
  expect(validateThemeDef(COPPER).ok).toBe(true)
  const okDark = runCli(COPPER)
  expect(okDark.ok).toBe(true)
  expect(okDark.stdout).toContain('OK: Copper Night (copper-night)')

  // Valid light custom theme passes CLI
  const okLight = runCli({
    id: 'bauhaus-ivory',
    label: 'Bauhaus Ivory',
    mode: 'light',
    basePreset: 'kyoto-paper',
    roles: { accent: '#b91c1c' },
    surfaces: { 'surface-0': '#fefdfb', 'text-primary': '#0f0d0a', 'text-secondary': '#3b352d', 'text-muted': '#5c5347' },
  })
  expect([okLight.ok, okLight.stderr]).toEqual([true, ''])

  // File/stdin reader + usage error handling
  const fromFile = runValidatorArgs(['copper.json'], () => JSON.stringify(COPPER))
  expect(fromFile.exitCode).toBe(0)
  expect(runValidatorArgs([]).exitCode).toBe(1)

  // Low-contrast palette fails CLI with palette diagnostic
  const badContrast = runCli({
    id: 'low-contrast',
    label: 'Low Contrast',
    mode: 'dark',
    surfaces: { 'surface-0': '#444444', 'text-primary': '#555555' },
  })
  expect(badContrast.ok).toBe(false)
  expect(badContrast.stderr).toContain('palette:')

  // Reserved built-in ID & invalid hex fail CLI
  const reserved = runCli({ id: 'apple-glass', label: 'Shadow Builtin', mode: 'dark' })
  expect(reserved.ok).toBe(false)
  expect(reserved.stderr).toContain('reserved')
  expect(runCli({ ...COPPER, roles: { accent: '#fff' } }).ok).toBe(false)

  // Unsafe SVG (<script>, inline style=, full-size 1600x1000 rect) fails CLI
  for (const unsafeSvg of [
    '<script>alert(1)</script>',
    '<circle cx="1200" cy="200" r="12" style="fill:red"/>',
    '<rect width="1600" height="1000" fill="#000000"/>',
  ]) {
    const badSvg = runCli({ ...COPPER, customSvg: unsafeSvg })
    expect(badSvg.ok).toBe(false)
    expect(badSvg.stderr).toContain('customSvg:')
  }
})

test('performance & Claude Code 2.1.335+ compat: /aurora eco strips animations, read-only tools skip disk probes, and session.stop + interrupted turns work cleanly', async ($, on) => {
  const h = activationSession($, on)
  on('session.stop', () => ({ isTurnRunning: false }))
  await h.start()

  // 1. Read-only tools (Read/Grep/Glob) must NOT read ~/.claude/aurora-themes/.activate.json mid-turn
  const readsBefore = h.reads.filter(p => p.endsWith('/.activate.json')).length
  await $.tool.call({ tool: 'Read', file_path: '/work/a.ts' } as any)
  await $.tool.call({ tool: 'Grep', pattern: 'foo' } as any)
  await $.tool.call({ tool: 'Glob', pattern: '*.ts' } as any)
  expect(h.reads.filter(p => p.endsWith('/.activate.json')).length).toBe(readsBefore)

  // 2. /aurora eco enables 0px blur + still speed and strips all @keyframes from the Backdrop SVG
  const ecoOn = await $.command.run({ command: 'aurora', args: 'eco' } as any)
  expect(ecoOn.text).toContain('Eco low-memory mode enabled')
  expect(h.store.get('theme-config-v1').glassBlur).toBe(0)
  expect(h.store.get('theme-config-v1').speed).toBe('still')
  const ecoSvg = await h.svg()
  expect(ecoSvg).not.toContain('@keyframes')
  expect(ecoSvg).toContain('@media (prefers-reduced-motion: reduce)')

  // 3. /aurora eco off restores preset defaults and motion
  const ecoOff = await $.command.run({ command: 'aurora', args: 'eco off' } as any)
  expect(ecoOff.text).toContain('Eco mode disabled')
  expect(h.store.get('theme-config-v1').glassBlur).toBe(12)
  expect(h.store.get('theme-config-v1').speed).toBe('normal')
  expect(await h.svg()).toContain('@keyframes')

  // 4. Claude Code 2.1.335+ interrupted turn field triggers crimson alert cleanly
  await $.turn.complete({ turnId: 't-int', answer: '', durationMs: 4, isAborted: false, stopReason: 'interrupted', usage: null } as any)
  expect(await h.svg()).toContain('#f43f5e')

  // 5. session.stop hook runs cleanly to release caches
  await ($.session as any).stop({ source: 'user', via: 'cli' })
})

test('interactive Create Mode, Bongo-Cat click-counter Buddy, and multi-task PowerTools sidebar glow', async ($, on) => {
  const h = activationSession($, on)
  const written = new Map<string, string>()
  on('fs.write', (_$: any, e: any) => {
    written.set(String(e.path), String(e.content))
    return { value: undefined }
  })
  on('agent.spawn', () => ({ agentId: 'sub-pt-1', model: 'sonnet' }))
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  await h.start()

  // 1. /aurora opens Browse mode with a ✦ Create entry button; clicking switches to Create Mode
  await $.command.run({ command: 'aurora', args: '' } as any)
  const strip = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-create',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const createTabBtn = (await strip.find({ key: 'studio-tab-create' })) as any
  expect(createTabBtn).toBeTruthy()
  await (strip as any).press(createTabBtn)
  expect(h.atoms.get('studioTab')).toBe('create')

  // 2. Click live color swatch (Mint) & Save Mod -> persists my-aurora-1.json and activates it
  const mintBtn = (await strip.find({ key: 'swatch-mint' })) as any
  expect(mintBtn).toBeTruthy()
  await (strip as any).press(mintBtn)
  expect(h.store.get('theme-config-v1').customColors?.accent).toBe('#37e1be')
  const saveBtn = (await strip.find({ key: 'create-save' })) as any
  expect(saveBtn).toBeTruthy()
  await (strip as any).press(saveBtn)
  expect(h.store.get('theme-config-v1').preset).toBe('my-aurora-1')
  expect(Boolean(h.store.get('custom-themes-v1')?.['my-aurora-1'])).toBe(true)
  expect([...written.keys()].some(p => p.endsWith('/my-aurora-1.json'))).toBe(true)

  // 3. /aurora bongo summons Bongo Cat, increments persistent tap counter, and renders bounce + LED counter
  const tapRes = await $.command.run({ command: 'aurora', args: 'bongo' } as any)
  expect(tapRes.text).toContain('Bongo Cat')
  expect(tapRes.text).toContain('Total taps: 1')
  expect(h.store.get('buddy-taps-v1')).toBe(1)
  const bongoSvg = await h.svg()
  expect(bongoSvg).toContain('id="buddy-counter"')
  expect(bongoSvg).toContain('class="bt-hop"')

  // 4. Clicking the AbovePrompt Buddy Tap button increments count to 2 and alternates paw
  const tapBtn = (await strip.find({ key: 'buddy-tap' })) as any
  expect(tapBtn).toBeTruthy()
  await (strip as any).press(tapBtn)
  expect(h.store.get('buddy-taps-v1')).toBe(2)
  expect(h.atoms.get('buddyTap').paw).toBe('left')

  // 5. /aurora tap reset clears counter cleanly
  await $.command.run({ command: 'aurora', args: 'tap reset' } as any)
  expect(h.store.get('buddy-taps-v1')).toBe(0)

  // 6. Parallel running main + subagent renders stacked PowerTools-style sidebar aurora cards (tsk-sweep + tsk-sweep-1)
  await $.turn.start({ turnId: 't-pt', prompt: 'build' } as any)
  await ($.agent as any).spawn({ description: 'Sidebar Worker' })
  const multiSvg = await h.svg()
  expect(multiSvg).toContain('class="tsk-sweep"')
  expect(multiSvg).toContain('class="tsk-sweep-1"')
  expect(multiSvg).toContain('url(#task-bloom-run)')
})

test('v3.3.0 UX: low-memory default, always-visible Quick Dock, Turn ON/OFF power switch & custom 2-pose clickable Buddy', async ($, on) => {
  const h = activationSession($, on)
  let cleared = 0
  on('theme.clear', () => {
    cleared++
    return { value: {} as any }
  })
  await h.start()

  // 1. Default config starts in low-memory mode (0px blur, calm speed, enabled=true)
  expect(DEFAULT_CONFIG.glassBlur).toBe(0)
  expect(DEFAULT_CONFIG.speed).toBe('calm')
  expect(DEFAULT_CONFIG.enabled).toBe(true)

  // 2. Without typing /aurora, Quick Dock exposes 1-click Aurora, Create & ON/OFF buttons
  const dock = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-dock',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const dockCreate = (await dock.find({ key: 'dock-create' })) as any
  expect(dockCreate).toBeTruthy()
  await (dock as any).press(dockCreate)
  expect(h.atoms.get('studioOpen')).toBe(true)
  expect(h.atoms.get('studioTab')).toBe('create')

  // 3. Turn OFF via power-toggle clears theme, disables Backdrop, and collapses dock to Turn On pill
  const powerBtn = (await dock.find({ key: 'power-toggle' })) as any
  expect(powerBtn).toBeTruthy()
  await (dock as any).press(powerBtn)
  expect(h.store.get('theme-config-v1').enabled).toBe(false)
  expect(cleared).toBe(1)
  const turnOnBtn = (await dock.find({ key: 'power-toggle' })) as any
  expect(turnOnBtn.props.label).toContain('Turn On')

  // 4. Turn back ON restores theme cleanly
  await (dock as any).press(turnOnBtn)
  expect(h.store.get('theme-config-v1').enabled).toBe(true)
  expect(h.themes.length).toBeGreaterThan(1)

  // 5. Custom 2-pose clickable vector Buddy validates, auto-activates, and swaps pose on tap
  const shibaTheme = {
    id: 'shiba-neon',
    label: 'Shiba Neon',
    mode: 'dark' as const,
    basePreset: 'apple-glass',
    customBuddy: {
      label: 'Shiba',
      svg: '<circle cx="0" cy="0" r="34" fill="#f59e0b"/>',
      tapSvg: '<circle cx="0" cy="-6" r="36" fill="#fde68a"/>',
    },
  }
  expect(validateThemeDef(shibaTheme).ok).toBe(true)
  h.files.set('shiba-neon.json', JSON.stringify(shibaTheme))
  h.activate({ ts: 900, id: 'shiba-neon' })
  await h.complete()
  expect(h.store.get('theme-config-v1').companion).toBe('custom')
  const tapBtn = (await dock.find({ key: 'buddy-tap' })) as any
  expect(tapBtn.props.label).toContain('Shiba')
  expect(await h.svg()).toContain('id="custom-buddy-art"')
  await (dock as any).press(tapBtn)
  expect(h.store.get('buddy-taps-v1')).toBe(1)
  expect(await h.svg()).toContain('class="bt-hop"')
})

test('v3.3.1 Desktop Placed Quick Dock, null-free JSX tree, AbovePrompt dedupe, and /aurora pane', async ($, on) => {
  const placedCalls: any[] = []
  const openCalls: any[] = []
  const closeCalls: any[] = []

  on('ui.place', (_$, e) => {
    placedCalls.push(e)
    return { value: { isPlaced: true } as any }
  })
  on('ui.open', (_$, e) => {
    openCalls.push(e)
    return { value: { isPlaced: true } as any }
  })
  on('ui.close', (_$, e) => {
    closeCalls.push(e)
    return { value: {} as any }
  })

  const h = activationSession($, on)
  await h.start()

  // 1. session.start places the native Desktop Quick Dock card immediately
  expect(placedCalls.some(c => c.id === 'aurora-dock')).toBe(true)
  expect(h.atoms.get('dockPlaced')).toBe(true)

  // 2. Placed component renders the collapsed 1-row Quick Dock with both label & child text on every button
  const placed = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Placed',
    requestId: 'placed-dock',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: { plugin: 'aurora-studio', id: 'aurora-dock' },
  } as any)
  const dockOpen = (await placed.find({ key: 'dock-open' })) as any
  const dockCreate = (await placed.find({ key: 'dock-create' })) as any
  const powerBtn = (await placed.find({ key: 'power-toggle' })) as any
  expect(dockOpen).toBeTruthy()
  expect(dockCreate).toBeTruthy()
  expect(powerBtn).toBeTruthy()
  expect(dockOpen.props.label).toBe('✦ Aurora')

  // 3. AbovePrompt on desktop yields no duplicate dock when Placed is active, while terminal still renders it
  const desktopBand = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-desktop-dedupe',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  expect(await desktopBand.find({ key: 'dock-open' })).toBeUndefined()

  const termBand = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-term',
    surface: 'terminal',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  expect(await termBand.find({ key: 'dock-open' })).toBeTruthy()

  // 4. /aurora pane opens the dedicated side pane and Pane renders interactive buttons + close
  const paneRes = await $.command.run({ command: 'aurora', args: 'pane' } as any)
  expect(paneRes.text).toContain('side pane')
  expect(openCalls.some(c => c.id === 'aurora-studio')).toBe(true)

  const pane = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Pane',
    requestId: 'aurora-studio',
    surface: 'desktop',
    viewport: { columns: 80, rows: 24 },
    props: {},
  } as any)
  const paneClose = (await pane.find({ key: 'pane-close' })) as any
  expect(paneClose).toBeTruthy()
  await (pane as any).press(paneClose)
  expect(closeCalls.some(c => c.id === 'aurora-studio')).toBe(true)
})

test('v3.4.0 update-safe standalone buddies (~/.claude/aurora-buddies/*.json): disk load, /aurora set companion, .activate.json live buddy, tap & delete', async ($, on) => {
  const h = activationSession($, on)
  const writtenBuddies = new Map<string, string>()
  on('fs.write', (_$: any, e: any) => {
    const text = typeof e.content === 'string' ? e.content : String(e.data ?? '')
    if (String(e.path).includes('aurora-buddies')) writtenBuddies.set(String(e.path), text)
    return { value: undefined }
  })
  const doubaoJson = JSON.stringify({
    id: 'doubao',
    label: 'Doubao',
    svg: '<circle cx="0" cy="-8" r="32" fill="#37e1be"/>',
    tapSvg: '<circle cx="0" cy="-14" r="34" fill="#67e8f9"/>',
  })
  h.buddyFiles.set('doubao.json', doubaoJson)

  await h.start()

  // 1. Standalone buddy from ~/.claude/aurora-buddies/doubao.json loads automatically on session.start
  expect(h.atoms.get('customBuddies')?.doubao?.label).toBe('Doubao')

  // 2. /aurora set companion doubao activates it on ANY built-in preset (e.g., apple-glass) and renders its SVG + LED counter
  const setRes = await $.command.run({ command: 'aurora', args: 'set companion doubao' } as any)
  expect(setRes.text).toContain('Companion -> doubao')
  const svgIdle = await h.svg()
  expect(svgIdle).toContain('id="custom-buddy-art"')
  expect(svgIdle).toContain('#37e1be')
  expect(svgIdle).toContain('id="buddy-counter"')

  // 3. Tapping increments counter and Quick Dock shows "Doubao · Tap 1"
  await $.command.run({ command: 'aurora', args: 'tap' } as any)
  const dock = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-doubao',
    surface: 'terminal',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const tapBtn = (await dock.find({ key: 'buddy-tap' })) as any
  expect(tapBtn).toBeTruthy()
  expect(tapBtn.props.label).toContain('Doubao · Tap 1')

  // 4. Live chat-to-buddy creation via .activate.json writes to ~/.claude/aurora-buddies/shiba.json and activates immediately
  h.activate({
    ts: 9001,
    buddy: {
      id: 'shiba',
      label: 'Shiba Inu',
      svg: '<circle cx="0" cy="-6" r="30" fill="#f59e0b"/>',
      tapSvg: '<circle cx="0" cy="-12" r="30" fill="#fbbf24"/>',
    },
  })
  await h.complete()
  expect(h.atoms.get('customBuddies')?.shiba?.label).toBe('Shiba Inu')
  expect(h.store.get('theme-config-v1').companion).toBe('shiba')
  expect(writtenBuddies.has('/home/tester/.claude/aurora-buddies/shiba.json')).toBe(true)
  expect(await h.svg()).toContain('#f59e0b')

  // 5. /aurora list shows update-safe buddies & /aurora delete-buddy removes it cleanly
  const listRes = await $.command.run({ command: 'aurora', args: 'list' } as any)
  expect(listRes.text).toContain('aurora-buddies')
  expect(listRes.text).toContain('doubao')
  expect(listRes.text).toContain('shiba')

  const delRes = await $.command.run({ command: 'aurora', args: 'delete-buddy shiba' } as any)
  expect(delRes.text).toContain('Deleted custom buddy "shiba"')
  expect(h.store.get('theme-config-v1').companion).toBe('none')
})

test('v3.5.0 dedicated paginated Mod Library (◫ Mods) & direct-click GPU buddy-tap-shader integration', async ($, on) => {
  const h = activationSession($, on)
  await h.start()

  // 1. Quick Dock exposes direct 1-click [◫ Mods] button straight into the dedicated Mod Library
  const dock = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-v350',
    surface: 'terminal',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const dockMods = (await dock.find({ key: 'dock-mods' })) as any
  expect(dockMods).toBeTruthy()
  await (dock as any).press(dockMods)
  expect(h.atoms.get('studioOpen')).toBe(true)
  expect(h.atoms.get('studioTab')).toBe('mods')

  // 2. Category filters (Light shows kyoto-paper & swiss-bauhaus) + pagination works cleanly
  const lightFilter = (await dock.find({ key: 'filter-light' })) as any
  expect(lightFilter).toBeTruthy()
  await (dock as any).press(lightFilter)
  expect(await dock.find({ key: 'preset-kyoto-paper' })).toBeTruthy()
  expect(await dock.find({ key: 'preset-swiss-bauhaus' })).toBeTruthy()
  expect(await dock.find({ key: 'preset-apple-glass' })).toBeUndefined()

  // 3. When companion === 'none' (default), Backdrop stays pure <Svg> (zero GPU shader overhead)
  const bdNone = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Backdrop',
    requestId: 'bd-none',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: { plugin: 'aurora-studio', scene: SCENE_NAME, glass: false },
  } as any)
  expect(await bdNone.find({ type: 'Shader' })).toBeUndefined()
  expect(await bdNone.find({ type: 'Svg' })).toBeTruthy()

  // 4. Enabling Bongo Cat wraps <Svg> with <Shader module="./scene/buddy-tap-shader.ts"> and embeds 14-bit count sync
  await $.command.run({ command: 'aurora', args: 'set companion bongocat' } as any)
  const bdBuddy = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'Backdrop',
    requestId: 'bd-buddy',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: { plugin: 'aurora-studio', scene: SCENE_NAME, glass: false },
  } as any)
  const shaderEl = (await bdBuddy.find({ type: 'Shader' })) as any
  expect(shaderEl).toBeTruthy()
  expect(shaderEl.props.module).toContain('buddy-tap-shader.ts')
  const svgEl = (await bdBuddy.find({ type: 'Svg' })) as any
  expect(svgEl.props.source).toContain('id="buddy-counter"')
  // Direct buildScene verification of shaderSync 14-bit count bar encoding
  const syncSvgIdle = buildScene({
    config: { ...DEFAULT_CONFIG, companion: 'bongocat' },
    buddyTap: { count: 6, seq: 0, paw: 'left' },
    shaderSync: true,
  })
  expect(syncSvgIdle).toContain('id="buddy-counter"')
  // Idle: Count 6 = 0b00000000000110 -> two #ffffff bit rects (bit 14 = 0 when no task is running!)
  expect((syncSvgIdle.match(/width="3" height="3" fill="#ffffff"/g) ?? []).length).toBe(2)

  // Active running task sets bit 14 = 1 -> 3 white sync bits total
  const syncSvgRunning = buildScene({
    config: { ...DEFAULT_CONFIG, companion: 'bongocat' },
    buddyTap: { count: 6, seq: 0, paw: 'left' },
    activeTasks: ['running'],
    shaderSync: true,
  })
  expect((syncSvgRunning.match(/width="3" height="3" fill="#ffffff"/g) ?? []).length).toBe(3)
})

test('v3.6.0 independent per-effect toggles (Bg/Chat/Tasks/Buddy), clean Home -> Settings drill-down & existing-sidebar task glow', async ($, on) => {
  const h = activationSession($, on)
  on('turn.start', () => ({ turnId: 't-360' }))
  await h.start()
  await $.command.run({ command: 'aurora', args: 'open' } as any)

  const ui = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-v360',
    surface: 'terminal',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)

  // 1. Home view has clean module portals + 4 independent per-effect switches (no cluttered Style/Speed knobs)
  expect(await ui.find({ key: 'studio-tab-mods' })).toBeTruthy()
  expect(await ui.find({ key: 'studio-tab-settings' })).toBeTruthy()
  expect(await ui.find({ key: 'studio-tab-create' })).toBeTruthy()
  expect(await ui.find({ key: 'cyc-speed' })).toBeUndefined()

  const fxBg = (await ui.find({ key: 'fx-background' })) as any
  const fxChat = (await ui.find({ key: 'fx-composer' })) as any
  const fxSidebar = (await ui.find({ key: 'fx-sidebar' })) as any
  const fxBuddy = (await ui.find({ key: 'fx-buddy' })) as any
  expect(fxBg && fxChat && fxSidebar && fxBuddy).toBeTruthy()

  // 2. Idle state NEVER spawns a fake sidebar card or fake hardcoded composer rectangle
  const idleSvg = await h.svg()
  expect(idleSvg).not.toContain('sidebar-running-seam-0')
  expect(idleSvg).not.toContain('task-edge-glow')
  expect(idleSvg).not.toContain('Active Session')
  expect(idleSvg).not.toContain('translate(310 848)')
  expect(idleSvg).toContain('id="ambient-horizon-glow"')

  // Once a real turn starts, frameless left-edge task glow appears (with zero fake sidebar/chat boxes),
  // and toggling Tasks (fx-sidebar) OFF hides it cleanly!
  const invBefore = h.invalidations.length
  await $.turn.start({ turnId: 't-360' } as any)
  expect(h.invalidations.length).toBeGreaterThan(invBefore)

  expect(await h.svg()).toContain('id="task-edge-glow"')
  await (ui as any).press(fxSidebar)
  expect(h.store.get('theme-config-v1').effects?.sidebar).toBe(false)
  expect(await h.svg()).not.toContain('id="task-edge-glow"')
  await (ui as any).press(await ui.find({ key: 'fx-sidebar' }))
  expect(await h.svg()).toContain('id="task-edge-glow"')

  // 3. Toggling Glow (fx-composer) OFF removes bottom ambient horizon glow while keeping left-edge task glow active
  await (ui as any).press(await ui.find({ key: 'fx-composer' }))
  const chatOffSvg = await h.svg()
  expect(chatOffSvg).not.toContain('class="cmp-top"')
  expect(chatOffSvg).toContain('id="task-edge-glow"')

  // 4. Toggling Bg OFF strips atmosphere artwork cleanly
  await (ui as any).press(await ui.find({ key: 'fx-background' }))
  expect(h.store.get('theme-config-v1').effects?.background).toBe(false)

  // 5. Toggling Buddy ON from none auto-picks Bongo Cat; toggling OFF hides it while preserving choice
  await (ui as any).press(await ui.find({ key: 'fx-buddy' }))
  expect(h.store.get('theme-config-v1').companion).toBe('bongocat')
  await (ui as any).press(await ui.find({ key: 'fx-buddy' }))
  expect(h.store.get('theme-config-v1').effects?.buddy).toBe(false)
  expect(h.store.get('theme-config-v1').companion).toBe('bongocat')

  // 6. `/aurora sidebar` toggles the running-task glow cleanly and NEVER opens a separate side pane
  const sbToggleRes = await $.command.run({ command: 'aurora', args: 'sidebar off' } as any)
  expect(String(sbToggleRes.text ?? '').toLowerCase()).not.toContain('side pane')
  expect(h.store.get('theme-config-v1').effects?.sidebar).toBe(false)
  await $.command.run({ command: 'aurora', args: 'sidebar on' } as any)
  expect(h.store.get('theme-config-v1').effects?.sidebar).not.toBe(false)
  expect(await h.svg()).toContain('id="task-edge-glow"')

  // 7. Clicking ⚙ Style & Motion opens detailed settings (Style, Beam, Speed, Glass, Reactive)
  await (ui as any).press(await ui.find({ key: 'studio-tab-settings' }))
  expect(await ui.find({ key: 'cyc-sky' })).toBeTruthy()
  expect(await ui.find({ key: 'cyc-speed' })).toBeTruthy()
  expect(await ui.find({ key: 'cyc-reactive' })).toBeTruthy()
})

test('v3.7.0 Dedicated Buddy Picker (`🐾 Buddies` tab), custom buddy pagination, Theme Buddy & action controls', async ($, on) => {
  const h = activationSession($, on)
  // Populate 7 standalone custom buddies in ~/.claude/aurora-buddies/*.json to exercise >6 pagination
  for (let i = 1; i <= 7; i++) {
    const id = `buddy-0${i}`
    h.buddyFiles.set(
      `${id}.json`,
      JSON.stringify({
        id,
        label: i === 1 ? 'Doubao' : i === 2 ? 'DeepSeek' : `Pet ${i}`,
        svg: `<circle cx="0" cy="-8" r="${20 + i}" fill="#37e1be"/>`,
      }),
    )
  }
  const themeWithBuddy = {
    id: 'mascot-theme',
    label: 'Mascot Theme',
    mode: 'dark' as const,
    basePreset: 'apple-glass',
    customBuddy: {
      label: 'Neko',
      svg: '<circle cx="0" cy="-10" r="28" fill="#fb7185"/>',
    },
  }
  h.files.set('mascot-theme.json', JSON.stringify(themeWithBuddy))
  await h.start()

  const ui = await $.ui.mount({
    plugin: 'aurora-studio',
    component: 'AbovePrompt',
    requestId: 'ap-v370-buddies',
    surface: 'terminal',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)

  // 1. Quick Dock exposes direct 1-click [🐾 Buddies] button
  const dockBuddies = (await ui.find({ key: 'dock-buddies' })) as any
  expect(dockBuddies).toBeTruthy()
  expect(dockBuddies.props.label).toBe('🐾 Buddies')
  await (ui as any).press(dockBuddies)
  expect(h.atoms.get('studioOpen')).toBe(true)
  expect(h.atoms.get('studioTab')).toBe('buddies')

  // 2. Disable fxBuddy via [● ON / ○ OFF] toggle, then 1-click Pikachu -> auto-enables fxBuddy!
  await (ui as any).press(await ui.find({ key: 'buddy-pick-pikachu' }))
  expect(h.store.get('theme-config-v1').companion).toBe('pikachu')
  await (ui as any).press(await ui.find({ key: 'buddy-toggle' }))
  expect(h.store.get('theme-config-v1').effects?.buddy).toBe(false)
  await (ui as any).press(await ui.find({ key: 'buddy-pick-bongocat' }))
  expect(h.store.get('theme-config-v1').companion).toBe('bongocat')
  expect(h.store.get('theme-config-v1').effects?.buddy).toBeUndefined()

  // 3. Custom buddies row shows ★ Doubao / ★ DeepSeek and paginates (>6 entries)
  const pickDoubao = (await ui.find({ key: 'buddy-pick-buddy-01' })) as any
  expect(pickDoubao).toBeTruthy()
  expect(pickDoubao.props.label).toContain('★ Doubao')
  await (ui as any).press(pickDoubao)
  expect(h.store.get('theme-config-v1').companion).toBe('buddy-01')

  const nextBuddiesPage = (await ui.find({ key: 'buddies-next' })) as any
  expect(nextBuddiesPage).toBeTruthy()
  await (ui as any).press(nextBuddiesPage)
  expect(await ui.find({ key: 'buddy-pick-buddy-07' })).toBeTruthy()

  // 4. Switching to a theme with customBuddy shows `★ Theme Buddy` on page 1 of Buddies tab
  await $.command.run({ command: 'aurora', args: 'mascot-theme' } as any)
  const cmdBuddy = await $.command.run({ command: 'aurora', args: 'buddy' } as any)
  expect(cmdBuddy.text).toContain('Buddy Gallery')
  const themeBuddyBtn = (await ui.find({ key: 'buddy-pick-custom' })) as any
  expect(themeBuddyBtn).toBeTruthy()
  expect(themeBuddyBtn.props.label).toContain('★ Theme Buddy')

  // 5. Action row: [✦ Tap +1], [↺ Reset Taps], [+ Create Buddy Tip], and Studio Home [🐾 Buddies] portal
  await (ui as any).press(await ui.find({ key: 'buddy-action-tap' }))
  expect(h.store.get('buddy-taps-v1')).toBe(1)
  await (ui as any).press(await ui.find({ key: 'buddy-action-tip' }))
  expect(h.toasts.some(t => t.includes('aurora-buddies'))).toBe(true)
  await (ui as any).press(await ui.find({ key: 'buddy-action-reset' }))
  expect(h.store.get('buddy-taps-v1')).toBe(0)

  await (ui as any).press(await ui.find({ key: 'studio-tab-browse' }))
  expect(h.atoms.get('studioTab')).toBe('browse')
  const homeBuddiesBtn = (await ui.find({ key: 'studio-tab-buddies' })) as any
  expect(homeBuddiesBtn).toBeTruthy()
  await (ui as any).press(homeBuddiesBtn)
  expect(h.atoms.get('studioTab')).toBe('buddies')
})

test('v3.7.0 Buddy Tap Milestones (`10`, `100`, `200`, `500`, `1000+`): tier badges, celebratory toasts & sanitizer-clean SVG unlocks', async ($, on) => {
  // 1. Pure milestone rank, badge & crossing thresholds
  expect(buddyMilestoneRank(0)).toBe(0)
  expect(buddyMilestoneFor(9)).toEqual({ tier: 0, name: 'Starter', badge: 'Next: 10', nextAt: 10 })
  expect(buddyMilestoneFor(10)).toEqual({ tier: 1, name: 'Golden Spark', badge: '★ Tier 1 · 10+', nextAt: 100 })
  expect(buddyMilestoneFor(100)).toEqual({ tier: 2, name: 'Neon Prism', badge: '★ Tier 2 · 100+', nextAt: 200 })
  expect(buddyMilestoneFor(200)).toEqual({ tier: 3, name: 'Solar Crown', badge: '★ Tier 3 · 200+', nextAt: 500 })
  expect(buddyMilestoneFor(500)).toEqual({ tier: 4, name: 'Celestial Supernova', badge: '★ Tier 4 · 500+', nextAt: 1000 })
  expect(buddyMilestoneFor(1000).badge).toBe('★ Tier 4 · 1000+')
  expect(crossedBuddyMilestone(9, 10)?.tier).toBe(1)
  expect(crossedBuddyMilestone(99, 100)?.tier).toBe(2)
  expect(crossedBuddyMilestone(199, 200)?.tier).toBe(3)
  expect(crossedBuddyMilestone(499, 500)?.tier).toBe(4)
  expect(crossedBuddyMilestone(999, 1000)?.threshold).toBe(1000)
  expect(crossedBuddyMilestone(1499, 1500)?.threshold).toBe(1500)
  expect(crossedBuddyMilestone(10, 11)).toBeUndefined()

  // 2. All 4 milestone tiers produce sanitizer-clean Desktop SVGs (normal & still Eco mode) with unlocked crown/aura/pill-glow
  const buddyCfg = { ...DEFAULT_CONFIG, companion: 'bongocat' as const }
  const svgT1 = buildScene({ config: buddyCfg, buddyTap: { count: 10, seq: 10, paw: 'right' } })
  assertValidDesktopSvg(svgT1, 'milestone:10')
  expect(svgT1).toContain('id="buddy-tier-1-rim"')
  expect(svgT1).toContain('id="buddy-milestone-burst"')
  expect(svgT1).not.toContain('id="buddy-tier-aura"')

  const svgT2 = buildScene({ config: buddyCfg, buddyTap: { count: 100, seq: 100, paw: 'right' } })
  assertValidDesktopSvg(svgT2, 'milestone:100')
  expect(svgT2).toContain('id="buddy-tier-aura"')
  expect(svgT2).not.toContain('id="buddy-tier-crown"')

  const svgT3 = buildScene({ config: buddyCfg, buddyTap: { count: 200, seq: 200, paw: 'right' } })
  assertValidDesktopSvg(svgT3, 'milestone:200')
  expect(svgT3).toContain('id="buddy-tier-crown"')
  expect(svgT3).not.toContain('id="buddy-tier-supernova"')

  const svgT4 = buildScene({ config: buddyCfg, buddyTap: { count: 500, seq: 500, paw: 'right' } })
  assertValidDesktopSvg(svgT4, 'milestone:500')
  expect(svgT4).toContain('id="buddy-tier-crown"')
  expect(svgT4).toContain('id="buddy-tier-supernova"')
  expect(svgT4).toContain('id="buddy-tier-4-pill-glow"')

  const svgT4Still = buildScene({ config: { ...buddyCfg, speed: 'still' }, buddyTap: { count: 500, seq: 500, paw: 'left' } })
  assertValidDesktopSvg(svgT4Still, 'milestone:500:still')
  expect(animatedClasses(styleOf(svgT4Still)).size).toBe(0)

  // 3. End-to-end `/aurora tap` fires celebratory `$.ui.toast(...)` when crossing 10, 100, 200, 500, and 1000
  const h = activationSession($, on)
  h.store.set('buddy-taps-v1', 9)
  await h.start()
  const res10 = await $.command.run({ command: 'aurora', args: 'tap' } as any)
  expect(res10.text).toContain('Total taps: 10')
  expect(h.toasts.some(t => t.includes('10 Taps') && t.includes('Golden Spark'))).toBe(true)

  for (const [startAt, label] of [
    [99, 'Neon Prism'],
    [199, 'Solar Crown'],
    [499, 'Celestial Supernova'],
    [999, '1000 Taps'],
  ] as const) {
    h.store.set('buddy-taps-v1', startAt)
    await h.start()
    await $.command.run({ command: 'aurora', args: 'tap' } as any)
    expect(h.toasts.some(t => t.includes(label))).toBe(true)
  }
})

test('v3.7.2 Frameless Ambient Horizon + Left-Edge Task Glow (zero fake boxes) & live `$.ui.status(...)` lifecycle', async ($, on) => {
  const h = activationSession($, on)
  const statuses: (string | undefined)[] = []
  on('ui.status', (_$: any, e: any) => {
    statuses.push(typeof e === 'string' ? e : e?.text)
    return { value: undefined }
  })
  on('session.stop', () => ({ isTurnRunning: false }))
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('agent.spawn', () => ({ agentId: 'sub-run-1', model: 'sonnet' }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/Users/dev/githubupdate' })
  expect(h.atoms.get('projectName')).toBe('githubupdate')

  // 0. Before any task starts, no fake sidebar/task glow exists and no hardcoded fake composer rectangle exists
  const idleSvg = await h.svg()
  expect(idleSvg).not.toContain('id="task-edge-glow"')
  expect(idleSvg).not.toContain('translate(310 848)')

  // 1. turn.start + agent.spawn + tool.call updates `$.ui.status(...)` and activates frameless left-edge aurora sweep
  //    with ZERO fake floating sidebar cards, ZERO fake chat boxes, and ZERO fake <text> labels
  await $.turn.start({ turnId: 't-sb', prompt: 'sync repo' } as any)
  await ($.agent as any).spawn({ description: 'Verify <xml> & "quotes"' })
  await h.tool()

  expect(statuses.some(s => typeof s === 'string' && s.includes('githubupdate') && s.includes('1 sub') && s.includes('1 steps'))).toBe(true)

  const svg = await h.svg()
  assertValidDesktopSvg(svg, 'frameless-ambient-task-glow')
  expect(svg).toContain('id="ambient-horizon-glow"')
  expect(svg).toContain('id="task-edge-glow"')
  expect(svg).toContain('class="tsk-sweep-1"')
  expect(svg).not.toContain('sidebar-running-seam-0')
  expect(svg).not.toContain('translate(310 848)')
  expect(svg).not.toContain('Active Session')
  // PowerTools signature emerald -> cyan -> violet -> orchid stops
  expect(svg).toContain('#29e09e')
  expect(svg).toContain('#26bdfa')
  expect(svg).toContain('#7561fa')

  // 2. Completing subagent & main turn clears `$.ui.status(undefined)` cleanly
  await $.turn.complete({ agentId: 'sub-run-1', turnId: 't-sub', answer: 'ok', durationMs: 2, isAborted: false, usage: null } as any)
  await h.complete()
  expect(statuses[statuses.length - 1]).toBeUndefined()

  // 3. session.stop also clears status cleanly
  await ($.session as any).stop({ source: 'user', via: 'cli' })
  expect(statuses[statuses.length - 1]).toBeUndefined()
})

test('regression: whitelist XSS sandbox, theme & buddy delete tombstones, ASK_DELAY_MS race & DONE_SHOW_MS expiry, root/Windows homedir, and legacy preset CLI/import', async ($, on) => {
  // 1. P0 XSS & Desktop SVG sandbox bypass payloads are rejected everywhere at runtime (themes, embedded buddies, and v3.4.0 standalone buddies)
  const xssPayloads = [
    '<circle cx="10"onload="alert(1)"onmouseover="alert(2)"r="20"/>',
    '<circle/onload="alert(1)"/>',
    '<circle cx="10"style="animation:x 1s forwards;transform:scale(9)"class="pb-body"clip-path="url(#x)"vector-effect="non-scaling-stroke"r="20"/>',
    '<rect width="1600px" height="1000px" fill="#ff0000"/>',
    '<rect width=100% height=100% fill="#ff0000"/>',
  ]
  for (const payload of xssPayloads) {
    expect([payload, sanitizeCustomSvg(payload)]).toEqual([payload, undefined])
    const def = parseCustomThemeDef({
      id: 'evil-mod',
      label: 'Evil Mod',
      customSvg: payload,
      customBuddy: { label: 'Evil', svg: payload, tapSvg: payload },
    })
    expect(def?.customSvg).toBe(undefined)
    expect(def?.customBuddy).toBe(undefined)
    expect(parseStandaloneBuddyDef({ id: 'evil-buddy', label: 'Evil', svg: payload })).toBe(undefined)
    const cleanWithEvilTap = parseStandaloneBuddyDef({
      id: 'partial-buddy',
      label: 'Clean Idle',
      svg: '<circle cx="0" cy="0" r="18" fill="#38bdf8"/>',
      tapSvg: payload,
    })
    expect(cleanWithEvilTap?.svg).toContain('#38bdf8')
    expect(cleanWithEvilTap?.tapSvg).toBe(undefined)
  }

  // 2. P1 Cross-platform path handling: HOME="/" and Windows USERPROFILE vs HOME precedence (shared by aurora-themes and aurora-buddies)
  expect(joinPath('/', '.claude', 'aurora-themes')).toBe('/.claude/aurora-themes')
  expect(joinPath('///', '.claude', 'aurora-buddies')).toBe('/.claude/aurora-buddies')
  expect(joinPath('C:\\', '.claude', 'aurora-themes')).toBe('C:\\.claude\\aurora-themes')
  expect(joinPath('C:\\', '.claude', 'aurora-buddies')).toBe('C:\\.claude\\aurora-buddies')
  expect(
    await safeGetHome({
      env: { get: async (k: string) => (k === 'HOME' ? '/' : undefined) },
    }),
  ).toBe('/')
  expect(
    await safeGetHome({
      env: { get: async (k: string) => (k === 'USERPROFILE' ? 'C:\\Users\\Alice' : k === 'HOME' ? '/c/Users/Alice' : undefined) },
    }),
  ).toBe('C:\\Users\\Alice')

  // 3. P2 Legacy preset ID mapping in findPresetId & normalizeConfig
  expect(findPresetId('pikachu-aurora', {})).toBe('pokemon-volt')
  expect(findPresetId('sylveon-pastel', {})).toBe('kyoto-paper')
  expect(normalizeConfig({ preset: 'sylveon-pastel' }).preset).toBe('kyoto-paper')
  expect(normalizeConfig({ preset: 'charizard-ember' }).preset).toBe('braun-industrial')

  // 4. End-to-end runtime checks in root container (HOME="/"): delete tombstones + fs.exists neutralization (themes & buddies), ASK_DELAY_MS race, DONE_SHOW_MS expiry, and legacy CLI
  const store = new Map<string, any>()
  const files = new Map<string, { content: string; mtimeMs: number }>()
  const buddyFiles = new Map<string, { content: string; mtimeMs: number }>()
  const timers: { ms: number; fired: boolean; fire: () => void }[] = []
  let invalidations = 0
  let allowFsExists = true
  const atoms = new Map<string, any>()
  const prefix = '/.claude/aurora-themes/'
  const buddyPrefix = '/.claude/aurora-buddies/'

  buddyFiles.set('fox.json', {
    content: JSON.stringify({ id: 'fox', label: 'Arctic Fox', svg: '<circle cx="0" cy="-6" r="24" fill="#38bdf8"/>' }),
    mtimeMs: 1000,
  })

  on('command.register', () => ({ value: {} as any }))
  on('env.get', (_$: unknown, e: any) => ({ value: e.name === 'HOME' ? '/' : undefined }))
  on('fs.exists', (_$: unknown, e: any) => {
    if (!allowFsExists) return { value: false }
    const p = String(e.path)
    if (p.startsWith(prefix)) return { value: files.has(p.slice(prefix.length)) }
    if (p.startsWith(buddyPrefix)) return { value: buddyFiles.has(p.slice(buddyPrefix.length)) }
    return { value: false }
  })
  on('fs.list', (_$: unknown, e: any) => ({
    value:
      e.path === '/.claude/aurora-themes'
        ? [...files.entries()].map(([name, rec]) => ({
            name,
            kind: 'file' as const,
            size: rec.content.length,
            mtimeMs: rec.mtimeMs,
            isLink: false,
          }))
        : e.path === '/.claude/aurora-buddies'
          ? [...buddyFiles.entries()].map(([name, rec]) => ({
              name,
              kind: 'file' as const,
              size: rec.content.length,
              mtimeMs: rec.mtimeMs,
              isLink: false,
            }))
          : [],
  }))
  on('fs.read', (_$: unknown, e: any) => {
    const p = String(e.path)
    if (p.startsWith(prefix)) return { value: files.get(p.slice(prefix.length))?.content ?? '' }
    if (p.startsWith(buddyPrefix)) return { value: buddyFiles.get(p.slice(buddyPrefix.length))?.content ?? '' }
    return { value: '' }
  })
  on('fs.write', (_$: unknown, e: any) => {
    const p = String(e.path)
    const content = String(e.text ?? e.content ?? '')
    if (p.startsWith(prefix)) files.set(p.slice(prefix.length), { content, mtimeMs: 1000 })
    else if (p.startsWith(buddyPrefix)) buddyFiles.set(p.slice(buddyPrefix.length), { content, mtimeMs: 1000 })
    return { value: undefined }
  })
  on('store.get', (_$: unknown, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_$: unknown, e: any) => {
    store.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', () => ({ value: { isDrawn: true } as any }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.invalidate', () => {
    invalidations++
    return { value: undefined }
  })
  on(
    'clock.after',
    (_$: unknown, e: { ms: number }) =>
      new Promise(resolve => {
        const entry = {
          ms: e.ms,
          fired: false,
          fire: () => {
            entry.fired = true
            resolve({ value: undefined } as any)
          },
        }
        timers.push(entry)
      }),
  )
  on('state.set', async (_$: any, e: any, next: any) => {
    const result = await next(e)
    if (e.plugin === 'aurora-studio') atoms.set(e.key, e.value)
    return result
  })
  on('session.start', () => ({ cwd: '/work' }))
  on('turn.start', (_$: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.check', () => ({ decision: 'ask' }))
  on('tool.call', () => ({ result: { content: 'ok' } }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  expect(atoms.get('customBuddies')?.fox?.label).toBe('Arctic Fox')

  // 4a. Save custom theme into /.claude/aurora-themes/my-mix.json, then delete when fs.exists is true -> writes {deleted: true} AND sets tombstone
  const saveRes = await $.command.run({ command: 'aurora', args: 'save my-mix My Root Mix' } as any)
  expect(saveRes.text).toContain('/.claude/aurora-themes/my-mix.json')
  expect(files.has('my-mix.json')).toBe(true)
  const originalMixJson = files.get('my-mix.json')!.content
  expect(JSON.parse(originalMixJson).label).toBe('My Root Mix')

  const delRes = await $.command.run({ command: 'aurora', args: 'delete my-mix' } as any)
  expect(delRes.text).toContain('Deleted custom theme "my-mix"')
  expect(JSON.parse(files.get('my-mix.json')!.content).deleted).toBe(true)
  expect(Boolean(store.get(DELETED_THEME_IDS_STORE_KEY)?.['my-mix'])).toBe(true)

  // Standalone buddy delete ALSO writes {deleted: true} on disk and sets deletedBuddyIds tombstone
  const delBuddyRes = await $.command.run({ command: 'aurora', args: 'delete-buddy fox' } as any)
  expect(delBuddyRes.text).toContain('Deleted custom buddy "fox"')
  expect(JSON.parse(buddyFiles.get('fox.json')!.content).deleted).toBe(true)
  expect(Boolean(store.get(DELETED_BUDDY_IDS_STORE_KEY)?.fox)).toBe(true)

  // Even if store tombstones were cleared, the {deleted: true} disk markers prevent resurrection
  const savedTombstones = store.get(DELETED_THEME_IDS_STORE_KEY)
  const savedBuddyTombstones = store.get(DELETED_BUDDY_IDS_STORE_KEY)
  store.set(DELETED_THEME_IDS_STORE_KEY, {})
  store.set(DELETED_BUDDY_IDS_STORE_KEY, {})
  const reloadNeutralized = await $.command.run({ command: 'aurora', args: 'reload' } as any)
  expect(reloadNeutralized.text).toContain('Reloaded 0 custom themes')
  expect(reloadNeutralized.text).toContain('0 custom buddies')
  expect(atoms.get('customThemes')?.['my-mix']).toBe(undefined)
  expect(atoms.get('customBuddies')?.fox).toBe(undefined)

  // 4b. Restore tombstones AND restore raw un-neutralized files on disk (simulating read-only/unwritable disk) -> tombstones STILL prevent resurrection
  store.set(DELETED_THEME_IDS_STORE_KEY, savedTombstones)
  store.set(DELETED_BUDDY_IDS_STORE_KEY, savedBuddyTombstones)
  allowFsExists = false
  files.set('my-mix.json', { content: originalMixJson, mtimeMs: 1000 })
  buddyFiles.set('fox.json', {
    content: JSON.stringify({ id: 'fox', label: 'Arctic Fox', svg: '<circle cx="0" cy="-6" r="24" fill="#38bdf8"/>' }),
    mtimeMs: 1000,
  })

  const reloadRes = await $.command.run({ command: 'aurora', args: 'reload' } as any)
  expect(reloadRes.text).toContain('Reloaded 0 custom themes')
  expect(reloadRes.text).toContain('0 custom buddies')
  expect(atoms.get('customThemes')?.['my-mix']).toBe(undefined)
  expect(atoms.get('customBuddies')?.fox).toBe(undefined)

  files.set(ACTIVATE_FILENAME, { content: JSON.stringify({ ts: 500, id: 'swiss' }), mtimeMs: 2000 })
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  expect(atoms.get('customThemes')?.['my-mix']).toBe(undefined)
  expect(atoms.get('customBuddies')?.fox).toBe(undefined)
  expect(store.get('theme-config-v1').preset).toBe('swiss-bauhaus')

  // Editing my-mix.json & fox.json on disk with a newer mtimeMs > deletedAt revives them cleanly on /aurora reload
  files.set('my-mix.json', {
    content: originalMixJson,
    mtimeMs: Date.now() + 60_000,
  })
  buddyFiles.set('fox.json', {
    content: JSON.stringify({ id: 'fox', label: 'Arctic Fox', svg: '<circle cx="0" cy="-6" r="24" fill="#38bdf8"/>' }),
    mtimeMs: Date.now() + 60_000,
  })
  const reloadNewer = await $.command.run({ command: 'aurora', args: 'reload' } as any)
  expect(reloadNewer.text).toContain('Reloaded 1 custom theme')
  expect(reloadNewer.text).toContain('1 custom buddy')
  expect(atoms.get('customThemes')?.['my-mix']?.label).toBe('My Root Mix')
  expect(atoms.get('customBuddies')?.fox?.label).toBe('Arctic Fox')

  // Legacy preset CLI & /aurora import without false missingPreset warning & /aurora set help includes zone
  const legacyCmd = await $.command.run({ command: 'aurora', args: 'pikachu-aurora' } as any)
  expect(legacyCmd.text).toContain('pokemon-volt')
  const legacyImp = await $.command.run({ command: 'aurora', args: 'import {"preset":"sylveon-pastel"}' } as any)
  expect(legacyImp.text).toContain('kyoto-paper')
  expect(legacyImp.text).not.toContain('not installed locally')
  const setHelp = await $.command.run({ command: 'aurora', args: 'set' } as any)
  expect(setHelp.text).toContain('zone')

  // 4c. ASK_DELAY_MS timer race & DONE_SHOW_MS expiry (non-vacuous deferred clock.after verification)
  const settle = () => new Promise<void>(r => (globalThis as any).setTimeout(r, 25))

  await $.turn.start({ turnId: 't-race', prompt: 'go' } as any)
  await ($.tool as any).check({ tool: 'Bash', tool_use_id: 'ask-stale', approver: 'person' })
  expect(atoms.get('signal')).toEqual({ mode: 'asking', askId: 'ask-stale' })
  const staleAskTimers = timers.filter(t => t.ms === 1500 && !t.fired)
  expect(staleAskTimers.length).toBe(1)

  // User approves and tool + turn complete before the 1500ms timer settles
  await $.tool.call({ tool: 'Bash' } as any)
  await $.turn.complete({ turnId: 't-race', answer: 'done', durationMs: 10, isAborted: false, usage: null } as any)
  expect(atoms.get('tasks')?.find((t: any) => t.id === 'main')?.status).toBe('done')

  const doneTimers = timers.filter(t => t.ms === 20_050 && !t.fired)
  expect(doneTimers.length).toBe(1)

  // Firing the stale 1500ms ask timer MUST NOT overwrite main task from 'done' back to 'waiting'
  staleAskTimers[0]!.fire()
  await settle()
  expect(atoms.get('tasks')?.find((t: any) => t.id === 'main')?.status).toBe('done')

  // Firing the 20050ms DONE_SHOW_MS expiry timer MUST unconditionally trigger ui.invalidate('ui.render')
  const invBeforeDoneExpiry = invalidations
  doneTimers[0]!.fire()
  await settle()
  expect(invalidations).toBe(invBeforeDoneExpiry + 1)

  // Positive control: an unanswered ask whose 1500ms timer fires while still asking DOES switch main task + signal to 'waiting'
  await $.turn.start({ turnId: 't-unanswered', prompt: 'wait' } as any)
  await ($.tool as any).check({ tool: 'Bash', tool_use_id: 'ask-live', approver: 'person' })
  expect(atoms.get('signal')).toEqual({ mode: 'asking', askId: 'ask-live' })
  const liveAskTimers = timers.filter(t => t.ms === 1500 && !t.fired)
  expect(liveAskTimers.length).toBe(1)
  liveAskTimers[0]!.fire()
  await settle()
  expect(atoms.get('signal')?.mode).toBe('waiting')
  expect(atoms.get('tasks')?.find((t: any) => t.id === 'main')?.status).toBe('waiting')
})
