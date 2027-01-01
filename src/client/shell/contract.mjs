// Design Notebook renderer contract v1. Registrations are trusted host code.
export function selectRenderer(registry, kind, required = []) {
  if (!['notebook', 'canvas'].includes(kind)) throw new TypeError('Unknown renderer kind')
  const entry = registry?.[kind]
  if (entry == null) return { status: 'default' }
  const fallback = reason => ({ status: 'fallback', kind, reason })
  if (entry.version !== 1) return fallback('unsupported-version')
  if (typeof entry.component !== 'function' || !Array.isArray(entry.capabilities)
    || !entry.capabilities.every(value => typeof value === 'string')) return fallback('invalid-registration')
  const missing = required.filter(value => !entry.capabilities.includes(value))
  if (missing.length) return { ...fallback('missing-capability'), missing }
  return { status: 'selected', component: entry.component }
}

export function projectExtension(value, supported) {
  const available = supported.includes(value?.type)
  return { value, available, editable: available }
}
