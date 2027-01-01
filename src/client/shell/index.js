import { useRenderer } from './renderer.js'
export { RendererProvider } from './renderer.js'
export { selectRenderer } from './contract.mjs'
import { bindNotebookFrameTheme } from '../../core/runtime/frame-theme.js'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { materializeCanvas } from '../../canvas-renderer/index.js'
import { InteractiveCanvas } from '../../vendor/tiny-canvas/interactive.js'
import { StoryContext } from './story-preview.js'
import { ComponentPage } from './component-page.js'
import { Menu } from '@base-ui/react/menu'
import { Document } from '../docs/index.js'
import { SiteView } from '../sites/index.js'
import { normalizeRouteBase, parseArtifactPath } from '../../core/runtime/notebook-routes.js'
import { artifactForSelection, artifactViews, selectionHref } from './model.js'
import { NotebookCanvasHeading, NotebookCanvasToolbar, NotebookChrome } from '../../vendor/hypercanvas/NotebookShell/NotebookChrome.jsx'
import '../../vendor/tiny-canvas/upstream/tiny-canvas.css'
import '../../vendor/tiny-canvas/style.css'
import { NotebookHomePresentation } from '../../vendor/hypercanvas/NotebookHome/NotebookHomePresentation.jsx'
import './style.css'

const EMPTY = Object.freeze([])

function currentUrl(fallback) {
  if (typeof globalThis.location?.href === 'string') return globalThis.location.href
  return typeof fallback === 'string' && fallback ? fallback : '/'
}

function parseShellRoute(value, artifacts, routeBase) {
  let parsed
  try {
    parsed = parseArtifactPath(value, { artifacts, base: routeBase })
  } catch (error) {
    return { selection: null, status: 'invalid', diagnostics: [{ code: 'INVALID_ARTIFACT_ROUTE', message: error.message }] }
  }
  if (parsed.status === 'matched') {
    return {
      selection: { artifactId: parsed.artifact.id, ...(parsed.view ? { viewId: parsed.view.id } : {}), ...(parsed.flowId ? { flowId: parsed.flowId } : {}) },
      status: parsed.status,
      diagnostics: parsed.diagnostics ?? [],
      canonicalPath: withViewFlags(parsed.canonicalPath, value),
      legacy: parsed.legacy === true,
    }

  }

  if (parsed.status === 'not-found') {
    const url = new URL(value, 'https://design-notebook.invalid')
    const root = normalizeRouteBase(routeBase).replace(/\/+$/, '') || '/'
    const path = url.pathname.replace(/\/+$/, '') || '/'
    if (path === root && !url.searchParams.has('artifact') && !url.searchParams.has('view')) {
      return { selection: null, status: 'home', diagnostics: parsed.diagnostics ?? [] }
    }
  }
  return { selection: null, status: parsed.status, diagnostics: parsed.diagnostics ?? [] }
}

function withViewFlags(path, source) {
  const origin = 'https://design-notebook.invalid'
  const url = new URL(path, origin)
  const flags = new URL(source, origin).searchParams
  for (const key of ['hideUI', 'removeUI', 'showTools']) {
    if (flags.has(key)) url.searchParams.set(key, flags.get(key))
  }
  return `${url.pathname}${url.search}${url.hash}`
}

function RouteIssue({ route }) {
  if (!route || ['matched', 'home'].includes(route.status)) return null
  const label = route.status === 'not-found' ? 'Notebook route was not found.' : `Notebook route is ${route.status}.`
  return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status', 'data-route-status': route.status },
    React.createElement('h2', null, label),
    route.diagnostics?.length ? diagnosticList(route.diagnostics) : React.createElement('p', null, 'Check the artifact ID, view ID, and notebook base path.'),
  )
}

