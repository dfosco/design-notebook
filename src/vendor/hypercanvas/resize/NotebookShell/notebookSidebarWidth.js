/**
 * Notebook sidebar width. The sidebar starts at the historical 248px and can be dragged between the min and max.
 * The chosen width is persisted in localStorage and published as --sb--notebook-sidebar-user-width, which feeds
 * --sb--notebook-sidebar-width so canvas chrome follows the sidebar edge.
 */
export const NOTEBOOK_SIDEBAR_DEFAULT_WIDTH = 248
export const NOTEBOOK_SIDEBAR_MIN_WIDTH = 200
export const NOTEBOOK_SIDEBAR_MAX_WIDTH = 420
export const NOTEBOOK_SIDEBAR_KEY_STEP = 20
export const NOTEBOOK_SIDEBAR_WIDTH_KEY = 'sb-notebook-sidebar-width'

export function clampNotebookSidebarWidth(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return NOTEBOOK_SIDEBAR_DEFAULT_WIDTH
  return Math.round(Math.min(NOTEBOOK_SIDEBAR_MAX_WIDTH, Math.max(NOTEBOOK_SIDEBAR_MIN_WIDTH, number)))
}

export function readSavedNotebookSidebarWidth(storage = globalThis.localStorage, key = NOTEBOOK_SIDEBAR_WIDTH_KEY) {
  try {
    const raw = storage?.getItem(key) ?? storage?.getItem(NOTEBOOK_SIDEBAR_WIDTH_KEY)
    if (raw == null || raw.trim() === '') return NOTEBOOK_SIDEBAR_DEFAULT_WIDTH
    return clampNotebookSidebarWidth(raw)
  } catch {
    return NOTEBOOK_SIDEBAR_DEFAULT_WIDTH
  }
}

export function saveNotebookSidebarWidth(width, storage = globalThis.localStorage, key = NOTEBOOK_SIDEBAR_WIDTH_KEY) {
  try {
    storage?.setItem(key, String(clampNotebookSidebarWidth(width)))
  } catch {
    /* Storage can be unavailable in embedded or private contexts; the width still applies for this session. */
  }
}
