# Frame v1 — portable source widget

Design Notebook owns this contract. A Frame is a source-backed rendering surface, not a canvas engine or an application window. Embed widgets are specializations; a placement's stable ID, coordinates and size remain owned by the canvas document. The same source can be mounted in several placements.

```json
{"id":"checkout-frame","type":"frame","position":{"x":80,"y":100},"props":{"width":800,"height":450,"frame":{"version":1,"title":"Checkout","renderMode":"iframe","source":{"kind":"artifact","artifactKind":"prototype","artifactId":"checkout","viewId":"empty"},"appearance":{"theme":"dark"},"fallback":{"type":"text","text":"Checkout preview unavailable"}}}}
```

- Schema: `design-notebook/schemas/frame/v1`; canvas placement schema: `design-notebook/schemas/canvas/frame-widget-v1`; shared fixtures: `design-notebook/frame/fixtures`.
- Pure validation, normalization, provider URL resolution and browser-safe types: `design-notebook/frame`. Validation also checks semantic URL safety and JSON-serializability. Optional fields are retained verbatim.
- Portable React renderer: `design-notebook/frame/react`. DOM renderer: `design-notebook/frame/dom`.
- Source kinds: external URL (optional Figma/CodePen provider), stable artifact/view, story/export/collection, inert HTML markup, registered React view, and opaque host extension. Render modes are iframe, HTML, and React; a source reference is not executable code. Only a trusted host supplies the actual React component, resolved entry URL or policy.
- Width/height in the placement own physical geometry; optional viewport dimensions/fit and appearance describe requested content presentation. No document can grant itself native privileges, script execution, sandbox tokens or network capability. HTML uses a restrictive DOM allowlist, not raw HTML insertion. Extensions and unresolved views display explicit fallback text. Existing views remain responsible for their own viewport/theme policy during migration.
- Generic Frame placements are accepted by the current JSONL reader/scene adapter as an additive bridge to the MDX contract; no legacy data is rewritten. Existing prototype, Site, story and Figma projections remain compatible. Published Site screenshots are retained. The non-interactive DOM view cannot directly mount a registered React view; the interactive runtime can receive trusted React children.

The shared Frame schema must be referenced from the forthcoming authoritative Canvas MDX and OpenAPI contracts in notebook-core. The legacy JSONL event schema remains supported; the separate Frame placement schema avoids making existing event validators depend on unresolved remote schema IDs. Hypercanvas must consume the fixtures against its independent implementation, keep editor behavior out of portable documents, and avoid duplicate persistence.
