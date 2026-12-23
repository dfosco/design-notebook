# Portable notebook: conceptual and technical schema

**Baseline:** `dfosco/hypercanvas` notebook reader, public manifest v2 and persisted canvas v2 contract; `dfosco/hyperbase` portable runtime at commit `f0215336dafb7405a7d0ac184f28c6acecb33964`.

**Principle:** a notebook is user-owned content, not a Hypercanvas database dump. An application or agent reads and produces its files; a runtime resolves and displays them; a client presents them. The file contract must not require the desktop app to view a notebook.

## 1. Conceptual entities

| Entity | Responsibility | Identity/lifecycle |
| --- | --- | --- |
| Notebook | A filesystem root collecting design artifacts, ordinary folders, settings and optional publishing instructions | Stable manifest `id`; lives independently of any UI |
| Artifact | A prototype, component, canvas, document or Site | Stable logical `id` and `kind`; can move between ordinary folders |
| Descriptor | Validated metadata about an artifact, its executable entry, views and references | Stored next to artifact content, not in application session state |
| View or flow | Addressable variation/state of an artifact | `view.id`; prototype routes and Statefully flow files are related but distinct |
| Canvas | Spatial composition referring to other artifacts and containing freeform widgets/connectors | Saved event stream; derived scene is a projection, not canonical storage |
| Document | Narrative MDX with metadata and embedded artifact views | `*.doc.mdx`; frontmatter provides identity |
| Site | Reference to an independently hosted product or screenshot | External ownership and availability survive notebook publication |
| Runtime | Content discovery, validation, resolution, Vite dev/build and publication | Replaceable implementation of the format; not the source of truth |
| Client | Viewer shell, navigation, rendering and supported local interactions | No durable content ownership |
| Authoring host | Hypercanvas or another editor/agent that writes notebook files | Optional; app state and user preferences are not notebook data |

A canvas placement references an artifact by ID. Multiple placements may reference the same source. Removing the placement does not delete the source. Documents provide sequential explanation; canvases provide spatial comparison.

## 2. Directory contract

An illustrative notebook:

```text
my-notebook/
  package.json
  backstage/
    config/
      hypercanvas.notebook.json
      hypercanvas.config.json
    runtime/                       # optional bundled standalone runtime
  design/
    Loopline/
      loopline-signup.prototype/
        loopline-signup.prototype.json
        src/index.html
        src/main.jsx
        state/default.flow.json
      loopline-design-review.canvas/
        loopline-design-review.canvas.jsonl
        loopline-design-review.canvas.mdx
      loopline-vision.doc.mdx
    Components/
      PrimaryButton.component/
        PrimaryButton.story.jsx
```

Ordinary folders can be nested and renamed. Artifacts may exist at the root or inside ordinary folders, but one artifact must not contain another. `backstage/` is infrastructure, not an artifact group. The browser runtime excludes dependency/build/private directories such as `node_modules`, `dist` and `backstage` from discovery. Hidden and sidebar-ignored content are presentation filters, not security boundaries.

Hypercanvas-created artifacts can contain `.hypercanvas-artifact.json` identity markers. New portable descriptors also carry stable IDs. Do not recalculate IDs from directory names if explicit identity exists. Leading underscores can hide a folder in the app without changing its logical ID.

## 3. Notebook manifest and versions

```json
{
  "formatVersion": 2,
  "schemaVersion": 2,
  "id": "default-design-notebook",
  "title": "Design Notebook",
  "pages": [],
  "publishing": { "mode": "standalone" }
}
```

Hypercanvas locates the manifest at `backstage/config/hypercanvas.notebook.json` or at the legacy root path. The public `@dfosco/hypercanvas/notebook/manifest` contract validates the top-level shape and normalizes navigation. `formatVersion: 2` is the manifest format; `schemaVersion: 2` is a separate structural migration level. Application release versions are not file-format versions.

`pages` is a registration/navigation inventory when provided. The Hyperbase portable runtime discovers artifacts from descriptors, so an empty `pages` array does not mean an empty notebook. Never treat a manifest-only check as proof that artifact files, references or navigation are valid. Invalid, missing, duplicated, escaping and unavailable entries must yield diagnostics rather than silently bind to a different file.

`hypercanvas.config.json` controls browser presentation such as `sidebarIgnored` and `startPageId`. This is separate from the notebook manifest and from per-user desktop settings.

## 4. Artifact contracts

| Kind | Descriptor and minimum payload | Browser behavior |
| --- | --- | --- |
| Prototype | `<slug>.prototype/<slug>.prototype.json`: `formatVersion`, `id`, `title`, `runtime`, `entry`, `views[]`; entry HTML/JSX; optional `state/` data | Runs named views in an isolated prototype mount; flow and theme are separate dimensions |
| Component | `<Name>.component/` with one or more `.story.*` / `.stories.*` exports | A single artifact exposes story exports and is usable in component pages and canvas widgets |
| Canvas | `<slug>.canvas/<slug>.canvas.jsonl`; optionally `<slug>.canvas.mdx` | Replays ordered events into widgets, placements and connectors |
| Document | `<slug>.doc.mdx` with `---` YAML frontmatter including `formatVersion`, `id` and `title` | Compiles trusted authored MDX with explicit imports (for example `Prototype` from `design-notebook/docs`) |
| Site | `<slug>.site/<slug>.site.json` with ID, title and published URL/views; optional screenshots | Renders snapshots and links; live embed availability depends on the Site's host |

A prototype runtime declaration in the current portable reference is `{ "id": "@dfosco/statefully", "version": "0.2.1" }`. The renderer does not silently substitute another runtime or version. View paths must stay within the prototype route; Statefully flow names and `?flow=` selection are not additional artifacts.

