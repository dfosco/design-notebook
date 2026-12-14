# Hyperbase portable runtime migration

**Source:** [dfosco/hyperbase](https://github.com/dfosco/hyperbase), commit `f0215336dafb7405a7d0ac184f28c6acecb33964`, 2026-12-14.

## What changed

- Replaced the root `src/`, `schemas/`, `skills/`, `bin/` and exported runtime surface with the runtime bundled in `hyperbase/backstage/runtime`, including the externalized canvas renderer, component routes, story widgets, portable shell, docs, Site previews, sidebar controls, and Vite/build code.
- Copied the complete Hyperbase repository into `examples/hyperbase/notebook/` as the primary **self-contained** internal example. It includes a separately vendored `backstage/runtime/`, configuration and source artifacts. Its CLI works from that notebook without installing Hypercanvas.
- Changed `example:init` to copy this example into `example-notebook/` without overwriting existing work.
- Moved the old first-look source into `tests/fixtures/first-look/notebook/` for historical behavioral tests. It is no longer the showcased example.
- Updated npm exports, dependencies, lockfile, CLI, README, and format documentation.

## Reference projects

- **Loopline:** acquisition/signup flow; multiple named states, a review canvas and a vision document.
- **Nautilus:** consumer travel journey; multiple states, an annotated design-review canvas and a vision document.
- **Silo:** platform capacity dashboard; chart and project views, synthetic data records, design-review canvas and a vision document.
- **Start here:** an introductory MDX document.

All content in `examples/hyperbase/notebook/design/` is copied byte-for-byte from that Hyperbase revision.

## Source of truth and drift

The package root is the implementation distributed as `design-notebook`. The example's `backstage/runtime/` is a vendored snapshot for portability, not a second API definition. It matches the source Hyperbase snapshot at migration time; subsequent runtime updates must intentionally update both copies or regenerate the example from the package source. Track future refreshes with the upstream commit and diff; do not silently claim the demo runtime is always current.

`backstage/runtime/UPSTREAM.md` in the sample records its earlier relationship to Design Notebook and upstream backports. This migration brings those downstream changes back to the package root.

## Feature boundaries and verification

The reference was built around Vite/React and Statefully prototypes. The portable canvas renderer covers a subset of Hypercanvas's persisted event schema. Newer required canvas events, editor-specific widgets and native agent/capture tools still need compatibility work; read [notebook schema](../format/notebook-schema.md).

Validation gates for this change:
1. `npm ci` at the package root and in the copied example.
2. `npm test`, including historical first-look fixtures and portable API tests.
3. `npm run dev` and `npm run build` against the embedded Hyperbase example; inspect direct routes for Loopline, Nautilus and Silo and all three canvases.
4. `npm run example:init`, then `cd example-notebook && npm ci && npx notebook dev` and `npx notebook build`.
5. Static route checks with a non-root `--base` prefix and both themes.

**Release qualification:** the old `0.10.0-first-look` freeze and proof artifacts are historical evidence. They do not prove this new source tree passes a consumer qualification. A new freeze, lockfile validation and browser review are required before treating it as release-ready.
