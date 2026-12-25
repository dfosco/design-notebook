import { register } from 'node:module'

// Node renders Primer outside Vite in SSR tests. Leave application CSS to Vite.
register(new URL('data:text/javascript,' + encodeURIComponent(`
  export async function load(url, context, nextLoad) {
    if (url.includes('/@primer/react/') && url.endsWith('.css')) {
      return { format: 'module', source: '', shortCircuit: true }
    }
    return nextLoad(url, context)
  }
`)))
