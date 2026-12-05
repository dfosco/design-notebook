import * as React from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, FileIcon, Folder, GlobeIcon, LayoutDashboardIcon, Lightbulb, Minus, PanelLeft, PanelRight, Plus, Scan, Search, Sun } from 'lucide-react'
import { Menu } from '@base-ui/react/menu'
import { Button } from '../chrome/ui/button.jsx'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '../chrome/ui/breadcrumb.jsx'
import { Input } from '../chrome/ui/input.jsx'
import { CanvasToolButton, CanvasToolMenuItem, CanvasToolsGroup, CanvasToolsPopup, CanvasToolsSurface, CanvasToolValue } from '../CanvasToolsPresentation/CanvasToolsPresentation.jsx'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '../chrome/ui/sidebar.jsx'
import css from './NotebookShell.module.css'
import '../generated/tailwind.css'

const TYPE_ICONS = { prototype: FileIcon, canvas: LayoutDashboardIcon, site: GlobeIcon, doc: FileIcon }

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
function ArtifactLink({ entry, selected, selectedViewId, makeHref, onSelect }) {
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
  const anchor = React.createElement('a', {
    href,
    onClick: handleClick,
    'data-artifact-id': artifact.id,
    'data-artifact-kind': artifact.kind,
    'data-notebook-shell-row': '',
    'aria-current': artifact.id === selected?.id ? 'page' : undefined,
    'aria-disabled': artifact.available === false ? 'true' : undefined,
    className: artifact.available === false ? css.pageRowUnavailable : undefined,
  },
  React.createElement(TypeIcon, { className: css.typeIcon, 'aria-hidden': 'true' }),
  React.createElement('span', { className: css.pageTitle }, artifact.title || artifact.id),
  artifact.available === false ? React.createElement('span', { className: css.statusMark, title: 'Unavailable' }, '!') : null)

  return React.createElement(SidebarMenuItem, { className: css.pageRow, key: artifact.id },
    React.createElement(SidebarMenuButton, {
      render: anchor,
      isActive: artifact.id === selected?.id,
      className: css.pageButton,
      title: artifact.title || artifact.id,
    }))
}

