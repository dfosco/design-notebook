# Repository context

Use SigMap before broad source searches. From the repository root, refresh the local index and ask a specific code question:

```sh
npx --yes sigmap@8.51.4
npx --yes sigmap@8.51.4 ask "How are notebook artifacts built into static review routes?" --global --no-squeeze
```

Open the ranked source locations to verify the implementation. Use `rg` for known symbols and for results SigMap misses. Run `npx --yes sigmap@8.51.4 validate` to check the index. Keep generated context and usage data local.
