import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import Ajv from 'ajv'
import { resolveShellSlots } from 'design-notebook/shell/slots'

const schema = createRequire(import.meta.url)('design-notebook/schemas/shell/slots-v1')
const validate = new Ajv().compile(schema)
const main = Object.freeze({ id: 'main', area: 'content', component: 'Viewer', order: 2 })
const custom = Object.freeze({ id: 'custom', area: 'content', component: 'Preview', replaces: 'main' })
const manifest = (...slots) => Object.freeze({ version: 1, slots: Object.freeze(slots) })

test('public schema admits portable descriptors only', () => {
  assert.ok(validate(manifest(main, custom)))
  for (const invalid of [
    { version: 2, slots: [] },
    manifest({ ...main, area: 'unknown' }),
    manifest({ ...main, order: 1.5 }),
    manifest({ ...main, component: '' }),
    manifest({ ...main, state: {} }),
  ]) assert.equal(validate(invalid), false)
  assert.throws(() => resolveShellSlots({ version: 2, slots: [] }), /version/)
})

test('the resolver adds no defaults and preserves target order for ties', () => {
  assert.deepEqual(resolveShellSlots(manifest()), [])
  const first = { id: 'first', component: 'Intro', area: 'content' }
  const last = { ...main, id: 'last' }
  assert.deepEqual(resolveShellSlots(manifest(custom, main, last, first)), [
    { ...first, order: 0 },
    { ...main, id: 'custom', component: 'Preview' },
    last,
  ])
  assert.equal(resolveShellSlots(manifest(main, first, { ...custom, order: -1 }))[0].id, 'custom')
})

test('ambiguous replacements, missing targets and cross-area overrides fail', () => {
  assert.throws(() => resolveShellSlots(manifest(main, main)), /Duplicate/)
  assert.throws(() => resolveShellSlots(manifest(custom)), /Invalid/)
  assert.throws(() => resolveShellSlots(manifest(main, { ...custom, area: 'tabs' })), /Invalid/)
  assert.throws(() => resolveShellSlots(manifest(main, custom, { ...custom, id: 'other' })), /Multiple/)
  assert.throws(() => resolveShellSlots(manifest(main, custom, { ...custom, id: 'other', replaces: 'custom' })), /Invalid/)
})
