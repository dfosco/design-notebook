import { validateFrame } from '../../src/frame/index.js'
import { createFrameElement } from '../../src/frame/dom.js'
import { navigationLinks, resolveContributions } from '../../src/client/shell/contributions.js'

async function contributions({ manifest, context }) {
  return resolveContributions(manifest, context).map(({ id, disabled }) => ({ id, disabled }))
}

export default {
  async frame(input) { return { valid: validateFrame(input).valid } },
  async render(input) {
    const document = {
      baseURI: 'https://notebook.example/',
      createElement(tag) { return { tag, setAttribute(key, value) { this[key] = value } } },
    }
    const node = createFrameElement(document, input)
    return { tag: node.tag, sandbox: node.sandbox ?? null }
  },
  async navigation({ graph, routeBase, selection }) {
    return navigationLinks({ version: 1, items: [{ label: 'Destination', selection }] }, graph, routeBase)[0].href
  },
  contributions,
  modes: contributions,
}
