import * as React from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Component, FileIcon, Folder, GlobeIcon, Home, LayoutDashboardIcon, Minus, PanelLeft, PanelRight, Plus, Scan } from 'lucide-react'
import { FlagIcon, LightBulbIcon, SunIcon } from '@primer/octicons-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuCheckboxItem, DropdownMenuItem, DropdownMenuSeparator } from '../chrome/ui/dropdown-menu.jsx'
import { Button } from '../chrome/ui/button.jsx'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '../chrome/ui/breadcrumb.jsx'
import { NotebookShellFrame, NotebookShellHeader, NotebookShellNavigation, NotebookShellRow, NotebookShellSearch, NotebookShellSidebar, NotebookShellSidebarLoading, NotebookShellSidebarResizeHandle, NotebookShellTopbar, notebookShellTitle } from './ShellPresentation.jsx'
import { useNotebookSidebarResize } from '../resize/NotebookShell/useNotebookSidebarResize.js'
import { CanvasToolButton, CanvasToolsGroup, CanvasToolsSurface, CanvasToolValue } from '../CanvasToolsPresentation/CanvasToolsPresentation.jsx'
import { CanvasHeader, CanvasTitle, CanvasTitleFrame } from '../CanvasHeader/CanvasHeaderPresentation.jsx'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
} from '../chrome/ui/sidebar.jsx'
import css from './NotebookShell.module.css'
import './NotebookGrid.css'
import '../generated/tailwind.css'

const TYPE_ICONS = { prototype: FileIcon, canvas: LayoutDashboardIcon, site: GlobeIcon, doc: FileIcon, component: Component }

const CanvasChromeHost = React.createContext(null)

function countArtifacts(entry) {
  if (entry?.type !== 'group') return entry?.artifact?.id ? 1 : 0
  return (entry.children ?? []).reduce((count, child) => count + countArtifacts(child), 0)
}

function filterEntries(entries, query) {
  if (!query) return entries
  return entries.flatMap(entry => {
    if (entry.type !== 'group') return (entry.artifact?.title || entry.artifact?.id || '').toLowerCase().includes(query) ? [entry] : []
    if (entry.name.toLowerCase().includes(query)) return [entry]
    const children = filterEntries(entry.children ?? [], query)
    return children.length ? [{ ...entry, children }] : []
  })
}

/**
 * Notebook-data adapter for the Hypercanvas NotebookShell chrome composition.
 * The component primitives, sidebar composition classes, and top-bar JSX shape
 * are sourced from the pinned Hypercanvas NotebookShell. Only data, navigation,
 * and view controls are supplied by Design Notebook.
 */
function ArtifactLink({ entry, selected, selectedViewId, makeHref, onSelect, startPageId }) {
  const artifact = entry.artifact
  if (!artifact?.id) return null
  const viewId = artifact.id === selected?.id ? selectedViewId : undefined
  const href = makeHref({ artifactId: artifact.id, ...(viewId !== undefined ? { viewId } : {}) })
  const TypeIcon = TYPE_ICONS[artifact.kind] || FileIcon
  const handleClick = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onSelect({ artifactId: artifact.id, ...(viewId !== undefined ? { viewId } : {}) })
  }
  return React.createElement(SidebarMenuItem, { key: artifact.id },
    React.createElement(NotebookShellRow, {
    render: React.createElement('a', { href }),
    nativeButton: false,
    role: 'link',
    selected: artifact.id === selected?.id,
    icon: TypeIcon,
    onClick: handleClick,
    'data-artifact-id': artifact.id,
    'data-artifact-kind': artifact.kind,
    'aria-current': artifact.id === selected?.id ? 'page' : undefined,
    'aria-disabled': artifact.available === false ? 'true' : undefined,
    className: artifact.available === false ? css.pageRowUnavailable : undefined,
  },
    artifact.title || artifact.id,
    artifact.id === startPageId ? <FlagIcon size={12} aria-label="Start page" className="ds-shrink-0 ds-text-muted-foreground" /> : null,
    artifact.available === false ? React.createElement('span', { className: css.statusMark, title: 'Unavailable' }, '!') : null))
}

