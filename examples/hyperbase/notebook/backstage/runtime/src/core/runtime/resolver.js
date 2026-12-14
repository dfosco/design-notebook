function encodeId(id) {
  return encodeURIComponent(id)
}

function normalizePortablePath(basePath, reference) {
  for (const [value, label] of [[basePath, 'basePath'], [reference, 'relativePath']]) {
    if (typeof value !== 'string' || value.includes('\\') || value.startsWith('/') || /^[A-Za-z]:/.test(value)) {
      throw new Error(`${label} must be a forward-slash relative path`)
    }
  }
  const segments = []
  for (const segment of `${basePath ? `${basePath}/` : ''}${reference}`.split('/')) {
    if (!segment || segment === '.') continue
    if (segment === '..') {
      if (!segments.length) throw new Error(`Relative path escapes the notebook: ${reference}`)
      segments.pop()
    } else segments.push(segment)
  }
  return segments
}

export function prototypeRouteParts(view) {
  const value = view?.path ?? '/'
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    throw new TypeError(`Invalid prototype view path: ${value}`)
  }
  const url = new URL(value, 'https://notebook.invalid')
  if (url.origin !== 'https://notebook.invalid') throw new TypeError(`Invalid prototype view path: ${value}`)
  const rawPath = value.split(/[?#]/, 1)[0]
  const segments = rawPath.split('/').filter(Boolean).map(segment => {
    let decoded
    try { decoded = decodeURIComponent(segment) } catch { throw new TypeError(`Invalid prototype view path: ${value}`) }
    if (decoded === '.' || decoded === '..' || decoded.includes('/') || decoded.includes('\\')) throw new TypeError(`Invalid prototype view path: ${value}`)
    return encodeURIComponent(decoded)
  })
  return { segments, suffix: `${url.search}${url.hash}` }
}

function viewFor(artifact, viewId, requested) {
  if (!requested) return artifact.views?.[0] ?? null
  if (typeof viewId !== 'string' || !viewId.trim()) return null
  return artifact.views?.find(view => view.id === viewId) ?? null
}

function legacyPrototypeRoute(reference, base) {
  const { segments } = prototypeRouteParts({ path: reference })
  const baseSegments = prototypeRouteParts({ path: base }).segments
  if (baseSegments.every((segment, index) => segments[index] === segment)) segments.splice(0, baseSegments.length)
  if (segments[0] === '__notebook' && segments[1] === 'prototypes') segments.splice(0, 2)
  else if (segments[0] === 'prototypes') segments.shift()
  const [id, ...route] = segments
  const { search, hash } = new URL(reference, 'https://notebook.invalid')
  return { id: id && decodeURIComponent(id), path: route.join('/'), search, hash }
}

export function resolveNotebookArtifact(graph, reference, options = {}) {
  const { kind, mode = 'local', viewId, flowId, base = '/', origin = '', placement } = options
  if (typeof reference !== 'string') return unavailable(kind, reference)
  let route
  const fromLegacySrc = options.legacyPrototypeSrc === true ||
    (placement?.kind === 'prototype' && placement.data?.artifactId == null && placement.data?.src === reference)
  if (kind === 'prototype' && fromLegacySrc && reference.startsWith('/')) {
    try { route = legacyPrototypeRoute(reference, base) } catch {
      return { available: false, diagnostics: [{ code: 'INVALID_PROTOTYPE_SRC', message: `Invalid legacy prototype source "${reference}".` }] }
    }
  }
  const matches = (graph?.artifacts ?? []).filter(item => item.id === (route ? route.id : reference) && (!kind || item.kind === kind))
  if (kind === 'prototype' && matches.length > 1) {
    return { available: false, diagnostics: [{ code: 'AMBIGUOUS_ARTIFACT_ID', message: `Prototype ID "${route?.id ?? reference}" is not unique.` }] }
  }
  const artifact = matches.find(item => item.available)
  if (!artifact) return unavailable(kind, route?.id ?? reference)
  if (artifact.kind === 'prototype') {
    const requestedView = viewId !== undefined
    let view = viewFor(artifact, viewId, requestedView)
    if (requestedView && !view) {
      const code = typeof viewId === 'string' && viewId.trim() ? 'UNAVAILABLE_VIEW' : 'INVALID_VIEW_ID'
      return { available: false, id: artifact.id, title: artifact.title, diagnostics: [{ code, message: code === 'UNAVAILABLE_VIEW' ? `Prototype view "${viewId}" was not found.` : 'Prototype viewId must be a non-empty string.' }] }
    }
    try {
      if (route?.path) {
        const views = (requestedView ? [view] : artifact.views ?? [])
          .filter(candidate => prototypeRouteParts(candidate).segments.join('/') === route.path)
        if (views.length !== 1) {
          const code = views.length ? 'AMBIGUOUS_PROTOTYPE_SRC' : 'UNAVAILABLE_PROTOTYPE_SRC'
          return { available: false, id: artifact.id, title: artifact.title, diagnostics: [{ code, message: `Legacy prototype source "${reference}" does not identify a unique authored view.` }] }
        }
        view = views[0]
      }
      const { segments, suffix } = prototypeRouteParts(view)
      const path = segments.join('/')
      let destinationSuffix = suffix
      if (route) {
        const { search, hash } = new URL(`/${suffix}`, 'https://notebook.invalid')
        destinationSuffix = `${route.search || search}${route.hash || hash}`
      }
      const url = mode === 'static'
        ? `${base.endsWith('/') ? base : `${base}/`}prototypes/${encodeId(artifact.id)}/${path}${destinationSuffix}`
        : `${origin}/__notebook/prototypes/${encodeId(artifact.id)}/${path}${destinationSuffix}`
      const destination = flowId && artifact.flows?.some(flow => flow.id === flowId) ? (() => {
        const target = new URL(url, 'https://notebook.invalid')
        target.searchParams.set('flow', flowId)
        return origin ? target.href : `${target.pathname}${target.search}${target.hash}`
      })() : url
      return { available: true, id: artifact.id, kind: artifact.kind, title: artifact.title, viewId: view?.id, url: destination }
    } catch (error) {
      return { available: false, id: artifact.id, kind: artifact.kind, title: artifact.title, diagnostics: [{ code: 'INVALID_VIEW_PATH', message: error.message }] }
    }
  }
  if (artifact.kind === 'site') {
    const requestedView = viewId !== undefined
    const view = viewFor(artifact, viewId, requestedView)
    if (requestedView && !view) {
      const code = typeof viewId === 'string' && viewId.trim() ? 'UNAVAILABLE_VIEW' : 'INVALID_VIEW_ID'
      return { available: false, id: artifact.id, kind: artifact.kind, title: artifact.title, folderPath: artifact.folderPath, descriptor: artifact.descriptor, views: artifact.views, diagnostics: [{ code, message: code === 'UNAVAILABLE_VIEW' ? `Site view "${viewId}" was not found.` : 'Site viewId must be a non-empty string.' }] }
    }
    return { available: true, id: artifact.id, kind: artifact.kind, title: artifact.title, folderPath: artifact.folderPath, descriptor: artifact.descriptor, views: artifact.views, viewId: view?.id, view }
  }
  return { available: true, id: artifact.id, kind: artifact.kind, title: artifact.title, descriptor: artifact.descriptor }
}

function unavailable(kind, reference) {
  return { available: false, diagnostics: [{ code: 'UNAVAILABLE_ARTIFACT', message: `No available ${kind ?? 'artifact'} has ID "${reference}".` }] }
}

export function resolveNotebookAsset(graph, reference, options = {}) {
  const { basePath = '', mode = 'local', base = '/' } = options
  if (typeof reference !== 'string' || !reference.trim()) return { available: false, diagnostics: [{ code: 'INVALID_ASSET_REFERENCE' }] }
  if (/^https?:\/\//i.test(reference)) return { available: true, url: reference }
  try {
    const segments = normalizePortablePath(basePath, reference)
    const encoded = segments.map(encodeURIComponent).join('/')
    return { available: true, url: mode === 'static' ? `${base.endsWith('/') ? base : `${base}/`}${encoded}` : `/${encoded}` }
  } catch (error) {
    return { available: false, diagnostics: [{ code: 'UNAVAILABLE_ASSET', message: error.message }] }
  }
}
