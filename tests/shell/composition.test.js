import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import Ajv from 'ajv'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createSessionStore } from '@dfosco/statefully/core'
import { createPrototypeSession } from 'design-notebook/runtime/statefully'
import { NotebookLayout } from 'design-notebook/shell/composition'
import { resolveContributions } from 'design-notebook/shell/contributions'
import { createExtensionFrame } from 'design-notebook/frame/extensions'

const navigation = { version: 1, items: [{ label: 'Intro', selection: { artifactId: 'intro' } }] }
const slot = { id: 'edit', area: 'sidebar-footer', component: 'Edit', serverOnly: true }
const manifest = { version: 1, slots: [slot, { id: 'app', area: slot.area, component: 'Custom', replaces: slot.id }] }

test('versioned declarations reject executable destinations and unknown restriction keys', () => {
  for (const [name, good, bad] of [
    ['navigation', navigation, { version: 1, items: [{ label: 'X', href: 'javascript:void(0)' }] }],
    ['contributions', manifest, { version: 1, slots: [{ ...slot, serveronly: true }] }],
  ]) {
    const schema = JSON.parse(readFileSync(new URL(import.meta.resolve('design-notebook/schemas/shell/' + name + '-v1'))))
    const validate = new Ajv().compile(schema)
    assert.equal(validate(good), true)
    assert.equal(validate(bad), false)
  }
})

test('layout preserves navigation and hides empty footer in static, disables disconnected server replacements', () => {
  const render = context => renderToStaticMarkup(h(NotebookLayout, {
    context, manifest, navigation, graph: { artifacts: [{ id: 'intro', kind: 'doc' }] }, routeBase: '/base/',
    registry: new Map([['Custom', ({ slot }) => h('button', { disabled: slot.disabled }, 'Edit')]]),
  }, 'Document'))
  const html = render({ mode: 'static' })
  assert.match(html, /href="\/base\/docs\/intro"/)
  assert.match(html, /Document/)
  assert.doesNotMatch(html, /sidebar-footer/)
  assert.match(render({ mode: 'server', connected: false }), /button disabled/)
  assert.match(render({ mode: 'server', connected: true }), /<button>Edit/)
})

test('unavailable replacement retains local default, gated targets cannot be widened', () => {
  const local = { ...slot, serverOnly: false, capability: 'geometry', hosts: ['viewer'] }
  const slots = [local, { ...manifest.slots[1], serverOnly: true }]
  const context = { mode: 'local', capabilities: { geometry: 'available' }, host: 'viewer' }
  const resolve = overrides => resolveContributions({ version: 1, slots }, { ...context, ...overrides })
  assert.equal(resolve({})[0].id, 'edit')
  assert.deepEqual(resolve({ mode: 'server', connected: true, host: 'other' }), [])
  assert.deepEqual(resolve({ capabilities: {} }), [])
})

test('Frame extension keeps host policy, reports load, falls back and disposes once', () => {
  const document = { baseURI: 'https://test.invalid/', createElement(tag) {
    return Object.assign(new EventTarget(), { tag, setAttribute(k, v) { this[k] = v }, remove() {} })
  } }
  const frame = { version: 1, title: 'Preview', renderMode: 'iframe', sandbox: 'allow-same-origin',
    source: { kind: 'extension', adapter: 'preview', reference: 'one' } }
  let released = 0
  const adapters = new Map([['preview', id => ({ url: '/' + id, dispose() { released++ } })]])
  const handle = createExtensionFrame(document, frame, { adapters })
  assert.equal(handle.node.src, 'https://test.invalid/one')
  assert.doesNotMatch(handle.node.sandbox, /allow-same-origin/)
  assert.equal(handle.status, 'loading')
  handle.node.dispatchEvent(new Event('load'))
  assert.equal(handle.status, 'ready')
  handle.dispose()
  handle.dispose()
  handle.node.dispatchEvent(new Event('error'))
  assert.equal(handle.status, 'disposed')
  assert.equal(released, 1)
  assert.equal(createExtensionFrame(document, frame).node.role, 'status')
  adapters.set('preview', () => ({ url: 'javascript:void(0)' }))
  assert.equal(createExtensionFrame(document, frame, { adapters }).status, 'unavailable')
})

test('standalone Statefully and the notebook adapter preserve flow, hash state and nested routes', () => {
  const window = Object.assign(new EventTarget(), {
    location: new URL('https://test.invalid/base/prototypes/a/start?flow=demo#/screen?step=1'),
    history: { pushState(_, __, href) { window.location = new URL(href, window.location) } },
  })
  const standalone = createSessionStore({ targetWindow: window })
  assert.equal(standalone.getRoute(), null)
  standalone.setParam('step', 2)
  standalone.dispose()
  const { session, route, dispose } = createPrototypeSession({ window, basePath: '/base/prototypes/a' })
  assert.equal(session.getParam('step'), '2')
  assert.equal(session.getRoute(), route)
  assert.equal(route.getSnapshot().search, '?flow=demo')
  let events = 0
  route.subscribe(() => events++)
  session.subscribe(() => events++)
  route.navigate('/base/prototypes/a/details?flow=demo#/screen?step=3')
  assert.equal(session.getParam('step'), '3')
  assert.throws(() => route.navigate('/outside'))
  dispose()
  window.dispatchEvent(new Event('popstate'))
  window.dispatchEvent(new Event('hashchange'))
  assert.equal(events, 1)
})
