// A colour tone, or the default colour for a presence state: present is green, missing is gray.
export function dotTone(status: { tone?: string | undefined; presence?: string | undefined }): string | undefined {
  if (status.tone) return status.tone
  if (status.presence === 'present') return 'green'
  if (status.presence === 'missing') return 'gray'
  return undefined
}
