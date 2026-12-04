import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { svgSandboxProblem, validateBuddyDef, validateThemeDef } from '../scripts/validate-theme.mjs'

const script = fileURLToPath(new URL('../scripts/validate-theme.mjs', import.meta.url))
const dark = {
  id: 'copper-night', label: 'Copper Night', mode: 'dark', basePreset: 'apple-glass',
  roles: { accent: '#ffba83' }, sceneColors: { beamA: '#ffba83' },
  config: { glowZone: 'composer-tasks', beamStyle: 'liquid', speed: 'calm', reactive: true },
  customSvg: '<g><circle cx="1270" cy="240" r="18" fill="#ffba83"/></g>',
}
const light = {
  id: 'porcelain', label: 'Porcelain', mode: 'light', basePreset: 'kyoto-paper',
  config: { glowZone: 'tasks', glassBlur: 8, glassOpacity: 0.65, customColors: { beamSecondary: '#663388' } },
  customSvg: '<defs><linearGradient id="wash"><stop offset="100%" stop-color="#663388"/></linearGradient></defs>' +
    '<path fill="url(#wash)" d="M1200 200l4 8h-8z"/>',
}
const faded = {
  'surface-0': '#101010', 'text-primary': '#333333', 'text-secondary': '#303030', 'text-muted': '#292929',
}

function cli(args, input, entry = script) {
  const result = spawnSync(process.execPath, [entry, ...args], { input, encoding: 'utf8' })
  assert.ifError(result.error)
  return result
}

test('marketplace and installed plugin agree on Claude Aurora 3.7.2', () => {
  const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
  const marketplace = readJson('../../../.claude-plugin/marketplace.json')
  const plugin = readJson('../.claude-plugin/plugin.json')
  assert.equal(marketplace.name, 'claude-aurora-mod')
  assert.equal(marketplace.plugins[0].source, './mods/aurora-studio')
  for (const manifest of [plugin, marketplace.plugins[0]]) {
    assert.equal(manifest.name, 'aurora-studio')
    assert.equal(manifest.version, '3.7.2')
  }
})

for (const theme of [dark, light]) {
  test(theme.mode + ' custom palette and SVG pass the API and CLI with zero problems', () => {
    assert.deepEqual(validateThemeDef(theme), { ok: true, errors: [], problems: [] })
    const result = cli(['--json', JSON.stringify(theme)])
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /^OK: /)
    assert.equal(result.stderr, '')
  })
}

