---
name: notebook-docs
description: Design and author portable Notebook Docs in MDX, including media and artifact embeds.
---

# Notebook Docs

Use a `.doc.mdx` file for a reader who needs an ordered explanation, decision, or set of instructions. Start with the outcome, use descriptive headings and links, and put the example beside the explanation it supports. Match existing Docs in the checkout (for the starter, see `design/start-here.doc.mdx`).

```mdx
---
formatVersion: 1
id: signup-review
title: Signup review
---

# Signup review

Compare the empty and prefilled states before proceeding.

<Prototype artifactId="loopline-signup" viewId="prefilled" />
```

Use an existing artifact ID and supported view ID. The starter provides `Prototype`, `Site`, `Image`, and `CanvasWidget` in Docs; prefer those over imports from app internals. Use `Image` with a checkout-relative `src` and useful `alt` text. Use fenced examples for code that should display rather than execute. A `.canvas.mdx` file is a different format, not a document.

Verify the headings, links, embeds, and media in the local and static Notebook. Check that embeds retain useful context when viewed on a narrow screen or when their interactive target is unavailable.

Use `- [ ]` and `- [x]` for rendered task lists. A prototype embed measures same-origin content height best effort; set `height={600}` to fix it or `width={390}` for narrow review. Use `frameThemeOverride="dark"` for an explicit comparison.
