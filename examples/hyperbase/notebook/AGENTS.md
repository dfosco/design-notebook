# Notebook authoring

Start with [Notebook authoring](backstage/runtime/skills/design-notebook-authoring/SKILL.md) to choose an artifact and verify the result. Then read the relevant skill:

| Work | Skill |
| --- | --- |
| Write a Doc or embed an artifact | [Notebook Docs](backstage/runtime/skills/notebook-docs/SKILL.md) |
| Compose or edit a Canvas | [Notebook Canvases](backstage/runtime/skills/notebook-canvases/SKILL.md) |
| Design an interactive prototype | [Notebook Prototypes](backstage/runtime/skills/notebook-prototypes/SKILL.md) |
| Add a reference Site and its previews | [Notebook Sites](backstage/runtime/skills/notebook-sites/SKILL.md) |

Run `npm install`, `npm run dev`, and `npm run build` from this root. Author at the root or in content folders such as `design/` and `research/`, not under `backstage/`. Follow the skill's **Requires Hypercanvas Core** boundaries; ordinary source edits, local preview, and static build do not need the app.

In the app-installed Demo, `backstage/config/examples/` mirrors the app defaults and is never loaded as configuration. Copy a reference file to `backstage/config/` before editing, or edit the existing active override.

For demo project acceptance and structure, read [the implementation guide](backstage/demo-implementation-guide.md).

- [statefully](backstage/runtime/skills/statefully/SKILL.md)
- [design-notebook-publishing](backstage/runtime/skills/design-notebook-publishing/SKILL.md)
- [notebook-components](backstage/runtime/skills/notebook-components/SKILL.md)
