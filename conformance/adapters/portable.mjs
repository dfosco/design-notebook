import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Load the implementation under test. Never substitute reference exports for a missing host module.
const root = process.env.DN_RUNTIME_ROOT
  ? pathToFileURL(resolve(process.env.DN_RUNTIME_ROOT) + '/')
  : new URL('../../', import.meta.url)
const { prototypeRouteBasePath } = await import(new URL('src/core/runtime/route.js', root))
const { buildArtifactPath, parseArtifactPath } = await import(new URL('src/core/runtime/notebook-routes.js', root))

export default {
  prototypeRoute({ id, options }) {
    try { return prototypeRouteBasePath(id, options) }
    catch (error) { return { error: error.name } }
  },
  artifactRoute({ artifact, base, viewId }) {
    try {
      const href = buildArtifactPath(artifact, { base, viewId })
      const match = parseArtifactPath(href, { base, artifacts: [artifact] })
      return { href, status: match.status, id: match.artifact?.id, viewId: match.view?.id ?? null }
    } catch (error) { return { error: error.name } }
  },
}
