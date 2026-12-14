/*
 * Host API boundary adapter for the Design Notebook port of Silo Dashboard.
 *
 * The original components imported these hooks and helpers from
 * '@dfosco/hypercanvas' and '@dfosco/hypercanvas/core'. The Design Notebook
 * runtime provides the same contracts through @dfosco/statefully 0.2.1:
 *
 *   useFlowData(path)   -> [same name, same signature] @dfosco/statefully/react
 *   useOverride(key)    -> [value, setValue, clearValue] @dfosco/statefully/react
 *   useObject(name, path) -> [same name, same signature] @dfosco/statefully/react
 *   useRecords(name)    -> [same name, same signature] @dfosco/statefully/react
 *   subscribeToHash(cb) -> session.subscribe (fires on hash changes and on
 *                          programmatic session writes)
 *   setParam(key, value)-> session.setParam (writes the URL hash query)
 *
 * Components keep their original logic unchanged and import from this module.
 */
import { getDefaultSession } from '@dfosco/statefully'

export {
  useFlowData,
  useObject,
  useOverride,
  useRecords,
} from '@dfosco/statefully/react'
export { setParam } from '@dfosco/statefully'

export function subscribeToHash(callback) {
  return getDefaultSession().subscribe(callback)
}
