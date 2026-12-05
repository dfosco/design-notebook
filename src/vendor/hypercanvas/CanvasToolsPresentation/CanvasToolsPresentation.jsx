import { forwardRef } from 'react'
import { Button } from '@base-ui/react/button'
import { Menu } from '@base-ui/react/menu'
import { cn } from '../chrome/utils.js'

// Rounded presentation vendored from Hypercanvas. The host supplies actions.
const typography = 'ds-font-sans ds-text-xs ds-leading-4 ds-font-normal'
const selectedState = 'ds-aria-pressed:bg-[var(--ds-color-tool-selected)] ds-data-popup-open:bg-[var(--ds-color-tool-selected)]'
const selectedRing = 'ds-aria-pressed:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-popup-open:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)]'

export const CanvasToolsSurface = forwardRef(function CanvasToolsSurface({ className, ...props }, ref) {
  return <div ref={ref} data-canvas-tools-presentation="rounded" data-hc-ui="" data-hc-surface="toolbar" className={cn(typography, 'ds-box-border ds-flex ds-w-max ds-max-w-full ds-flex-wrap ds-items-center ds-gap-2.5 ds-rounded-none ds-bg-transparent ds-p-0 ds-text-[var(--ds-color-foreground)] ds-shadow-none', className)} {...props} />
})

export const CanvasToolsGroup = forwardRef(function CanvasToolsGroup({ className, ...props }, ref) {
  return <div ref={ref} role="group" className={cn('ds-inline-flex ds-min-w-0 ds-items-center ds-gap-1.5 ds-rounded-[16px] ds-bg-[var(--ds-color-background-muted)] ds-p-1 ds-shadow-[inset_0_0_0_1px_var(--ds-color-border)]', className)} {...props} />
})

export const CanvasToolButton = forwardRef(function CanvasToolButton({ className, ...props }, ref) {
  return <Button ref={ref} data-canvas-tool="" className={cn('ds-box-border ds-inline-grid ds-size-8 ds-flex-none ds-cursor-pointer ds-place-items-center ds-rounded-[12px] ds-border-0 ds-bg-[var(--ds-color-field)] ds-p-0 ds-[font:inherit] ds-text-[var(--ds-color-foreground)] ds-shadow-[inset_0_0_0_1px_var(--ds-color-border),0_1px_0_var(--ds-color-border)] ds-transition-[background-color,color] ds-duration-[120ms] ds-ease-[ease] ds-hover:enabled:bg-[var(--ds-color-hover)] ds-focus-visible:outline-2 ds-focus-visible:outline-offset-2 ds-focus-visible:outline-[var(--ds-color-ring)]', selectedState, selectedRing, 'ds-disabled:cursor-not-allowed ds-disabled:bg-transparent ds-disabled:text-[var(--ds-color-foreground-muted)] ds-disabled:opacity-45 ds-[&_svg]:size-4 ds-[&_svg]:flex-none ds-[&_svg]:[stroke-width:1.75] ds-motion-reduce:transition-none', className)} {...props} />
})

export const CanvasToolsPopup = forwardRef(function CanvasToolsPopup({ as: Component = 'div', className, ...props }, ref) {
  return <Component ref={ref} data-canvas-tools-popup="" data-hc-ui="" data-hc-surface="toolbar" className={cn(typography, 'ds-box-border ds-min-w-[212px] ds-rounded-[14px] ds-border ds-border-[var(--ds-color-border)] ds-bg-[var(--ds-color-field)] ds-p-1.5 ds-text-[var(--ds-color-foreground)] ds-shadow-[var(--ds-shadow-menu)]', className)} {...props} />
})

export const CanvasToolMenuItem = forwardRef(function CanvasToolMenuItem({ as: Component = Menu.Item, className, ...props }, ref) {
  return <Component ref={ref} className={cn('ds-box-border ds-flex ds-h-8 ds-w-full ds-cursor-pointer ds-items-center ds-gap-2.5 ds-rounded-[9px] ds-border-0 ds-bg-transparent ds-px-2 ds-py-0 ds-text-left ds-text-xs ds-text-[var(--ds-color-foreground)] ds-data-highlighted:bg-[var(--ds-color-hover)] ds-focus-visible:outline-2 ds-focus-visible:outline-offset-[-2px] ds-focus-visible:outline-[var(--ds-color-ring)] ds-[&_svg]:size-3.5 ds-[&_svg]:flex-none', className)} {...props} />
})

export const CanvasToolValue = forwardRef(function CanvasToolValue({ as: Component = 'output', className, ...props }, ref) {
  return <Component ref={ref} className={cn('ds-min-w-[46px] ds-px-1 ds-text-center ds-text-[11.5px] ds-leading-4 ds-text-[var(--ds-color-foreground)] ds-tabular-nums', className)} {...props} />
})
