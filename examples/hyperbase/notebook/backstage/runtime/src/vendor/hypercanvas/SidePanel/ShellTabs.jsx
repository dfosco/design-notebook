import { useLayoutEffect, useRef, useState } from 'react'
import { Tabs } from '@base-ui/react/tabs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../chrome/ui/dropdown-menu.jsx'
import { buttonVariants } from '../chrome/ui/button.jsx'
import { Tooltip as Root, TooltipTrigger as Trigger, TooltipContent as Content } from '../chrome/ui/tooltip.jsx'
const Tooltip = { Root, Trigger, Content }
import { notebookShellHeaderGeometry } from '../NotebookShell/ShellPresentation.jsx'
import { Plus as PlusIcon, X as XIcon } from 'lucide-react'
import styles from './ShellTabs.module.css'
import { StatusDot } from './StatusDot.tsx'
import { dotTone } from './dotTone.ts'

/**
 * Controlled tab strip shared by retained shell tools.
 * Consumers own tab identity, selection, persistence, and panel content.
 */
export function ShellTabs({
  value,
  onValueChange,
  items = [],
  ariaLabel,
  onClose,
  onRename,
  addMenuItems = [],
  addLabel = 'Add tab',
  addTooltip = addLabel,
  addDisabled = false,
  onAdd,
  variant = 'default',
  heading,
  headingProps,
  headingClassName = '',
  beforeAddActions,
  afterAddActions,
  showStatusDots = true,
  children,
  className = '',
  ...props
}) {
  const titlebarFree = variant === 'titlebar-free'
  const HeaderTag = titlebarFree ? 'header' : 'div'
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState('')
  const [renamePending, setRenamePending] = useState(false)
  const [renameStatus, setRenameStatus] = useState('')
  const headerRef = useRef(null)
  const viewportRef = useRef(null)
  const editorRef = useRef(null)
  const tabRefs = useRef(new Map())
  const focusAfterEditRef = useRef(null)
  const pendingRef = useRef(false)
  const ignoreBlurRef = useRef(false)

  useLayoutEffect(() => {
    if (editing) {
      editorRef.current?.focus()
      editorRef.current?.select()
      return
    }
    const id = focusAfterEditRef.current
    if (id) {
      focusAfterEditRef.current = null
      tabRefs.current.get(id)?.focus()
    }
  }, [editing])

  function beginRename(item) {
    if (!item.renameable || item.disabled || typeof onRename !== 'function') return
    const tab = tabRefs.current.get(item.id)
    const header = headerRef.current
    const tabRect = tab?.getBoundingClientRect()
    const headerRect = header?.getBoundingClientRect()
    if (!tabRect || !headerRect) return

    focusAfterEditRef.current = item.id
    ignoreBlurRef.current = false
    setRenameStatus('')
    setDraft(item.label)
    setEditing({
      id: item.id,
      label: item.label,
      left: Math.max(0, tabRect.left - headerRect.left),
      top: tabRect.top - headerRect.top,
      width: tabRect.width,
      height: tabRect.height,
    })
  }

  function cancelRename() {
    if (!editing || pendingRef.current) return
    ignoreBlurRef.current = true
    setDraft(editing.label)
    setEditing(null)
  }

  async function commitRename() {
    if (!editing || pendingRef.current) return
    const current = editing
    const nextLabel = draft.trim()
    if (!nextLabel) {
      setRenameStatus(`A tab name cannot be empty. Kept ${current.label}.`)
      cancelRename()
      return
    }
    if (nextLabel === current.label) {
      cancelRename()
      return
    }

    pendingRef.current = true
    setRenamePending(true)
    try {
      const result = await onRename(current.id, nextLabel)
      if (result === false) throw new Error('Rename was not saved')
      setRenameStatus(`${current.label} renamed to ${nextLabel}.`)
      setEditing(null)
    } catch (error) {
      setDraft(current.label)
      setRenameStatus(`Could not rename ${current.label}. ${error?.message || 'Kept the original name.'}`)
      setEditing(null)
    } finally {
      pendingRef.current = false
      setRenamePending(false)
    }
  }

  const addControl = addMenuItems.length > 0 ? (
    <DropdownMenu>
      <Tooltip.Root>
        <Tooltip.Trigger>
          <DropdownMenuTrigger nativeButton>
            <button type="button" aria-label={addLabel} disabled={addDisabled} className={`${buttonVariants({ variant: 'ghost', size: 'icon-sm' })} ${styles.addTrigger}`}>
              <PlusIcon size={14} aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
        </Tooltip.Trigger>
        <Tooltip.Content side="bottom">{addTooltip}</Tooltip.Content>
      </Tooltip.Root>
      <DropdownMenuContent align="end" className={styles.addMenu}>
        {addMenuItems.map(item => item.separator
          ? <DropdownMenuSeparator key={item.id} />
          : <DropdownMenuItem key={item.id} disabled={item.disabled} onClick={item.onSelect}>{item.label}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  ) : titlebarFree && typeof onAdd === 'function' ? (
    <Tooltip.Root>
      <Tooltip.Trigger>
        <button type="button" aria-label={addLabel} disabled={addDisabled} className={`${buttonVariants({ variant: 'ghost', size: 'icon-sm' })} ${styles.addTrigger}`} onClick={onAdd}>
          <PlusIcon size={14} aria-hidden="true" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content side="bottom">{addTooltip}</Tooltip.Content>
    </Tooltip.Root>
  ) : null

  return (
    <Tabs.Root value={value} onValueChange={onValueChange} className={`${styles.root} ${className}`} {...props}>
      <HeaderTag
        ref={headerRef}
        className={`${styles.header} ${titlebarFree ? `${styles.titlebarFree} ${notebookShellHeaderGeometry}` : ''}`}
        data-titlebar-free={titlebarFree || undefined}
      >
        {titlebarFree && heading && <h2 key={typeof heading === 'string' ? heading : undefined} {...headingProps} className={`${styles.heading} ${headingClassName}`}>{heading}</h2>}
        <div ref={viewportRef} className={`${styles.listViewport} ${titlebarFree ? styles.titlebarFreeViewport : ''}`}>
        {/* With no tabs there is no tablist: an empty one would announce a tab row that does not exist. */}
        {items.length === 0 && <div className={`${styles.list} ${titlebarFree ? styles.titlebarFreeList : ''}`} />}
        {items.length > 0 && <Tabs.List className={`${styles.list} ${titlebarFree ? styles.titlebarFreeList : ''}`} aria-label={ariaLabel} onScroll={titlebarFree ? event => viewportRef.current?.toggleAttribute('data-leading-overflow', event.currentTarget.scrollLeft !== 0) : undefined}>
          {items.map(item => {
            const closable = item.closable !== false && typeof onClose === 'function'
            const isEditing = editing?.id === item.id
            // Optional publication status: a decorative dot, with its label described (not named) on the tab.
            // The dot shows when the list shows dots, the tab has a status, and the tab has not opted out.
            const showDot = showStatusDots && Boolean(item.status) && item.showStatusDot !== false
            const statusId = showDot ? `${item.domId ?? `shell-tab-${item.id}`}-status` : undefined
            return (
              <span
                key={item.id}
                className={`${styles.tabItem} ${isEditing ? styles.editing : ''}`}
                data-selected={value === item.id || undefined}
              >
                <Tabs.Tab
                  ref={node => {
                    if (node) tabRefs.current.set(item.id, node)
                    else tabRefs.current.delete(item.id)
                    if (typeof item.tabRef === 'function') item.tabRef(node)
                    else if (item.tabRef) item.tabRef.current = node
                  }}
                  id={item.domId}
                  value={item.id}
                  disabled={item.disabled}
                  style={Number.isFinite(item.minimumWidth) && item.minimumWidth > 0 ? { minWidth: item.minimumWidth } : undefined}
                  className={`${buttonVariants({ variant: 'ghost', size: titlebarFree ? 'default' : 'sm' })} ${styles.tab} ${titlebarFree ? styles.titlebarFreeTab : ''}`}
                  onDoubleClick={event => {
                    if (!item.renameable || typeof onRename !== 'function') return
                    event.preventDefault()
                    beginRename(item)
                  }}
                  onKeyDown={event => {
                    if (event.key !== 'F2' || !item.renameable || typeof onRename !== 'function') return
                    event.preventDefault()
                    event.stopPropagation()
                    beginRename(item)
                  }}
                  aria-describedby={statusId}
                >
                  <span className={styles.label}>{item.label}</span>
                  {showDot && <StatusDot title={item.status.label} tone={dotTone(item.status)} presence={item.status.presence} pulse={item.status.pulse} />}
                </Tabs.Tab>
                {showDot && <span id={statusId} className="ds-sr-only">{item.status.label}</span>}
                {closable && (
                  <button
                    type="button"
                    className={`${buttonVariants({ variant: 'ghost', size: 'icon-xs' })} ${styles.close}`}
                    aria-label={`Close ${item.label}`}
                    disabled={item.closeDisabled}
                    tabIndex={isEditing ? -1 : undefined}
                    onClick={event => {
                      event.stopPropagation()
                      onClose(item.id)
                    }}
                  >
                    <XIcon size={12} aria-hidden="true" />
                  </button>
                )}
              </span>
            )
          })}
        </Tabs.List>}
        </div>
        {editing && (
          <input
            ref={editorRef}
            className={styles.renameInput}
            style={{ left: editing.left, top: editing.top, width: editing.width, height: editing.height }}
            aria-label={`Rename ${editing.label}`}
            value={draft}
            disabled={renamePending}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                void commitRename()
              } else if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                cancelRename()
              }
            }}
            onBlur={() => {
              if (ignoreBlurRef.current) {
                ignoreBlurRef.current = false
                return
              }
              void commitRename()
            }}
          />
        )}
        {titlebarFree && <div className={styles.actions}>
          {beforeAddActions}
          {addControl}
          {afterAddActions}
        </div>}
        {!titlebarFree && addControl}
        {typeof onRename === 'function' && <span className="ds-sr-only" role="status" aria-live="polite">{renameStatus}</span>}
      </HeaderTag>
      {children}
    </Tabs.Root>
  )
}

export default ShellTabs
