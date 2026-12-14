import { createContext, forwardRef, useContext } from 'react'
import { Button } from '@base-ui/react/button'
import { Menu } from '@base-ui/react/menu'
import { cn } from '../chrome/utils.js'

// The same presentation renders the selected rounded reference, its retained
// hybrid comparison, and production toolbar controls. Hosts keep all actions.
const typography = 'ds-font-sans ds-text-xs ds-leading-4 ds-font-normal'
const PresentationContext = createContext('rounded')
const selectedBackground = 'ds-aria-pressed:bg-[var(--ds-color-tool-selected)] ds-data-[state=open]:bg-[var(--ds-color-tool-selected)] ds-data-popup-open:bg-[var(--ds-color-tool-selected)] ds-data-active:bg-[var(--ds-color-tool-selected)] ds-data-selected:bg-[var(--ds-color-tool-selected)] ds-data-[force=selected]:bg-[var(--ds-color-tool-selected)]'
const selectedRing = 'ds-aria-pressed:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-[state=open]:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-popup-open:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-active:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-selected:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)] ds-data-[force=selected]:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring),0_1px_0_var(--ds-color-border)]'

function themeBoundary(appearance) {
  return appearance && appearance !== 'inherit'
    ? { 'data-sb-surface': 'toolbar', 'data-sb-toolbar-theme': appearance }
    : { 'data-hc-surface': 'toolbar' }
}

export const CanvasToolsSurface = forwardRef(function CanvasToolsSurface({ appearance = 'inherit', variant = 'rounded', className, children, ...props }, ref) {
  const surfaceClass = variant === 'hybrid'
    ? 'ds-gap-0 ds-rounded-[14px] ds-bg-[var(--ds-color-field)] ds-p-1 ds-shadow-[var(--ds-shadow-tool-surface)]'
    : variant === 'compact'
      ? 'ds-gap-0 ds-rounded-[10px] ds-bg-[var(--ds-color-field)] ds-p-0.5 ds-shadow-[var(--ds-shadow-tool-surface)]'
    : 'ds-gap-2.5 ds-rounded-none ds-bg-transparent ds-p-0 ds-shadow-none'
  return (
    <PresentationContext.Provider value={variant}>
      <div ref={ref} data-canvas-tools-presentation={variant} data-hc-ui="" {...themeBoundary(appearance)} className={cn(typography, 'ds-box-border ds-flex ds-w-max ds-max-w-full ds-flex-wrap ds-items-center ds-text-[var(--ds-color-foreground)]', surfaceClass, className)} {...props}>
        {children}
      </div>
    </PresentationContext.Provider>
  )
})

export const CanvasToolsGroup = forwardRef(function CanvasToolsGroup({ className, ...props }, ref) {
  const variant = useContext(PresentationContext)
  const groupClass = variant === 'hybrid' || variant === 'compact'
    ? `ds-relative ds-gap-0.5 ${variant === 'compact' ? 'ds-px-0.5' : 'ds-px-1'} ds-[&+&]:before:absolute ds-[&+&]:before:-left-px ds-[&+&]:before:top-1.5 ds-[&+&]:before:bottom-1.5 ds-[&+&]:before:w-px ds-[&+&]:before:bg-[var(--ds-color-border)] ds-[&+&]:before:content-['']`
    : 'ds-gap-1.5 ds-rounded-[16px] ds-bg-[var(--ds-color-background-muted)] ds-p-1 ds-shadow-[inset_0_0_0_1px_var(--ds-color-border)]'
  return <div ref={ref} role="group" className={cn('ds-inline-flex ds-min-w-0 ds-items-center', groupClass, className)} {...props} />
})

