---
name: notebook-components
description: Create reusable React component stories and verify their previews in a portable notebook.
---

# Component stories

For isolated states, create `Badge.component/Badge.story.jsx` in an ordinary notebook folder. Discovery reads immediate story files. Preserve any existing `.hypercanvas-artifact.json` identity marker.

```jsx
import React from 'react'
export function Ready() { return <span>Ready</span> }
export function Pending() { return <span>Pending</span> }
```

Open the component from Home and reload its direct link. Check both states in the static build. If the page is empty, check capitalization, includeStories and excludeStories, and the browser console. Object stories need a render function or a default metadata component.

For an existing story frame preserve its notebook-relative storyId and use the exact named export for exportName. Verify the frame separately. A component route alone does not establish support for a Doc embed.
