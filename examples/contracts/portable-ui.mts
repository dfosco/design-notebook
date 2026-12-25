import { createElement as h } from 'react'
import { createExtensionFrame, type ExtensionResolver } from 'design-notebook/frame/extensions'
import { NotebookLayout, type ContributionProps } from 'design-notebook/shell/composition'
import { resolveContributions, type ContributionManifest } from 'design-notebook/shell/contributions'
import { createPrototypeSession } from 'design-notebook/runtime/statefully'

function Tree({ links, slot, state, onStateChange }: ContributionProps<boolean>) {
  return h('button', { disabled: slot.disabled, onClick: () => onStateChange(!state) }, links[0]?.label)
}

export function replacementShell() {
  const manifest: ContributionManifest = { version: 1, slots: [
    { id: 'tree', area: 'sidebar-body', component: 'Tree', replaces: 'navigation' },
  ] }
  return h(NotebookLayout<boolean>, {
    graph: { artifacts: [{ id: 'guide', kind: 'doc' }] },
    navigation: { version: 1, items: [{ label: 'Guide', selection: { artifactId: 'guide' } }] },
    context: { mode: 'static' }, manifest, registry: new Map([['Tree', Tree]]),
  })
}

export function mountPreview(document: Document, resolve: ExtensionResolver) {
  const handle = createExtensionFrame(document, {
    version: 1, title: 'Preview', renderMode: 'iframe',
    source: { kind: 'extension', adapter: 'preview', reference: 'one' },
  }, { adapters: new Map([['preview', resolve]]) })
  document.body.append(handle.node)
  return () => handle.dispose()
}

export function prototypeAdapter(window: Window, onRoute: (pathname: string) => void) {
  const { session, dispose } = createPrototypeSession({ window })
  const route = session.getRoute()
  const unsubscribe = route.subscribe(() => onRoute(route.getSnapshot().pathname))
  return () => { unsubscribe(); dispose() }
}

function rejectInvalidMode() {
  // @ts-expect-error Host names cannot be used as runtime modes.
  resolveContributions({ version: 1, slots: [] }, { mode: 'desktop' })
}
void rejectInvalidMode