function FolderEntry({ entry, selected, selectedViewId, activePath, makeHref, onSelect, startPageId, collapsedPaths, onToggleFolder, nested = false, visualNested = false }) {
  if (entry?.type !== 'group') {
    return React.createElement(ArtifactLink, { entry, selected, selectedViewId, makeHref, onSelect, startPageId })
  }
  const children = Array.isArray(entry.children) ? entry.children : []
  const active = Boolean(activePath && entry.path && (activePath === entry.path || activePath.startsWith(`${entry.path}/`)))
  const folderKey = entry.path ?? entry.name
  const collapsed = collapsedPaths.has(folderKey)
  const artifactCount = countArtifacts(entry)
  const content = React.createElement(SidebarGroup, {
    className: `${css.group} ${visualNested ? css.nestedFolder : ''}`,
    'data-folder-path': entry.path ?? '',
  },
    React.createElement('div', { className: css.groupHeader },
      React.createElement(SidebarGroupLabel, { className: css.groupLabel },
        React.createElement(NotebookShellRow, {
          type: 'button',
          icon: Folder,
          leading: React.createElement(collapsed ? ChevronRight : ChevronDown, { className: css.folderChevron, 'aria-hidden': true }),
          title: entry.name,
          'aria-expanded': !collapsed,
          'aria-label': `${entry.name}, ${artifactCount} ${artifactCount === 1 ? 'artifact' : 'artifacts'}`,
          onClick: () => onToggleFolder(folderKey),
        },
        entry.name))),
    !collapsed ? React.createElement(SidebarMenu, { className: css.pageList }, children.map((child, index) => React.createElement(FolderEntry, {
      entry: child,
      selected,
      selectedViewId,
      activePath,
      makeHref,
      onSelect,
      collapsedPaths,
      startPageId,
      onToggleFolder,
      nested: child?.type === 'group',
      visualNested: child?.type === 'group',
      key: child?.path ?? child?.artifact?.id ?? `${folderKey}-${index}`,
    }))) : null,
    active ? React.createElement('span', { className: css.visuallyHidden, 'aria-current': 'location' }, 'Current folder') : null)
  return nested
    ? React.createElement(SidebarMenuItem, { className: css.nestedFolderItem }, content)
    : content
}

function NotebookTopbar({ selected, sidebarOpen, sidebarToggleRef, onSidebarToggle, onBack, onForward, trailing }) {
  return React.createElement(NotebookShellTopbar, { className: css.artifactNavigation, 'data-hc-notebook-topbar': '' },
    React.createElement(CanvasToolButton, {
      treatment: 'ghost',
      ref: sidebarToggleRef,
      onClick: onSidebarToggle,
      'aria-controls': 'notebook-pages-sidebar',
      'aria-expanded': sidebarOpen,
      'aria-label': sidebarOpen ? 'Hide notebook sidebar' : 'Open notebook sidebar',
    }, React.createElement(sidebarOpen ? PanelLeft : PanelRight, { size: 17 })),
    React.createElement(Breadcrumb, { className: css.artifactTitle },
      React.createElement(BreadcrumbList, null,
        React.createElement(BreadcrumbItem, null,
          React.createElement(BreadcrumbPage, { 'data-notebook-artifact-title': '' }, selected?.title || selected?.id || 'Design Notebook')))),
    React.createElement('div', { className: css.artifactNavigationActions, role: 'group', 'aria-label': 'Artifact navigation' },
      React.createElement(Button, { variant: 'outline', size: 'icon-sm', 'aria-label': 'Back', title: 'Back', onClick: onBack }, React.createElement(ArrowLeft, { size: 16 })),
      React.createElement(Button, { variant: 'outline', size: 'icon-sm', 'aria-label': 'Forward', title: 'Forward', onClick: onForward }, React.createElement(ArrowRight, { size: 16 })),
      trailing))
}

export function NotebookCanvasHeading({ title }) {
  const host = React.useContext(CanvasChromeHost)
  return host && createPortal(<CanvasHeader><CanvasTitleFrame><CanvasTitle>{title}</CanvasTitle></CanvasTitleFrame></CanvasHeader>, host)
}

export function NotebookCanvasToolbar({ zoom, canZoomIn, canZoomOut, zoomIn, zoomOut, zoomReset, zoomToFit }) {
  const host = React.useContext(CanvasChromeHost)
  return host && createPortal(
    <CanvasToolsSurface role="toolbar" aria-label="Canvas toolbar" className={`${css.canvasToolbar} tc-no-drag`}>
      <CanvasToolsGroup aria-label="Canvas zoom">
        <CanvasToolButton aria-label="Zoom out" title="Zoom out" disabled={!canZoomOut} onClick={zoomOut}><Minus aria-hidden="true" /></CanvasToolButton>
        <CanvasToolValue as="button" type="button" aria-label="Reset zoom" title="Zoom to 100%" className={css.zoomValue} onClick={zoomReset}>{Math.round(zoom * 100)}%</CanvasToolValue>
        <CanvasToolButton aria-label="Zoom in" title="Zoom in" disabled={!canZoomIn} onClick={zoomIn}><Plus aria-hidden="true" /></CanvasToolButton>
        <CanvasToolButton aria-label="Fit canvas to view" title="Fit canvas to view" onClick={zoomToFit}><Scan aria-hidden="true" /></CanvasToolButton>
      </CanvasToolsGroup>
    </CanvasToolsSurface>,
    host,
  )
}

