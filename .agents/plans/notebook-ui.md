# Notebook UI v1 — portable component and meta-shell plan

Proposed implementation. Baseline [412115d](https://github.com/dfosco/design-notebook/tree/412115d89b6963db49d90c7ecb6510ed9ab9c219). The public package must work from a clean install in an ordinary notebook. Keep the existing design-notebook/shell entry point and the default appearance.

## Governing architecture · 25 December 2026

The latest architecture split takes precedence over earlier design proposals. This document supplies component detail. Its numbered work items are groups of tasks, never merge units. Each PR must be independently releasable with the same UX, controls, defaults, files, API, CLI, events and lifecycle. Only measured performance and stability improvements may change. Characterize current behavior, add inactive code, qualify on identical fixtures, switch one area or adapter, then remove superseded code separately. No feature or visibility changes hidden in the refactor.

### Boundaries

- Design Notebook owns the shared Notebook Renderer, its inner Notebook Shell (the proposed MetaShell), default components, portable schema, Frame, pure models, adapter interfaces and conformance fixtures. It has no application API dependency. Reuse existing exports `./frame`, `./frame/react`, `./frame/dom`, `./schemas/frame/v1`, `./schemas/canvas/frame-widget-v1` and `./frame/fixtures`.
- The outer App Shell manages native lifecycle, switching, global preferences, connection bootstrap and recovery. It injects a scoped client and mounts/disposes the renderer. The application renderer supplies server adapters, tabs and tool contributions. Authoritative operations live in the independent server. No renderer imports server code or performs privileged file writes. Vite supplies modules, assets and HMR.
- Supply mode, host context and capabilities independently. Resolve contribution IDs, ordering, replacement and state centrally. Keep callback implementations in the typed registry. No product-name checks. Presentation availability never grants authorization.

| Context | Compatibility requirements |
| --- | --- |
| Published static | Keep navigation, pan/zoom, interactive prototypes, Frame controls and existing viewer behavior. No durable writes or desktop-only actions. Empty slots collapse without introducing a layout change during extraction. |
| Existing standalone local | Preserve current geometry editing by default, including revision checks, failures and reload behavior. Keep the existing local/static input contract via a compatibility adapter. Do not silently map local to read-only static or treat a Vite endpoint as a full server. |
| Server connected | Use the server client for canonical operations. Resolve available, read-only, unsupported, unauthorized or temporarily unavailable capabilities per action. Host presence separately controls native contributions. |
| Server disconnected | Stay in server mode. Preserve content and selection, reflect temporary unavailability, reconnect and resync by revision. Never fall through to a local writer or automatically retry mutations. |

### Execution order

P0 captures baselines for each distribution. P1 defines mount, dispose, adapter and contribution types without switching behavior. P2 supplies independent server and bootstrap wiring. P3 supplies authoritative revisions and event projections. P4 can prepare portable contracts in parallel, then qualify the renderer, individual Frame families and individual shell slots against their dependencies. P5 owns job and agent execution. P6 qualifies Hyperbase, blank, demo and legacy notebooks, then switches pinned distribution sources separately from cleanup. P7 is optional. No native backend change is required.

Treat new layout files, default bottom panels, changed visibility, new animation behavior and revised canvas formats as separate proposals. Keep examples and galleries isolated. No new required file, user setting, package installation or server endpoint follows from this component catalog. Each cut records baseline and candidate, commands and results, remaining qualification and rollback. Stacked testing supplements individual qualification.

## Architecture

Design Notebook owns the default implementation of every region, interaction primitive and state surface. A notebook can provide a layout recipe. A trusted application can replace individual components, add registered actions and supply state adapters. The same recipe works in local and static mode subject to available capabilities. Default components must be fully usable independently, including panels and tabs that start hidden. The headless notebook core can validate recipes without importing React, DOM, CSS or Vite.

Three contracts evolve together:

1. A versioned JSON Schema describes the persisted layout, component IDs, public serializable props, action references, themes, breakpoints, variants and state policies. A separate resolved-layout schema describes the effective configuration and diagnostics. Components declare accepted slots and event names. Store functions, JSX, runtime handles, focus refs, open tabs and transient state outside JSON.
2. A typed runtime registry binds those IDs to React components, event callbacks, loaders, commands and host capabilities. Generated types cover serializable props. Checked TS interfaces add controlled values, refs, render children and callbacks. Maintain a browser-safe model entry and separate React entry.
3. NotebookMetaShell owns layout, focus, portals, responsive behavior, route-driven composition, transition and loading coordination. It receives a controller via props. It never imports host stores. Each child receives only its view model, slots and event handlers. A standalone NotebookShell adapter supplies browser defaults.

### Source migration map

| Existing source | Current responsibility | Destination |
| --- | --- | --- |
| [Shell entry](../../src/client/shell/index.js), [props](../../src/client/shell/index.d.ts), [model](../../src/client/shell/model.js) | Public NotebookShell, history and route state, CSS link, theme, sidebar, tools, flow/view controls, graph and loader callbacks | Preserve facade. Extract browser controller, route adapter, resource hooks and stable ContentOutlet. Keep loader signatures compatible. |
| [NotebookChrome](../../src/vendor/hypercanvas/NotebookShell/NotebookChrome.jsx) | Private NotebookTopbar, folder filtering, ArtifactLink, FolderEntry, resize, mobile scrim, controls, copy feedback and canvas portal | First-party regions and controlled navigation models. Migrate one leaf at a time behind current facade. |
| [ShellPresentation](../../src/vendor/hypercanvas/NotebookShell/ShellPresentation.jsx) | Shared geometry, row, header, sidebar, search, skeleton and topbar wrappers | ShellGrid, independent slots, semantic CSS tokens, state components. |
| [Panel family](../../src/vendor/hypercanvas/SidePanel) | DockedPanel supports side/bottom, SidePanelHeader composes ShellTabs. NotebookChrome accepts panel and panelTrigger, but public shell does not supply these by default. | Public DockedPanel, SidePanel, SidePanelBar, BottomPanel and Tabs. Provide portable controllers plus working examples. |
| [Chrome primitives](../../src/vendor/hypercanvas/chrome/ui) | Button, dropdown, sheet, tooltip, input, select, breadcrumb, separator, skeleton and sidebar helpers | First-party Base UI wrappers with stable props, tokens, focus and portal contracts. Add dedicated Modal, Accordion and Popover. |
| [Home](../../src/vendor/hypercanvas/NotebookHome), [Docs](../../src/client/docs), [Sites](../../src/client/sites), [Components](../../src/client/shell/component-page.js) | Page-specific rendering plus inline prototype and canvas branches in shell entry | Content registry by kind. Keep existing page renderers and pass Frame bindings where applicable. |
| [Runtime entry](../../src/core/runtime/shell-entry.js), [publisher](../../src/core/publisher/index.js) | Local and generated static boot paths | Both resolve the same recipe, registry, tokens and resources. Verify nested deployment bases. |

## Component inventory and contracts

Each row becomes a named public export with a default renderer, docs page, story, controlled example and replacement test. Names below are proposed. Inputs before the arrow are runtime props. Only explicitly schema-declared values may be persisted. onX callbacks are runtime events.

| Component | Props and events | Default behavior and substitution point |
| --- | --- | --- |
| NotebookMetaShell / ShellGrid | layout, controller, registry, capabilities, viewport, direction, portalRoot → onDiagnostic | Resolve slots once per effective configuration. Reserve dimensions, insets, stacking, focus and one main landmark. Keep content mounted through chrome changes. |
| ContentArea / ContentOutlet | selection, route, kind, resource, mode, renderers, frameHost → onNavigate, onRetry | Dispatch home, prototype, component, canvas, doc, site, missing and ambiguous routes. Override by kind before replacing entire outlet. Own scroll restoration per view. |
| Sidebar | open, width, minWidth, maxWidth, presentation, heading, body, footer → onOpenChange, onResize, onResizeEnd | Resizable start dock, narrow-screen sheet, keyboard resize, return focus and inert hidden content. |
| SidebarHeader / Search / Tree / TreeItem / Footer | title, entries, query, selectedId, expandedIds, hrefFor, actions → onQueryChange, onSelect, onToggle, onAction | Independently replace header, filter, tree, row and footer. Real links preserve modifier-click and deep links. Filtering must not overwrite saved expansion. |
| TopBar / TopBarTitle | title, icon, breadcrumb, leading, primary, actions, variant → onToggleSidebar | Default title with optional back/forward. Primary slot can be a tab strip. Keep action and sidebar controls independently replaceable. |
| TopBarActions / ActionGroup | items, context, pendingIds, overflow, label → onInvoke | Ordered capability-filtered actions for history, views, flows, theme, copy and view settings. Retain keyboard order and stable overflow IDs. |
| CanvasHeader / CanvasToolbar / CommandToolbar | target, title, zoom, tools, visibility, actions → onZoom, onInvoke | Support separate canvas heading and floating tools. Reserve a canvas portal without forcing all artifact routes into canvas layout. |
| SidePanelBar / PanelTrigger | entries, activeId, open, placement, orientation, labels → onSelect, onToggle | Persistent launcher rail or toolbar independent of panel header. Provide visible labels or accessible names and controlled target IDs. |
| DockedPanel / SidePanel / PanelHeader / PanelBody | edge, size, range, activeId, open, entries, actions, retention → onResize, onSelect, onClose | End dock, header, content region, splitter and optional tab strip. Include portable artifact details and diagnostics examples. |
| BottomPanel | height, range, open, entries, activeId, actions → onResize, onSelect, onClose | Reuse DockedPanel on block-end with vertical resizing. Default closed. Provide diagnostics example. No terminal dependency. |
| Tabs / Tab / TabList / TabPanel | items, value, label, activation, orientation, overflow, status, closable, reorderable → onValueChange, onAdd, onClose, onRename, onReorder, onContextMenu | Controlled strip for panels and artifacts. Include scroll-to-active, keyboard movement, focus after close, optional add menu and reduced motion. Parent owns lifecycle, persistence and history. |
| ModalHost / Modal / Sheet | open, title, description, dismissible, actions, initialFocus, returnFocus → onOpenChange, onConfirm | One overlay stack. Trap modal focus, restore trigger, Escape closes top layer only. Include confirmation, narrow-screen and nested dialog examples. |
| Dropdown / MenuItem / ContextMenu | trigger, groups, checked, disabled, anchor, alignment → onSelect, onOpenChange | Command, radio, checkbox and contextual menus with keyboard navigation and collision handling. |
| Button / IconButton / ButtonGroup | label, icon, variant, size, pressed, disabled, busy → onPress | Accessible names, native semantics, consistent hit targets, pending feedback and state styling. |
| Accordion / AccordionItem | items, expandedIds, multiple, collapsible → onExpandedChange | Heading hierarchy, keyboard disclosure and controlled expansion. Distinct from navigation tree selection. |
| Popover / Tooltip | anchor, open, side, align, offset, content, focusPolicy → onOpenChange | Non-modal interactive content versus descriptive tooltip. Shared portal, positioning and dismiss policy. |
| Input / Select / Breadcrumb / Separator / ResizeHandle | value, options, label, range, orientation, disabled → onChange, onCommit | Form, navigation and geometry building blocks with stable refs, focus and keyboard contracts. |
| ViewTransition | scope, fromKey, toKey, phase, motion, duration → onComplete, onCancel | Content-only transition, immediate fallback, latest navigation wins. Preserve mounted Frames. |
| LoadingBoundary / LoadingState / Skeleton | resourceKey, status, previous, delay, label, shape, lines, dimensions → onRetry | Separate initial load, background refresh and mutation progress. Geometry-matched shell, sidebar, title/tabs, page, frame and panel placeholders. |
| EmptyState / ErrorState / UnavailableState / Notice / Toast | title, detail, severity, code, actions, liveMode → onDismiss, onRetry | Local failures with retry, missing capability and empty states. One announcement per change. No raw errors or stack traces. |

### Composition and customization

Proposed optional file `backstage/config/notebook.ui.json`. An absent file selects the existing default appearance without creating files. Register a versioned schema URI, publish it through the schema catalog, and resolve it offline. For isolated examples start with a fixed tree of typed slots and a few constrained layouts. Avoid a general-purpose HTML interpreter.

```json
{
  "version": 1,
  "preset": "notebook",
  "regions": {
    "sidebar": { "component": "dn.sidebar", "props": { "width": 280 } },
    "topBar.primary": { "component": "dn.title" },
    "topBar.actions": { "items": ["dn.history", "dn.views", "dn.viewSettings"] },
    "sidePanelBar": { "items": ["dn.details"] },
    "bottomPanel": { "items": ["dn.diagnostics"], "props": { "defaultOpen": false } }
  },
  "motion": { "content": "crossfade" }
}
```

The schema must express every row above via region, content-kind, primitive and state-variant registries. Define namespaced IDs, allowed parent and child slots, typed props per component, default values, supported modes, action payloads and available replacement points. Enforce unique IDs, acyclic composition, valid references, one content outlet, finite dimensions and valid accessible labels. Reject executable strings, arbitrary import URLs and action bodies. Missing optional implementations fall back to DN defaults with a diagnostic. Incompatible required replacements fail validation with the precise config pointer. A broken recipe must leave a recovery path through the stock shell.

Precedence from lowest to highest: DN defaults, selected preset, notebook recipe, trusted host bindings, runtime user preferences for permitted fields. Apply capability, view mode, accessibility and viewport constraints last. Persist notebook presentation choices only on explicit edits. Host overrides, recent tabs, sizes and transient UI state remain local and scoped to notebook plus user. Export the portable recipe with capabilities re-evaluated. Keep existing notebook.css and theme variables through aliases. Never export private component IDs without a portable fallback.

```tsx
const registry = createNotebookUI({
  components: { 'example.title': { slot: 'topBar.primary', render: ProjectTitle } },
  actions: { 'example.copy': copyArtifactLink }
})
<NotebookShell graph={graph} ui={recipe} registry={registry} />
```

A component must be both registered and selected by a matching recipe or host binding. Offer four paths in the docs: adjust tokens, set typed props, add or reorder an action, replace a component. Supply a working example of each. Export default subcomponents so a replacement can wrap the original. Forward refs, aria relationships, data attributes, className and controlled callbacks. A custom root must preserve landmarks, portal boundaries and focus restoration. Scope tokens for colors, spacing, type, elevation, focus, sizing and motion to the shell including its portals. No global styling of embedded prototypes.

## Layout and lifecycle rules

- Grid columns are sidebar, flexible content, side panel and optional launcher. Rows are top bar, content and bottom dock. Default bottom dock spans the content column. Sidebar and side panel each own their header. Account for native titlebar insets using host-provided metrics. Preserve the existing canvas-specific overlay and grid background. Narrow displays collapse docks into sheets before obscuring content. Enforce minimum content size, handle zoom, RTL, coarse pointers, keyboard and reduced motion. Never trap focus behind a hidden dock.
- One controller owns selection, route, sidebar, panel and transition state per notebook session. Accept controlled props with standalone defaults. Events carry stable IDs, context and origin. Prevent duplicates on back/forward. Do not copy graph or payload data into the recipe. Resolve selection by stable artifact ID, view and route base. Preserve query/hash state. Ignore stale asynchronous results after notebook changes.
- Resource states are idle, loading, ready, refreshing, empty, unavailable and error. Mutation pending and recovery are separate. Preserve last good content during refresh. Initial loading reserves final geometry, avoids stacked spinner/text, and sets aria-busy. A retry addresses the affected loader. Distinguish no search matches from an empty notebook. Never replace the whole shell on a panel error.
- Keep transition keys scoped to content identity. Title, action and tab updates may animate independently. Reserve outgoing width, remove duplicate focus targets and finish on animation end, cancellation or bounded timeout. Use the existing router transition when available. Skip animation on reduced motion. Portal overlays must not capture snapshots or cover a new session.
- The Frame contract governs iframe, HTML and React content widgets. ContentArea supplies the mount and resolver. Frame owns readiness, sizing, navigation and cleanup. Shell-only updates must preserve iframe identity, form values and scroll. The UI schema does not describe canvas commands or Statefully state semantics.

## Contracts, API and docs

Proposed public exports: design-notebook/ui, /ui/model, /ui/styles.css and /schemas/ui/v1.json alongside /shell. Verify npm files and export maps with a clean consumer. Place owned components under src/client/ui/<Component>/ with component, styles, types, tests and example. Keep the public model free of DOM dependencies. Generate a manifest listing component ID, version, slots, props and modes. Publish resolvable local JSON Schema references, a typed registry and validated examples. Changes to required props, slot meaning or event semantics require explicit compatibility review. Keep unknown future recipes intact and avoid rewriting them during fallback.

Publish the UI schema alongside the portable contract. A consuming server can reference it from its own OpenAPI definitions for settings it already supports. Route authorized changes via the supplied adapter. Support offline static layout resolution from the bundled manifest. Runtime callbacks, focus, transitions and transient panel interactions run locally. Reuse typed domain commands for durable mutations. Server authorization remains independent of UI visibility.

Publish docs/ui/index.md, layout and slot diagrams, configuration reference, customization cookbook, migration guide and one reference page per export. For each page require anatomy, render conditions, controlled/uncontrolled props with types/defaults, events with payload and order, accepted children, data attributes, tokens, keyboard/focus behavior, loading/error variants, replacement example, local/static differences and compatibility notes. Add a runnable gallery with every component and state, a default notebook, a notebook with custom actions and swapped title, and mobile/RTL/reduced-motion examples. Compile docs examples and fail CI on undocumented exports or stale schemas.

## Design Notebook delivery sequence

| Work group | Work | Evidence required |
| --- | --- | --- |
| DN1 | Capture baseline and enumerate all imports, styles, portals, CSS variables and existing shell API consumers. Record differences with generated runtimes before moving vendor files. | Extend tests/shell/shell.test.js, model.test.js, browser-proof.mjs and refresh-diagnostic.mjs. Record local and nested static screenshots, focus order and frame mount counts. |
| DN2 | Add JSON schemas, model, validators, default preset, controller and typed extension registry. | Valid and invalid recipes, wrong-slot, unknown ID, future version, duplicate actions, capability filters and per-instance isolation tested. Clean Node validation imports no React. |
| DN3 | Promote owned primitives and tokens with attribution. Add overlay host, modal, accordion and popover. | Keyboard/pointer tests, Escape hierarchy, focus return, labels, contrast and isolated CSS. Preserve current shell appearance. |
| DN4 | Extract MetaShell, content, sidebar, top bar and actions behind existing shell props. Register home and every artifact renderer. | Existing consumer works unmodified. Custom primary slot uses shared actions. Canvas chrome, view flags and branch navigation work without remounts. |
| DN5 | Deliver tabs, panel launcher, side and bottom docks, transitions and state surfaces. | Standalone details and diagnostics work. Verify focus, resize limits, overflow, interrupted transitions, slow loaders, tab closure and reduced motion. |
| DN6 | Use one renderer and config loader for dev and static export. Add registry manifests, docs gallery and packed-consumer CI. | Clean npm pack consumer runs without desktop sources. Root and nested builds pass. Check exports, styles, examples and no private data. |
| DN7 | Qualify downstream adoption, preserve facade and remove superseded source copies only after parity. | Downstream title-to-tabs fixture passes against the exact pack. Reverting to the stock title requires no fork. Record supported versions and migration notes. |

Each phase remains reversible behind the existing facade. Preserve license provenance for promoted sources. Do not require notebook migration merely to consume updated UI defaults. No package release, schema change or UI implementation is performed by this planning document.
