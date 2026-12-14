# Getting started with the portable notebook

This checkout contains the [Hyperbase notebook](../examples/hyperbase/notebook) as a complete example and the package source as its standalone runtime implementation. It does not require the Hypercanvas app.

## Run the reference example

```sh
git clone https://github.com/dfosco/design-notebook.git
cd design-notebook
npm ci
npm run dev
```

Open the local address printed in the terminal. The Home page discovers Loopline, Nautilus, and Silo under `design/`. Navigate to any prototype, canvas or document. Direct URLs preserve the artifact ID and prototype view path.

## Make your own copy

```sh
npm run example:init
cd example-notebook
npm ci
npx notebook dev
```

`example:init` refuses to overwrite an existing destination. The copy includes its own `backstage/runtime/`, configs and package lock. Run `npx notebook build` inside it to create `backstage/dist/` for static hosting. Other collaborators with the same files can run the exact same command.

You can also use `npx design-notebook dev <notebook-root>` from the package checkout. The generic CLI accepts an explicit notebook directory; the notebook-local `npx notebook dev` resolves the current directory.

## Author a new artifact

Create ordinary folders for topics or projects; there is no required `prototypes` or `canvases` wrapper. Use `*.prototype/`, `*.canvas/`, `*.site/`, `*.component/` and `*.doc.mdx` conventions described in [the schema](format/notebook-schema.md). Give every artifact a stable ID. A prototype needs a supported `@dfosco/statefully` descriptor and entry. A document needs frontmatter. A canvas begins with a `canvas_created` JSONL record. Do not edit Hypercanvas-managed JSONL history while an app is actively authoring the same canvas.

## Publish

```sh
npx notebook build --base /your-repository/
```

Upload `backstage/dist/` to a static host. Publishing bundles supported prototype code and document/canvas viewing material, not unrelated external Sites. See [publishing](format/publishing.md).

Read [format and version boundaries](format/notebook-schema.md), [authoring](authoring.md) and [the Hyperbase sync notes](migration/hyperbase-sync.md) before extending the runtime. Historical first-look fixtures are retained under `tests/fixtures/` solely for compatibility tests.
