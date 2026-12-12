// The existing Hypercanvas embed protocol is shared by the portable viewer.
export const isFrameTheme = value => ['light', 'dark', 'system'].includes(value)

export function prototypeThemeUrl(src, override) {
  if (!src || !isFrameTheme(override)) return src
  const url = new URL(src)
  if (!url.searchParams.has('theme')) url.searchParams.set('theme', override)
  return url.href
}

// Keep the iframe alive when the toolbar theme changes. Explicit frame themes win.
export function bindNotebookFrameTheme(document, theme) {
  const update = frame => {
    if (frame.tagName !== 'IFRAME') return
    try {
      const url = new URL(frame.src, document.baseURI)
      if (url.origin !== new URL(document.baseURI).origin || !url.pathname.includes('/prototypes/')) return
      const explicit = url.searchParams.get('theme')
      frame.style.colorScheme = explicit === 'system' ? 'light dark' : isFrameTheme(explicit) ? explicit : theme
      if (!isFrameTheme(explicit)) frame.contentWindow?.postMessage({ type: 'storyboard:embed:sync-theme', theme }, url.origin)
    } catch { /* inaccessible or invalid frame */ }
  }
  const scan = () => document.querySelectorAll('iframe').forEach(update)
  const onLoad = event => update(event.target)
  scan()
  document.addEventListener('load', onLoad, true)
  const observer = new MutationObserver(records => {
    if (records.some(record => [...record.addedNodes].some(node => node.nodeType === 1 && (node.tagName === 'IFRAME' || node.querySelector?.('iframe'))))) scan()
  })
  observer.observe(document.documentElement, { childList: true, subtree: true })
  return () => { observer.disconnect(); document.removeEventListener('load', onLoad, true) }
}
