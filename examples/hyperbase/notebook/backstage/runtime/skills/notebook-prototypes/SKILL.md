---
name: notebook-prototypes
description: Design and author portable React/Statefully prototypes, named views, and their assets.
---

# Notebook Prototypes

Choose one flow to demonstrate. Render the starting state, primary action, and a meaningful result; add a named view for any alternate state readers should open directly. Use synthetic data, semantic controls, CSS local to the prototype, and visible focus. Test missing or empty data as well as the ideal state.

Use a `<name>.prototype/` folder and colocated `<name>.prototype.json` for a new portable prototype. Follow the adjacent prototype's layout: the version-1 descriptor includes `formatVersion`, stable `id`, `title`, runtime `{"id":"@dfosco/statefully","version":"0.2.1"}`, and a relative `entry` such as `src/index.html`. Each `views` entry has a stable `id`, `title`, and `/`-prefixed `path` implemented by the prototype. The Demo's Loopline Signup is a working example. Preserve legacy entry conventions when editing an existing legacy artifact instead of migrating its routes as a side effect.

Use the checkout's existing dependencies and Statefully data conventions. Put styles, fixtures, and assets beside the prototype; do not rely on a separately running local service, workstation paths, or app-internal source imports. Link from Docs or Canvases using the descriptor ID and a real view ID, not a hardcoded dev port.

Preview the prototype directly and embedded. Exercise the interaction, reload each changed named view, and verify assets and links in the static build at the intended base path.

Theme is presentation state. Import `usePrototypeTheme` from `design-notebook/runtime/react` and pass the Statefully theme to it. Do not duplicate named views or flows for light and dark. Use the same view in both themes and test the toolbar without resetting the interaction.
