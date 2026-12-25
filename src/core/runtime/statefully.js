import { createSessionStore } from '@dfosco/statefully/core'
import { createPrototypeRouteBinding } from './route.js'

/** One session per mounted prototype. Keep Statefully's existing storage namespace by default. */
export function createPrototypeSession({ window = globalThis.window, basePath, namespace, storage } = {}) {
  const route = createPrototypeRouteBinding({ window, basePath })
  const session = createSessionStore({ targetWindow: window, namespace, storage, route })
  return { session, route, dispose() { session.dispose(); route.dispose() } }
}
