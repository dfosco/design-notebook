import type { Frame } from './index.js'

export type ExtensionFrameStatus = 'loading' | 'ready' | 'error' | 'unavailable' | 'disposed'
export type ExtensionResolver = (reference: string) => {
  readonly url: string
  dispose?(): void
} | null | undefined

export interface ExtensionFrameOptions {
  readonly adapters?: ReadonlyMap<string, ExtensionResolver>
  readonly sandbox?: string
  readonly onStatus?: (status: ExtensionFrameStatus) => void
}

export interface ExtensionFrameHandle {
  readonly node: HTMLIFrameElement | HTMLDivElement
  readonly status: ExtensionFrameStatus
  dispose(): void
}

export function createExtensionFrame(document: Document, frame: Frame, options?: ExtensionFrameOptions): ExtensionFrameHandle
