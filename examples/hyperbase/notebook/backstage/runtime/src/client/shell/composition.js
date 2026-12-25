import { createElement as h } from 'react'
import { navigationLinks, resolveContributions } from './contributions.js'

const defaults = [
  { id: 'navigation', area: 'sidebar-body', component: 'Navigation' },
  { id: 'content', area: 'content', component: 'Content' },
]
const areas = ['sidebar-header', 'sidebar-body', 'sidebar-footer', 'top-bar', 'top-bar-actions',
  'tabs', 'content', 'sidepanel-bar', 'sidepanels', 'bottom-panel', 'overlays']

function Navigation({ links }) {
  return h('nav', { 'aria-label': 'Notebook' }, links.map(({ label, href }, index) =>
    href ? h('a', { key: index, href }, label) : h('span', { key: index, 'aria-disabled': true }, label)))
}

/** Optional reference composition. The existing NotebookShell remains the default. */
export function NotebookLayout({ graph, navigation, routeBase, context, children,
  manifest = { version: 1, slots: [] }, registry = new Map(), state = new Map(), onStateChange }) {
  const links = navigationLinks(navigation, graph, routeBase)
  const slots = resolveContributions({ ...manifest, slots: [...defaults, ...manifest.slots] }, context)
  return h('div', { className: 'notebook-layout' }, areas.map(area => {
    const items = slots.filter(slot => slot.area === area)
    if (!items.length) return null
    return h(area === 'content' ? 'main' : 'div', { key: area, 'data-area': area }, items.map(slot => {
      if (slot.id === 'content') return h('div', { key: slot.id }, children)
      const Component = slot.id === 'navigation' ? Navigation : registry.get(slot.component)
      if (!Component) throw new Error('Unregistered shell component: ' + slot.component)
      const props = { slot, links, state: state.get(slot.id), onStateChange: next => {
        if (!slot.disabled) onStateChange?.(slot.id, next)
      } }
      return h('div', { key: slot.id, inert: slot.disabled, 'aria-disabled': slot.disabled || undefined }, h(Component, props))
    }))
  }))
}
