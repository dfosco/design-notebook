import { forwardRef } from 'react'
import styles from './SidePanel.module.css'

export const DockedPanel = forwardRef(function DockedPanel({ dock = 'side', className = '', header, handle, children, ...props }, ref) {
  return <aside ref={ref} className={`sb-sidepanel ${styles.panel} ${dock === 'bottom' ? 'sb-sidepanel--bottom' : ''} ${className}`.trim()} data-sidepanel="" data-panel-dock={dock} {...props}>
    {handle}
    {header}
    <div className={`sb-sidepanel-body ${styles.body}`}>{children}</div>
  </aside>
})

export function DockedPanelRegion({ children, className = '', ...props }) {
  return <section role="region" className={`${styles.content} ${styles.contentFade} ${className}`.trim()} {...props}>{children}</section>
}
