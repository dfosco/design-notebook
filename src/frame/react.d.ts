import type { ReactNode, IframeHTMLAttributes } from 'react'
import type { Frame as FrameData } from './index.js'
export function Frame(props: { frame: FrameData; src?: string; children?: ReactNode; renderIframe?: (url: string, frame: FrameData) => ReactNode; iframeProps?: IframeHTMLAttributes<HTMLIFrameElement> }): ReactNode
