import { execFileSync } from 'node:child_process'
import { cpSync, lstatSync, mkdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const usage = {
  new: 'Use notebook repo new <directory>.',
  connect: 'Use notebook repo connect <owner/repo | URL> with a GitHub repository URL or owner/repo.',
  publish: 'Use notebook repo publish [-m <message>].',
}
const github = (value) => {
  const match = /^(?:https:\/\/github\.com\/)?([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(value)
  if (!match || match[0] !== value || ['.', '..', '.git'].includes(match[2].toLowerCase())) return null
  return `https://github.com/${match[1]}/${match[2]}`
}
const githubWeb = (value) => {
  const web = github(value)
  if (web) return web
  const match = /^git@github\.com:([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\/([\w.-]+?)(?:\.git)?$/i.exec(value)
  if (!match || ['.', '..', '.git'].includes(match[2].toLowerCase())) return null
  return `https://github.com/${match[1]}/${match[2]}`
}
const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
const configValues = (key) => {
  try {
    return git(root, 'config', '--null', '--get-all', key).slice(0, -1).split('\0')
  } catch (error) {
    if (error.status === 1 && !error.stderr) return []
    throw error
  }
}
const step = (name, ...args) => {
  try {
    execFileSync('git', args, { cwd: root, stdio: 'inherit' })
  } catch (error) {
    if (error.status === null) throw error
    throw new Error(`${name} failed.`)
  }
}
const standalone = () => {
  let toplevel
  try {
    toplevel = git(root, 'rev-parse', '--show-toplevel').trimEnd()
  } catch (error) {
    if (error.status === 128) {
      throw new Error('This is not a Git repository. Run notebook repo new <directory>.')
    }
    throw error
  }
  if (realpathSync(root) !== realpathSync(toplevel)) {
    throw new Error('Run this from a standalone notebook repository, not from inside Hypercanvas.')
  }
}
const [action, ...args] = process.argv.slice(2)
const [input, ...extra] = args

try {
  if (action === 'new') {
    if (!input || extra.length) throw new Error(usage.new)
    const requested = resolve(input)
    const parent = dirname(requested)
    if (!statSync(parent, { throwIfNoEntry: false })?.isDirectory()) {
      throw new Error(`The folder ${parent} does not exist. Create it first, or choose another directory.`)
    }
    const destination = join(realpathSync(parent), basename(requested))
    if (!relative(realpathSync(root), destination).startsWith(`..${sep}`)) {
      throw new Error('Choose a new directory outside this notebook.')
    }
    if (lstatSync(destination, { throwIfNoEntry: false })) {
      throw new Error(`${destination} already exists. Choose a new directory.`)
    }
    mkdirSync(destination)
    const runtimeRoot = join(root, 'backstage/runtime')
    const { files } = JSON.parse(readFileSync(join(runtimeRoot, 'package.json'), 'utf8'))
    const skillFiles = new Set(files.filter(file => /^skills\/[\w-]+\/SKILL\.md$/.test(file)))
    for (const entry of [
      '.github/workflows/build-notebook.yml', '.gitignore', 'AGENTS.md', 'README.md', 'package.json',
      'package-lock.json', ...['design', 'research', 'notebook'].filter(entry => lstatSync(join(root, entry), { throwIfNoEntry: false })), 'backstage/AGENTS.md', 'backstage/config', 'backstage/repo.mjs', 'backstage/demo-implementation-guide.md', 'backstage/verify-browser.mjs',
      'backstage/runtime',
    ]) {
      const target = join(destination, entry)
      mkdirSync(dirname(target), { recursive: true })
      cpSync(join(root, entry), target, {
        recursive: true,
        filter(source) {
          if (['.git', '.hypercanvas', '.storyboard', '.env', 'node_modules', 'dist', '.DS_Store'].includes(basename(source)) ||
              basename(source).startsWith('.env.')) return false
          const runtimePath = relative(runtimeRoot, source).split(sep).join('/')
          if (runtimePath.startsWith('skills/') && !skillFiles.has(runtimePath) &&
              ![...skillFiles].some(file => file.startsWith(`${runtimePath}/`))) return false
          if (lstatSync(source).isSymbolicLink()) throw new Error(`Cannot copy symbolic link: ${source}`)
          return true
        },
      })
    }
    git(destination, 'init', '-b', 'main')
    console.log(`Created ${destination}. Next run cd ${JSON.stringify(destination)}, npm install, and npx notebook dev.`)
    console.log('To put it on GitHub, run npx notebook repo connect <owner/repo>, then npx notebook repo publish.')
  } else if (action === 'connect') {
    if (!input || extra.length) throw new Error(usage.connect)
    const web = github(input)
    if (!web) throw new Error(usage.connect)
    standalone()
    const url = `${web}.git`
    const [current] = configValues('remote.origin.url')
    if (current === url) {
      console.log(`Already connected to ${web}`)
    } else {
      if (git(root, 'remote').trimEnd().split('\n').includes('origin')) git(root, 'remote', 'set-url', 'origin', url)
      else git(root, 'remote', 'add', 'origin', url)
      console.log(current ? `Connected to ${web}; replaced ${current}.` : `Connected to ${web}.`)
    }
  } else if (action === 'publish') {
    const flag = args[0] === '-m'
    if (!(args.length === 0 || (flag && args.length === 2 && args[1]))) throw new Error(usage.publish)
    standalone()
    if (git(root, 'branch', '--show-current').trimEnd() !== 'main') throw new Error('Switch to the main branch first.')
    const [url] = configValues('remote.origin.url')
    if (!url) throw new Error('No origin repository is set. Run notebook repo connect <owner/repo> first.')
    const secret = (path) => basename(path).startsWith('.env') && !path.endsWith('.example')
    const file = [
      ...git(root, 'ls-files', '-z', '--others', '--exclude-standard').split('\0'),
      ...git(root, 'diff', '--cached', '--no-renames', '-z', '--name-only', '--diff-filter=A').split('\0'),
    ].find(secret)
    if (file) {
      throw new Error(`${JSON.stringify(file)} looks like a secrets file. Unstage it if needed, then ignore it or move it out of the notebook.`)
    }
    step('Staging the files', 'add', '-A')
    if (git(root, 'diff', '--cached', '--name-only')) {
      step('Committing the changes', 'commit', '-m', flag ? args[1] : 'Publish notebook')
    } else {
      console.log('No changes to commit.')
    }
    git(root, 'rev-parse', '--verify', 'HEAD')
    step('Pushing main', 'push', '--set-upstream', 'origin', 'main')
    const web = githubWeb(url)
    console.log(`Pushed main to ${web ?? url}.`)
    if (web) console.log(`Build status: ${web}/actions`)
  } else {
    throw new Error(`Unknown repository action: ${action ?? 'none'}. Use new, connect, or publish.`)
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
