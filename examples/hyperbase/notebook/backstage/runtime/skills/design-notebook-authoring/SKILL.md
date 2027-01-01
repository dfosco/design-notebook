---
name: design-notebook-authoring
description: Choose a portable Notebook artifact, design its content and verify it locally or in a static build.
---

# Design Notebook authoring

In a standalone checkout run `npm ci`, then `npx notebook dev` and `npx notebook build`. Follow the host's binding instructions for live work. Verify the target notebook before using a connected operation or CLI and read back uncertain writes before retrying.

- [design-notebook-publishing](../design-notebook-publishing/SKILL.md)
- [notebook-canvases](../notebook-canvases/SKILL.md)
- [notebook-components](../notebook-components/SKILL.md)
- [notebook-docs](../notebook-docs/SKILL.md)
- [notebook-prototypes](../notebook-prototypes/SKILL.md)
- [notebook-sites](../notebook-sites/SKILL.md)
- [statefully](../statefully/SKILL.md)

The app-installed Demo ships its current defaults in `backstage/config/examples/`. That folder is reference-only and is refreshed by the app. Do not edit files there to configure the Notebook. Copy the file you need to `backstage/config/` and edit the copy, or edit the existing active override if the Notebook already has one.

Choose the surface by what the reader needs: a Doc for a guided narrative, a Canvas for spatial comparison, a prototype for interaction, or a Site for a reference to a separately hosted experience. Use the matching skill beside this file. Inspect adjacent artifacts and confirm the intended audience, task, and success state before writing. Prefer a small working example over placeholder content. Keep labels meaningful, text legible, and interactive controls usable by keyboard.

In the standalone Demo/starter, the repository root is the notebook. Author at the root or in ordinary folders, outside `backstage/`; a `notebook/` folder is optional. In a Hypercanvas publication checkout, follow its `notebook-content/` layout. Keep existing artifact conventions, stable IDs, and relative asset paths. Do not edit the vendored runtime or generated site. Keep credentials, private URLs, machine paths, session state, and unapproved captures out of portable sources. Preview the result without them.

## Verify from the checkout root

1. Run `npm install`, then `npm run dev`. Open the URL printed by the dev command, navigate from Notebook Home to the changed artifact, and exercise the change at its direct URL.
2. Run `npm run build`. For the starter, serve `backstage/dist/` with directory indexes. For a Hypercanvas publication checkout, run `npm run preview` to serve `dist/`. Test the built site, not just dev: reload a direct link, check media and embedded views, and repeat under the intended base path if the site won't live at `/`.
3. Check output and browser diagnostics. Fix unresolved references or unsupported content rather than treating a placeholder as success. Do not publish, push, or deploy as part of local verification.

**Requires Hypercanvas Core:** Live selection and canvas mutations through `hypercanvas canvas ...`, app-managed artifact operations, Canvas log reconciliation or publication checkout import, and app capture/publishing operations. The standalone runtime does not include those capabilities. Use the corresponding Core CLI only against an explicitly authorized Notebook.
