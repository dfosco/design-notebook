export type FrameSource =
  | { kind: 'url'; url: string; provider?: 'generic' | 'figma' | 'codepen' }
  | { kind: 'artifact'; artifactId: string; artifactKind: 'prototype' | 'site' | 'document' | 'component'; viewId?: string }
  | { kind: 'story'; storyId: string; exportName?: string; collection?: boolean }
  | { kind: 'markup'; html: string }
  | { kind: 'react'; viewId: string; props?: Record<string, unknown> }
  | { kind: 'extension'; adapter: string; reference: string }
export interface Frame {
  version: 1
  title: string
  renderMode: 'iframe' | 'html' | 'react'
  source: FrameSource
  viewport?: { width?: number; height?: number; fit?: 'contain' | 'cover' | 'stretch' | 'intrinsic' }
  appearance?: { theme?: string }
  fallback?: { type: 'text'; text: string }
  [optionalField: string]: unknown
}
export const FRAME_VERSION: 1
export function frameHttpUrl(value: unknown, base?: string): string | null
export function resolveExternalFrame(source: FrameSource): string | null
export function validateFrame(frame: unknown): { valid: boolean; diagnostics: { code: string; message: string }[] }
export function normalizeFrame(value: unknown): ReturnType<typeof validateFrame> & { frame: Frame | null }
