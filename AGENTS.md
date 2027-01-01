# Repository context

Use SigMap before broad source searches. From the repository root, refresh the local index and ask a specific code question:

```sh
npx --yes sigmap@8.51.4
npx --yes sigmap@8.51.4 ask "How are notebook artifacts built into static review routes?" --global --no-squeeze
```

Open the ranked source locations to verify the implementation. Use `rg` for known symbols and for results SigMap misses. Run `npx --yes sigmap@8.51.4 validate` to check the index. Keep generated context and usage data local.

## Frame widget implementation

For widgets that render iframe, HTML or React content, use the shared Frame abstraction. Design Notebook owns the versioned Frame schema, public types, conformance fixtures and working portable renderer. Hypercanvas owns an independent compatible Frame implementation and routes all matching widgets through it. Keep editor operations and private journal data outside the portable document. Reuse ongoing Frame work and verify both implementations against the same fixtures. Keep the contract and renderer independently usable by local and static viewers. Document public imports and fixture paths for downstream implementations.

For source changes follow the [renderer contributor guide](.agents/skills/design-notebook-renderer/SKILL.md). For notebook content use [portable authoring](skills/design-notebook-authoring/SKILL.md).
