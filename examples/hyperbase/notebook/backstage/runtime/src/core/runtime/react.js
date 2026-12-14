import { useEffect, useMemo, useSyncExternalStore, useState, useLayoutEffect } from 'react'
import { createPrototypeRouteBinding } from './route.js'

/** Subscribe React to browser navigation and return Statefully's route binding shape. */
export function usePrototypeRoute({ basePath } = {}) {
  const binding = useMemo(() => createPrototypeRouteBinding({ basePath }), [basePath])
  const location = useSyncExternalStore(binding.subscribe, binding.getSnapshot, binding.getSnapshot)
  useEffect(() => () => binding.dispose(), [binding])
  return { ...location, navigate: binding.navigate, subscribe: binding.subscribe, getSnapshot: binding.getSnapshot }
}

/** Theme is presentation state, not a flow. Honor explicit embeds and live host changes. */
export function usePrototypeTheme(fallback = 'system') {
  const read = () => {
    const params = new URLSearchParams(window.location.search)
    return { explicit: params.get('theme'), inherited: params.get('_sb_canvas_theme') }
  }
  const valid = value => ['light', 'dark', 'system'].includes(value)
  const [selection, setSelection] = useState(read)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystem = () => setSystemDark(media.matches)
    const updateUrl = () => setSelection(read())
    const receive = event => {
      if (event.source !== window.parent || window.parent === window) return
      const message = event.data
      if (!message || !['storyboard:embed:sync-theme', 'storyboard:embed:set-theme'].includes(message.type)) return
      setSelection(current => {
        if (message.type === 'storyboard:embed:sync-theme') return valid(current.explicit) || !valid(message.theme) ? current : { ...current, inherited: message.theme }
        if (message.theme === 'inherit') return { explicit: null, inherited: valid(message.inheritedTheme) ? message.inheritedTheme : current.inherited }
        return valid(message.theme) ? { ...current, explicit: message.theme } : current
      })
    }
    media.addEventListener('change', updateSystem)
    window.addEventListener('message', receive)
    window.addEventListener('popstate', updateUrl)
    return () => { media.removeEventListener('change', updateSystem); window.removeEventListener('message', receive); window.removeEventListener('popstate', updateUrl) }
  }, [])
  const choice = [selection.explicit, selection.inherited, fallback].find(valid) || 'system'
  const effective = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = effective
    root.dataset.sbTheme = effective
    root.dataset.sbPrototypeTheme = effective
    root.style.colorScheme = effective
  }, [effective])
  return effective
}