function NotebookHome({ graph, sidebarEntries = EMPTY, makeHref, navigate }) {
  const visibleIds = new Set()
  function collect(entries) {
    for (const entry of entries) {
      if (entry.type === 'group') collect(entry.children)
      else if (entry.artifact) visibleIds.add(entry.artifact.id)
    }
  }
  collect(sidebarEntries)
  const pages = (graph?.artifacts ?? EMPTY).filter(artifact => visibleIds.has(artifact.id)).map(artifact => ({
    ...artifact,
    type: artifact.kind,
    description: artifact.metadata?.description,
    author: artifact.metadata?.author,
  }))
  return React.createElement(NotebookHomePresentation, {
    as: 'section',
    hero: false,
    catalog: { title: graph?.title, pages, loading: !graph },
    hrefFor: page => makeHref({ artifactId: page.id }),
    openPage: (event, href, page) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      navigate({ artifactId: page.id })
    },
  })
}

function diagnosticList(items) {
  return React.createElement('ul', { className: 'notebook-shell__diagnostics' }, items.map((item, index) => React.createElement('li', {
    key: `${item?.code ?? 'diagnostic'}-${item?.path ?? ''}-${index}`,
    'data-diagnostic-code': item?.code ?? '',
  }, `${item?.path ? `${item.path}: ` : ''}${item?.message ?? item?.code ?? 'Notebook diagnostic'}`)))
}

function AsyncPayload({ artifact, loader, children, missingMessage }) {
  const [state, setState] = useState({ key: '', artifact: null, loader: null, status: 'loading', value: null, error: null })
  const key = artifact?.id ?? ''
  useEffect(() => {
    let active = true
    if (!artifact) {
      setState({ key, artifact, loader, status: 'empty', value: null, error: null })
      return () => { active = false }
    }
    if (typeof loader !== 'function') {
      setState({ key, artifact, loader, status: 'unavailable', value: null, error: new Error(missingMessage) })
      return () => { active = false }
    }
    setState({ key, artifact, loader, status: 'loading', value: null, error: null })
    Promise.resolve().then(() => loader(artifact)).then(value => {
      if (active) setState({ key, artifact, loader, status: value == null ? 'unavailable' : 'ready', value, error: null })
    }, error => {
      if (active) setState({ key, artifact, loader, status: 'error', value: null, error })
    })
    return () => { active = false }
  }, [artifact, key, loader, missingMessage])

  if (state.key !== key || state.artifact !== artifact || state.loader !== loader || state.status === 'loading') return React.createElement('div', { className: 'notebook-shell__empty', role: 'status' }, 'Loading artifact…')
  if (state.status !== 'ready') return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' },
    React.createElement('h2', null, state.status === 'error' ? 'Artifact could not be loaded' : 'Artifact content is unavailable'),
    React.createElement('p', null, state.error?.message ?? missingMessage),
    artifact?.diagnostics?.length ? diagnosticList(artifact.diagnostics) : null,
  )
  return children(state.value)
}

function normalizeHttpUrl(value, baseUrl) {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value, baseUrl)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

