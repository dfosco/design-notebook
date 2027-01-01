---
name: statefully
description: Author Statefully prototype flows, reusable objects, record collections, and independent typed flow selections.
---

# Statefully prototype data

Inspect the existing prototype entry, descriptor, and package version. For a portable React prototype, follow its `PrototypeProvider` setup with the generated `virtual:statefully-data-index` and hooks from `@dfosco/statefully/react`. Keep scenarios and entity data beside the prototype to keep it independently runnable.

| File | Use |
| --- | --- |
| `*.flow.json` | Scenario or page data. Use ordinary flows for the primary scenario selection. |
| `*.object.json` | Reusable value. A `{"$ref":"fixture-name"}` reads the whole value. Keep the referenced value unwrapped. Use `"$global": ["shared-name"]` to merge a shared object into the flow root. |
| `*.record.json` | Collection of entries with stable, unique `id` fields. |

Use `useFlowData(path)` for the active scenario, `useObject(name, path)` for a reusable value, and `useRecords(name)` for a collection. In Statefully, `useRecord(name, id)` takes an ID value. For a route parameter, use `useRouteRecord(name, { param, field })` with the supplied route params. Preserve prototype scope and check named references against the actual data index. Avoid cyclic references and handle missing or empty data.

The starter pins Statefully 0.2.1. It does not export `useTypedFlowData`. Use separate ordinary flows for alternate scenarios. Only use independent typed selections if both the installed React adapter and the viewer support them. Preserve named views for routes and test theme changes without resetting the scenario.

Use scenario files for shareable data and Statefully overrides where the installed prototype uses them. Keep transient component interaction local. Verify the default and alternate states, an unknown record, and direct links in dev and a nested static build.
