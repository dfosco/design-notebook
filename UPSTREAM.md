# Bundled Design Notebook runtime

The runtime sources, schemas, and licenses are from `dfosco/design-notebook` at
`d546ac6359af231498b3b1e955880d880e80be28`. The demo adds `bin/notebook.js`
and its bin entry for notebook-relative defaults and repository setup.

The shared dev/static chrome stylesheet entry was patched upstream in
`a31acf62dd765d90b70adf2ed9620927fbc53a3e` and applied to this vendored runtime.
The vendored runtime also retains Hypercanvas-specific integration changes.

Authored canvas titles are preserved in discovery via upstream commit
`1baa74ef7b0e8968ee99091dc3f00a872781e350`.

GitHub Flavored Markdown support for Docs is applied from upstream commit
`b41fe481a2874fa064af75672b6be610aef18f3b`.

Live frame theme and Doc content height updates are backported from Design Notebook commits
`19d64ed82ec32131389b67cbdb2e34b0447fb069` and `32876c115f88b6c3ca8942406929b9c70752ba58`.
