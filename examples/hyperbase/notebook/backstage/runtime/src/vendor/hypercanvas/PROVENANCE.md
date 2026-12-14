# Hypercanvas chrome provenance

The shared chrome primitives in this directory are vendored from `@dfosco/hypercanvas` 0.70.0-beta.0, MIT licensed, at upstream commit `bf1b4bc3a3158f90f37600e9e270ab68e6d0bd7f`. The notebook and toolbar presentation was refreshed against upstream commit `32355097147937081a3cca29a463090dd2f8d1c0`. The copied license is [LICENSE](./LICENSE).

## Source closure

| Vendored path | Upstream path | Upstream SHA-256 |
| --- | --- | --- |
| `chrome/ui/sidebar.jsx` | `packages/storyboard/src/internals/chrome/ui/sidebar.jsx` | `3e63ee8f92854f53c218e824df6991c80e313c547355d04bd3315f7f160eca0a` |
| `chrome/ui/button.jsx` | `packages/storyboard/src/internals/chrome/ui/button.jsx` | Checked against the current checkout at build time |
| `chrome/ui/input.jsx` | `packages/storyboard/src/internals/chrome/ui/input.jsx` | Checked against the current checkout at build time |
| `chrome/ui/separator.jsx` | `packages/storyboard/src/internals/chrome/ui/separator.jsx` | `cf39735596b056e775b1f2896ea0bd292022126038b85de257e90d365ee40202` |
| `chrome/ui/sheet.jsx` | `packages/storyboard/src/internals/chrome/ui/sheet.jsx` | `ed22ad805f268c43940bfe622fe54638afa0c7fc84651b65823b326a247baa0b` |
| `chrome/ui/skeleton.jsx` | `packages/storyboard/src/internals/chrome/ui/skeleton.jsx` | `3f162f12a93026beeee2c969b509c7330884947d7d52837ab46bfb11581dc2f7` |
| `chrome/ui/tooltip.jsx` | `packages/storyboard/src/internals/chrome/ui/tooltip.jsx` | `ef9716d3cbbfb8fd641b83dbb1dba8eaa96aa3d4633a448a37fa6448602f2a9c` |
| `chrome/ui/breadcrumb.jsx` | `packages/storyboard/src/internals/chrome/ui/breadcrumb.jsx` | `67cca1b1aef76a0b9f17343c19535884f7c372607ff86cf56c6b530da3a96f00` |
| `chrome/utils.js` | `packages/storyboard/src/internals/chrome/utils.js` | `5bff15862a95806dc27708b9bfa82fee4aaebad2516c098d77a1e218a5ffdea0` |
| `chrome/use-mobile.js` | `packages/storyboard/src/internals/chrome/use-mobile.js` | `adbb0dd2da0928091f8894de028f0ed7d36614f41c26c26a9e8863eed36b65d8` |
| `classnames.js` | `packages/storyboard/src/internals/hc-classnames.js` | `d4bf15d7aeeaeaffd580253c1ac986ea6a76bb3951120fbd627c347bdc43a1f5` |
| `core-css.js` | `packages/storyboard/src/internals/vite/core-css.js` | `7486c33dc27fc6f579b06d776ea99d0aa8d797e1b635165b48e8db51259aafe7` |
| `generated/tailwind.source.css` | `packages/storyboard/src/core/styles/tailwind.css` | `99f519eabacc66a3c4e21a3667ed2565da581c0ec461866f4b5178d8e0071db6` |
| `NotebookShell/NotebookShell.module.css` | `packages/storyboard/src/internals/NotebookShell/NotebookShell.module.css` | `dafcb556685722e0dacff0f1c835910c10cd40555b67f0f256d08393c5f36c06` |
| `NotebookShell/hypercanvas-icon.svg` | `packages/storyboard/src/internals/NotebookShell/hypercanvas-icon.svg` | `2ad76e744366383d3e0a6d510014d59285126f65a25a7d90530c0d7bbc5170b4` |

## Presentation refresh

The refreshed presentation uses these sources under `packages/storyboard/src/internals/`:

| Upstream source | SHA-256 | Notebook adaptation |
| --- | --- | --- |
| `NotebookShellPresentation/NotebookShellPresentation.jsx` | Checked against the current checkout at build time | `NotebookShell/ShellPresentation.jsx` contains generated copies of the shared frame, sidebar, header, search, navigation, row, footer, and topbar exports. `NotebookChrome.jsx` supplies portable data and navigation. Regenerate with `node scripts/vendor-notebook-shell-presentation.mjs` from the Hypercanvas repository. |
| `CanvasToolsPresentation/CanvasToolsPresentation.jsx` | Checked against the current checkout at build time | The full presentation module is generated for both portable toolbars. Their adapters choose which tools the portable runtime can execute. |
| `NotebookHome/NotebookHomePresentation.jsx`, `Document/DocumentPage.jsx`, `canvas/CanvasHeaderPresentation.jsx` | Checked against the current checkout at build time | Generated Home catalog, document frame, and canvas title/header, with their canonical styles. Portable adapters supply data and read-only behavior. |
| `SidePanelHeader/SidePanelHeader.jsx` and `src/core/ui/{DockedPanel,ShellTabs}` | Checked against the current checkout at build time | Generated app panel host and titlebar, with browser-safe imports. The portable inspector supplies artifact information and notebook diagnostics in either dock. |
| `notebook/NotebookViewer/NotebookViewer.jsx` | `76ba56390333cbcefc2cb076d09a524b229ccfce091b6a7ce32d18eb513e90ba` | The package supplies browser-safe actions and does not import the desktop host. |

The notebook preserves the discovered mixed folder tree and uses its own notebook identity and view controls. The floating notebook toolbar offers the inspector, theme and toolbar visibility; the canvas toolbar offers zoom, reset, and fit. The adapter omits the command palette and desktop-only tools, including notebook editing and storage actions.

The generated light and dark shell palette declarations come from the app's Tailwind theme. Portable content theme selectors remain separate from the shell palette.

Canvas pages use the static title treatment instead of the artifact topbar, with the vendored zoom toolbar wired to Tiny Canvas controls.

## Namespace adaptation

Upstream component utilities were mechanically changed from `hc-*` to `ds-*`; the class merge helper now merges only `ds-*` utilities and preserves CSS-module, prototype, and other foreign classes. The copied Tailwind v4 import/source-discovery pipeline keeps its AST-based candidate scanning and CSS selector rewriting, with the prefix changed to `ds`. The source imports prefixed theme/utilities and `tw-animate-css`; it does not import Tailwind Preflight. Semantic shell tokens and CSS-module references are kept in the `ds-*` namespace. `data-hc-ui` and `data-hc-surface` remain source component markers, not CSS utility names.

The packaged stylesheet is compiled from `src/vendor/hypercanvas/**` by `compileCoreStyles()` in `core-css.js`; it does not scan notebook prototypes or authored document CSS. A regression test verifies that it contains each emitted utility selector; only structural `group/name` and `peer/name` markers are excluded because they are selector context, not standalone utilities.

The adapter preserves native anchor behavior for modified clicks. Sidebar collapse uses the vendored controlled `SidebarProvider` behavior and source CSS. No storage or notebook content is written by the chrome.
