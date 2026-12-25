# Design Notebook conformance 0.1.0

This dependency-free Node runner compares JSON observations with fixed v1
expectations. A host must supply its own implementation. Use synthetic data
only. A failure report may print both the expected and returned values.

## Local and CI checks

From the Design Notebook checkout, install the locked dependencies with
`npm ci`. Include these commands in the Linux PR job. The runner tests also
participate in the repository's `node --test` discovery.

```sh
set -eu
node --test conformance/tests/runner.test.mjs
node conformance/cli.mjs --adapter ./conformance/adapters/reference.mjs --host dn > dn.json
node --test tests/shell/composition.test.js
(cd conformance && npm pack)
```

The last test file separately exercises standalone Statefully and the
notebook route/session adapter. The base runner never loads Statefully.
The tarball includes the runner, route adapter and fixtures. DN source
adapters and their tests live only in the checkout. Install the exact
tarball with a lockfile and retain its integrity hash in CI. The installed
command is `dn-conformance`.

For each host, run the following in a fresh process. K points to the
conformance directory or unpacked package. ROOT is the runtime directory
containing src/core/runtime. Use the paths and revisions in MATRIX.md.
An unset DN_RUNTIME_ROOT defaults to the DN checkout for the reference run.

```sh
set -eu
DN_RUNTIME_ROOT="${ROOT:?}" node "${K:?}/cli.mjs" --host "${HOST:?}" \
  --adapter "$K/adapters/portable.mjs" --contracts prototypeRoute,artifactRoute > "$HOST.json"
```

Store stdout even when the job fails. Exit 0 means the selected observations
passed, 1 means a difference or missing implementation, 2 means setup failed.
Check selected against total before accepting a full run. Use the route subset
only for those two contracts. Run every affected contract for a PR. Never
substitute DN results for host checks.

## Adapter protocol

Export a default object with one method per contract. Each method takes
a fresh JSON input and returns or resolves to the observed JSON. Keep stdout
clear. Use stderr for diagnostics. A missing method or thrown exception fails
that case. Expected failures such as a bad route return a structured error
value. See adapters/portable.mjs for an example.

The package exports run(adapter, fixtures, options) and loadFixtures(extraPaths).
Fixture files are nonempty JSON arrays of objects with globally unique id,
contract, input, expected and optional version (default 1). Read fixture
paths from the package's fixtures directory. The frame-v1 cases come from
schemas/frame/conformance.json. Update both and bump the kit when expectations
change. The CLI accepts repeated --fixtures paths to append host-only cases,
such as Hypercanvas replay and interrupted writes. Resolve paths from the
working directory. Omit --contracts to require all methods including extras.

The synthetic broken adapter deliberately returns a private field. From DN,
`node conformance/cli.mjs --adapter ./conformance/adapters/broken.mjs --contracts projection`
must return 1, identifying the fixture, contract, version and unexpected field.

## Browser Frame qualification

From a trusted checkout serve the repository root on loopback. In a separate
Playwright harness, pass a fresh Page and the root URL with trailing slash.
The harness supplies the browser, so the portable runner has no browser dependency.

```js
import { checkBrowserFrames } from './conformance/browser-frames.mjs'
const report = await checkBrowserFrames(page, 'http://127.0.0.1:8080/')
console.log(JSON.stringify(report))
if (!report.ok) process.exitCode = 1
```

This checks validation, DOM elements, sandbox attributes, a real local iframe
load, fallback text and cleanup. The error event is synthetic. No external
Frame URL is mounted. Test native widget adapters separately.
