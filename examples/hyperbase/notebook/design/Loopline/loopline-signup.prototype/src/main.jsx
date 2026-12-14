import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PrototypeProvider, useTheme } from '@dfosco/statefully/react'
import { usePrototypeRoute, usePrototypeTheme } from 'design-notebook/runtime/react'
import { prototypeRouteBasePath } from 'design-notebook/runtime/route'
import StartupSignup from './index.jsx'
import { index } from 'virtual:statefully-data-index'
import descriptor from '../loopline-signup.prototype.json'

const prototypeId = 'loopline-signup'
const prototypeIndex = { ...index, prototypes: { ...index.prototypes, [prototypeId]: descriptor } }
const routeBasePath = import.meta.env.PROD
  ? prototypeRouteBasePath(prototypeId, {
      mode: 'static',
      base: import.meta.env.BASE_URL,
      baseIsPrototypePrefix: true,
    })
  : prototypeRouteBasePath(prototypeId, { mode: 'local' })

function ThemedSignup() {
  const [theme] = useTheme()
  usePrototypeTheme(theme)
  return <StartupSignup />
}

function PrototypeApp() {
  const route = usePrototypeRoute({ basePath: routeBasePath })
  return (
    <PrototypeProvider
      index={prototypeIndex}
      prototype={prototypeId}
      flow="default"
      flowSelection="route"
      route={route}
    >
      <ThemedSignup key={route.pathname + route.search} />
    </PrototypeProvider>
  )
}

const root = globalThis.__prototypeRoot ??= createRoot(document.getElementById('root'))
root.render(
  <StrictMode>
    <PrototypeApp />
  </StrictMode>,
)
