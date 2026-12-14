import { useState } from 'react'
import { Folder, FolderOpen } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../chrome/ui/select.jsx'
import { groupHomePages, visiblePages } from './homeState.js'
import css from './NotebookHome.module.css'

export const TYPES = { doc: 'Doc', canvas: 'Canvas', prototype: 'Prototype', component: 'Component', site: 'Site' }

export function NotebookHomePresentation({ catalog, recentId, hrefFor, openPage, hero, actions, emptyMessage, emptyDetail, retry, as: Root = 'main' }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [collapsedFolders, setCollapsedFolders] = useState(() => new Set())
  const pages = visiblePages(catalog.pages, { search, type, recentId })
  const groups = groupHomePages(pages)
  const renderArtifact = page => {
    const href = hrefFor(page)
    const title = page.title || page.id
    const authors = Array.isArray(page.author) ? page.author.filter(value => typeof value === 'string') : typeof page.author === 'string' ? [page.author] : []
    const description = typeof page.description === 'string' ? page.description : ''
    const available = Boolean(href) && page.available !== false
    const Card = available ? 'a' : 'div'
    return <article key={page.path || page.id} className={css.artifactItem} role="listitem">
      <Card className={css.artifactCard} href={available ? href : undefined} aria-label={available ? title : undefined} onClick={available ? event => openPage(event, href, page) : undefined}>
        <div className={css.cardHeader}>
          <span className={css.typeBadge}>{TYPES[page.type] || page.type || 'Artifact'}</span>
          {recentId && page.id === recentId && <span className={css.recent}>Last opened</span>}
        </div>
        <div className={css.cardBody}>
          <span className={css.cardTitle} aria-disabled={!available || undefined}>{title}{!available && <small>Unavailable</small>}</span>
          {description && <p className={css.cardDescription}>{description}</p>}
          {authors.length > 0 && <footer className={css.cardMeta}>{authors.join(', ')}</footer>}
        </div>
      </Card>
    </article>
  }
  return <Root
    data-notebook-home
    className={`${css.page} ds-grid ds-box-border ds-w-full ds-min-h-[var(--sb-window-content-height,100dvh)] ds-[font-family:system-ui,sans-serif] ds-font-normal ds-text-[14px]/[1.5] ds-text-[color:var(--ds-color-foreground,#eef1f6)]`}
    aria-label="Notebook home"
  >
    <div className="ds-box-border ds-mx-auto ds-w-full ds-max-w-[1760px] ds-px-[24px] ds-pt-[clamp(40px,6vh,72px)] ds-pb-[88px] ds-[@media(width>860px)]:px-[clamp(24px,5vw,72px)] ds-[@media(max-width:600px)]:px-[16px] ds-[@media(max-width:600px)]:pt-[32px] ds-[@media(max-width:600px)]:pb-[56px]">
      {hero ?? <header className={css.brand}><h1 data-hc-loading-title="" id="notebook-home-title">{catalog.title || 'Notebook'}</h1></header>}
      <section className={css.workspace} aria-labelledby="notebook-artifacts-title">
        <header className={css.sectionHeader}><h2 id="notebook-artifacts-title">Your artifacts</h2>{actions}</header>
        {catalog.loading ? <p role="status">Loading your Notebook…</p> : catalog.error ? <div role="alert"><p>{catalog.error}</p>{retry && <button type="button" onClick={retry}>Try again</button>}</div> : <>
          <div className={css.filters}>
            <label><span className={css.srOnly}>Search artifacts</span><input type="search" placeholder="Search artifacts…" value={search} onChange={event => setSearch(event.target.value)} /></label>
            <Select value={type || 'all'} items={[{ value: 'all', label: 'All types' }, ...Object.entries(TYPES).map(([value, label]) => ({ value, label }))]} onValueChange={value => { if (typeof value === 'string') setType(value === 'all' ? '' : value) }}>
              <SelectTrigger size="sm" className={css.typeTrigger} aria-label="Artifact type"><SelectValue /></SelectTrigger>
              <SelectContent align="end" alignItemWithTrigger={false}>
                <SelectItem value="all">All types</SelectItem>
                {Object.entries(TYPES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {!catalog.pages.length ? <div className={css.empty}><h3>{emptyMessage || 'This notebook has no artifacts.'}</h3>{emptyDetail && <p>{emptyDetail}</p>}</div> : !pages.length ? <p role="status">No artifacts match your search.</p> : <div className={css.artifactGroups}>
            {groups.map(group => {
              if (!group.path) return <div key="notebook-root" className={css.artifactGrid} role="list">{group.pages.map(renderArtifact)}</div>
              const collapsed = collapsedFolders.has(group.path)
              return <section key={group.path} className={css.folderSection}>
                <button type="button" className={css.folderHeader} aria-expanded={!collapsed} onClick={() => setCollapsedFolders(current => {
                  const next = new Set(current)
                  if (next.has(group.path)) next.delete(group.path); else next.add(group.path)
                  return next
                })}>
                  {collapsed ? <Folder size={16} aria-hidden="true" /> : <FolderOpen size={16} aria-hidden="true" />}
                  <span className={css.folderName}>{group.name}</span>
                  <span className={css.folderCount}>{group.pages.length}</span>
                  <span className={collapsed ? css.folderChevron : css.folderChevronExpanded} aria-hidden="true">›</span>
                </button>
                {!collapsed && <div className={css.artifactGrid} role="list">{group.pages.map(renderArtifact)}</div>}
              </section>
            })}
          </div>}
        </>}
      </section>
    </div>
  </Root>
}
