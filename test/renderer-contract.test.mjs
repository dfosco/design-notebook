import assert from 'node:assert/strict'
import test from 'node:test'
import { selectRenderer, projectExtension } from '../src/client/shell/contract.mjs'

test('independent selection and incompatible adapters', () => {
  const component = () => null
  const canvas = { component, version: 1, capabilities: ['geometry'] }
  assert.equal(selectRenderer({canvas}, 'notebook').status, 'default')
  assert.equal(selectRenderer({canvas}, 'canvas', ['geometry']).component, component)
  assert.deepEqual(selectRenderer({canvas}, 'canvas', ['frames']).missing, ['frames'])
  assert.equal(selectRenderer({canvas: {...canvas, version: 2}}, 'canvas').reason, 'unsupported-version')
  assert.equal(selectRenderer({canvas: {...canvas, component: null}}, 'canvas').reason, 'invalid-registration')
})
test('unavailable extension remains opaque across an unrelated edit', () => {
  const value = {type:'example:future', data:{unknown:[false, 0, null]}}
  const projection = projectExtension(value, [])
  assert.equal(projection.editable, false)
  assert.deepEqual(JSON.parse(JSON.stringify(projection.value)), value)
})
