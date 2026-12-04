import { expect, test } from 'claude-code/testing'

import { COLOR_PROBLEMS, LOOK, UNPAINTABLE } from '../hooks/look.js'
import { burstSparks } from '../hooks/scene/sparks.js'

const BACKDROP = {
  plugin: 'aurora-studio',
  component: 'Backdrop',
  requestId: 'bg',
  surface: 'desktop',
  viewport: { columns: 100, rows: 30 },
  props: { scene: 'aurora-studio', plugin: 'aurora-studio', glass: false },
} as any

// Default Apple Liquid Glass shifts its targeted composer & task glow to amber (#f5c851) when waiting.
const WAITING_MARKER = '#f5c851'

async function mountScene($: any, on: any) {
  on('turn.start', ($: unknown, e: { turnId: string }) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  const ui = await $.ui.mount(BACKDROP)
  return {
    svg: async () => ((await ui.find({ type: 'Svg' })) as any).props.source as string,
    start: (turnId: string) => $.turn.start({ turnId, prompt: 'hi' } as any),
    end: (turnId: string) =>
      $.turn.complete({ turnId, answer: 'ok', durationMs: 5, isAborted: false, usage: null } as any),
  }
}

async function bothScenes($: any, on: any): Promise<[string, string]> {
  const scene = await mountScene($, on)
  const working = await scene.svg()
  await scene.start('t1')
  await scene.end('t1')
  return [working, await scene.svg()]
}

function blocks(css: string): [string, string][] {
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
  for (const [prelude, body] of blocks(css)) {
    if (prelude.startsWith('@keyframes') || prelude.startsWith(REDUCED)) continue
    if (prelude.startsWith('@')) animatedClasses(body).forEach(c => found.add(c))
    else if (/animation(-name)?\s*:/.test(body)) classesIn(prelude).forEach(c => found.add(c))
  }
  return found
}

function stilledClasses(svg: string): Set<string> {
  const media = blocks(styleOf(svg)).filter(([prelude]) => prelude.startsWith(REDUCED))
  expect(media.length).toBe(1)
  return new Set(blocks(media[0]![1]).flatMap(([prelude]) => classesIn(prelude)))
}

type Tag = { name: string; classes: string[]; attrs: string; ancestors: string[] }

function tags(svg: string): Tag[] {
  const body = svg.replace(/<style>[\s\S]*?<\/style>/, '')
  const out: Tag[] = []
  const stack: string[][] = []
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, name, attrs, selfClosing] = m
    if (closing) {
      stack.pop()
      continue
    }
    const classes = /class="([^"]+)"/.exec(attrs!)?.[1]!.split(/\s+/) ?? []
    out.push({ name: name!, classes, attrs: attrs!, ancestors: stack.flat() })
    if (!selfClosing) stack.push(classes)
  }
  return out
}

function fullSize(attrs: string): boolean {
  const size = (key: string) => /^(\d+(\.\d+)?)(%?)$/.exec(new RegExp(`\\b${key}="([^"]+)"`).exec(attrs)?.[1] ?? '')
  const [w, h] = [size('width'), size('height')]
  if (w?.[3] === '%' || h?.[3] === '%') return true
  return w !== null && h !== null && Number(w[1]) >= 1600 && Number(h[1]) >= 1000
}

test('palette has zero contrast or schema problems', () => {
  expect(UNPAINTABLE).toBe(undefined)
  expect(COLOR_PROBLEMS).toEqual([])
  expect(LOOK.overrideColorScheme).toBe('dark')
})

test('session start sets the dark look with aurora-studio scene', async ($, on) => {
  let sent: any
  on('theme.set', (_$: unknown, e: any) => {
    sent = e
    return { value: { isDrawn: true } as any }
  })
  on('session.start', () => ({ cwd: '/work' }))
  await $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
  expect(sent.backdrop.scene).toBe('aurora-studio')
  expect(sent.overrideColorScheme).toBe('dark')
})

test('backdrop draws working and waiting scenes under 128KB without scripts', async ($, on) => {
  const [working, waiting] = await bothScenes($, on)
  expect(working.length < 131072).toBe(true)
  expect(waiting.length < 131072).toBe(true)
  expect(working).toContain('preserveAspectRatio="xMidYMid slice"')
  expect(working).not.toContain('<script')
  expect(working).not.toContain(WAITING_MARKER)
  expect(waiting).toContain(WAITING_MARKER)
  expect(working).toContain('class="cmp-top"')
  expect(working).not.toContain('class="tsk-sweep"')
  expect(waiting).toContain('class="tsk-sweep"')
  expect(working).not.toContain('class="b-top"')
})

test('AskUserQuestion mid-turn switches to waiting until answered', async ($, on) => {
  let during = ''
  let readSvg: () => Promise<string> = async () => ''
  on('tool.call', async () => {
    during = await readSvg()
    return { result: { answers: {} } }
  })
  const scene = await mountScene($, on)
  readSvg = scene.svg
  await scene.start('t1')
  await $.tool.call({ tool: 'AskUserQuestion', questions: [] } as any)
  expect(during).toContain(WAITING_MARKER)
  expect(await scene.svg()).not.toContain(WAITING_MARKER)
})

test('burst sparks are deterministic per seed and distinct across seeds', () => {
  expect(burstSparks(25).svg).toBe(burstSparks(25).svg)
  expect(burstSparks(25).css).toBe(burstSparks(25).css)
  expect(burstSparks(25).css).not.toBe(burstSparks(26).css)
})

test('no full-size element is animated or inside an animated parent', async ($, on) => {
  for (const scene of await bothScenes($, on)) {
    const animated = animatedClasses(styleOf(scene))
    const full = tags(scene).filter(t => fullSize(t.attrs))
    expect(full.length > 0).toBe(true)
    for (const t of full) {
      expect(t.classes).toEqual([])
      expect(t.ancestors.filter(c => animated.has(c))).toEqual([])
    }
  }
})

test('reduced-motion stills every animated class and stylesheet avoids banned CSS tokens', async ($, on) => {
  const staticTransforms = (css: string): string[] =>
    blocks(css).flatMap(([prelude, body]) =>
      prelude.startsWith('@keyframes')
        ? []
        : prelude.startsWith('@')
          ? staticTransforms(body)
          : /(^|[;\s])transform\s*:/.test(body)
            ? [prelude]
            : []
    )

  for (const scene of await bothScenes($, on)) {
    const css = styleOf(scene)
    const stilled = stilledClasses(scene)
    const elements = tags(scene)
    const animated = animatedClasses(css)
    expect(animated.size > 0).toBe(true)
    for (const cls of animated) {
      const covered =
        stilled.has(cls) || elements.filter(t => t.classes.includes(cls)).every(t => t.classes.some(c => stilled.has(c)))
      expect([cls, covered]).toEqual([cls, true])
    }

    expect(css.match(/@media/g)?.length).toBe(1)
    for (const banned of [
      'forwards',
      'backwards',
      'cubic-bezier',
      'vector-effect',
      'clip-path',
      'animation-fill-mode',
      'animation-name',
      'animation-iteration-count',
      'animation-timing-function',
    ]) {
      expect([banned, css.includes(banned)]).toEqual([banned, false])
    }
    expect(/\breverse\b/.test(css)).toBe(false)
    expect(scene).not.toContain('clipPath')
    expect(staticTransforms(css)).toEqual([])
  }
})
