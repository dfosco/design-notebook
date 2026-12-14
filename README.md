# Design Notebook

A portable, file-first notebook for product design. Collect working prototypes, canvas reviews, MDX documents, component stories, and external Sites in an ordinary directory. Work on those files with your editor or agent. Run the same viewer locally or publish a static copy, without requiring the Hypercanvas desktop app.

**This repository's reference implementation is synchronized with the standalone runtime bundled in [dfosco/hyperbase](https://github.com/dfosco/hyperbase).** The bundled Hyperbase example replaces the former first-look starter.

## Try the complete example

From a clone of this repository:

```sh
npm ci
npm run dev
```

Open the URL printed by the server. This runs [examples/hyperbase/notebook](examples/hyperbase/notebook), with the Loopline, Nautilus, and Silo projects, their review canvases, documents, named prototype views, and state fixtures.

To make a disposable but independently runnable copy:

```sh
npm run example:init
cd example-notebook
npm ci
npx notebook dev
```

The copy includes its own `backstage/runtime`. It is not a symlink to the desktop application or to this source checkout. `npm run example:init` refuses to overwrite an existing `example-notebook/`. You can also use `npx notebook build` inside the copy; output goes to `backstage/dist/`.

## What lives in a notebook?

| Kind | Portable source | Browser route |
| --- | --- | --- |
| Prototype | `name.prototype/name.prototype.json`, executable entry and optional `state/*.flow.json` | `/<id>` and named view paths |
| Canvas | `Name.canvas/Name.canvas.jsonl` plus optional authoring `.canvas.mdx` | `/canvas/<id>` |
| Document | `name.doc.mdx` with YAML frontmatter | `/docs/<id>` |
| Site | `name.site/name.site.json` and optional captured assets | `/sites/<id>` |
| Component | `Name.component` with `*.story.jsx` or `*.stories.jsx` | `/components/<id>` |

Ordinary folders are organizational groups, not prescribed `prototypes/` or `canvases/` containers. Stable artifact IDs, not folder addresses, are the reference keys. The runtime excludes its own `backstage/` infrastructure from discovery.

A root or `backstage/config/` `hypercanvas.notebook.json` records notebook identity and navigation. The format can be consumed without the Hypercanvas app. See [Notebook schema and boundaries](docs/format/notebook-schema.md) for precise rules, canvas event compatibility and the distinction between saved content and its editor.

## Runtime, client, and editor are separate

- **Format:** portable files, identity, references, schemas and canvas event history.
- **Runtime:** the `design-notebook` package discovers content, resolves it, serves a viewer with Vite, builds prototypes and exports a static site.
- **Client:** the browser shell renders navigation, canvases, documents, Sites and components.
- **Hypercanvas:** an optional native authoring host. It owns rich canvas editing, agent integration and notebook lifecycle services; the portable viewer does not replicate all desktop editing operations.

Local geometry edits are supported on canvases where the portable runtime provides persistence. A static publication is a view, not a remote authoring service. A referenced external Site is not deployed by publishing the notebook.

## Development

```sh
npm ci
npm test
npm run build
```

The primary npm package exports the portable runtime, discovery API, schemas, viewer and CLI. `npx design-notebook dev <notebook-path>` can serve another notebook; `npx notebook dev` is the convenient notebook-local command in a self-contained repository.

- [Notebook conceptual and technical schema](docs/format/notebook-schema.md)
- [Hyperbase synchronization and compatibility notes](docs/migration/hyperbase-sync.md)
- [Getting started](docs/getting-started.md)
- [Artifact format](docs/format/artifacts.md)
- [Canvas JSONL](docs/format/canvas-jsonl.md)
- [Publishing](docs/format/publishing.md)
- [Long-term design vision](DESIGN-NOTEBOOK.md)

The Hyperbase example is pinned to source commit `f0215336dafb7405a7d0ac184f28c6acecb33964`. Historical first-look fixtures and release evidence are preserved separately for regression work, not as the primary example.
