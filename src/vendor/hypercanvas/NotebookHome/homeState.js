export const homeDraftKey = notebookId => `hypercanvas:notebook:${notebookId}:home-prompt`
export function readHomeDraft(notebookId) {
  try {
    const value = JSON.parse(localStorage.getItem(homeDraftKey(notebookId)) || '{}')
    const descriptor = value.descriptor?.notebookId === notebookId && typeof value.descriptor?.item?.id === 'string' && typeof value.descriptor?.item?.instruction === 'string' && value.descriptor.item.instruction.trim().length > 0 && value.descriptor.item.instruction.length <= 8000 && typeof value.descriptor?.batchId === 'string' ? value.descriptor : null
    return { instruction: descriptor?.item.instruction || (typeof value.instruction === 'string' ? value.instruction.slice(0, 8000) : ''), descriptor }
  } catch { return { instruction: '', descriptor: null } }
}
export function homePath(base = '/') { return `${String(base).replace(/\/+$/, '')}/notebook/home` }
export function pageHref(page, base = '/') {
  const prefix = String(base).replace(/\/+$/, '')
  const route = page?.route
  if (typeof route !== 'string' || !route.startsWith('/') || route.startsWith('//') || route.includes('\\') || Array.from(route).some(character => character.charCodeAt(0) < 32)) return null
  const url = new URL(route, 'https://notebook.invalid')
  if (url.origin !== 'https://notebook.invalid') return null
  if (page.diagnostics?.some(item => item.code === 'PAGE_ROUTE_CONFLICT')) url.searchParams.set('_notebookPage', page.id)
  const pathname = prefix && url.pathname !== prefix && !url.pathname.startsWith(prefix + '/') ? prefix + url.pathname : url.pathname
  return pathname + url.search + url.hash
}
export function visiblePages(pages, { search = '', type = '', recentId } = {}) {
  const query = search.trim().toLocaleLowerCase()
  return pages.filter(page => (!type || page.type === type) && (!query || `${page.title || ''} ${page.id || ''} ${page.path || ''}`.toLocaleLowerCase().includes(query))).sort((a, b) => (b.id === recentId ? 1 : 0) - (a.id === recentId ? 1 : 0) || String(a.title || a.id).localeCompare(String(b.title || b.id)))
}

const TYPE_ROOTS = { doc: 'docs', canvas: 'canvases', prototype: 'prototypes', component: 'components', site: 'sites' }
const ARTIFACT_SEGMENT = /(?:\.prototype|\.canvas(?:\.jsonl)?|\.component|\.doc(?:\.mdx)?|\.site)$/i

function normalizeFolder(value) {
  return String(value || '').replaceAll('\\', '/').replace(/^\/+|\/+$/g, '').split('/').filter(part => part && part !== '.').join('/')
}

function pageParentPath(page) {
  if (typeof page.parentPath === 'string') return normalizeFolder(page.parentPath)
  if (typeof page.folder === 'string') return normalizeFolder(page.folder)
  const source = typeof page.folderPath === 'string' ? page.folderPath : page.path
  if (typeof source !== 'string') return ''
  const parts = source.replaceAll('\\', '/').replace(/^\.\//, '').split('/').filter(Boolean)
  const artifactIndex = parts.findIndex(part => ARTIFACT_SEGMENT.test(part))
  const parent = artifactIndex >= 0 ? parts.slice(0, artifactIndex) : parts.slice(0, -1)
  if (parent[0] === TYPE_ROOTS[page.type]) parent.shift()
  return normalizeFolder(parent.join('/'))
}

export function groupHomePages(pages) {
  const groups = new Map()
  for (const page of pages) {
    const path = pageParentPath(page)
    if (!groups.has(path)) groups.set(path, { path, name: path.split('/').filter(Boolean).at(-1) || '', pages: [] })
    groups.get(path).pages.push(page)
  }
  return [...groups.values()].sort((a, b) => a.path.localeCompare(b.path, undefined, { sensitivity: 'base' }))
}

/** Keep the combined snapshot below Core's 24k context limit, not just each field. */
export function boundHomeContext(context, pages) {
  const text = (value, limit) => String(value || '').slice(0, limit)
  const value = {
    notebookId: context.notebookId, page: null,
    route: text(context.route, 1000), url: text(context.url, 2000),
    openAgentTabs: (context.openAgentTabs || []).slice(0, 10).map(tab => ({ id: text(tab.id, 100), title: text(tab.title, 200), selected: !!tab.selected })),
    recentPages: (context.recentPages || []).slice(0, 3).map(page => ({ id: text(page.id, 200), title: text(page.title, 200), route: text(page.route, 300) })),
    viewport: context.viewport,
    artifacts: pages.slice(0, 20).map(page => ({ id: text(page.id, 200), type: text(page.type, 40), title: text(page.title, 200), route: text(page.route, 300) })),
  }
  while (value.artifacts.length && JSON.stringify(value).length > 20_000) value.artifacts.pop()
  return value
}
