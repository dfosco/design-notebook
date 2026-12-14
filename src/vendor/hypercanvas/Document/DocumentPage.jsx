import css from './Document.module.css'

export function DocumentPage({ title, documentId, mode, workspace = false, children, className = '', ...props }) {
  return <article className={[css.document, workspace && css.workspace, className].filter(Boolean).join(' ')} data-document-id={documentId} data-render-mode={mode} {...props}>
    {title && <header><h1>{title}</h1></header>}
    {children}
  </article>
}