function resolverForShell({ resolveArtifact, resolveAsset, artifacts, mode, baseUrl, artifact }, diagnostics) {
  return {
    mode,
    artifacts,
    resolveArtifact(reference, context = {}) {
      if (typeof resolveArtifact !== 'function') return null
      let result
      try { result = resolveArtifact(reference, { ...context, mode }) } catch (error) {
        diagnostics.push({ code: 'ARTIFACT_RESOLUTION_FAILED', severity: 'warning', message: error.message, reference })
        return null
      }
      if (!result || typeof result !== 'object') return null
      diagnostics.push(...(Array.isArray(result.diagnostics) ? result.diagnostics : []))
      if (result.available === false || context.kind === 'site' || result.url === undefined) return result
      const url = normalizeHttpUrl(result.url, baseUrl)
      if (!url) {
        const issue = { code: 'INVALID_RESOLVED_ARTIFACT_URL', severity: 'warning', reference, kind: context.kind, message: `Resolved ${context.kind ?? 'artifact'} URL for "${reference}" is not a valid HTTP(S) URL.` }
        diagnostics.push(issue)
        return { ...result, available: false, diagnostics: [...(result.diagnostics ?? []), issue] }
      }
      return { ...result, url }
    },
    resolveAsset(reference, context = {}) {
      if (typeof resolveAsset !== 'function') return null
      const basePath = context.basePath ?? context.artifact?.folderPath ?? artifact?.folderPath ?? ''
      let result
      try { result = resolveAsset(reference, { ...context, basePath, mode }) } catch (error) {
        diagnostics.push({ code: 'ASSET_RESOLUTION_FAILED', severity: 'warning', message: error.message, reference, basePath })
        return null
      }
      if (result?.available === false) {
        diagnostics.push(...(Array.isArray(result.diagnostics) ? result.diagnostics : []))
        return null
      }
      const value = typeof result === 'string' ? result : result?.url
      if (value == null) return null
      const url = normalizeHttpUrl(value, baseUrl)
      if (!url) {
        diagnostics.push({ code: 'INVALID_RESOLVED_ASSET_URL', severity: 'warning', reference, basePath, message: `Resolved asset URL for "${reference}" is not a valid HTTP(S) URL.` })
        return null
      }
      diagnostics.push(...(Array.isArray(result?.diagnostics) ? result.diagnostics : []))
      return url
    },
  }
}

function CanvasScene({ artifact, scene, diagnostics, mode, revision, saveCanvasGeometry, onDiagnostic, toolsVisible }) {
  const Canvas = useRenderer('canvas', InteractiveCanvas, ['geometry', 'frames'])
  useEffect(() => {
    for (const diagnostic of diagnostics) onDiagnostic?.({ ...diagnostic, artifactPath: artifact.path })
  }, [artifact.path, diagnostics, onDiagnostic])
  return React.createElement(React.Fragment, null,
    toolsVisible && React.createElement(NotebookCanvasHeading, { title: scene.title || artifact.title || artifact.id }),
    React.createElement(Canvas, {
      scene, canvasId: scene.canvasId, revision, mode, saveCanvasGeometry, showTitle: false,
      renderControls: controls => toolsVisible ? React.createElement(NotebookCanvasToolbar, controls) : null,
    }),
    diagnostics.length ? diagnosticList(diagnostics) : null,
  )
}

function CanvasSurface({ artifact, graph, mode, baseUrl, resolveArtifact, resolveAsset, loadCanvas, saveCanvasGeometry, onDiagnostic, toolsVisible }) {
  return React.createElement(AsyncPayload, { artifact, loader: loadCanvas, missingMessage: 'The host did not provide a canvas payload loader.' }, payload => {
    const source = typeof payload === 'string' ? payload : payload?.source
    const revision = typeof payload === 'object' && payload !== null ? payload.revision : undefined
    if (typeof source !== 'string') return React.createElement('div', { className: 'notebook-shell__unavailable', role: 'status' }, 'Canvas payload loader must return JSONL text or { source, revision }.')
    const diagnostics = []
    const options = resolverForShell({ resolveArtifact, resolveAsset, artifacts: graph?.artifacts ?? EMPTY, mode, baseUrl, artifact }, diagnostics)
    let materialized
    try { materialized = materializeCanvas(source, options) } catch (error) {
      return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' }, 'Canvas replay failed.', React.createElement('p', null, error.message))
    }
    const allDiagnostics = [...materialized.diagnostics, ...diagnostics]
    if (materialized.status === 'invalid') return React.createElement('div', { className: 'notebook-shell__unavailable', role: 'status' }, 'Canvas replay is invalid. Source content is preserved.', diagnosticList(allDiagnostics))
    return React.createElement(CanvasScene, { artifact, scene: { ...materialized.scene, canvasId: materialized.canvasId }, diagnostics: allDiagnostics, mode, revision, saveCanvasGeometry, onDiagnostic, toolsVisible })
  })
}

