import { notebookShellTitle } from '../NotebookShell/ShellPresentation.jsx'
import styles from './CanvasHeaderPresentation.module.css'

export function CanvasHeader({ children }) {
  return <header className={styles.canvasHeader} aria-label="Canvas header">{children}</header>
}

export function CanvasTitleFrame({ children }) {
  return <div className={styles.canvasTitle}>{children}</div>
}

export function CanvasTitle({ children, ...props }) {
  return <h1 className={`${styles.canvasTitleStatic} ${notebookShellTitle}`} {...props}>{children}</h1>
}
