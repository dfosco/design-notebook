import { validateFrame, frameHttpUrl } from './index.js'
import { createFrameElement } from './dom.js'

/**
 * A registered synchronous resolver returns { url, dispose? }. Only the host
 * supplies sandbox policy. Never use an authored adapter name as an import.
 */
export function createExtensionFrame(document, frame, { adapters, sandbox, onStatus } = {}) {
  let resource
  let node
  let disposed = false
  let status = 'unavailable'
  const publish = next => {
    status = next
    onStatus?.(next)
  }
  function loaded() { if (!disposed) publish('ready') }
  function failed() { if (!disposed) publish('error') }
  if (validateFrame(frame).valid && frame.source.kind === 'extension' && frame.renderMode === 'iframe') {
    try {
      resource = adapters?.get(frame.source.adapter)?.(frame.source.reference)
      const src = frameHttpUrl(resource?.url, document.baseURI)
      if (src) {
        node = createFrameElement(document, frame, { src, sandbox })
        node.addEventListener('load', loaded)
        node.addEventListener('error', failed)
        status = 'loading'
      }
    } catch { status = 'error' }
  }
  node ??= createFrameElement(document, { ...frame, version: 0 })
  publish(status)
  return {
    node,
    get status() { return status },
    dispose() {
      if (disposed) return
      disposed = true
      node.removeEventListener('load', loaded)
      node.removeEventListener('error', failed)
      node.remove()
      try { resource?.dispose?.() } finally { publish('disposed') }
    },
  }
}
