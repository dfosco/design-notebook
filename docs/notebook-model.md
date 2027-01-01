# Notebook model and renderer contract v1

The notebook is the portable collection of authored files and their relationships. A checkout, an open session and a published projection can all represent the same notebook. Opening it does not authorize migration.

| Concept | Relationship and lifetime | Owner |
|---|---|---|
| Folder, file, asset | Paths organize source and referenced resources. Discovery decides which files participate in an artifact. | Portable format |
| Artifact | Discoverable, addressable unit such as a prototype, canvas, document or site. A component definition can be referenced by multiple instances. | Portable discovery and routes |
| Document | Authored content of an artifact. Preserve executable MDX and legacy canvas records in their existing formats. | Format and replay |
| Canvas | Spatial document containing placed widget instances and connectors between endpoints. Positions and sizes persist. Selection and gestures belong to a session. | Portable geometry and references |
| Widget and Frame | A widget is a placed instance of a type. A Frame hosts a source with viewport, interaction and lifecycle rules. Two Frames can point to one artifact. | Type schema and Frame contract |
| Action, tool, mode | An action performs an operation. A tool groups interactions that invoke actions. A mode changes available interactions. Only authored results belong in the document. | Host unless shared behavior is specified |
| Runtime and adapter | Discovery, resolution, loading and optional writes supply data to views. An adapter translates host services into those operations. | Public interfaces, host implementation |
| Notebook renderer and shell | Resolve the active artifact, compose navigation and content, manage view lifetime. The shell supplies replaceable chrome. | Reference implementation or host |
| Canvas renderer | Present a scene, maintain geometry, render embedded content and dispatch allowed interactions. Dispose subscriptions and frames on unmount. | Replaceable implementation |
| Capability and extension | A capability describes behavior offered at runtime. An extension adds optional semantics with an owner and version. | Declaring provider |

## Selection

Wrap the standard shell in RendererProvider with a value keyed by notebook and/or canvas. Each registration supplies version 1, a function component and a capabilities array. The reference notebook requires navigation and the canvas requires geometry and frames. Components receive the original host props through a host-specific adapter. Keep component identities stable. Replacing the whole shell delegates nested canvas dispatch to that shell. Missing entries use defaults. selectRenderer reports incompatible versions, malformed registrations and missing capabilities before mounting. Never resolve executable components from notebook data. Support declarations grant no write permissions.

## Evolution

Classify changes before implementing. A second Frame viewport uses existing configuration. A new interpretation of connector endpoints needs a portable proposal, old and new fixtures and a compatibility decision. An agent command can stay private. Use owner-qualified extension names and declare supported versions separately. Preserve unknown payloads verbatim and disable edits when preservation is uncertain. Keep credentials, journals and release policy outside the public projection.

Review changes against local editing, static navigation and server disconnection. Pin schema, adapter and fixture revisions independently. Additive optional behavior must pass old fixtures. Breaking behavior requires a new major contract and explicit migration and rollback guidance. Reopening with the prior renderer is part of qualification.
