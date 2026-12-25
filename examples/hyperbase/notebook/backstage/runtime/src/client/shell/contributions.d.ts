import type { ResolvedShellSlot, ShellSlot } from './slots.js'

export interface NavigationItem {
  readonly label: string
  readonly selection: { readonly artifactId: string; readonly viewId?: string }
}

export interface NavigationManifest {
  readonly version: 1
  readonly items: readonly NavigationItem[]
}

export interface NavigationGraph {
  readonly artifacts: readonly { readonly id: string | null; readonly kind: string; readonly views?: readonly unknown[] }[]
}

export interface NavigationLink extends NavigationItem {
  readonly href: string | null
}

export interface Contribution extends ShellSlot {
  readonly serverOnly?: boolean
  readonly capability?: string
  readonly hosts?: readonly string[]
}

export interface ContributionManifest {
  readonly version: 1
  readonly slots: readonly Contribution[]
}

export interface ContributionContext {
  readonly mode: 'local' | 'server' | 'static'
  readonly host?: string
  readonly connected?: boolean
  readonly capabilities?: Readonly<Record<string, 'available' | 'disabled'>>
}

export interface ResolvedContribution extends ResolvedShellSlot {
  readonly disabled: boolean
}

export function navigationLinks(manifest: NavigationManifest, graph: NavigationGraph, routeBase?: string): NavigationLink[]
export function resolveContributions(manifest: ContributionManifest, context: ContributionContext): ResolvedContribution[]
