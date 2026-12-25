export type ShellArea =
  | 'sidebar-header' | 'sidebar-body' | 'sidebar-footer'
  | 'top-bar' | 'top-bar-actions' | 'tabs' | 'content'
  | 'sidepanel-bar' | 'sidepanels' | 'bottom-panel' | 'overlays'

export interface ShellSlot {
  readonly id: string
  readonly area: ShellArea
  readonly component: string
  readonly order?: number
  readonly replaces?: string
}

export interface ShellSlotManifest {
  readonly version: 1
  readonly slots: readonly ShellSlot[]
}

export type ResolvedShellSlot = Required<Omit<ShellSlot, 'replaces'>>

export interface ShellSlotProps<State> {
  readonly slot: ResolvedShellSlot
  readonly state: State
  readonly onStateChange: (next: State) => void
}

export function resolveShellSlots(manifest: ShellSlotManifest): ResolvedShellSlot[]