function PrototypeSurface({ artifact, viewId, flowId, mode, baseUrl, resolveArtifact, onDiagnostic }) {
  const [loadedUrl, setLoadedUrl] = useState(null)
  const resolved = useMemo(() => {
    let result = null
    try { result = resolveArtifact?.(artifact.id, { kind: 'prototype', viewId, flowId, mode }) ?? null } catch (error) {
      result = { available: false, diagnostics: [{ code: 'ARTIFACT_RESOLUTION_FAILED', message: error.message }] }
    }
    if (!result || typeof result !== 'object') result = { available: false, diagnostics: [{ code: 'UNAVAILABLE_ARTIFACT', message: `Prototype "${artifact.id}" could not be resolved.` }] }
    const url = result.available === false ? null : normalizeHttpUrl(result.url, baseUrl)
    return { ...result, url, available: result.available !== false && Boolean(url) }
  }, [artifact.id, viewId, flowId, mode, baseUrl, resolveArtifact])
  useEffect(() => {
    if (Array.isArray(resolved.diagnostics)) resolved.diagnostics.forEach(item => onDiagnostic?.(item))
  }, [resolved.diagnostics, onDiagnostic])

  if (artifact.available === false) return React.createElement(UnavailableArtifact, { artifact })
  if (!resolved.available) return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' },
    React.createElement('h2', null, 'Prototype view is unavailable'),
    React.createElement('p', null, resolved.diagnostics?.[0]?.message ?? 'The runtime did not return a valid HTTP(S) view URL.'),
  )
  let sameOrigin = false
  try { sameOrigin = new URL(resolved.url).origin === new URL(baseUrl ?? globalThis.location?.href).origin } catch {}
  const sandbox = 'allow-scripts allow-forms allow-popups' + (sameOrigin ? ' allow-same-origin' : '')
  const loading = loadedUrl !== resolved.url
  return React.createElement('div', { className: 'notebook-shell__prototype-container', 'aria-busy': loading },
    React.createElement('iframe', {
    // A host-selected view is a new notebook route, not an iframe navigation
    // entry in the browser's joint session history. Remounting drops the old
    // child history so Back/Forward stays aligned with the shell URL.
    key: `${artifact.id}:${resolved.url}`,
    className: 'notebook-shell__prototype-frame',
    src: resolved.url,
    title: `${artifact.title}${resolved.viewId ? `: ${artifactViews(artifact).find(view => view.id === resolved.viewId)?.title ?? resolved.viewId}` : ''}`,
    onLoad: () => setLoadedUrl(resolved.url),
    referrerPolicy: 'no-referrer',
    sandbox,
    }),
    loading && React.createElement('div', { className: 'notebook-shell__prototype-loading ds-notebook-grid', role: 'status', 'aria-label': 'Loading prototype' },
      React.createElement('span', { 'aria-hidden': true })))
}

function UnavailableArtifact({ artifact }) {
  return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' },
    React.createElement('h2', null, `${artifact?.kind ?? 'Artifact'} is unavailable`),
    artifact?.diagnostics?.length ? diagnosticList(artifact.diagnostics) : React.createElement('p', null, 'Discovery marked this artifact unavailable.'),
  )
}

function viewControls(label, views, selectedViewId, onViewChange) {
  if (!views.length) return null
  const selected = views.find(view => view.id === selectedViewId) ?? views[0]
  return React.createElement(Menu.Root, null,
    React.createElement(Menu.Trigger, { className: 'notebook-shell__view-trigger' }, `${label}: ${selected.title || selected.id}`),
    React.createElement(Menu.Portal, null,
      React.createElement(Menu.Positioner, { sideOffset: 4, align: 'start' },
        React.createElement(Menu.Popup, { className: 'notebook-shell__view-menu' },
          views.map(view => React.createElement(Menu.Item, {
            key: view.id, onClick: () => onViewChange(view.id), 'data-current': view.id === selected.id ? '' : undefined,
          }, view.title || view.id))))))
}