const invalidCases = [
  ['WCAG contrast', { surfaces: faded }, /palette: .*needs 4\.5:1/],
  ['effective surface override', { config: { customColors: { surface: '#ffffff' } } }, /palette: /],
  ['reserved ID', { id: 'apple-glass' }, /reserved/],
  ['legacy ID', { id: 'charizard-ember' }, /reserved/],
  ['role color', { roles: { success: '00ffee' } }, /roles\.success.*#rrggbb/],
  ['surface color', { surfaces: { 'surface-0': '#000' } }, /surfaces\.surface-0/],
  ['scene color', { sceneColors: { beamA: '#123456\n' } }, /sceneColors\.beamA/],
  ['override color', { config: { customColors: { tint: null } } }, /config\.customColors\.tint/],
  ['script tag', { customSvg: '<g><script/></g>' }, /customSvg: .*script/],
  ['inline style', { customSvg: '<circle style="fill:red"/>' }, /customSvg: .*style/],
  ['oversize element', { customSvg: "<rect height='1100px' width='1601'/>" }, /customSvg: full-size/],
]
for (const [name, fields, diagnostic] of invalidCases) {
  test(name + ' fails the API and CLI with a field diagnostic', () => {
    const theme = { ...dark, ...fields }
    const result = validateThemeDef(theme)
    assert.equal(result.ok, false)
    assert.match(result.errors.join('\n'), diagnostic)
    if (name === 'WCAG contrast') assert.ok(result.problems.some(line => line.includes('needs 4.5:1')))
    const invocation = cli(['--json', JSON.stringify(theme)])
    assert.equal(invocation.status, 1)
    assert.equal(invocation.stdout, '')
    assert.match(invocation.stderr, diagnostic)
  })
}

test('IDs, labels, modes, config enums, numeric ranges and missing or malformed records', () => {
  for (const fields of [
    { id: 'UPPER' }, { id: '9starts-with-number' }, { id: 'a'.repeat(33) }, { id: 'a\n' },
    { label: '' }, { label: '  ' }, { label: 'x'.repeat(49) }, { mode: 'dim' }, { basePreset: 'unknown-base' },
    { roles: [] }, { surfaces: null }, { config: [] }, { config: { reactive: 1 } },
    ...['glowZone', 'beamStyle', 'atmosphere', 'companion', 'core', 'speed'].map(key => ({ config: { [key]: 'unknown' } })),
    ...[-1, 3.5, 33, '5'].map(glassBlur => ({ config: { glassBlur } })),
    ...[0.19, 0.89, NaN, '80%'].map(glassOpacity => ({ config: { glassOpacity } })),
  ]) assert.equal(validateThemeDef({ ...dark, ...fields }).ok, false, JSON.stringify(fields))
  for (const raw of [null, [], new Date(), {}]) assert.equal(validateThemeDef(raw).ok, false)
})

test('SVG fragment parser rejects unsafe tags, attributes, references, dimensions and mismatched markup', () => {
  for (const customSvg of [
    ...['style', 'clipPath', 'filter', 'animate', 'animateTransform', 'set', 'foreignObject', 'image', 'use', 'svg', 'text']
      .map(tag => '<' + tag + '/>'),
    ...['class', 'clip-path', 'vector-effect', 'onclick', 'href', 'xlink:href'].map(attr => '<g ' + attr + '="x"/>'),
    '<g fill="javascript:"/>', '<path stroke="data:"/>', '<path fill="url(https://example.invalid/ink)"/>',
    '<rect width="100%"/>', '<rect width="2" height="10%"/>', '<rect width="1600" height="1000"/>',
    '<rect width=1600 height=1000/>', '<rect width="2" width="1700"/>', '<g><path></g>', '<path', '<g/>>', '<g',
  ]) {
    const result = validateThemeDef({ ...dark, customSvg })
    assert.equal(result.ok, false, customSvg)
    assert.match(result.errors.join('\n'), /customSvg/)
  }
})

test('CLI accepts a file or stdin and reports JSON, file and usage errors on stderr', t => {
  const dir = mkdtempSync(join(tmpdir(), 'claude-aurora-cli-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'copper night.json')
  writeFileSync(file, JSON.stringify(dark))
  for (const result of [cli([file]), cli(['-'], JSON.stringify(light))]) {
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /^OK: /)
    assert.equal(result.stderr, '')
  }
  for (const result of [cli(['-'], '{'), cli([join(dir, 'missing.json')]), cli([])]) {
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.ok(result.stderr.trim())
  }
})

test('validator discovers new atmosphere and preset literals and falls back when sources are absent', t => {
  const dir = mkdtempSync(join(tmpdir(), 'claude-aurora-schema-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const hooks = join(dir, 'hooks')
  mkdirSync(hooks)
  mkdirSync(join(dir, 'scripts'))
  const entry = join(dir, 'scripts', 'validate-theme.mjs')
  copyFileSync(script, entry)
  symlinkSync(fileURLToPath(new URL('../hooks/make-colors.js', import.meta.url)), join(hooks, 'make-colors.js'))
  const run = theme => cli(['--json', JSON.stringify(theme)], undefined, entry)
  assert.equal(run({ id: 'pikachu-aurora', label: 'Reserved', mode: 'dark' }).status, 1)
  const fallback = run({ id: 'night', label: 'Night', mode: 'dark', config: { atmosphere: 'apple' } })
  assert.equal(fallback.status, 0, fallback.stderr)
  writeFileSync(join(hooks, 'config.ts'), "export const ATMOSPHERE_STYLES: readonly string[] = ['new-sky']\n")
  writeFileSync(join(hooks, 'presets.ts'),
    "export const BUILTIN_PRESETS = [{ id: 'new-preset', mode: 'dark' }]\n" +
    "export const LEGACY_PRESET_MAP = { 'old-preset': 'new-preset' }\n")
  const discovered = run({ id: 'new-mod', label: 'New Mod', mode: 'dark', basePreset: 'new-preset', config: { atmosphere: 'new-sky' } })
  assert.equal(discovered.status, 0, discovered.stderr)
  for (const id of ['new-preset', 'old-preset']) assert.match(run({ id, label: 'Reserved', mode: 'dark' }).stderr, /reserved/)
})

test('standalone update-safe buddies (examples + --buddy CLI) validate SVG sandbox and reserved IDs', () => {
  for (const name of ['doubao.json', 'deepseek.json']) {
    const filePath = fileURLToPath(new URL(`../../../examples/buddies/${name}`, import.meta.url))
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'))
    assert.deepEqual(validateBuddyDef(parsed), { ok: true, errors: [], problems: [] })
    const res = cli(['--buddy', filePath])
    assert.equal(res.status, 0, res.stderr)
    assert.match(res.stdout, /^OK: /)
  }
  // Built-in companion IDs and unsafe SVG fail
  assert.equal(validateBuddyDef({ id: 'pikachu', label: 'Reserved', svg: '<circle cx="0" cy="0" r="10"/>' }).ok, false)
  assert.equal(validateBuddyDef({ id: 'bad', label: 'Bad', svg: '<script>alert(1)</script>' }).ok, false)
  const badCli = cli(['--buddy', '--json', JSON.stringify({ id: 'bongocat', svg: '<circle cx="0" cy="0" r="8"/>' })])
  assert.equal(badCli.status, 1)
  assert.match(badCli.stderr, /reserved/)
})

test('SVG whitelist sandbox rejects all unspaced/slash event handlers, CSS tokens, and px/% full-backdrop bypasses in sync with hooks/svg-sandbox.js', async () => {
  const { svgSandboxProblem: hookSandboxProblem } = await import('../hooks/svg-sandbox.js')
  const bypassPayloads = [
    '<circle cx="10"onload="alert(1)"onmouseover="alert(2)"r="20"/>',
    '<circle/onload="alert(1)"/>',
    '<circle cx="10"style="animation:x 1s forwards;transform:scale(9)"class="pb-body"clip-path="url(#x)"vector-effect="non-scaling-stroke"r="20"/>',
    '<rect width="1600px" height="1000px" fill="#ff0000"/>',
    '<rect width=100% height=100% fill="#ff0000"/>',
  ]
  const validFragment = '<g id="aura"><circle cx="1200" cy="260" r="18" fill="#38bdf8"/></g>'
  for (const payload of bypassPayloads) {
    const cliProblem = svgSandboxProblem(payload)
    const hookProblem = hookSandboxProblem(payload)
    assert.ok(cliProblem, `CLI sandbox must reject: ${payload}`)
    assert.equal(cliProblem, hookProblem, `CLI and hook sandbox diagnostics must stay in sync for: ${payload}`)
    assert.equal(validateThemeDef({ ...dark, customSvg: payload }).ok, false)
    assert.equal(validateBuddyDef({ id: 'custom-fox', label: 'Fox', svg: payload }).ok, false)
    assert.equal(validateBuddyDef({ id: 'custom-fox', label: 'Fox', svg: validFragment, tapSvg: payload }).ok, false)
  }
  assert.equal(svgSandboxProblem(validFragment), undefined)
  assert.equal(hookSandboxProblem(validFragment), undefined)
})

test('preview.html exports full CustomThemeDef payloads (roles, surfaces, sceneColors, customSvg) and revokes blob URLs', () => {
  const previewHtml = readFileSync(new URL('../../../preview.html', import.meta.url), 'utf8')
  assert.match(previewHtml, /buildExportableCustomTheme\(activeCustom\)/)
  assert.match(previewHtml, /URL\.revokeObjectURL\(url\)/)
  assert.match(previewHtml, /customDef\.roles/)
  assert.match(previewHtml, /customDef\.surfaces/)
  assert.match(previewHtml, /customDef\.sceneColors/)
  assert.match(previewHtml, /customDef\.customSvg/)
})
