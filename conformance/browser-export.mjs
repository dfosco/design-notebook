import assert from 'node:assert/strict'
import { readFile, realpath } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, sep } from 'node:path'
import { chromium } from 'playwright-core'

// No history fallback. Each nested URL must have its own emitted index.
const root = await realpath(process.argv[2])
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' }
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (!path.startsWith('/preview/')) return res.writeHead(404).end()
    const file = await realpath(join(root, path.slice('/preview/'.length), path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + sep)) return res.writeHead(403).end()
    const bytes = await readFile(file)
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(bytes)
  } catch {
    res.writeHead(404).end()
  }
})
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN })
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const page = await browser.newPage()
  const failures = []
  page.on('pageerror', error => failures.push(error.message))
  page.on('response', response => {
    if (response.url().startsWith(origin + '/') && response.status() >= 400) failures.push(response.url())
  })
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort())
  await page.goto(origin + '/preview/docs/start-here/')
  await page.getByText('Three products, three design projects', { exact: true }).first().waitFor()
  await page.goto(origin + '/preview/prototypes/loopline-signup/prefilled/')
  assert.equal(await page.locator('#email').inputValue(), 'ada@example.com')
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  server.close()
}
