import { createContext, useContext } from 'react'
import { selectRenderer } from './contract.mjs'

const Registry = createContext(null)
export const RendererProvider = Registry.Provider

export function useRenderer(kind, DefaultRenderer, required) {
  const registry = useContext(Registry)
  const result = selectRenderer(registry, kind, required)
  return result.component ?? DefaultRenderer
}
