import { expect, test } from 'claude-code/testing'

import {
  applySetting,
  ATMOSPHERE_STYLES,
  BEAM_STYLES,
  COMPANION_STYLES,
  CORE_STYLES,
  DEFAULT_CONFIG,
  normalizeConfig,
  parseCustomThemeDef,
  sanitizeCustomSvg,
  SPEED_MODES,
} from '../hooks/config.js'
import { auditBuiltinPresets, buildLook } from '../hooks/look.js'
import { BUILTIN_PRESETS, configForPreset } from '../hooks/presets.js'
import { findPresetId } from '../hooks/register.js'
import { buildScene, sceneFor } from '../hooks/scene/index.js'
import { INITIAL, transition } from '../hooks/state.js'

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

test('all 7 built-in presets (Dark + Light) pass makeColors with zero contrast problems', () => {
  const audit = auditBuiltinPresets()
  expect(audit.length).toBe(7)
  for (const row of audit) {
    expect([row.id, row.unpaintable]).toEqual([row.id, undefined])
    expect([row.id, row.problems]).toEqual([row.id, []])
  }
  const sylveon = buildLook(configForPreset('sylveon-pastel'))
  expect(sylveon.look.overrideColorScheme).toBe('light')
  expect(sylveon.fellBackToBase).toBe(false)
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

  // Malicious custom SVG gets strictly sanitized
  const dirty =
    `<svg><script>alert(1)</script><foreignObject>bad</foreignObject>` +
    `<rect width="1600" height="1000" fill="red"/>` +
    `<circle cx="1200" cy="300" r="24" onclick="evil()" clip-path="url(#x)" fill="#38bdf8"/></svg>`
  const clean = sanitizeCustomSvg(dirty)!
  expect(clean).not.toContain('<script')
  expect(clean).not.toContain('foreignObject')
  expect(clean).not.toContain('onclick')
  expect(clean).not.toContain('clip-path')
  expect(clean).not.toContain('width="1600"')
  expect(clean).toContain('<circle cx="1200" cy="300" r="24"')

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
    plugin: 'pokemon-aurora',
    component: 'Backdrop',
    requestId: 'bg',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'pokemon-aurora', plugin: 'pokemon-aurora', glass: false },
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

  // Open AbovePrompt Studio Strip and interact with buttons
  const openRes = await $.command.run({ command: 'aurora', args: '' } as any)
  expect(openRes.text).toContain('opened')

  const strip = await $.ui.mount({
    plugin: 'pokemon-aurora',
    component: 'AbovePrompt',
    requestId: 'ap',
    surface: 'desktop',
    viewport: { columns: 120, rows: 30 },
    props: {},
  } as any)
  const linearBtn = (await strip.find({ key: 'preset-linear-cyber' })) as any
  expect(linearBtn).toBeTruthy()
  expect(linearBtn.props.label).toBe('◆ Linear')
  await (strip as any).press(linearBtn)
  expect(store.get('theme-config-v1').preset).toBe('linear-cyber')

  // Cycle beam style via AbovePrompt button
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
    plugin: 'pokemon-aurora',
    component: 'Backdrop',
    requestId: 'bg-err',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'pokemon-aurora', plugin: 'pokemon-aurora', glass: false },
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

  // 6. Hardened sanitizeCustomSvg defeats inline styles, SMIL animations, whitespace javascript:, nested scripts, single-quote full rects, and class hijacks
  expect(sanitizeCustomSvg('<circle cx="1200" cy="200" r="10" style="animation: x 1s; clip-path: url(#a)"/>')).not.toContain('style=')
  expect(
    sanitizeCustomSvg('<circle cx="1200" cy="200" r="10"><animate attributeName="r" from="10" to="50" dur="1s"/></circle>'),
  ).not.toContain('animate')
  expect(sanitizeCustomSvg('<a href="  javascript:alert(1)"><circle cx="1200" cy="200" r="10"/></a>')).not.toContain('javascript:')
  expect(sanitizeCustomSvg('<scr<script></script>ipt>alert(1)</scr<script></script>ipt>')).toBe(undefined)
  expect(sanitizeCustomSvg(`<rect width='100%' height='100%' fill="red"/>`)).toBe(undefined)
  expect(sanitizeCustomSvg('<circle class="pb-body" cx="1200" cy="200" r="10"/>')).not.toContain('class=')

  // 7. findPresetId handles friendly aliases and rejects single-letter / substring typos
  expect(findPresetId('light', {})).toBe('kyoto-paper')
  expect(findPresetId('dark', {})).toBe('apple-glass')
  expect(findPresetId('apple', {})).toBe('apple-glass')
  expect(findPresetId('industrial', {})).toBe('braun-industrial')
  expect(findPresetId('pixel', {})).toBe('pixel-craft')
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

  // Add a 4th custom theme so AbovePrompt renders the custom-cycle button
  await $.command.run({ command: 'aurora', args: 'save fourth-mix Fourth Mix' } as any)
  await $.command.run({ command: 'aurora', args: 'open' } as any)
  const strip = await $.ui.mount({
    plugin: 'pokemon-aurora',
    component: 'AbovePrompt',
    requestId: 'ap-narrow',
    surface: 'desktop',
    viewport: { columns: 80, rows: 24 },
    props: {},
  } as any)
  const cycleCustom = (await strip.find({ key: 'custom-cycle' })) as any
  expect(cycleCustom).toBeTruthy()
  await (strip as any).press(cycleCustom)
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
  on('agent.spawn', () => ({ agentId: 'sub-1', model: 'sonnet' } as any))
  on('turn.complete', () => ({ text: '' }))

  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  const backdrop = await $.ui.mount({
    plugin: 'pokemon-aurora',
    component: 'Backdrop',
    requestId: 'bg-zone',
    surface: 'desktop',
    viewport: { columns: 100, rows: 30 },
    props: { scene: 'pokemon-aurora', plugin: 'pokemon-aurora', glass: false },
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
    plugin: 'pokemon-aurora',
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
