# Opt-in notebook composition

Keep using design-notebook/shell for the shipping NotebookShell. The following
reference layout is a separate host entry point. Import NotebookLayout from
design-notebook/shell/composition. Pass graph, routeBase, navigation, context,
manifest, registry and the rendered artifact as children. The default navigation
and content slots have IDs navigation and content. Replacing either is explicit.
The layout does not alter the current viewer, tabs, storage or geometry policy.

Validate the two JSON inputs against design-notebook/schemas/shell/navigation-v1
and design-notebook/schemas/shell/contributions-v1. For example,

```js
const navigation = { version: 1, items: [
  { label: 'Guide', selection: { artifactId: 'guide' } },
] }
const manifest = { version: 1, slots: [
  { id: 'tree', area: 'sidebar-body', component: 'Tree', replaces: 'navigation' },
  { id: 'create', area: 'sidebar-footer', component: 'Create', serverOnly: true, capability: 'create' },
] }
const context = { mode: 'server', connected: true, host: 'desktop', capabilities: { create: 'available' } }
```

The registry is a Map of trusted React components. Each receives slot, links,
state and onStateChange(next). The host supplies a state Map and
onStateChange(id, next). Respect slot.disabled in command handlers and check
permissions on the server. Never load code or grant capabilities from notebook
data. Hosts own policy and must mark server operations serverOnly. A hosts
list restricts a contribution to named contexts. Capability values are available
or disabled. Missing grants hide the contribution. A replacement inherits the
original restrictions. Hidden replacements leave the original in place.
Disconnected server operations stay visible but inert. Local and static modes
exclude server-only operations. Empty areas collapse.

For custom layouts use navigationLinks and resolveContributions from
design-notebook/shell/contributions with the combined defaults and additions.
Navigation uses the shipping canonical route builder. Unresolved entries have
null href. See shell-slots.md for order and area rules.

## Frame extension

Keep the Frame v1 schema and fixtures at design-notebook/schemas/frame/v1 and
design-notebook/frame/fixtures. Import createExtensionFrame from
design-notebook/frame/extensions for a registered iframe source.

```js
const adapters = new Map([['preview', reference => previews.get(reference)]])
const handle = createExtensionFrame(document, {
  version: 1, title: 'Preview', renderMode: 'iframe',
  source: { kind: 'extension', adapter: 'preview', reference: 'one' },
  fallback: { type: 'text', text: 'Preview unavailable' },
}, { adapters, onStatus })
container.append(handle.node)
// On unmount or replacement
handle.dispose()
```

A trusted synchronous resolver supplies { url, dispose? } per mount. Allowlist
destinations there. Only HTTP(S) URLs pass the renderer. The host can supply
sandbox policy. Never derive it from authored content. The host owns sizing
and controls. Status is loading, ready (load event only), error, unavailable
or disposed. Browsers do not reliably report cross-origin load failures.
Use the existing frame/dom and frame/react renderers for other sources.
No consumer widget is switched by this API.

## Prototype sessions

Install @dfosco/statefully@0.2.1 independently and import createSessionStore
from @dfosco/statefully/core for standalone use. The optional
design-notebook/runtime/statefully export createPrototypeSession accepts
{ window, basePath, namespace, storage } and returns { session, route, dispose }.
It uses the same store and existing notebook route binding. Omit namespace to
retain the Statefully default. Call dispose on unmount. Existing React hooks
stay unchanged. Run node --test tests/shell/composition.test.js for both paths.