function FolderEntry({ entry, selected, selectedViewId, activePath, makeHref, onSelect, collapsedPaths, onToggleFolder, nested = false, visualNested = false }) {
  if (entry?.type !== 'group') {
    return React.createElement(ArtifactLink, { entry, selected, selectedViewId, makeHref, onSelect })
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
        React.createElement('button', {
          type: 'button',
          className: css.groupTitle,
          'data-notebook-shell-row': '',
          title: entry.name,
          'aria-expanded': !collapsed,
          'aria-label': `${entry.name}, ${artifactCount} ${artifactCount === 1 ? 'artifact' : 'artifacts'}`,
          onClick: () => onToggleFolder(folderKey),
        },
        React.createElement(collapsed ? ChevronRight : ChevronDown, { className: css.folderChevron, 'aria-hidden': true }),
        React.createElement(Folder, { className: css.typeIcon, 'aria-hidden': true }),
        React.createElement('span', { className: css.folderTitle }, entry.name)))),
    !collapsed ? React.createElement(SidebarMenu, { className: css.pageList }, children.map((child, index) => React.createElement(FolderEntry, {
      entry: child,
      selected,
      selectedViewId,
      activePath,
      makeHref,
      onSelect,
      collapsedPaths,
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
  return React.createElement('header', { className: css.artifactNavigation, 'data-hc-notebook-topbar': '', 'data-notebook-shell-topbar': '' },
    React.createElement(Button, {
      variant: 'ghost', size: 'icon-sm',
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

export function NotebookCanvasToolbar({ zoom, canZoomIn, canZoomOut, zoomIn, zoomOut, zoomReset, zoomToFit }) {
  return (
    <CanvasToolsSurface role="toolbar" aria-label="Canvas toolbar" className={`${css.canvasToolbar} tc-no-drag`}>
      <CanvasToolsGroup aria-label="Canvas zoom">
        <CanvasToolButton aria-label="Zoom out" title="Zoom out" disabled={!canZoomOut} onClick={zoomOut}><Minus aria-hidden="true" /></CanvasToolButton>
        <CanvasToolValue as="button" type="button" aria-label="Reset zoom" title="Zoom to 100%" className={css.zoomValue} onClick={zoomReset}>{Math.round(zoom * 100)}%</CanvasToolValue>
        <CanvasToolButton aria-label="Zoom in" title="Zoom in" disabled={!canZoomIn} onClick={zoomIn}><Plus aria-hidden="true" /></CanvasToolButton>
        <CanvasToolButton aria-label="Fit canvas to view" title="Fit canvas to view" onClick={zoomToFit}><Scan aria-hidden="true" /></CanvasToolButton>
      </CanvasToolsGroup>
    </CanvasToolsSurface>
  )
}

function CommandToolbar({ theme, onThemeChange, toolsVisible, onToggleTools }) {
  return (
    <CanvasToolsSurface role="toolbar" aria-label="Notebook toolbar" data-core-ui-bar="" className={css.commandToolbar}>
      <CanvasToolsGroup aria-label="Notebook tools">
        <CanvasToolButton aria-label={toolsVisible ? 'Hide toolbars' : 'Show toolbars'} title={toolsVisible ? 'Hide toolbars' : 'Show toolbars'} onClick={onToggleTools}>
          <Lightbulb aria-hidden="true" />
        </CanvasToolButton>
        {toolsVisible && <Menu.Root>
          <Menu.Trigger render={<CanvasToolButton aria-label="Switch theme" title="Switch theme"><Sun aria-hidden="true" /></CanvasToolButton>} />
          <Menu.Portal>
            <Menu.Positioner side="top" align="end" sideOffset={8} className={css.toolPopup}>
              <CanvasToolsPopup as={Menu.Popup}>
                <Menu.RadioGroup value={theme} onValueChange={onThemeChange} aria-label="Notebook theme">
                  {['System', 'Light', 'Dark'].map(label => <CanvasToolMenuItem key={label} as={Menu.RadioItem} value={label.toLowerCase()}>{label}</CanvasToolMenuItem>)}
                </Menu.RadioGroup>
              </CanvasToolsPopup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>}
      </CanvasToolsGroup>
    </CanvasToolsSurface>
  )
}

export function NotebookChrome({
  graph, selected, selectedViewId, activePath, makeHref, onSelect,
  sidebarOpen, onSidebarOpenChange, onBack, onForward, trailing,
  theme = 'system', onThemeChange, toolsVisible = true, onToggleTools,
  children, className = '', mode,
}) {
  const topbarToggleRef = React.useRef(null)
  const sidebarToggleRef = React.useRef(null)
  const reopenRef = React.useRef(null)
  const focusReopenOnClose = React.useRef(false)
  const focusTopbarOnClose = React.useRef(false)
  const focusSidebarOnOpen = React.useRef(false)
  const [collapsedPaths, setCollapsedPaths] = React.useState(() => new Set())
  const [search, setSearch] = React.useState('')
  const onToggleFolder = folderPath => setCollapsedPaths(current => {
    const next = new Set(current)
    if (next.has(folderPath)) next.delete(folderPath)
    else next.add(folderPath)
    return next
  })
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
  const entries = filterEntries(Array.isArray(graph?.entries) ? graph.entries : [], search.trim().toLowerCase())
  const tree = entries.length
    ? React.createElement(SidebarMenu, { className: css.rootEntryList }, entries.map((entry, index) => React.createElement(FolderEntry, {
      entry, selected, selectedViewId, activePath, makeHref, onSelect,
      collapsedPaths, onToggleFolder, nested: entry?.type === 'group', visualNested: false,
      key: entry?.path ?? entry?.artifact?.id ?? entry?.name ?? index,
    })))
    : React.createElement(SidebarGroup, { className: css.group },
      React.createElement(SidebarGroupLabel, { className: css.groupLabel }, 'Files'),
      React.createElement('p', { className: css.emptyGroupAction }, search.trim() ? 'No matching pages.' : 'This notebook has no discovered artifacts.'))

  const mainContent = React.createElement('main', { className: `${css.content} ${selected ? css.contentArtifact : ''}` },
    selected?.kind === 'canvas' ? null : React.createElement(NotebookTopbar, {
      selected,
      sidebarOpen,
      sidebarToggleRef: topbarToggleRef,
      onSidebarToggle: () => requestSidebarOpenChange(!sidebarOpen),
      onBack,
      onForward,
      trailing,
    }),
    React.createElement('div', { className: selected ? css.artifactViewer : undefined }, children))

  return React.createElement('div', { className: `${css.shell} ${sidebarOpen ? css.shellOpen : css.shellClosed} ${className}`.trim(), 'data-mode': mode, 'data-sidebar-open': sidebarOpen ? 'true' : 'false', 'data-notebook-shell-presentation': '', 'data-toolbars-visible': toolsVisible },
    React.createElement(SidebarProvider, {
      className: `${css.sidebarProvider} ds-h-full ds-min-h-0`,
      open: sidebarOpen,
      onOpenChange: requestSidebarOpenChange,
    },
      React.createElement(Sidebar, { id: 'notebook-pages-sidebar', 'data-hc-surface': 'toolbar', 'data-notebook-shell-sidebar': '', className: css.sidebar, collapsible: 'none', 'aria-label': 'Notebook pages', 'aria-hidden': !sidebarOpen, inert: !sidebarOpen },
        React.createElement('header', { className: css.sidebarHeader, 'data-notebook-shell-header': '' },
          React.createElement(SidebarMenu, null,
            React.createElement(SidebarMenuItem, null,
              React.createElement(SidebarMenuButton, {
                size: 'lg', className: css.notebookButton,
                render: React.createElement('div', { role: 'heading', 'aria-level': 1 }),
              },
                React.createElement('span', { className: css.notebookIcon, 'aria-hidden': 'true' }),
                React.createElement('span', null, graph?.title || 'Design Notebook')))),
          sidebarOpen ? React.createElement(Button, { variant: 'ghost', size: 'icon-sm', className: selected?.kind === 'canvas' ? undefined : css.mobileClose, ref: sidebarToggleRef, 'aria-label': selected?.kind === 'canvas' ? 'Hide notebook sidebar' : 'Close notebook sidebar', onClick: () => requestSidebarOpenChange(false) }, React.createElement(PanelLeft, { size: 17 })) : null),
        React.createElement('label', { className: css.sidebarFilter },
          React.createElement(Search, { size: 16, 'aria-hidden': true }),
          React.createElement(Input, { type: 'search', 'aria-label': 'Filter pages', placeholder: 'Filter pages', value: search, onChange: event => { setSearch(event.target.value); setCollapsedPaths(new Set()) } })),
        React.createElement(SidebarContent, { className: css.pageNavigation, role: 'navigation', 'aria-label': 'Artifacts' }, tree))),
    sidebarOpen ? React.createElement('button', { type: 'button', className: css.mobileScrim, 'aria-label': 'Close notebook sidebar overlay', onClick: () => requestSidebarOpenChange(false) }) : null,
    mainContent,
    onToggleTools && React.createElement(CommandToolbar, { theme, onThemeChange, toolsVisible, onToggleTools }),
    !sidebarOpen && selected?.kind === 'canvas' ? React.createElement(Button, {
      variant: 'ghost', size: 'icon', className: css.reopenButton,
      ref: reopenRef,
      onClick: () => requestSidebarOpenChange(true), 'aria-label': 'Open notebook sidebar', title: 'Open sidebar',
    }, React.createElement('span', { className: css.notebookIcon, 'aria-hidden': 'true' })) : null)
}
