export function isPublicHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return false
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '')
    return !['localhost', '0.0.0.0', '::1'].includes(host) && !host.startsWith('127.') && !host.startsWith('::ffff:7f')
      && !host.endsWith('.localhost') && !host.endsWith('.local')
  } catch {
    return false
  }
}

export const externalPreviewKinds = new Set(['link-preview', 'github-embed', 'figma-embed'])

export function externalPreviewProps(kind, data) {
  const value = data.url ?? data.src
  if (!isPublicHttpUrl(value)) return null
  const url = new URL(value)
  if (kind === 'github-embed' && url.origin !== 'https://github.com') return null
  if (kind === 'figma-embed') {
    if (!['https://figma.com', 'https://www.figma.com'].includes(url.origin) ||
      !/^\/(?:design|board|proto|file)\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)) return null
    const params = new URLSearchParams()
    for (const key of ['node-id', 'starting-point-node-id', 'page-id', 'scaling', 'content-scaling']) {
      if (url.searchParams.has(key)) params.set(key, url.searchParams.get(key))
    }
    url.search = params.toString()
    url.hash = ''
    url.hostname = 'www.figma.com'
  }
  const github = url.origin === 'https://github.com' && data.github && typeof data.github === 'object'
    ? Object.fromEntries(['kind', 'state'].filter(key => typeof data.github[key] === 'string').map(key => [key, data.github[key]]))
    : null
  return {
    url: url.href,
    ...(typeof data.title === 'string' ? { title: data.title } : {}),
    ...(typeof data.description === 'string' ? { description: data.description } : {}),
    ...(isPublicHttpUrl(data.ogImage) ? { ogImage: data.ogImage } : {}),
    ...(github ? { github } : {}),
  }
}
