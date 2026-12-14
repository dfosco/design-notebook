# Build a project, not a screen

Each project needs one outcome, one primary user journey, a design vision, and a review canvas. Use the same portable file contract for all projects. Make the visual language specific to the product.

## Prototype

- Use React and semantic interactive controls. Keep the prototype self-contained. Separate state objects and records from presentation.
- Create named, directly addressable views for the primary state, alternate state, empty or error state, and result. Keep stable artifact and view IDs.
- Design for a 1040px desktop review frame and a 390px mobile frame. Do not rely on the notebook shell for responsiveness.
- Use theme tokens and the `usePrototypeTheme` runtime hook. Theme is independent of flow and view IDs. Set `frameThemeOverride` on comparison embeds; never duplicate flows for color modes. Keep real user data out of URL-backed overrides.
- For a dashboard, derive charts, totals, labels and empty states from the same synthetic records. Date and project controls must change the data.

## Canvas

Arrange desktop and mobile views side by side. Label the state and theme. Put related Markdown issue candidates beside the frames. Give each candidate a stable ID, an action and a testable acceptance criterion. Do not create real issues automatically.

## Design vision

Use a .doc.mdx artifact. State the problem, hypothesis, intended journey, design decisions and open questions. Import the built-in embed explicitly with `import { Prototype } from 'design-notebook/docs'` after the frontmatter. Embed named prototype views or partial components next to the explanation. Omit height for best-effort content measurement; specify width for a narrow frame. Set `frameThemeOverride` only for intentional comparisons. Use GitHub-style task-list Markdown. Distinguish assumptions from evidence.

## Acceptance

Install dependencies and run the notebook dev server. Open each named view directly and in its embed. Test keyboard interaction, narrow-screen layout, both themes, empty data, and the primary result. Build the notebook and repeat the direct-route checks. Reconcile canvas MDX with Core when available. Do not claim visual acceptance without inspecting the result.