function LoadedDocument({ result, artifact, graph, mode, baseUrl, resolveArtifact, resolveAsset, onDiagnostic }) {
  useEffect(() => {
    for (const diagnostic of result?.diagnostics ?? []) onDiagnostic?.(diagnostic)
  }, [result?.diagnostics, onDiagnostic])
  const Content = result?.Content ?? result?.default
  if (!Content) return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' }, 'Compiled document module is unavailable.', result?.diagnostics?.length ? diagnosticList(result.diagnostics) : null)
  return React.createElement(Document, { Content, artifact, artifacts: graph?.artifacts ?? EMPTY, mode, baseUrl, resolveArtifact, resolveAsset, onDiagnostic })
}

function hideStorageKey(routeBase) {
  const branch = /\/branch--([a-z0-9._-]+)\/?$/i.exec(routeBase)?.[1] ?? ''
  const domain = /^([a-z][a-z0-9-]*)\.localhost$/i.exec(globalThis.location?.hostname ?? '')?.[1]?.toLowerCase() ?? 'default'
  return `storyboard:${domain}:${branch}:__hide__`
}

function RenderArtifact({ artifact, selection, graph, mode, baseUrl, resolveArtifact, resolveAsset, loadCanvas, saveCanvasGeometry, loadDocument, onDiagnostic, toolsVisible }) {
  if (!artifact) return React.createElement('div', { className: 'notebook-shell__empty', role: 'status' }, selection?.artifactId ? `No discovered artifact has ID "${selection.artifactId}".` : 'Select an artifact to review it.')
  if (artifact.available === false) return React.createElement(UnavailableArtifact, { artifact })
  const views = artifactViews(artifact)
  const viewId = selection?.viewId ?? views[0]?.id
  if (artifact.kind === 'component') return React.createElement(ComponentPage, { artifact })
  if (artifact.kind === 'prototype') return React.createElement(PrototypeSurface, { artifact, viewId, flowId: selection?.flowId, mode, baseUrl, resolveArtifact, onDiagnostic })
  if (artifact.kind === 'site') return React.createElement(SiteView, { artifactId: artifact.id, viewId, artifacts: graph?.artifacts ?? EMPTY, mode, resolveArtifact, resolveAsset, onDiagnostic })
  if (artifact.kind === 'canvas') return React.createElement(CanvasSurface, { artifact, graph, mode, baseUrl, resolveArtifact, resolveAsset, loadCanvas, saveCanvasGeometry, onDiagnostic, toolsVisible })
  if (artifact.kind === 'doc') return React.createElement(AsyncPayload, { artifact, loader: loadDocument, missingMessage: 'The host did not provide a document module loader.' }, result => React.createElement(LoadedDocument, { result, artifact, graph, mode, baseUrl, resolveArtifact, resolveAsset, onDiagnostic }))
  return React.createElement('section', { className: 'notebook-shell__unavailable', role: 'status' }, `Unsupported artifact kind: ${String(artifact.kind)}`)
}

/** Package-owned shell. The host supplies discovery data, loaders, and URL resolvers. */
export function NotebookShell(props) {
  const Shell = useRenderer('notebook', ReferenceShell, ['navigation'])
  return React.createElement(Shell, props)
}

