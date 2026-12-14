/**
 * Pointer-captured resize drags shared by the side panel and the notebook sidebar.
 *
 * The resize cursor is applied to the whole document for the length of a drag. Setting it on the handle alone
 * lets it fall back to the default as soon as the pointer leaves the handle, even while the user is still dragging.
 */
import { acquireIframePointerLock } from './canvas/iframePointerLock.js'
import './pointerResize.css'

const CURSOR_ATTRIBUTE = 'data-sb-resize-cursor'

/**
 * Applies a resize cursor to every element of the document until the returned release runs.
 * The release restores whatever cursor was active before, so nested locks unwind in order.
 */
export function lockResizeCursor(cursor, doc = globalThis.document) {
  const root = doc?.documentElement
  if (!root) return () => {}
  const previous = root.getAttribute(CURSOR_ATTRIBUTE)
  root.setAttribute(CURSOR_ATTRIBUTE, cursor)
  let released = false
  return () => {
    if (released) return
    released = true
    if (previous == null) root.removeAttribute(CURSOR_ATTRIBUTE)
    else root.setAttribute(CURSOR_ATTRIBUTE, previous)
  }
}

/**
 * Starts a resize drag from a pointerdown event on `event.currentTarget`.
 * `onMove` receives the clientX of each move from the captured pointer. `onEnd` runs once, when the pointer is
 * released or cancelled, capture is lost, or the window blurs. Returns a stop function that ends the drag early.
 */
export function startPointerResize(event, { cursor = 'col-resize', onStart, onMove, onEnd } = {}) {
  event.preventDefault()
  const handle = event.currentTarget
  const doc = handle.ownerDocument
  const win = doc.defaultView
  const pointerId = event.pointerId
  const releaseIframeLock = acquireIframePointerLock(doc)
  const releaseCursor = lockResizeCursor(cursor, doc)
  let finished = false
  const isSameDrag = nextEvent => pointerId == null || nextEvent.pointerId == null || nextEvent.pointerId === pointerId

  function move(nextEvent) {
    if (!isSameDrag(nextEvent)) return
    onMove?.(nextEvent.clientX)
  }

  function stop(nextEvent) {
    if (nextEvent && !isSameDrag(nextEvent)) return
    if (finished) return
    finished = true
    win.removeEventListener('pointermove', move, true)
    win.removeEventListener('pointerup', stop, true)
    win.removeEventListener('pointercancel', stop, true)
    win.removeEventListener('blur', stop)
    handle.removeEventListener('lostpointercapture', stop)
    try { if (handle.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId) } catch { /* The browser may already have released a cancelled pointer. */ }
    releaseCursor()
    releaseIframeLock()
    onEnd?.()
  }

  onStart?.()
  win.addEventListener('pointermove', move, true)
  win.addEventListener('pointerup', stop, true)
  win.addEventListener('pointercancel', stop, true)
  win.addEventListener('blur', stop)
  handle.addEventListener('lostpointercapture', stop)
  try { handle.setPointerCapture?.(pointerId) } catch { /* Window tracking remains available when capture is unsupported. */ }
  return stop
}
