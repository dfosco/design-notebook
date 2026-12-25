export interface PrototypeRoute {
  getSnapshot(): {
    readonly pathname: string
    readonly search: string
    readonly params: Readonly<Record<string, string>>
    readonly basePath: string
  }
  subscribe(listener: () => void): () => void
  navigate(destination: string): void
  dispose(): void
}

export interface PrototypeSessionStore {
  getRoute(): PrototypeRoute
  getParam(key: string): string | null
  getAllParams(): Record<string, string>
  setParam(key: string, value: unknown): void
  removeParam(key: string): void
  replaceParams(values?: Readonly<Record<string, unknown>>): void
  subscribe(listener: () => void): () => void
  getSnapshot(): string
  getLocal(key: string, fallback?: unknown): unknown
  setLocal(key: string, value: unknown): void
  removeLocal(key: string): void
  getAllLocal(): Record<string, string | null>
  subscribeToStorage(listener: () => void): () => void
  getStorageSnapshot(): string
  notifyChange(): void
  dispose(): void
}

export interface PrototypeSessionOptions {
  readonly window?: Window
  readonly basePath?: string
  readonly namespace?: string
  readonly storage?: Storage
}

export function createPrototypeSession(options?: PrototypeSessionOptions): {
  readonly route: PrototypeRoute
  readonly session: PrototypeSessionStore
  dispose(): void
}
