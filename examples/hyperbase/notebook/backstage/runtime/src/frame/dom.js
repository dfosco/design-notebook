import { frameHttpUrl, resolveExternalFrame, validateFrame } from './index.js'

const tags = new Set('p div span section article header footer h1 h2 h3 h4 h5 h6 strong em b i u s small mark pre code blockquote ul ol li dl dt dd table thead tbody tr th td hr br a'.split(' '))
const discard = new Set('script style iframe object embed svg math template form input button link meta base video audio'.split(' '))

/** Rebuild inert content; never attach parsed nodes or arbitrary attributes. */
export function inertMarkup(document, html) {
  const result = document.createDocumentFragment()
  const Parser = document.defaultView?.DOMParser ?? globalThis.DOMParser
  if (!Parser) { result.append(document.createTextNode(html)); return result }
  const parsed = new Parser().parseFromString(html, 'text/html')
  function append(parent, node) {
    if (node.nodeType === 3) { parent.append(document.createTextNode(node.textContent)); return }
    if (node.nodeType !== 1) return
    const name = node.localName.toLowerCase()
    if (discard.has(name)) return
    const target = tags.has(name) ? document.createElement(name) : parent
    if (name === 'a') {
      const href = frameHttpUrl(node.getAttribute('href'), document.baseURI)
      if (href) { target.href = href; target.target = '_blank'; target.rel = 'noopener noreferrer' }
    }
    for (const child of node.childNodes) append(target, child)
    if (target !== parent) parent.append(target)
  }
  for (const child of parsed.body.childNodes) append(result, child)
  return result
}
export function createFrameElement(document, frame, options = {}) {
  const fallback = () => {
    const node = document.createElement('div')
    node.className = 'canvas-scene__fallback'
    node.setAttribute('role', 'status')
    node.textContent = frame?.fallback?.text || options.unavailable || 'Frame source is unavailable.'
    return node
  }
  if (!validateFrame(frame).valid) return fallback()
  if (frame.renderMode === 'html' && frame.source.kind === 'markup') {
    const element = document.createElement('div')
    element.setAttribute('aria-label', frame.title)
    element.append(inertMarkup(document, frame.source.html))
    return element
  }
  if (frame.renderMode !== 'iframe') return fallback()
  const src = frameHttpUrl(options.src ?? resolveExternalFrame(frame.source), document.baseURI)
  if (!src) return fallback()
  const iframe = document.createElement('iframe')
  iframe.src = src
  iframe.title = frame.title
  iframe.loading = 'lazy'
  iframe.referrerPolicy = 'no-referrer'
  iframe.className = options.className || 'canvas-scene__frame'
  // Only runtime policy can grant same-origin capability, not authored props.
  iframe.setAttribute('sandbox', options.sandbox ?? 'allow-scripts allow-forms allow-popups')
  return iframe
}
