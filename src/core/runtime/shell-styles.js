import path from 'node:path'
import { fileURLToPath } from 'node:url'
import coreCss from '../../vendor/hypercanvas/core-css.js'

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url))
const chrome = fileURLToPath(new URL('../../vendor/hypercanvas/NotebookShell/NotebookChrome.jsx', import.meta.url))
const source = fileURLToPath(new URL('../../vendor/hypercanvas/generated/tailwind.source.css', import.meta.url))

// Dev and static publication use the same vendored shell stylesheet entry.
export function notebookShellStylesPlugins() {
  return [{
    name: 'design-notebook-hypercanvas-style-entry',
    enforce: 'pre',
    resolveId(id, importer) {
      if (!importer || path.resolve(importer.split('?')[0]) !== chrome) return null
      return ['../generated/tailwind.css', '../generated/tailwind.source.css'].includes(id.split('?')[0]) ? source : null
    },
  }, coreCss({ packageRoot, compileProduction: true })]
}