Per-artifact descriptor `formatVersion: 1` does **not** conflict with notebook manifest version 2. These version numbers cover different contracts.

## 5. Canvas event log

Canvas JSONL contains **one JSON object per line**, with an initial `canvas_created`. Records apply in order to materialized state. The saved log is the source; the scene is a projection.

```json
{"event":"canvas_created","formatVersion":1,"canvasId":"review","title":"Review","widgets":[],"connectors":[]}
{"event":"widget_added","widget":{"id":"primary","type":"prototype","position":{"x":48,"y":64},"props":{"artifactId":"loopline-signup","viewId":"empty","width":1040,"height":740}}}
{"event":"widget_moved","widgetId":"primary","position":{"x":80,"y":80}}
```

Widgets have stable IDs, optional type, position and props. Prototype frames reference `props.artifactId` and `props.viewId`. Dimensions live in widget props; connectors refer to widget endpoints with `start.widgetId` and `end.widgetId`. Unresolved references must be reported or represented as unavailable, not rewritten to unrelated sources.

**Full Hypercanvas persisted contract:** `canvas_created`, widget add/update/move/remove, settings/source updates, widget replacement, connector add/remove/replace/update/waypoints, compound layout update and restoration. Format v2 adds required compound layout events (including `canvas_layout_updated` and `canvas_layout_restored`); old readers must reject required unknown events.

**Current portable implementation (`src/canvas-format/index.js`):** validates and applies `canvas_created`, `widget_added`, `widget_updated`, `widget_moved`, `widget_removed`, `connector_added`, `connector_removed` and `connectors_replaced`. It recognizes additional Hypercanvas event names but does **not** fully apply them. Unsupported required events are incompatibilities; they must never be treated as successfully replayed state. This is a material gap relative to the Hypercanvas app, not an alternative definition of the full schema.

The Hypercanvas app also maintains a colocated `.canvas.mdx` authoring representation and synchronizes it with its JSONL history. An external author should edit the MDX authoring block and reconcile through `npx @dfosco/hypercanvas notebook sync-canvas` while the app is closed, rather than hand-editing the app's managed JSONL or synchronization base. The portable viewer consumes the saved JSONL.

For the authoritative full canvas format see `dfosco/hypercanvas/packages/storyboard/docs/canvas-document.md` and `packages/storyboard/src/core/canvas/canvas-document.schema.json`. The bundled `schemas/canvas/v1.schema.json` specifies the portable subset.

## 6. Reference resolution and routes

- All notebook-relative and artifact-relative paths must remain inside the notebook filesystem root. Reject traversal, absolute paths and symlink escapes before reading.
- Resolve stable IDs independently of folder moves. Duplicate IDs, duplicate route claims, malformed view paths and conflicting artifacts produce diagnostics.
- The canonical browser routes are `/<prototype-id>[/<view>]`, `/canvas/<id>`, `/docs/<id>`, `/sites/<id>` and `/components/<id>`. The runtime keeps preview iframe mounts under `/__notebook/prototypes/<id>/...` so they cannot recursively load the notebook shell.
- Static builds use a configurable `--base` prefix and preserve the same logical IDs and view links.
- An external Site remains external. A published notebook does not deploy or copy its live application; saved screenshots and link metadata are fallback material.

## 7. Runtime and authoring boundaries

```text
Filesystem Notebook
  -> discovery + schemas + diagnostics
  -> artifact/reference graph
  -> runtime (Vite dev, refresh events, build, static publisher)
  -> browser shell / embeds / canvases / Docs / Sites
          ^
          |
  optional Hypercanvas authoring host (writes files, runs agents)
```

`design-notebook` owns portable `discoverNotebook`, `createNotebookRuntime`, `buildNotebook`, `publishNotebook` and the browser shell. Local development watches files and emits `design-notebook:refresh` with revision and graph diagnostics. The local canvas geometry endpoint can persist selected positioning changes with revision checks; the published viewer has no equivalent durable write service. A notebook’s source code, assets and canvas events remain authoritative.

Application-specific agent sessions, native frame captures, diagnostic logs, settings and UI state belong to Hypercanvas or its `.hypercanvas/` private state. They are **not** required to open or publish a portable notebook.

## 8. Compatibility and evolution

The desktop and portable implementations share the broad artifact model but do not have feature parity. Keep three layers explicit:

1. **Normative format:** the on-disk notebook and persisted canvas contracts.
2. **Portable implemented subset:** what this pinned runtime can discover, replay, embed and publish.
3. **Hypercanvas authoring features:** actions, editor behaviors and newer canvas events that may not yet be portable.

When the format gains a required event, version-gate it and test both modern replay and rejection by older consumers. Preserve unknown optional metadata where possible. If a widget or Site is unavailable, show diagnostics or a fallback without crashing unrelated content.

Reference source:
- `dfosco/hypercanvas/packages/storyboard/src/core/notebook/manifest.ts`
- `dfosco/hypercanvas/packages/storyboard/src/core/notebook/reader.node.ts`
- `dfosco/hypercanvas/packages/storyboard/src/core/notebook/schema.ts`
- `dfosco/hypercanvas/packages/storyboard/src/core/canvas/canvas-document.schema.json`
- `dfosco/hyperbase/backstage/runtime/src/core/artifacts/discovery.js`
- `dfosco/hyperbase/backstage/runtime/src/canvas-format/index.js`

## Frame source widget

The additive [Frame v1 contract](frame.md) defines the common source and render metadata for iframe, HTML and React widgets. It is the normative shared placement payload for the forthcoming Canvas MDX schema; existing event-log and viewer adapters remain compatible during migration.