function CommandToolbar({ theme, onThemeChange, toolsVisible, onToggleTools, panelTrigger, flowTool }) {
  return (
    <CanvasToolsSurface role="toolbar" aria-label="Notebook toolbar" data-core-ui-bar="" className={css.commandToolbar}>
      <CanvasToolsGroup aria-label="Notebook tools">
        {panelTrigger}
        <CanvasToolButton aria-label={toolsVisible ? 'Hide toolbars' : 'Show toolbars'} title={toolsVisible ? 'Hide toolbars' : 'Show toolbars'} onClick={onToggleTools}>
          <LightBulbIcon size={16} aria-hidden="true" />
        </CanvasToolButton>
        {toolsVisible && flowTool && <DropdownMenu>
          <DropdownMenuTrigger render={<CanvasToolButton aria-label="Switch flow" title="Flows">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ translate: '0 2px' }}>
              <polygon points="13 19 22 12 13 5 13 19" />
              <polygon points="2 19 11 12 2 5 2 19" />
            </svg>
          </CanvasToolButton>} />
          <DropdownMenuContent side="top" align="end" sideOffset={16} style={{ minWidth: 280 }} className="ds-font-sans ds-rounded-xl ds-border-3 ds-border-border ds-p-2 ds-shadow-xl ds-ring-0">
            <DropdownMenuRadioGroup value={flowTool.active} onValueChange={flowTool.select} aria-label="Flows">
              <DropdownMenuLabel>Flows</DropdownMenuLabel>
              {flowTool.items.map(flow => <DropdownMenuRadioItem key={flow.id} value={flow.id}>{flow.title}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>}
        {toolsVisible && <DropdownMenu>
          <DropdownMenuTrigger render={<CanvasToolButton aria-label="Switch theme" title="Switch theme"><SunIcon size={16} aria-hidden="true" /></CanvasToolButton>} />
          <DropdownMenuContent side="top" align="end" sideOffset={16} style={{ minWidth: 260 }} className="ds-font-sans ds-rounded-xl ds-border-3 ds-border-border ds-p-2 ds-shadow-xl ds-ring-0">
            <DropdownMenuRadioGroup value={theme} onValueChange={onThemeChange} aria-label="Notebook theme">
              <DropdownMenuLabel className="ds-text-muted-foreground ds-px-1.5 ds-py-1 ds-text-xs ds-font-medium">Theme</DropdownMenuLabel>
              {['System', 'Light', 'Dark'].map(label => <DropdownMenuRadioItem key={label} value={label.toLowerCase()}>{label}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>}
      </CanvasToolsGroup>
    </CanvasToolsSurface>
  )
}

export function NotebookChrome({
  title, sidebarEntries, selected, selectedViewId, activePath, makeHref, onSelect, folderStorageKey, startPageId,
  sidebarOpen, onSidebarOpenChange, onBack, onForward, trailing,
  theme = 'system', onThemeChange, toolsVisible = true, onToggleTools,
  children, className = '', mode, loading = false, panel, panelTrigger, flowTool,
}) {
  const params = new URLSearchParams(globalThis.location?.search)
  const viewMode = params.has('removeUI') ? 'removed' : params.has('hideUI') ? 'hidden' : 'visible'
  const showTools = params.has('showTools')
  const showNotebook = viewMode === 'visible'
  sidebarOpen = showNotebook && sidebarOpen
  const changeView = (nextMode, nextShowTools) => {
    const url = new URL(globalThis.location.href)
    for (const key of ['hideUI', 'removeUI', 'showTools']) url.searchParams.delete(key)
    if (nextMode !== 'visible') url.searchParams.set(nextMode === 'hidden' ? 'hideUI' : 'removeUI', '')
    if (nextShowTools) url.searchParams.set('showTools', '')
    globalThis.location.assign(url.href)
  }
  const [copyNotice, setCopyNotice] = React.useState('')
  const viewSettings = viewMode !== 'removed' && <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="outline" size="sm">View settings <ChevronDown size={16} aria-hidden="true" /></Button>} />
    <DropdownMenuContent align="end" aria-label="View settings">
      <DropdownMenuRadioGroup aria-label="Notebook UI" value={viewMode} onValueChange={value => changeView(value, showTools)}>
        <DropdownMenuLabel>Notebook UI</DropdownMenuLabel>
        <DropdownMenuRadioItem value="visible">Shown</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="hidden">Hidden</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="removed">Removed</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem checked={showTools} onCheckedChange={value => changeView(viewMode, value)}>Show tools</DropdownMenuCheckboxItem>
      <DropdownMenuItem onClick={async () => {
        try {
          await navigator.clipboard.writeText(globalThis.location.href)
          setCopyNotice('URL copied')
        } catch {
          setCopyNotice('Could not copy URL')
        }
      }}>Copy URL</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  const topbarToggleRef = React.useRef(null)
  const resize = useNotebookSidebarResize({ publish: false, storageKey: 'notebook-portable-sidebar-width' })
  const sidebarToggleRef = React.useRef(null)
  const reopenRef = React.useRef(null)
  const focusReopenOnClose = React.useRef(false)
  const focusTopbarOnClose = React.useRef(false)
  const focusSidebarOnOpen = React.useRef(false)
  const [collapsedPaths, setCollapsedPaths] = React.useState(() => {
    try {
      const paths = JSON.parse(globalThis.localStorage.getItem(folderStorageKey))
      return new Set(Array.isArray(paths) ? paths.filter(path => typeof path === 'string') : [])
    } catch { return new Set() }
  })
  const [filteredCollapsedPaths, setFilteredCollapsedPaths] = React.useState(() => new Set())
  const [search, setSearch] = React.useState('')
  const [canvasChromeHost, setCanvasChromeHost] = React.useState(null)
  const filtering = Boolean(search.trim())
  const onToggleFolder = folderPath => {
    const next = new Set(filtering ? filteredCollapsedPaths : collapsedPaths)
    if (next.has(folderPath)) next.delete(folderPath)
    else next.add(folderPath)
    if (filtering) setFilteredCollapsedPaths(next)
    else {
      setCollapsedPaths(next)
      try { globalThis.localStorage.setItem(folderStorageKey, JSON.stringify([...next])) }
      catch { /* Storage can be unavailable; keep the in-session state. */ }
    }
  }
  const requestSidebarOpenChange = nextOpen => {
    if (nextOpen && !sidebarOpen) focusSidebarOnOpen.current = true
    if (!nextOpen && sidebarOpen) {
      if (selected?.kind === 'canvas') focusReopenOnClose.current = true
      else focusTopbarOnClose.current = true
    }
    onSidebarOpenChange(nextOpen)
  }
  React.useEffect(() => {
    if (sidebarOpen && focusSidebarOnOpen.current) {
      focusSidebarOnOpen.current = false
      const closeButton = sidebarToggleRef.current
      const focusTarget = closeButton?.getClientRects().length ? closeButton : topbarToggleRef.current
      focusTarget?.focus()
    }
    if (!sidebarOpen && focusReopenOnClose.current) {
      focusReopenOnClose.current = false
      reopenRef.current?.focus()
    }
    if (!sidebarOpen && focusTopbarOnClose.current) {
      focusTopbarOnClose.current = false
      topbarToggleRef.current?.focus()
    }
  }, [sidebarOpen])
  const entries = filterEntries(sidebarEntries, search.trim().toLowerCase())
  const tree = loading ? React.createElement(NotebookShellSidebarLoading) : entries.length
    ? React.createElement(SidebarMenu, { className: css.rootEntryList }, entries.map((entry, index) => React.createElement(FolderEntry, {
      entry, selected, selectedViewId, activePath, makeHref, onSelect,
      startPageId, collapsedPaths: filtering ? filteredCollapsedPaths : collapsedPaths, onToggleFolder, nested: entry?.type === 'group', visualNested: false,
      key: entry?.path ?? entry?.artifact?.id ?? entry?.name ?? index,
    })))
    : React.createElement(SidebarGroup, { className: css.group },
      React.createElement(SidebarGroupLabel, { className: css.groupLabel }, 'Files'),
      React.createElement('p', { className: css.emptyGroupAction }, search.trim() ? 'No matching pages.' : 'No artifacts to show in the sidebar.'))

  const grid = selected?.kind === 'canvas' ? 'ds-canvas-grid' : !selected || ['doc', 'site'].includes(selected.kind) ? 'ds-notebook-grid' : ''
  const mainContent = React.createElement('main', { className: `${css.content} ${selected ? css.contentArtifact : ''} ${grid}` },
    !showNotebook || selected?.kind === 'canvas' ? null : React.createElement(NotebookTopbar, {
      selected,
      sidebarOpen,
      sidebarToggleRef: topbarToggleRef,
      onSidebarToggle: () => requestSidebarOpenChange(!sidebarOpen),
      onBack,
      onForward,
      trailing: <>{trailing}{viewSettings}</>,
    }),
    React.createElement('div', { className: selected ? css.artifactViewer : undefined },
      <CanvasChromeHost.Provider value={canvasChromeHost}>{children}</CanvasChromeHost.Provider>))

  return React.createElement(NotebookShellFrame, { className: `${css.shell} ${sidebarOpen ? css.shellOpen : css.shellClosed} ${className}`.trim(), style: { '--dn-shell-sidebar-width': `${resize.width}px`, '--sb--notebook-sidebar-width': `${resize.width}px` }, 'data-mode': mode, 'data-sidebar-open': sidebarOpen ? 'true' : 'false', 'data-canvas-title-sidebar-open': sidebarOpen ? 'true' : 'false', 'data-toolbars-visible': toolsVisible },
    showNotebook && React.createElement(SidebarProvider, {
      className: `${css.sidebarProvider} ds-h-full ds-min-h-0`,
      open: sidebarOpen,
      onOpenChange: requestSidebarOpenChange,
    },
      React.createElement(NotebookShellSidebar, { id: 'notebook-pages-sidebar', 'data-hc-surface': 'toolbar', className: css.sidebar, 'aria-label': 'Notebook pages', 'aria-hidden': !sidebarOpen, inert: !sidebarOpen },
        React.createElement(NotebookShellHeader, { className: css.sidebarHeader },
          <span className={`${notebookShellTitle} ${css.notebookTitle}`}>{title || 'Design Notebook'}</span>,
          sidebarOpen ? React.createElement(Button, { variant: 'ghost', size: 'icon-sm', className: selected?.kind === 'canvas' ? undefined : css.mobileClose, ref: sidebarToggleRef, 'aria-label': selected?.kind === 'canvas' ? 'Hide notebook sidebar' : 'Close notebook sidebar', onClick: () => requestSidebarOpenChange(false) }, React.createElement(PanelLeft, { size: 17 })) : null),
        React.createElement(NotebookShellSearch, { 'aria-label': 'Filter pages', placeholder: 'Filter pages', value: search, onChange: event => { setSearch(event.target.value); setFilteredCollapsedPaths(new Set()) } }),
        React.createElement(NotebookShellNavigation, { 'aria-label': 'Artifacts', className: css.artifactTree },
          React.createElement(SidebarMenu, null, React.createElement(SidebarMenuItem, null,
            React.createElement(NotebookShellRow, { selected: !selected, icon: Home, leading: false, nativeButton: false, role: 'link', render: React.createElement('a', { href: makeHref(null), 'aria-current': !selected ? 'page' : undefined, onClick: event => {
              if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              onSelect(null)
            } }) },
              'Home'))),
          tree),
        sidebarOpen && <NotebookShellSidebarResizeHandle dragging={resize.dragging} {...resize.handleProps} />)),
    sidebarOpen ? React.createElement('button', { type: 'button', className: css.mobileScrim, 'aria-label': 'Close notebook sidebar overlay', onClick: () => requestSidebarOpenChange(false) }) : null,
    mainContent,
    selected?.kind === 'canvas' && <div ref={setCanvasChromeHost} className={css.canvasChromeHost} />,
    (showNotebook || showTools) && onToggleTools && React.createElement(CommandToolbar, { theme, onThemeChange, toolsVisible, onToggleTools, panelTrigger, flowTool }),
    (selected?.kind === 'canvas' || !showNotebook) && viewSettings && <div className={css.portableViewSettings}>{viewSettings}</div>,
    copyNotice && <span role="status" className="ds-sr-only">{copyNotice}</span>,
    panel,
    showNotebook && !sidebarOpen && selected?.kind === 'canvas' ? React.createElement(Button, {
      variant: 'ghost', size: 'icon-sm', className: css.canvasSidebarToggle,
      ref: reopenRef,
      onClick: () => requestSidebarOpenChange(true), 'aria-label': 'Open notebook sidebar', title: 'Open sidebar',
    }, React.createElement(PanelLeft, { size: 17 })) : null)
}
