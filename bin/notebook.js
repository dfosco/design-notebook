#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import process from 'node:process'

const [command, ...args] = process.argv.slice(2)
const root = process.cwd()
const help = `Notebook

  notebook dev [--host HOST] [--port PORT]   Serve the current notebook
  notebook build [--base /prefix/]           Build the current notebook
  notebook repo new <directory>              Copy a self-contained notebook
  notebook repo connect <owner/repo | URL>    Set the GitHub origin
  notebook repo publish [-m <message>]       Commit changes and push main

Run from the notebook directory. The portable runtime does not need the Hypercanvas app.`

try {
  if (!command || ['help', '--help', '-h'].includes(command) || args.includes('-h') || args.includes('--help')) {
    console.log(help)
  } else if (command === 'dev' || command === 'build') {
    const { main } = await import('./design-notebook.js')
    await main([command, '.', ...(command === 'build' ? ['--out-dir', 'backstage/dist'] : []), ...args], { configRoot: root })
  } else if (command === 'repo') {
    const script = path.join(root, 'backstage/repo.mjs')
    if (!fs.existsSync(script)) throw new Error('Repository commands require the notebook-local backstage/repo.mjs helper.')
    const result = spawnSync(process.execPath, [script, ...args], { cwd: root, stdio: 'inherit' })
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  } else throw new Error(`Unknown command: ${command}. Run notebook --help.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
