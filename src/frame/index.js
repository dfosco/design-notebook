/** Design Notebook's browser-safe Frame v1 semantic validator. */
export const FRAME_VERSION = 1
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value))
const string = value => typeof value === 'string' && value.trim().length > 0
const oneOf = (value, values) => values.includes(value)
const optional = (value, test) => value === undefined || test(value)
function serializable(value, seen = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value)
  if ((!record(value) && !Array.isArray(value)) || seen.has(value)) return false
  seen.add(value)
  const valid = Object.values(value).every(child => serializable(child, seen))
  seen.delete(value)
  return valid
}
export function frameHttpUrl(value, base) {
  if (!string(value) || /[\s\\]/.test(value)) return null
  try {
    const url = new URL(value, base)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null
  } catch { return null }
}
export function validateFrame(frame) {
  const fail = message => ({ valid: false, diagnostics: [{ code: 'invalid-frame', message }] })
  if (!record(frame) || !serializable(frame)) return fail('Frame must contain only JSON data.')
  if (frame.version !== FRAME_VERSION) return fail('Unsupported Frame version.')
  if (!string(frame.title) || !oneOf(frame.renderMode, ['iframe', 'html', 'react']) || !record(frame.source)) return fail('Frame requires title, renderMode and source.')
  const s = frame.source
  switch (s.kind) {
    case 'url':
      if (frame.renderMode !== 'iframe' || !/^https?:\/\//.test(s.url || '') || !frameHttpUrl(s.url) || !optional(s.provider, x => oneOf(x, ['generic', 'figma', 'codepen']))) return fail('Invalid external Frame source.')
      break
    case 'artifact':
      if (!string(s.artifactId) || !oneOf(s.artifactKind, ['prototype', 'site', 'document', 'component']) || !optional(s.viewId, string)) return fail('Invalid artifact Frame source.')
      break
    case 'story':
      if (!string(s.storyId) || !optional(s.exportName, string) || !optional(s.collection, x => typeof x === 'boolean')) return fail('Invalid story Frame source.')
      break
    case 'markup':
      if (frame.renderMode !== 'html' || typeof s.html !== 'string') return fail('Invalid markup Frame source.')
      break
    case 'react':
      if (frame.renderMode !== 'react' || !string(s.viewId) || !optional(s.props, record)) return fail('Invalid registered React Frame source.')
      break
    case 'extension':
      if (!string(s.adapter) || !string(s.reference)) return fail('Invalid extension Frame source.')
      break
    default: return fail('Unknown Frame source kind.')
  }
  if (!optional(frame.viewport, v => record(v) && ['width', 'height'].every(k => optional(v[k], x => Number.isFinite(x) && x > 0)) && optional(v.fit, x => oneOf(x, ['contain', 'cover', 'stretch', 'intrinsic'])))) return fail('Invalid Frame viewport.')
  if (!optional(frame.appearance, a => record(a) && optional(a.theme, string))) return fail('Invalid Frame appearance.')
  if (!optional(frame.fallback, f => record(f) && f.type === 'text' && typeof f.text === 'string')) return fail('Invalid Frame fallback.')
  return { valid: true, diagnostics: [] }
}
export function normalizeFrame(frame) {
  const result = validateFrame(frame)
  return result.valid ? { ...result, frame: JSON.parse(JSON.stringify(frame)) } : { ...result, frame: null }
}
export function resolveExternalFrame(source) {
  if (source?.kind !== 'url') return null
  const href = frameHttpUrl(source.url)
  if (!href) return null
  const url = new URL(href)
  if (source.provider === 'figma') {
    if (url.protocol !== 'https:' || !['figma.com', 'www.figma.com'].includes(url.hostname) || url.port || !/^\/(design|board|proto|file)\/[a-z\d]+(?:\/|$)/i.test(url.pathname)) return null
    url.hostname = 'embed.figma.com'
    url.searchParams.delete('t')
    url.searchParams.set('embed-host', 'share')
  } else if (source.provider === 'codepen') {
    if (url.protocol !== 'https:' || url.host !== 'codepen.io' || !/^\/[^/]+\/(pen|full|details|embed)\/[a-z\d]+\/?$/i.test(url.pathname)) return null
    url.pathname = url.pathname.replace(/\/(pen|full|details)\//, '/embed/')
    url.searchParams.set('default-tab', 'result')
  }
  return url.href
}
