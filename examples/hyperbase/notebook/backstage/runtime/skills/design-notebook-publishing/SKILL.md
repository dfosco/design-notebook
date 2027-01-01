---
name: design-notebook-publishing
description: Build, verify, and publish a standalone Design Notebook or a portable publication checkout.
---

# Publish a Design Notebook

For the standalone starter, run `npm ci` and `npm run build` from the checkout root. To build for a project subpath, run `npm run build -- --base /project/`. Serve `backstage/dist/` at the matching base with directory indexes.

For a Core-generated publication checkout, use that checkout's scripts and configured base. Run `npm ci`, `npm run build`, and `npm run preview`. Check root and direct links to Docs, Canvases, and named prototype views. Keep Canvas projections, asset paths, and the publication marker intact.

Before publishing, review all files and static output for private content, credentials, and machine-local links. Deploy only on explicit request using the target project’s workflow. A static export cannot persist edits or deploy external Sites. Verify screenshot fallbacks and reload a named view under the configured base. For app-managed jobs follow the host instructions and check job status before retrying.
