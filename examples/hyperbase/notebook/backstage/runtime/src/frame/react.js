import React, { useEffect, useRef } from 'react'
import { frameHttpUrl, resolveExternalFrame, validateFrame } from './index.js'
import { inertMarkup } from './dom.js'
const h = React.createElement
function Markup({ html, title }) {
  const ref = useRef(null)
  const attach = React.useCallback(node => { ref.current = node }, [])
  useEffect(() => {
    const node = ref.current
    node.replaceChildren(inertMarkup(node.ownerDocument, html))
    return () => node.replaceChildren()
  }, [html])
  return React.createElement('div', { ref: attach, 'aria-label': title })
}
/** Portable Frame surface: only the host can supply resolved URLs, renderers and policy. */
export function Frame({ frame, src, children, renderIframe, iframeProps = {} }) {
  const unavailable = () => h('div', { role: 'status', className: 'canvas-scene__fallback' }, frame?.fallback?.text || 'Frame source is unavailable.')
  if (!validateFrame(frame).valid) return unavailable()
  if (frame.renderMode === 'html' && frame.source.kind === 'markup') return h(Markup, { html: frame.source.html, title: frame.title })
  if (frame.renderMode === 'react') return children ?? unavailable()
  if (frame.renderMode !== 'iframe') return unavailable()
  const url = frameHttpUrl(src ?? resolveExternalFrame(frame.source), globalThis.document?.baseURI)
  if (!url) return unavailable()
  if (renderIframe) return renderIframe(url, frame)
  return h('iframe', { loading: 'lazy', referrerPolicy: 'no-referrer', sandbox: 'allow-scripts allow-forms allow-popups', ...iframeProps, src: url, title: frame.title })
}
