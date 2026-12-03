// Strict whitelist SVG fragment parser for Claude Desktop's Backdrop sandbox (zero imports).

const SVG_TAGS = new Set([
  'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line', 'defs', 'linearGradient', 'radialGradient', 'stop',
])

const SVG_ATTRS = new Set([
  'id', 'transform', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'fx', 'fy', 'r', 'rx', 'ry', 'fr',
  'width', 'height', 'd', 'points', 'pathLength', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width',
  'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
  'opacity', 'color', 'shape-rendering', 'gradientUnits', 'gradientTransform', 'spreadMethod', 'offset', 'stop-color', 'stop-opacity',
])

/**
 * @param {unknown} raw
 * @returns {string | undefined}
 */
export function svgSandboxProblem(raw) {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 16384) {
    return 'expected a static SVG fragment of 1 to 16384 characters'
  }
  const svg = raw.trim()
  const tag = /\s*<(\/?)([a-zA-Z][\w-]*)([^<>]*?)(\/?)>/gy
  const attr = /\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gy
  /** @type {string[]} */
  const stack = []
  let cursor = 0
  while (cursor < svg.length) {
    const token = tag.exec(svg)
    if (!token) return `malformed markup at character ${cursor} (expected a balanced tag)`
    cursor = tag.lastIndex
    const [, closing, name, attrs, selfClosing] = token
    if (!name || !SVG_TAGS.has(name)) return `disallowed tag <${name ?? ''}>`
    if (closing) {
      if ((attrs && attrs.trim()) || selfClosing || stack.pop() !== name) return `unmatched closing tag </${name}>`
      continue
    }
    const seen = new Set()
    /** @type {{ width?: number; height?: number }} */
    const sizes = {}
    attr.lastIndex = 0
    const attributes = (attrs ?? '').trimEnd()
    while (attr.lastIndex < attributes.length) {
      const pair = attr.exec(attributes)
      if (!pair) return `malformed or unquoted attribute on <${name}>`
      const key = pair[1]
      const value = pair[2] ?? pair[3] ?? ''
      if (!key || !SVG_ATTRS.has(key) || seen.has(key)) return `disallowed or duplicate attribute ${key ?? ''} on <${name}>`
      seen.add(key)
      if (!/^[\w\s.,#%()+-]*$/.test(value) || (/url\s*\(/i.test(value) && !/^url\(\s*#[\w-]+\s*\)$/i.test(value))) {
        return `unsafe value for ${key}`
      }
      if (key === 'width' || key === 'height') {
        const size = /^\s*(\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(?:px)?\s*$/i.exec(value)
        if (!size || !Number.isFinite(Number(size[1]))) return `${key} needs an absolute size in pixels`
        sizes[key] = Number(size[1])
      }
    }
    if ((sizes.width ?? 0) >= 1600 && (sizes.height ?? 0) >= 1000) {
      return 'full-size element covers the 1600x1000 backdrop'
    }
    if (!selfClosing) stack.push(name)
  }
  if (stack.length > 0) return `unclosed tag <${stack.pop()}>`
  return undefined
}
