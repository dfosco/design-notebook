import fs from 'node:fs'
import path from 'node:path'
import { NOTEBOOK_INFRASTRUCTURE_DIRECTORIES, STORY_MODULE_SUFFIX } from '../artifacts/discovery.js'

export const storyModuleId = 'virtual:design-notebook-stories'
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '')

export function storyModules(root, referenced, componentPaths = new Set()) {
  const modules = []
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || NOTEBOOK_INFRASTRUCTURE_DIRECTORIES.has(entry.name)) continue
      const file = path.join(directory, entry.name)
      if (entry.isDirectory()) visit(file)
      else if (entry.isFile() && STORY_MODULE_SUFFIX.test(entry.name)) {
        const relative = path.relative(root, file).split(path.sep).join('/')
        const aliases = [...new Set([
          relative,
          ...(relative.startsWith('notebook/') ? [relative.slice('notebook/'.length)] : []),
          normalize(entry.name.replace(STORY_MODULE_SUFFIX, '')),
          ...(directory.endsWith('.component') ? [normalize(path.basename(directory, '.component'))] : []),
        ])]
        if (!referenced || componentPaths.has(relative) || [...referenced].some(id => aliases.includes(id) || aliases.includes(normalize(id)))) modules.push({ file, aliases })
      }
    }
  }
  visit(root)
  return modules
}

export function storyModulesPlugin(getModules) {
  const resolved = `\0${storyModuleId}`
  return {
    name: 'design-notebook-story-modules',
    resolveId(id) { return id === storyModuleId ? resolved : undefined },
    load(id) {
      if (id !== resolved) return undefined
      return `export default [${getModules().map(({ file, aliases }) =>
        `{ aliases: ${JSON.stringify(aliases)}, load: () => import(${JSON.stringify(file)}) }`).join(',')}];`
    },
  }
}
