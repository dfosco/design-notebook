# Compatibility evidence for Hypercanvas #51, #70 and #113

Local observations on Node 24.24.0, npm 11.21.3. No distribution or native
switch is qualified. Replay the commands in README.md at these Git revisions
in the dfosco repositories. Use the same packed kit for both columns.

| Host and runtime directory | Current source | Previous comparison source | Route observations, current / previous |
| --- | --- | --- | --- |
| design-notebook, repository root | 7214844bafb3a346bb2cb1cbedfa015f49851e04 | 928ef9b3c3f9db1e167aabf896d8e5b93e8e054a | 9/9 and 9/9 |
| hypercanvas, fixtures/notebooks/default-notebook/backstage/runtime | 9d09592d6c72e5446c65771ffb94ea041f7bf221 | d3183ac02c26d335c4f1d96d0176cb6364a45b30 | 9/9 and 9/9 |
| hyperbase, backstage/runtime | f0215336dafb7405a7d0ac184f28c6acecb33964 | 588873c94ae772ed5376b33c28c1c0b16a9be06a | 9/9 and 9/9 |

These are route module tests. Both vendored runtimes report
0.10.0-first-look, so a semver match alone cannot identify compatible code.
Hypercanvas's current canvasMdx.ts reader also passed both mdx decode cases.
The candidate DN source at fce3df648c85928030cb27dca02d8ce673c2a440 passed
37/37 observations including Frame validation, lifecycle, policy and fallback,
declarative navigation, mode restrictions, MDX edits and preview projection.
The separate composition suite passed 5/5 including Statefully.
The broken adapter failed as expected. Frame events use a simulated DOM.
LF and BOM/CRLF v1 fixtures do not establish historic notebook compatibility.

| Stream | Owner | Tested pin and limits |
| --- | --- | --- |
| Portable schemas | DN format maintainers | Canvas MDX, Frame and shell declarations v1 at the candidate DN SHA |
| Renderer | DN runtime maintainers | 0.10.0-first-look at candidate SHA, focused Frame DOM output only |
| Conformance | DN maintainers | 0.1.0, npm pack SHA-256 10c8d8a809572ebbf1161f0fe1cddd8cc95d924e86ae004cf88a0e5dcaf44522 |
| Statefully | Statefully maintainers | @dfosco/statefully 0.2.1, standalone and DN session |
| Application | Hypercanvas maintainers | @dfosco/hypercanvas 1.2.0-beta.1 at current source, portable subset only |
| Server | Hypercanvas server maintainers | No independent server binary qualified. Retain the same HC source for rollback |

## Distribution gate and rollback

Keep the previous binary, lockfile, renderer inventory, kit and package
integrity hashes for each supported host. Change one stream at a time.
Run all affected observations and archive JSON, source SHAs and lock hashes
for the old and new combinations. Reject missing methods and unexpected
differences. Before extraction or distribution require all supported hosts,
including real browser rendering, desktop widget parity, legacy MDX and
JSONL replay, interrupted writes, server wire checks and local macOS smoke.
No previous kit release exists for this initial candidate.

Use disposable copies of the same current and legacy notebooks. Open, edit,
save, interrupt a second write and reopen. Restore the previous binary and
dependencies without converting or regenerating the notebooks. Reopen those
same edited copies. Compare bytes, unknown fields, routes, public exports
and user-visible behavior against the baseline. Restore previous pins and
keep the current defaults on any failure. The previous column proves route
behavior only. Full rollback and independently built server checks remain open.

## Additional qualification evidence

The browser adapter passed 19 of 19 Frame cases in Chromium 158.0.8127.0
on Linux. The reference source was e3492ab678309f639b00bc8d34c898b321341b6d.
The load event was real and the error event was dispatched by the harness.
The Hypercanvas and Hyperbase portable checks use the 0.1.0 runner and fixtures
pinned at eee60e0ec3ed2516220b7946221317416b351336.

Hypercanvas 781dbbb54c804ac8613549125b5e47ab359bdce6 passed 9 portable routes,
2 MDX reads, 1 native navigation case and 4 host replay and recovery cases.
Hyperbase 8e86fa5713e2e8934294c514d9ac70121e375fd9 passed 9 portable routes.
The Hypercanvas check-dn-rollback script compared both v1 extension fixtures
before and after save using the previous HC reader above and the candidate
reader. Both passed. No historical binary was run.

Distribution remains blocked. The example canvas renderer differs from the
package renderer at the original 7214844 baseline. The new contracts do not
replace either renderer. Desktop Frame adapters and full notebook lifecycle
tests still require qualification.