function ReferenceShell({ graph, sidebarEntries = graph?.entries ?? EMPTY, stories = EMPTY, error, mode = 'local', baseUrl, routeBase = '/', resolveArtifact, resolveAsset, loadCanvas, saveCanvasGeometry, loadDocument, customCssUrl, onDiagnostic, className = '' }) {
  const artifacts = Array.isArray(graph?.artifacts) ? graph.artifacts : EMPTY
  const graphReady = graph != null
  const startPageId = graph?.startPageId
  const initialStartPageHandled = useRef(false)
  const initialRoute = useMemo(() => graphReady ? parseShellRoute(currentUrl(baseUrl), artifacts, routeBase) : { status: 'loading' }, [baseUrl, artifacts, routeBase, graphReady])
  const [route, setRoute] = useState(initialRoute)
  const selection = route.selection
  const [sidebarOpen, setSidebarOpen] = useState(() => !globalThis.matchMedia?.('(max-width: 720px)').matches)
  const [theme, setTheme] = useState('system')
  const [effectiveTheme, setEffectiveTheme] = useState('light')
  const [toolsVisible, setToolsVisible] = useState(true)
  const hideKey = hideStorageKey(routeBase)
  useEffect(() => {
    if (!graphReady) return
    const sync = () => {
      try { setToolsVisible(globalThis.localStorage?.getItem(hideKey) !== '1') }
      catch { setToolsVisible(true) }
    }
    sync()
    globalThis.addEventListener?.('storage', sync)
    return () => globalThis.removeEventListener?.('storage', sync)
  }, [graphReady, hideKey])
  const toggleTools = () => {
    const nextVisible = !toolsVisible
    try {
      if (nextVisible) globalThis.localStorage.removeItem(hideKey)
      else globalThis.localStorage.setItem(hideKey, '1')
      globalThis.dispatchEvent(new Event('storyboard-storage'))
    } catch (error) {
      onDiagnostic?.({ code: 'HIDE_MODE_STORAGE_FAILED', severity: 'warning', message: error.message })
    }
    setToolsVisible(nextVisible)
  }
  const effectiveBaseUrl = currentUrl(baseUrl)
  const themeVariables = graph?.themeVariables
  useEffect(() => {
    const style = document.documentElement.style
    const previous = Object.entries(themeVariables ?? {}).map(([property, value]) => {
      const before = style.getPropertyValue(property)
      style.setProperty(property, value)
      return [property, before]
    })
    return () => {
      for (const [property, value] of previous) {
        if (value) style.setProperty(property, value)
        else style.removeProperty(property)
      }
    }
  }, [themeVariables])
  useEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.sbToolbarTheme
    const previousScheme = root.style.colorScheme
    let releaseFrames = () => {}
    const system = globalThis.matchMedia?.('(prefers-color-scheme: dark)')
    const update = () => {
      const next = theme === 'system' ? (system?.matches ? 'dark' : 'light') : theme
      root.dataset.sbToolbarTheme = next
      setEffectiveTheme(next)
      root.style.colorScheme = next
      releaseFrames()
      releaseFrames = bindNotebookFrameTheme(document, next)
    }
    update()
    if (theme === 'system') system?.addEventListener('change', update)
    return () => {
      system?.removeEventListener('change', update)
      releaseFrames()
      root.style.colorScheme = previousScheme
      if (previous === undefined) delete root.dataset.sbToolbarTheme
      else root.dataset.sbToolbarTheme = previous
    }
  }, [theme])
  useEffect(() => {
    if (!graphReady) return
    const syncRoute = () => {
      let next = parseShellRoute(currentUrl(baseUrl), artifacts, routeBase)
      if (!initialStartPageHandled.current) {
        initialStartPageHandled.current = true
        if (next.status === 'home' && artifacts.some(artifact => artifact.id === startPageId && artifact.available !== false)) {
          const href = selectionHref(graph, routeBase, { artifactId: startPageId })
          if (href) next = parseShellRoute(withViewFlags(href, currentUrl(baseUrl)), artifacts, routeBase)
        }
      }
      if (next.status === 'matched' && next.canonicalPath && globalThis.history?.replaceState) {
        const current = globalThis.location ? `${globalThis.location.pathname}${globalThis.location.search}${globalThis.location.hash}` : ''
        if (current !== next.canonicalPath) globalThis.history.replaceState({}, '', next.canonicalPath)
      }
      setRoute(next)
    }
    syncRoute()
    const handlePopState = () => syncRoute()
    globalThis.addEventListener?.('popstate', handlePopState)
    return () => globalThis.removeEventListener?.('popstate', handlePopState)
  }, [baseUrl, routeBase, artifacts, graphReady, graph, startPageId])
  const selected = artifactForSelection(graph, selection)
  const selectedViewId = selection?.viewId ?? artifactViews(selected)[0]?.id
  const selectedPath = selected?.folderPath ?? selected?.path ?? ''
  const resolvedCustomCss = customCssUrl ? normalizeHttpUrl(customCssUrl, effectiveBaseUrl) : null

  const makeHref = useCallback(next => next ? selectionHref(graph, routeBase, next) : normalizeRouteBase(routeBase), [graph, routeBase])
  const navigate = useCallback((next, flowId) => {
    let href = makeHref(next)
    if (href && typeof flowId === 'string') {
      const url = new URL(withViewFlags(href, currentUrl(baseUrl)), 'https://notebook.invalid')
      url.searchParams.set('flow', flowId)
      href = `${url.pathname}${url.search}${url.hash}`
    }
    const parsed = href ? parseShellRoute(href, artifacts, routeBase) : null
    if (!parsed || !['home', 'matched'].includes(parsed.status)) return
    setRoute(parsed)
    if (href && globalThis.history?.pushState && globalThis.location) globalThis.history.pushState({}, '', href)
  }, [makeHref, routeBase, artifacts, baseUrl])
  const selectView = useCallback(viewId => navigate({ artifactId: selected?.id, viewId }), [navigate, selected?.id])
  const body = React.createElement(React.Fragment, null,
    resolvedCustomCss ? React.createElement('link', { rel: 'stylesheet', href: resolvedCustomCss, 'data-notebook-custom-css': '' }) : null,
      error ? React.createElement('section', { className: 'notebook-shell__unavailable', role: 'alert' }, React.createElement('h2', null, 'Notebook could not be loaded'), React.createElement('p', null, error.message ?? String(error))) : null,
      graphReady && route.status !== 'loading' ? React.createElement(RouteIssue, { route }) : null,
      !graphReady || route.status === 'loading'
        ? !error && React.createElement(NotebookHome, { graph: null, makeHref, navigate })
        : route.status === 'home'
        ? !error && React.createElement(NotebookHome, { graph, sidebarEntries, makeHref, navigate })
        : React.createElement(StoryContext.Provider, { value: { modules: stories, theme: effectiveTheme } },
          React.createElement(RenderArtifact, { artifact: selected, selection, graph, mode, baseUrl: effectiveBaseUrl, resolveArtifact, resolveAsset, loadCanvas, saveCanvasGeometry, loadDocument, onDiagnostic, toolsVisible })))
  const toolbarExtras = selected?.kind === 'site'
    ? viewControls('Views', artifactViews(selected), selectedViewId, selectView)
    : null
  const flows = selected?.kind === 'prototype' && selected.available !== false ? selected.flows ?? EMPTY : EMPTY
  const view = artifactViews(selected).find(item => item.id === selectedViewId)
  const viewUrl = new URL(view?.path ?? '/', 'https://notebook.invalid')
  const pathFlow = `${selected?.id}/${viewUrl.pathname.split('/').filter(Boolean).at(-1) ?? 'default'}`
  const flowTool = flows.length > 1 ? {
    items: flows,
    active: selection?.flowId ?? viewUrl.searchParams.get('flow') ??
      (flows.some(flow => flow.id === pathFlow) ? pathFlow : `${selected.id}/default`),
    select: flowId => navigate(selection, flowId),
  } : null

  return React.createElement(NotebookChrome, {
    folderStorageKey: `notebook-sidebar-folders:${normalizeRouteBase(routeBase)}`,
    startPageId,
    title: graph?.title,
    loading: !graphReady && !error,
    sidebarEntries,
    selected,
    selectedViewId,
    activePath: selectedPath,
    makeHref,
    onSelect: navigate,
    sidebarOpen,
    onSidebarOpenChange: setSidebarOpen,
    onBack: () => globalThis.history?.back(),
    onForward: () => globalThis.history?.forward(),
    theme,
    onThemeChange: setTheme,
    toolsVisible,
    onToggleTools: toggleTools,
    trailing: toolbarExtras,
    flowTool,
    mode,
    className: `notebook-shell ${className}`.trim(),
    children: body,
  })
}

export const NOTEBOOK_SHELL_IMPORT_PATH = 'design-notebook/shell'
