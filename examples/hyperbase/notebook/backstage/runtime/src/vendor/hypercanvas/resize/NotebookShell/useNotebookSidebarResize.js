import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { startPointerResize } from '../pointerResize.js'
import {
  clampNotebookSidebarWidth,
  NOTEBOOK_SIDEBAR_KEY_STEP,
  NOTEBOOK_SIDEBAR_MAX_WIDTH,
  NOTEBOOK_SIDEBAR_MIN_WIDTH,
  readSavedNotebookSidebarWidth,
  saveNotebookSidebarWidth,
} from './notebookSidebarWidth.js'

/**
 * Drag or arrow-key resize for the Notebook sidebar, mirroring the side panel's resize.
 * With `publish`, the width is written to --sb--notebook-sidebar-user-width on the document so canvas chrome follows.
 * With `persist`, the width is saved when a drag ends or a key step is taken.
 */
export function useNotebookSidebarResize({ initialWidth = readSavedNotebookSidebarWidth, publish = true, persist = true, storageKey } = {}) {
  const [widthState, setWidthState] = useState(() => ({
    storageKey,
    width: storageKey ? readSavedNotebookSidebarWidth(undefined, storageKey) : typeof initialWidth === 'function' ? initialWidth() : initialWidth,
  }))
  const [dragging, setDragging] = useState(false)
  const dragCleanup = useRef(null)
  let { width } = widthState
  if (widthState.storageKey !== storageKey) {
    if (storageKey) width = readSavedNotebookSidebarWidth(undefined, storageKey)
    setWidthState({ storageKey, width })
  }

  useLayoutEffect(() => () => dragCleanup.current?.(), [storageKey])

  useEffect(() => {
    if (publish) document.documentElement.style.setProperty('--sb--notebook-sidebar-user-width', `${width}px`)
  }, [width, publish])

  function onPointerDown(event) {
    if (event.button != null && event.button !== 0) return
    dragCleanup.current?.()
    const origin = width
    const start = event.clientX
    let latest = origin
    dragCleanup.current = startPointerResize(event, {
      cursor: 'col-resize',
      onStart: () => setDragging(true),
      onMove: clientX => {
        latest = clampNotebookSidebarWidth(origin + clientX - start)
        setWidthState({ storageKey, width: latest })
      },
      onEnd: () => {
        dragCleanup.current = null
        setDragging(false)
        if (persist) saveNotebookSidebarWidth(latest, undefined, storageKey)
      },
    })
  }

  function onKeyDown(event) {
    const delta = event.key === 'ArrowRight' ? NOTEBOOK_SIDEBAR_KEY_STEP : event.key === 'ArrowLeft' ? -NOTEBOOK_SIDEBAR_KEY_STEP : 0
    if (!delta) return
    event.preventDefault()
    const next = clampNotebookSidebarWidth(width + delta)
    setWidthState({ storageKey, width: next })
    if (persist) saveNotebookSidebarWidth(next, undefined, storageKey)
  }

  return {
    width,
    dragging,
    handleProps: {
      onPointerDown,
      onKeyDown,
      'aria-valuenow': width,
      'aria-valuemin': NOTEBOOK_SIDEBAR_MIN_WIDTH,
      'aria-valuemax': NOTEBOOK_SIDEBAR_MAX_WIDTH,
    },
  }
}
