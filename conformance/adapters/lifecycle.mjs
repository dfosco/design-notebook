import { createExtensionFrame } from '../../src/frame/extensions.js'

export default {
  frameLifecycle({ frame, registered, events }) {
    const statuses = []
    let releases = 0
    const document = {
      baseURI: 'https://notebook.example/',
      createElement(tag) {
        return Object.assign(new EventTarget(), {
          tag, setAttribute(key, value) { this[key] = value }, remove() { this.removed = true },
        })
      },
    }
    const adapters = new Map()
    if (registered) adapters.set('hypercanvas.snack', reference => ({
      url: document.baseURI + reference,
      dispose() { releases++ },
    }))
    const instance = createExtensionFrame(document, frame, {
      adapters, onStatus: status => statuses.push(status),
    })
    for (const event of events) instance.node.dispatchEvent(new Event(event))
    instance.dispose()
    instance.dispose()
    instance.node.dispatchEvent(new Event('load'))
    return { tag: instance.node.tag, removed: instance.node.removed, statuses, releases }
  },
}
