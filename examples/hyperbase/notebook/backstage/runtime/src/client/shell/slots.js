/**
 * Resolve a schema-validated v1 manifest without loading components.
 * Resolve replacements before sorting so declaration order never changes
 * the target. A replacement inherits the target's position by default.
 */
export function resolveShellSlots({ version, slots }) {
  if (version !== 1) throw new RangeError('Unsupported shell slot version')
  const byId = new Map()
  for (const slot of slots) {
    if (byId.has(slot.id)) throw new Error(`Duplicate slot: ${slot.id}`)
    byId.set(slot.id, slot)
  }
  const replacements = new Map()
  for (const slot of slots) {
    if (slot.replaces === undefined) continue
    const target = byId.get(slot.replaces)
    if (!target || target.area !== slot.area || target.replaces !== undefined) {
      throw new Error(`Invalid replacement target: ${slot.replaces}`)
    }
    if (replacements.has(target.id)) throw new Error(`Multiple replacements for: ${target.id}`)
    replacements.set(target.id, slot)
  }
  return slots.filter(slot => slot.replaces === undefined).map(target => {
    const slot = replacements.get(target.id) ?? target
    return {
      area: target.area,
      id: slot.id,
      component: slot.component,
      order: slot.order ?? target.order ?? 0,
    }
  }).sort((a, b) => a.order - b.order)
}
