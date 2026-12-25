#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { kitVersion, loadFixtures, run } from './runner.mjs'

try {
  const { values } = parseArgs({ options: {
    adapter: { type: 'string' }, host: { type: 'string' },
    contracts: { type: 'string' }, fixtures: { type: 'string', multiple: true },
  } })
  if (!values.adapter) throw new Error('Supply --adapter ./host.mjs')
  const fixtures = await loadFixtures(values.fixtures)
  const adapter = (await import(pathToFileURL(values.adapter))).default
  const report = await run(adapter, fixtures, {
    host: values.host, contracts: values.contracts?.split(','),
  })
  console.log(JSON.stringify(report))
  if (!report.ok) process.exitCode = 1
} catch (error) {
  console.log(JSON.stringify({ kitVersion, ok: false, error: String(error) }))
  process.exitCode = 2
}
