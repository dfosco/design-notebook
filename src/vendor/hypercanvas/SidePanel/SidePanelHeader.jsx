/**
 * The side panel's single titlebar: the tool title and its tab strip on one row, with trailing actions.
 * Hyper Agent sessions and Publish providers both render through this, so the selected pill, scroll and
 * fade behavior, and tab ARIA come from ShellTabs and are identical in both panels.
 * A breadcrumb turns the title into "Title › Sub-page". The title crumb is a back control when onBack is given.
 */
import { ShellTabs } from './ShellTabs.jsx'
import styles from './SidePanelHeader.module.css'

function Breadcrumb({ title, crumb }) {
  return (
    <span className={styles.crumbs} role="navigation" aria-label="Breadcrumb">
      {crumb.onBack
        ? <button type="button" className={`${styles.crumbParent} ${styles.crumbBack}`} title={crumb.backLabel} onClick={crumb.onBack} {...crumb.backProps}>{title}</button>
        : <span className={styles.crumbParent}>{title}</span>}{' '}
      <span className={styles.crumbSeparator} aria-hidden="true">›</span>{' '}
      <span id={crumb.id} className={styles.crumbCurrent} aria-current="page">{crumb.label}</span>
    </span>
  )
}

export function SidePanelHeader({
  title,
  titleProps,
  titleClassName = '',
  titleGap = false,
  breadcrumb = null,
  ariaLabel = 'Side panel tabs',
  items = [],
  value,
  onValueChange,
  onClose,
  onRename,
  onAdd,
  addMenuItems = [],
  addDisabled = false,
  addLabel = 'New session',
  addTooltip,
  actions,
  showStatusDots = true,
}) {
  return (
    <ShellTabs
      variant="titlebar-free"
      ariaLabel={ariaLabel}
      heading={breadcrumb ? <Breadcrumb title={title} crumb={breadcrumb} /> : title}
      headingClassName={[titleClassName, titleGap ? styles.titleGap : '', breadcrumb ? styles.breadcrumbHeading : ''].filter(Boolean).join(' ')}
      headingProps={titleProps}
      items={items}
      value={value ?? ''}
      onValueChange={onValueChange}
      onClose={onClose}
      onRename={onRename}
      onAdd={onAdd}
      addMenuItems={addMenuItems}
      addDisabled={addDisabled}
      addLabel={addLabel}
      addTooltip={addTooltip}
      afterAddActions={actions}
      showStatusDots={showStatusDots}
    />
  )
}

export default SidePanelHeader
