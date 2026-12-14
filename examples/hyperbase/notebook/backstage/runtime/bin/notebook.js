#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = new URL('../../../', import.meta.url)
const [command, ...args] = process.argv.slice(2)
const help = `Notebook

  notebook repo new <directory>              Start a new notebook repository
  notebook repo connect <owner/repo | URL>   Set the GitHub repository as origin
  notebook repo publish [-m <message>]       Commit every change and push main
  notebook dev [--host HOST] [--port PORT]   Serve the notebook locally
  notebook build [--base /prefix/]           Build the static site`

try {
  const asked = !command || ['help', '--help', '-h'].includes(command) || args.includes('-h') || args.includes('--help')
  if (asked) {
    console.log(help)
  } else if (command === 'dev' || command === 'build') {
    process.chdir(fileURLToPath(root))
    const { main } = await import('./design-notebook.js')
    await main([command, '.', ...(command === 'build' ? ['--out-dir', 'backstage/dist'] : []), ...args], { configRoot: process.cwd() })
  } else if (command === 'repo') {
    const [action, ...repoArgs] = args
    if (!['new', 'connect', 'publish'].includes(action)) {
      throw new Error(`Unknown command: repo${action ? ` ${action}` : ''}. Run notebook --help.`)
    }
    const result = spawnSync(process.execPath, [
      fileURLToPath(new URL('backstage/repo.mjs', root)), action, ...repoArgs,
    ], { cwd: root, stdio: 'inherit' })
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  } else {
    throw new Error(`Unknown command: ${command}. Run notebook --help.`)
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
