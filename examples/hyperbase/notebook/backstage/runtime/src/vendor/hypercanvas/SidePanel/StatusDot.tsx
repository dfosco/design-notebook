import styles from './StatusDot.module.css'

export type StatusDotProps = {
  tone?: string | undefined
  presence?: 'present' | 'missing' | undefined
  pulse?: boolean | undefined
  title?: string | undefined
  className?: string | undefined
}

/** A decorative status dot. The tab or item it belongs to describes the status in text. */
export function StatusDot({ tone, presence, pulse = false, title, className = '' }: StatusDotProps) {
  return <span aria-hidden="true" title={title} data-tone={tone} data-presence={presence} data-pulse={pulse ? '' : undefined} className={[styles.statusDot, className].filter(Boolean).join(' ')} />
}

export default StatusDot
