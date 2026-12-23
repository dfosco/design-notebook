import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalizeFrame, validateFrame, resolveExternalFrame } from '../../src/frame/index.js'
const fixtures = JSON.parse(readFileSync(new URL('../../schemas/frame/conformance.json', import.meta.url)))
for (const example of fixtures.cases) test(example.name, () => {
  assert.equal(validateFrame(example.frame).valid, example.valid)
  const normalized = normalizeFrame(example.frame)
  assert.equal(normalized.valid, example.valid)
  if (example.valid) assert.deepEqual(normalized.frame, example.frame)
  else assert.equal(normalized.frame, null)
})
test('provider resolution cannot turn an unrelated domain into an embed', () => {
  assert.equal(resolveExternalFrame({ kind: 'url', provider: 'figma', url: 'https://evil.example/design/abc' }), null)
  const url = new URL(resolveExternalFrame({ kind: 'url', provider: 'figma', url: 'https://figma.com/design/abc/Name?t=token&node-id=1-2' }))
  assert.equal(url.host, 'embed.figma.com')
  assert.equal(url.searchParams.get('node-id'), '1-2')
  assert.equal(url.searchParams.has('t'), false)
})

import { materializeCanvas } from '../../src/canvas-renderer/index.js'
test('materializes a generic URL and markup Frame while retaining placement identity', () => {
  const cases = fixtures.cases.filter(c => ['external Figma', 'HTML'].includes(c.name))
  const widgets = cases.map((c, i) => ({ id: String(i), type: 'frame', position: { x: 20, y: 30 }, props: { width: 800, height: 450, frame: c.frame } }))
  const result = materializeCanvas(JSON.stringify({ event: 'canvas_created', canvasId: 'frames', widgets, connectors: [] }), { mode: 'static' })
  assert.equal(result.scene.items[0].id, '0')
  assert.equal(new URL(result.scene.items[0].src).host, 'embed.figma.com')
  assert.deepEqual(result.scene.items[1].frame, cases[1].frame)
})
