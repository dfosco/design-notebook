---
name: notebook-canvases
description: Compose portable canvas layouts and edit Canvas MDX without editing JSONL history.
---

# Notebook Canvases

Where local geometry persistence is enabled, move one frame and reopen to verify the change. Static output is read-only.

Use a Canvas for side-by-side states or a visual review. Group related widgets, give comparisons clear headings, and leave spacing for long labels and media. Start with the existing Canvas and supported widgets instead of inventing a renderer-specific type.

Edit the colocated `*.canvas.mdx`. Keep the single `json canvas` fence and its `version`, `canvasId`, and `scope`. Edit the JSON under `state`: use unique widget/connector IDs, finite coordinates, and valid endpoint IDs. Preserve existing IDs. For prototype or Site frames, prefer `props.artifactId` and optional `props.viewId` from a real descriptor. Keep images portable, and don't add live terminal/agent widgets, local credentials, or filesystem paths to a public projection.

The standalone build reads MDX directly. Older authored canvases can build from JSONL when MDX is absent, but do not edit the history or `.canvas.sync.json` by hand. A publication's `scope: "public"` MDX is a projection; never paste it over the original `scope: "authoring"` file.

**Requires Hypercanvas Core:** If authoring MDX is absent, open the Notebook in Hypercanvas or, with it closed, run `npx @dfosco/hypercanvas notebook sync-canvas /path/to/authoring-notebook`. Run again after an offline edit to reconcile it into the log. Preserve both inputs if a conflict is reported. To import permitted changes from an external checkout, follow that checkout's root `AGENTS.md` and keep its publication marker and the authoring Notebook's private base intact.

Verify the arrangement, readable text, links, and frame/media rendering in a built checkout, not just with the app open.

Use `props.frameThemeOverride` (`light`, `dark`, or `system`) for a comparison frame. Leave it unset to inherit. Do not encode theme in a view or flow name.
