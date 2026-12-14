import fs from 'node:fs'
import path from 'node:path'
import ignore from 'ignore'
import { parse } from 'jsonc-parser'
import { themeHueVariables } from '../../vendor/hypercanvas/themeHues.js'

// Keep config precedence and defaults aligned with Hypercanvas configFile/configSchema.
const configNames = ['hypercanvas.config.json', 'storyboard.config.json']
const configDirectories = ['', 'config', 'backstage/config']
const defaultPatterns = ['backstage/', 'publish/', 'data/', 'components/', 'config/', 'node_modules/', '.*/']
const internalDirectories = new Set(['.git', '.hypercanvas', '.storyboard', '.vite'])

export function sidebarConfigPaths(root) {
  return configNames.flatMap(name => configDirectories.map(directory => path.join(root, directory, name)))
}

function readConfig(root) {
  const files = sidebarConfigPaths(root).flatMap(file => {
    try {
      return [fs.realpathSync.native(file)]
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return []
      throw error
    }
  })
  if (files.some(file => {
    const relative = path.relative(root, file)
    return relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)
  })) return {}
  for (const file of files) {
    if (!fs.statSync(file).isFile()) continue
    const config = parse(fs.readFileSync(file, 'utf8'))
    if (config && typeof config === 'object' && !Array.isArray(config)) {
      return config
    }
  }
  return {}
}

export function notebookThemeVariables(configRoot) {
  return themeHueVariables(readConfig(configRoot).theming)
}

export function notebookStartPageId(configRoot) {
  const { startPageId } = readConfig(configRoot)
  return typeof startPageId === 'string' ? startPageId : undefined
}

export function projectSidebarEntries(entries, configRoot) {
  const { sidebarIgnored } = readConfig(configRoot)
  const patterns = Array.isArray(sidebarIgnored) && sidebarIgnored.every(pattern => typeof pattern === 'string')
    ? sidebarIgnored : defaultPatterns
  const matcher = ignore().add(patterns)
  const visible = (entryPath, folderPath) => {
    if (entryPath?.split('/').some(segment => segment.startsWith('_') || internalDirectories.has(segment))) return false
    return !folderPath || (!folderPath.startsWith('tools/') && folderPath !== 'tools' && !matcher.ignores(`${folderPath}/`))
  }
  function project(nodes) {
    return nodes.flatMap(entry => {
      if (entry.type === 'group') {
        if (!visible(entry.path, entry.path)) return []
        const children = project(entry.children)
        return children.length ? [{ ...entry, children }] : []
      }
      const artifact = entry.artifact
      return artifact && visible(artifact.path, artifact.folderPath) ? [entry] : []
    })
  }
  return project(entries)
}
