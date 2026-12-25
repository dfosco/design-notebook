import type { ComponentType, ReactElement, ReactNode } from 'react'
import type {
  ContributionContext, ContributionManifest, NavigationGraph, NavigationLink, NavigationManifest, ResolvedContribution,
} from './contributions.js'

export interface ContributionProps<State = unknown> {
  readonly slot: ResolvedContribution
  readonly links: readonly NavigationLink[]
  readonly state: State | undefined
  readonly onStateChange: (next: State) => void
}

export interface NotebookLayoutProps<State = unknown> {
  readonly graph: NavigationGraph
  readonly navigation: NavigationManifest
  readonly routeBase?: string
  readonly context: ContributionContext
  readonly children?: ReactNode
  readonly manifest?: ContributionManifest
  readonly registry?: ReadonlyMap<string, ComponentType<ContributionProps<State>>>
  readonly state?: ReadonlyMap<string, State>
  readonly onStateChange?: (id: string, next: State) => void
}

export function NotebookLayout<State = unknown>(props: NotebookLayoutProps<State>): ReactElement