export const CanvasToolButton = forwardRef(function CanvasToolButton({ appearance, variant: variantProp, treatment, className, ...props }, ref) {
  const inheritedVariant = useContext(PresentationContext)
  const variant = variantProp || inheritedVariant
  const buttonClass = treatment === 'ghost'
    ? 'ds-size-8 ds-rounded-[12px] ds-bg-transparent ds-[&_svg]:size-4 ds-active:enabled:bg-[var(--ds-color-tool-selected)]'
    : treatment === 'text'
      ? 'ds-h-8 ds-rounded-[12px] ds-inline-flex ds-items-center ds-gap-1.5 ds-px-2.5 ds-bg-[var(--ds-color-field)] ds-shadow-[inset_0_0_0_1px_var(--ds-color-border),0_1px_0_var(--ds-color-border)] ds-[&_svg]:size-4'
    : variant === 'hybrid'
    ? 'ds-size-7 ds-rounded-[10px] ds-bg-transparent ds-shadow-none ds-[&_svg]:size-3.5'
    : variant === 'compact'
      ? 'ds-size-5 ds-rounded-[7px] ds-bg-transparent ds-shadow-none ds-[&_svg]:size-3'
    : 'ds-size-8 ds-rounded-[12px] ds-bg-[var(--ds-color-field)] ds-shadow-[inset_0_0_0_1px_var(--ds-color-border),0_1px_0_var(--ds-color-border)] ds-[&_svg]:size-4'
  const selectedState = treatment === 'ghost' ? undefined : selectedBackground
  const selectedClass = treatment === 'ghost' ? undefined : variant === 'hybrid'
    ? 'ds-aria-pressed:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)] ds-data-[state=open]:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)] ds-data-popup-open:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)] ds-data-active:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)] ds-data-selected:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)] ds-data-[force=selected]:shadow-[inset_0_0_0_1px_var(--ds-color-tool-ring)]'
    : selectedRing
  return <Button ref={ref} data-canvas-tool="" {...(appearance ? themeBoundary(appearance) : {})} className={cn('ds-box-border ds-inline-grid ds-flex-none ds-cursor-pointer ds-place-items-center ds-border-0 ds-p-0 ds-[font:inherit] ds-text-[var(--ds-color-foreground)] ds-transition-[background-color,color] ds-duration-[120ms] ds-ease-[ease] ds-hover:enabled:bg-[var(--ds-color-hover)] ds-data-[force=hover]:bg-[var(--ds-color-hover)] ds-focus-visible:outline-2 ds-focus-visible:outline-offset-2 ds-focus-visible:outline-[var(--ds-color-ring)] ds-data-[force=focus]:outline-2 ds-data-[force=focus]:outline-offset-2 ds-data-[force=focus]:outline-[var(--ds-color-ring)]', selectedState, selectedClass, 'ds-disabled:cursor-not-allowed ds-disabled:bg-transparent ds-disabled:text-[var(--ds-color-foreground-muted)] ds-disabled:opacity-45 ds-data-[force=disabled]:cursor-not-allowed ds-data-[force=disabled]:bg-transparent ds-data-[force=disabled]:text-[var(--ds-color-foreground-muted)] ds-data-[force=disabled]:opacity-45 ds-[&_svg]:flex-none ds-[&_svg]:[stroke-width:1.75] ds-motion-reduce:transition-none', buttonClass, treatment && typography, className)} {...props} />
})

export function CanvasToolSplitGroup({ className, ...props }) {
  return <div data-slot="button-group" role="group" className={cn('ds-inline-flex ds-items-center ds-[&>button:first-child]:rounded-e-none ds-[&>button:last-child]:rounded-s-none ds-[&>button+button]:-ms-px ds-[&>button:focus-visible]:z-10 ds-[&>button:focus-visible]:outline-transparent ds-[&>button:focus-visible]:shadow-[inset_0_0_0_2px_var(--ds-color-ring)]', className)} {...props} />
}

export const CanvasToolsPopup = forwardRef(function CanvasToolsPopup({ as: Component = 'div', appearance = 'inherit', className, ...props }, ref) {
  return <Component ref={ref} data-canvas-tools-popup="" data-hc-ui="" {...themeBoundary(appearance)} className={cn(typography, 'ds-box-border ds-min-w-[212px] ds-rounded-[14px] ds-border ds-border-[var(--ds-color-border)] ds-bg-[var(--ds-color-field)] ds-p-1.5 ds-text-[var(--ds-color-foreground)] ds-shadow-[var(--ds-shadow-menu)]', className)} {...props} />
})

export const CanvasToolMenuItem = forwardRef(function CanvasToolMenuItem({ as: Component = Menu.Item, className, ...props }, ref) {
  return <Component ref={ref} className={cn('ds-box-border ds-flex ds-h-8 ds-w-full ds-cursor-pointer ds-items-center ds-gap-2.5 ds-rounded-[9px] ds-border-0 ds-bg-transparent ds-px-2 ds-py-0 ds-text-left ds-text-xs ds-text-[var(--ds-color-foreground)] ds-data-highlighted:bg-[var(--ds-color-hover)] ds-hover:enabled:bg-[var(--ds-color-hover)] ds-focus-visible:outline-2 ds-focus-visible:outline-offset-[-2px] ds-focus-visible:outline-[var(--ds-color-ring)] ds-disabled:cursor-not-allowed ds-disabled:opacity-45 ds-[&_svg]:size-3.5 ds-[&_svg]:flex-none ds-[&_svg]:text-[var(--ds-color-foreground-muted)]', className)} {...props} />
})

export const CanvasToolMenuLabel = forwardRef(function CanvasToolMenuLabel({ as: Component = Menu.GroupLabel, className, ...props }, ref) {
  return <Component ref={ref} className={cn('ds-m-0 ds-block ds-px-2 ds-pt-1.5 ds-pb-1 ds-text-[11px] ds-leading-4 ds-font-normal ds-text-[var(--ds-color-foreground-muted)]', className)} {...props} />
})

export const CanvasToolValue = forwardRef(function CanvasToolValue({ as: Component = 'output', className, ...props }, ref) {
  const variant = useContext(PresentationContext)
  const sizeClass = variant === 'hybrid' ? 'ds-min-w-[42px] ds-px-0.5' : variant === 'compact' ? 'ds-min-w-[36px] ds-px-0.5' : 'ds-min-w-[46px] ds-px-1'
  return <Component ref={ref} className={cn(sizeClass, 'ds-text-center ds-text-[11.5px] ds-leading-4 ds-text-[var(--ds-color-foreground)] ds-tabular-nums', className)} {...props} />
})
