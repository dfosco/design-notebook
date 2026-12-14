---
name: notebook-sites
description: Author portable external Site descriptors, stable views, and static preview assets.
---

# Notebook Sites

Use a Site to reference an independently hosted experience, not to bundle its source project into the Notebook. Make each view's title describe what is being shown. Use a fresh, approved screenshot when the page cannot be embedded or requires a login.

Author `<name>.site/<name>.site.json` with `formatVersion: 1`, stable `id`, and `title`. Use `published.url` for a public HTTP(S) destination; a view can supply `id`, `title`, `path`, `publishedUrl`, and a `screenshot` relative to the descriptor folder. Keep the image under that artifact. The Demo's Lowland Site is a working example. Reference the descriptor `id` and an existing `viewId` from a Doc or Canvas.

Do not treat a local source path, `developmentUrl`, login session, or loopback address as a portable reference. The static export does not start the Site or capture a preview.

**Requires Hypercanvas Core:** App-managed local Site bindings, live start/stop, and app snapshot capture are separate from editing a descriptor and adding a safe screenshot in a checkout.

Verify that the Site card and embedded view show the approved screenshot and that the link opens the intended public page from the built Notebook. Avoid adding a broken embed when a screenshot and a link suffice.
