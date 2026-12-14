import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { discoverNotebook } from '../../index.js'
import { replayCanvas } from '../../src/canvas-format/index.js'

const repo = fileURLToPath(new URL('../../', import.meta.url))
const example = path.join(repo, 'examples/hyperbase/notebook')

function walk(root, prefix = '') {
  return fs.readdirSync(path.join(root, prefix), { withFileTypes: true })
    .flatMap(item => {
      const file = path.join(prefix, item.name)
      return item.isDirectory() ? walk(root, file) : [file]
    }).sort()
}

test('Hyperbase is the current self-contained notebook example', () => {
  const graph = discoverNotebook(example)
  const ids = new Set(graph.artifacts.map(artifact => artifact.id))
  for (const id of ['loopline-signup', 'nautilus', 'silo-dashboard',
                    'loopline-design-review', 'nautilus-design-review',
                    'silo-design-review', 'loopline-vision', 'nautilus-vision',
                    'silo-vision', 'start-here']) {
    assert.ok(ids.has(id), `Missing ${id}`)
  }
  assert.ok(fs.existsSync(path.join(example, 'backstage/config/hypercanvas.notebook.json')))
  assert.ok(fs.existsSync(path.join(example, 'backstage/runtime/bin/notebook.js')))
})

test('all three portable review canvases replay without required-event incompatibility', () => {
  for (const product of ['Loopline', 'Nautilus', 'Silo']) {
    const dir = path.join(example, 'design', product)
    const canvas = fs.readdirSync(dir).find(name => name.endsWith('.canvas'))
    assert.ok(canvas, `Missing ${product} canvas`)
    const filename = path.join(dir, canvas, `${canvas}.jsonl`)
    const rendered = replayCanvas(fs.readFileSync(filename, 'utf8'))
    assert.equal(rendered.status, 'complete', filename)
    assert.ok(rendered.placements.length > 2, filename)
  }
})

test('package runtime and the Hyperbase example vendor have identical source, schemas and skills', () => {
  const vendored = path.join(example, 'backstage/runtime')
  for (const folder of ['src', 'schemas', 'skills']) {
    assert.deepEqual(walk(path.join(repo, folder)), walk(path.join(vendored, folder)))
    for (const file of walk(path.join(repo, folder))) {
      assert.deepEqual(fs.readFileSync(path.join(repo, folder, file)),
                       fs.readFileSync(path.join(vendored, folder, file)), file)
    }
  }
})

test('portable notebook command exposes dev and build without an app', () => {
  const run = spawnSync(process.execPath, [path.join(repo, 'bin/notebook.js'), '--help'], { cwd: repo, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /notebook dev/)
  assert.match(run.stdout, /notebook build/)
})
