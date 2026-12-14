import React, { Component, createContext, useContext, useEffect, useState } from 'react'
import { BaseStyles, ThemeProvider } from '@primer/react'
import { MemoryRouter } from 'react-router-dom'

const h = React.createElement
export const StoryContext = createContext({ modules: [], theme: 'light' })
const note = message => h('div', { className: 'canvas-scene__fallback', role: 'status' }, message)

class StoryBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() { return this.state.error ? note(`Story failed: ${this.state.error.message}`) : this.props.children }
}

function storyExports(module, item) {
  const meta = module.default ?? {}
  const matches = (rule, name) => Array.isArray(rule) ? rule.includes(name) : rule instanceof RegExp && rule.test(name)
  const names = [...new Set([...(module.__namedExportsOrder ?? []), ...Object.keys(module)])]
  return (item.exportName ? [item.exportName] : names).flatMap(name => {
    const story = module[name]
    if (!story || (typeof story !== 'function' && typeof story !== 'object') || !/^[A-Z]/.test(name) ||
      matches(meta.excludeStories, name) || (meta.includeStories && !matches(meta.includeStories, name)) ||
      (item.kind === 'component-set' && story.componentSet === false)) return []
    if (typeof story !== 'function' && !story.render && !meta.render && !meta.component) return []
    const args = { ...meta.args, ...story.args }
    const context = { id: name, name: story.storyName ?? name, args, initialArgs: args, parameters: { ...meta.parameters, ...story.parameters }, globals: {}, viewMode: 'story', component: meta.component }
    const render = story.render ?? meta.render
    let Preview = () => typeof story === 'function' ? h(story, args)
      : render ? render(args, context) : h(meta.component, args)
    for (const decorator of [...(meta.decorators ?? []), ...(story.decorators ?? [])].reverse()) {
      const Inner = Preview
      Preview = () => decorator(Inner, context)
    }
    return [{ name, Preview }]
  })
}

export function StoryPreview({ item }) {
  const { modules, theme } = useContext(StoryContext)
  const id = item.storyId.replace(/^\.\//, '')
  const paths = modules.filter(entry => entry.aliases[0] === id)
  const exact = modules.filter(entry => entry.aliases.includes(id))
  const candidates = paths.length ? paths : exact.length ? exact : modules.filter(entry => entry.aliases.includes(id.toLowerCase().replace(/[^a-z0-9]/g, '')))
  const entry = candidates.length === 1 ? candidates[0] : null
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!entry) return
    let active = true
    entry.load().then(module => storyExports(module, item)).then(
      exports => {
        if (active) setResult({ entry, exports })
      },
      error => {
        if (active) setResult({ entry, error })
      },
    )
    return () => { active = false }
  }, [entry, item.kind, item.exportName])
  if (!entry) return note(candidates.length ? `Story "${id}" is ambiguous.` : `Story "${id}" was not found.`)
  if (result?.entry !== entry) return note(`Loading story "${id}"…`)
  if (result.error) return note(`Unable to load story "${id}": ${result.error.message}`)
  const exports = item.kind === 'story' ? result.exports.slice(0, 1) : result.exports
  if (!exports.length) return note(`Story "${id}" has no matching exports.`)
  return h(ThemeProvider, { colorMode: theme }, h(BaseStyles, null,
    h('div', { 'data-color-mode': theme, 'data-notebook-story': id },
      exports.map(({ name, Preview }) => h(StoryBoundary, { key: name },
        h(MemoryRouter, { key: theme, initialEntries: [`/?theme=${theme}`] }, h(Preview)))))))
}
