# Design Notebook

Three production-style demo projects: Silo, Loopline and Nautilus. Each has an interactive prototype, a design vision and a review canvas. See the [implementation guide](backstage/demo-implementation-guide.md).

## Work locally

With Node.js 22.12 or later in the 22.x series, or Node.js 24 or later, run from the notebook root:

```sh
npm install
npx notebook help
npx notebook dev
```

Open the address printed in the terminal. Notebook Home lists the notebook's artifacts by folder. Open a card or use the sidebar to view an artifact; you can also open its URL directly. The repository itself is the notebook: put artifacts at the root or in folders such as `design/` and `research/`. Existing `notebook/` folders are ordinary content folders, not required. The runtime excludes `backstage/` from artifact discovery.

`npm install` links the runtime checked into `backstage/runtime/` and makes the local `notebook` command available through `npx`. You can also use `npm run dev` and `npm run build`.

Restart `npx notebook dev` after adding dependencies, prototype entry points, or story files so Vite can scan them at startup. Public URLs are `/<prototype-id>[/<view>]`, `/canvas/<id>`, `/sites/<id>`, `/docs/<id>`, and `/components/<id>`. A `.component` folder appears as a single artifact; its route uses the ID in `.hypercanvas-artifact.json`, or the folder name without `.component` if there is no marker. Prototypes that manage their own routing must use the runtime mount as their router base; see the Loopline Signup entry for an example that works in dev and under a static build prefix.

`usePrototypeRoute()` reads the mount from the runtime's HTML, so the same Statefully entry works at either URL. React Router prototypes can use `currentPrototypeRouteBase()` as their `basename`. Story and component-set widgets resolve `.story.*` or `.stories.*` modules by notebook-relative path, file stem, or enclosing `.component` name. Component pages render the stories directly inside their `.component` folder. Static builds bundle these stories as well as those referenced by canvas widgets; treat those stories and their imports as public content.

On a prototype with multiple configured flows, use **Switch flow** in the bottom notebook toolbar. Portable prototype links can also select a configured Statefully flow with `?flow=<prototype-id>/<flow-name>`. Descriptor views remain directly addressable and are not flows. Use `flowSelection="route"` on the prototype's `PrototypeProvider` to apply the selected flow.

For prototypes with generated `prototype-<hash>` IDs, the public route uses the slug of the `.prototype` folder. A matching `.prototype` folder prefix in an authored view path is omitted from the public URL but retained in the embedded prototype's route. Artifact IDs do not change. Use distinct folder slugs to prevent public route collisions.

Exported canvases render Link Preview and GitHub cards from saved metadata without fetching link or GitHub content at build time. Figma previews use Figma's embed host and still require the file's sharing permissions to allow the viewer access.

For authoring instructions and the bundled agent skills, start with [AGENTS.md](AGENTS.md). Local authoring and builds do not need Hypercanvas Core.

### Hide folders from the sidebar

Set the top-level `sidebarIgnored` array in `hypercanvas.config.json` (JSON or JSONC). Use the existing config if present; the demo checks the repository root, `config/`, then `backstage/config/`. Patterns are relative to the repository root. For example:

```jsonc
{
  "sidebarIgnored": ["/drafts/", "research/**/archive/"]
}
```

`/drafts/` matches only the root folder. An unanchored name such as `archive/` matches at any depth. As in `.gitignore`, a negation cannot restore a child of an excluded parent. An explicit array replaces the defaults (`backstage/`, `publish/`, `data/`, `components/`, `config/`, `node_modules/`, `.*/`); `[]` disables these configurable exclusions, not the sidebar's internal or underscore rules.

If you keep an older `notebook/` folder, update anchored rules to include it (for example, `/notebook/drafts/`).

The setting affects the sidebar and Home listings, including search, in local dev and in the next static build. It does not remove content from the build or disable direct links or references. It is not a privacy or publication control.

## Start a new repository from this demo

After running `npm install` in the demo folder, run:

```sh
npx notebook repo new ../my-demo-notebook
cd ../my-demo-notebook
npm install
npx notebook dev
```

`notebook repo new` copies the notebook, bundled runtime, and build workflow into a fresh folder and initializes Git on `main`.

To put the notebook on GitHub, create an **empty** GitHub repository (no README or license), then run these from the new notebook:

```sh
npx notebook repo connect YOUR-USERNAME/my-demo-notebook
npx notebook repo publish
```

`notebook repo connect` also takes the repository URL, `https://github.com/YOUR-USERNAME/my-demo-notebook`. It sets or replaces `origin` locally without contacting GitHub.

Review your files before publishing. `notebook repo publish` stages all changes Git would normally include, commits them with the message `Publish notebook` (or your own, with `-m "<message>"`), and pushes `main`. It refuses to add `.env`-prefixed files unless they end in `.example`. If a push fails, your commit stays local; run `notebook repo publish` again after fixing the push error.

Git is required. `notebook repo publish` needs GitHub credentials and triggers the portable notebook build. Set Settings → Pages → Source to GitHub Actions to deploy the same runtime. The equivalent npm scripts are `npm run repo:new -- <directory>`, `npm run repo:connect -- <owner/repo>`, and `npm run repo:publish -- [-m <message>]`.

## Build a static site

```sh
npx notebook build
```

The Pages workflow builds with the configured Pages base path, checks the notebook in Chromium and deploys `backstage/dist/`. Serve the contents of `backstage/dist/` from any static host that serves directory index files. The exported site opens at the configured start page (Start here in this demo) and keeps direct links to artifacts. The Home grid and artifact catalog are included in the build; they don't need a running Hypercanvas server. To serve the notebook under a path such as `/my-notebook/`, build with that base and mount the output there:

```sh
npx notebook build --base /my-notebook/
```

For canvas prototype frames, use the prototype descriptor's `artifactId` and, optionally, an authored `viewId`. Older root-relative `src` routes still work when they identify a portable prototype and a unique authored view. The viewer carries their query and fragment to the local or built prototype URL; it does not embed an arbitrary URL.

GitHub Actions builds on main, tests the portable viewer, saves screenshots in **notebook-browser-evidence**, and deploys the static output to Pages. The workflow never publishes the older generated Hypercanvas viewer. Browser tooling is installed separately from the locked notebook dependencies.
