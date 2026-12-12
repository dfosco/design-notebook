// Same-origin content measurement. Do not query arbitrary remote frames.
const MIN_HEIGHT = 160
const MAX_HEIGHT = 2400
const bounded = value => Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, Math.ceil(value)))

export function observeFrameHeight(frame, onHeight) {
  let detach = () => {}
  let disposed = false
  const connect = () => {
    detach()
    if (disposed) return
    try {
      if (new URL(frame.src, frame.ownerDocument.baseURI).origin !== new URL(frame.ownerDocument.baseURI).origin) return
      const doc = frame.contentDocument
      const win = frame.contentWindow
      if (!doc?.body || !win || doc.URL === 'about:blank') return
      let raf = 0
      let previous = 0
      const measure = () => {
        raf = 0
        if (disposed || !frame.isConnected || frame.contentDocument !== doc) return
        try {
          const body = doc.body
          const scrollY = win.scrollY || 0
          let height = Math.max(body.getBoundingClientRect().bottom + scrollY, ...Array.from(body.children, node => node.getBoundingClientRect().bottom + scrollY))
          // Include nested scrolling content of viewport-height applications.
          for (const element of Array.from(body.querySelectorAll('*')).slice(0, 2500)) {
            if (element.clientHeight <= 0 || element.scrollHeight <= element.clientHeight + 2) continue
            const style = win.getComputedStyle(element)
            if (!['auto', 'scroll'].includes(style.overflowY) || style.position === 'fixed') continue
            const rect = element.getBoundingClientRect()
            if (rect.width > 0 && rect.top >= -1) height = Math.max(height, rect.top + scrollY + element.scrollHeight)
          }
          if (!Number.isFinite(height) || height <= 0) return
          const next = bounded(height)
          if (Math.abs(next - previous) > 2) { previous = next; onHeight(next) }
        } catch { /* cross-origin navigation keeps the last useful size */ }
      }
      const schedule = () => { if (!raf) raf = requestAnimationFrame(measure) }
      const resize = new ResizeObserver(schedule)
      resize.observe(doc.body)
      for (const child of doc.body.children) resize.observe(child)
      const mutation = new MutationObserver(schedule)
      mutation.observe(doc.body, { childList: true, subtree: true, attributes: true, characterData: true })
      win.addEventListener('resize', schedule)
      doc.addEventListener('load', schedule, true)
      schedule()
      detach = () => { cancelAnimationFrame(raf); resize.disconnect(); mutation.disconnect(); win.removeEventListener('resize', schedule); doc.removeEventListener('load', schedule, true) }
    } catch { /* cross-origin or sandboxed: keep fallback */ }
  }
  frame.addEventListener('load', connect)
  connect()
  return () => { disposed = true; frame.removeEventListener('load', connect); detach() }
}
