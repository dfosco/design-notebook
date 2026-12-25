import { resolveShellSlots } from './slots.js'
import { selectionHref } from './model.js'

export function navigationLinks({ version, items }, graph, routeBase = '/') {
  if (version !== 1) throw new RangeError('Unsupported navigation version')
  return items.map(({ label, selection }) => ({ label, selection, href: selectionHref(graph, routeBase, selection) }))
}

/** Validate manifests before use. Restrictions apply to both target and replacement. */
export function resolveContributions(manifest, { mode, host, capabilities = {}, connected = false }) {
  if (!['local', 'static', 'server'].includes(mode)) throw new RangeError('Unsupported shell mode')
  const entries = new Map(manifest.slots.map(slot => [slot.id, slot]))
  function availability({ serverOnly, capability, hosts }) {
    if (hosts && !hosts.includes(host)) return 'hidden'
    if (serverOnly && mode !== 'server') return 'hidden'
    if (capability && (!Object.hasOwn(capabilities, capability) || !['available', 'disabled'].includes(capabilities[capability]))) return 'hidden'
    return (serverOnly && !connected) || (capability && capabilities[capability] === 'disabled') ? 'disabled' : 'available'
  }
  // Validate all replacements even when a contribution is currently invisible.
  resolveShellSlots(manifest)
  const slots = manifest.slots.filter(slot => !slot.replaces || availability(slot) !== 'hidden')
  return resolveShellSlots({ ...manifest, slots }).flatMap(slot => {
    const entry = entries.get(slot.id)
    const states = [availability(entry)]
    if (entry.replaces) states.push(availability(entries.get(entry.replaces)))
    return states.includes('hidden') ? [] : [{ ...slot, disabled: states.includes('disabled') }]
  })
}
