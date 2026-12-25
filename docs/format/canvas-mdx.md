# Portable Canvas MDX v1

The portable document is a single fenced `json canvas` block. Import the
opt-in ESM codec and JSON Schema through their public package subpaths.
The codec ships TypeScript declarations. Existing loaders and writers are unchanged.

```js
import {
  decodeCanvasMdx, editCanvasMdx, projectPublicCanvas,
} from "design-notebook/canvas-format/mdx";
import schema from "design-notebook/schemas/canvas/mdx-v1" with { type: "json" };
```

The schema covers the JSON payload inside the fence. Use the decoder for
source validation, including unique IDs and connector references.

- `decodeCanvasMdx(source)` checks the structural schema, IDs and references.
  It never executes companion JSX. State, widgets and props can carry unknown data.
- `editCanvasMdx(source, ["state", "title"], "New title")` changes an existing
  scalar of the same type. Unsupported operations throw with a code. Keep the
  source string for edits so unrelated number spellings, extensions, BOM and
  line endings survive. No generic JSX edits or new envelope keys.
- `projectPublicCanvas(decoded)` builds a conservative geometry preview from
  reviewed widget types, IDs, positions, dimensions and surviving edges.
  Treat IDs as public. Props, content, extension payloads and private metadata
  are excluded. This preview cannot replace the full publisher without fidelity
  qualification. The scope flag alone never proves input was sanitized.

Existing authored JSONL stays in place. Use the existing replay reader with
its diagnostics and the owning application's existing writer. A paired notebook
still goes through the host's reconciliation and digest checks. Never infer a
conversion from a missing file. No private journal is required for reading.
Rollback consists of dropping these opt-in imports. Verify with
`node --test tests/canvas-format/mdx.test.js`.
