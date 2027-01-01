---
name: design-notebook-renderer
description: Maintain Design Notebook discovery, portable contracts, rendering and conformance in the source repository.
---

# Trace a renderer change

Start with a failing notebook in a disposable copy. Use the root package for development. The example carries an independent runtime, so verify which one you exercised.

| Symptom | Trace and check |
| --- | --- |
| Missing artifact | Inspect src/core/artifacts/discovery.js and schemas. Preserve unknown fields and legacy input. Compare discovered paths with the static manifest in src/core/publisher/index.js. |
| Empty story | Follow storyPaths through src/core/runtime/story-modules.js and src/client/shell/story-preview.js. Exercise named exports on a component page and in a frame. |
| Broken Doc or Site | Compare src/core/docs and src/client/docs or src/client/sites with the static output. Test a missing preview and a nested URL. |
| Frame or shell difference | Check src/frame and src/client/shell against package exports. Run node --test conformance/tests/runner.test.mjs on revisions containing the kit. Test unavailable contributions in static mode and keep host operations out of portable documents. |
| Canvas data loss | Check src/canvas-format and src/canvas-renderer. Round-trip MDX extensions and legacy input. Keep recovery data private. |

Run npm test and npm run build. Verify prototype routes with a named view, alternate flow and direct reload under a nested base. Compare local geometry persistence with read-only output.

Edit portable instructions in skills/. Mirror changed guides into examples/hyperbase/notebook/backstage/runtime/skills and list them in both package manifests. Run node --test test/portable-skills.test.mjs. Downstream maintainers should compare against the previous pin before copying changes into managed templates. Preserve modified user copies and report duplicate names for manual reconciliation.
