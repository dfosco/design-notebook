import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { run } from '../runner.mjs'

const fixture = { id: 'one', contract: 'observe', input: { n: 1 }, expected: 2 }

test('awaits adapters, isolates input and records all failures', async () => {
  const fixtures = [fixture, { ...fixture, id: 'two', contract: 'missing' },
    { ...fixture, id: 'three', contract: 'throws' }]
  const report = await run({
    async observe(value) { return ++value.n },
    throws() { throw new Error('test failure') },
  }, fixtures)
  assert.equal(fixture.input.n, 1)
  assert.equal(report.ok, false)
  assert.equal(report.results[0].ok, true)
  assert.match(report.results[1].error, /Missing/)
  assert.match(report.results[2].error, /test failure/)
})

test('fails closed on empty, duplicate or unrecognized selection', async () => {
  await assert.rejects(run({}, []), /Empty/)
  await assert.rejects(run({}, [fixture, fixture]), /duplicate/)
  await assert.rejects(run({}, [fixture], { contracts: ['typo'] }), /Unknown/)
})

function cli(status, ...args) {
  const result = spawnSync(process.execPath, ['cli.mjs', ...args], {
    cwd: new URL('../', import.meta.url), encoding: 'utf8',
  })
  assert.equal(result.status, status, result.stderr + result.stdout)
  return JSON.parse(result.stdout)
}

test('misconfiguration exits 2', () => {
  assert.equal(cli(2).ok, false)
})

test('a leaked field exits 1 with fixture, version and observation', () => {
  const report = cli(1, '--adapter', './adapters/broken.mjs', '--contracts', 'projection')
  const failure = report.results[0]
  assert.ok(failure.id)
  assert.equal(failure.version, 1)
  assert.equal(failure.ok, false)
  assert.deepEqual(failure.observed.privateJournal, ['synthetic'])
  assert.ok(Object.hasOwn(failure, 'expected'))
})

test('DN passes every portable observation', () => {
  const report = cli(0, '--adapter', './adapters/reference.mjs', '--host', 'dn')
  assert.equal(report.total, report.selected)
  assert.equal(report.ok, true)
  for (const contract of ['mdx', 'extensions', 'projection', 'frame', 'frameLifecycle', 'render',
    'navigation', 'contributions', 'modes', 'prototypeRoute', 'artifactRoute']) {
    assert.ok(report.results.some(row => row.contract === contract), contract)
  }
})

test('pinned frame cases match upstream v1 fixtures', async () => {
  const { readFile } = await import('node:fs/promises')
  const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
  const upstream = await read('../../schemas/frame/conformance.json')
  const cases = await read('../fixtures/frame-v1.json')
  assert.equal(upstream.version, 1)
  assert.deepEqual(cases.filter(row => row.contract === 'frame'),
    upstream.cases.map(({ name, frame, valid }) => ({
      id: 'frame-v1/' + name, contract: 'frame', input: frame, expected: { valid },
    })))
})
