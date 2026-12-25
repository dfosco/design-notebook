# Shell slot contract v1

This optional host contract leaves NotebookShell and notebook files unchanged.
It does not register UI, select a runtime, enable editing, or persist state.

Validate the combined host and extension manifest against
`design-notebook/schemas/shell/slots-v1` (JSON Schema draft 7) before calling
`resolveShellSlots` from `design-notebook/shell/slots`. Both imports work
without loading React or Vite. Conformance examples live in
`tests/shell/slots.test.js`.

```json
{
  "version": 1,
  "slots": [
    { "id": "tree", "area": "sidebar-body", "component": "NotebookTree" },
    { "id": "project", "area": "sidebar-body", "component": "ProjectTree", "replaces": "tree" }
  ]
}
```

The host owns layout. It groups resolved entries by area, preserving ascending
order and declaration order for ties. Areas are sidebar-header, sidebar-body,
sidebar-footer, top-bar, top-bar-actions, tabs, content, sidepanel-bar,
sidepanels, bottom-panel and overlays. Missing areas contribute nothing.
Order defaults to zero. A replacement keeps its target's position unless it
specifies an order. IDs are globally unique. Only one replacement may target
an original slot in the same area. Missing targets, chains and cycles fail.

Use a host-controlled registry to map component names to trusted components.
Pass each component its resolved slot and host-managed state via
`ShellSlotProps<State>`. The host handles onStateChange and keys state by
resolved ID. Component names must never trigger arbitrary module imports.
