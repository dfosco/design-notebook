// Supply a Playwright Page. The host owns the browser and the server.
import { loadFixtures, run } from './runner.mjs'

export async function checkBrowserFrames(page, baseURL) {
  const base = new URL(baseURL)
  await page.goto(new URL('conformance/fixtures/ui.json', base).href)
  const frameModule = new URL('src/frame/', base).href
  const adapter = {
    frame: input => page.evaluate(async ({ frameModule, input }) => {
      const { validateFrame } = await import(frameModule + 'index.js')
      return { valid: validateFrame(input).valid }
    }, { frameModule, input }),
    render: input => page.evaluate(async ({ frameModule, input }) => {
      const { createFrameElement } = await import(frameModule + 'dom.js')
      const node = createFrameElement(document, input)
      return { tag: node.localName, sandbox: node.getAttribute('sandbox') }
    }, { frameModule, input }),
    frameLifecycle: input => page.evaluate(async ({ frameModule, input }) => {
      const { createExtensionFrame } = await import(frameModule + 'extensions.js')
      const statuses = []
      let releases = 0
      const adapters = new Map()
      if (input.registered) adapters.set('hypercanvas.snack', () => ({
        url: new URL('../../conformance/fixtures/routes.json', frameModule).href,
        dispose() { releases++ },
      }))
      const handle = createExtensionFrame(document, input.frame, {
        adapters, onStatus: status => statuses.push(status),
      })
      const { node } = handle
      try {
        if (input.registered) {
          node.loading = 'eager'
          const loaded = new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Frame load timeout')), 5000)
            node.addEventListener('load', () => { clearTimeout(timeout); resolve() }, { once: true })
          })
          document.body.append(node)
          await loaded
        } else {
          document.body.append(node)
          if (node.textContent !== input.frame.fallback.text) throw new Error('Missing fallback text')
        }
        for (const event of input.events) {
          if (event !== 'load' || !input.registered) node.dispatchEvent(new Event(event))
        }
      } finally {
        handle.dispose()
        handle.dispose()
      }
      node.dispatchEvent(new Event('load'))
      return { tag: node.localName, removed: !node.isConnected, statuses, releases }
    }, { frameModule, input }),
  }
  return run(adapter, await loadFixtures(), { host: 'dn-browser', contracts: Object.keys(adapter) })
}
