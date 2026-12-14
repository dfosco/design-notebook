import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "../utils.js"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

const Select = SelectPrimitive.Root

function SelectGroup({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.Group
      data-hc-ui="" data-slot="select-group"
      className={cn("ds-scroll-my-1 ds-p-1", className)}
      {...props}
    />
  )
}

function SelectValue({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.Value
      data-hc-ui="" data-slot="select-value"
      className={cn("ds-flex ds-flex-1 ds-text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}) {
  return (
    <SelectPrimitive.Trigger
      data-hc-ui="" data-slot="select-trigger"
      data-size={size}
      className={cn(
        "ds-flex ds-w-fit ds-items-center ds-justify-between ds-gap-1.5 ds-rounded-lg ds-border ds-border-input ds-bg-transparent ds-py-2 ds-pr-2 ds-pl-2.5 ds-text-sm ds-whitespace-nowrap ds-transition-colors ds-outline-none ds-select-none ds-focus-visible:border-ring ds-focus-visible:ring-3 ds-focus-visible:ring-ring/50 ds-disabled:cursor-not-allowed ds-disabled:opacity-50 ds-aria-invalid:border-destructive ds-aria-invalid:ring-3 ds-aria-invalid:ring-destructive/20 ds-data-placeholder:text-muted-foreground ds-data-[size=default]:h-8 ds-data-[size=sm]:h-7 ds-data-[size=sm]:rounded-[min(var(--ds-radius-md),10px)] ds-*:data-[slot=select-value]:line-clamp-1 ds-*:data-[slot=select-value]:flex ds-*:data-[slot=select-value]:items-center ds-*:data-[slot=select-value]:gap-1.5 ds-dark:bg-input/30 ds-dark:hover:bg-input/50 ds-dark:aria-invalid:border-destructive/50 ds-dark:aria-invalid:ring-destructive/40 ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon className="ds-pointer-events-none ds-size-4 ds-text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  positionerClassName,
  ...props
}) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className={cn("ds-isolate ds-z-50", positionerClassName)}
      >
        <SelectPrimitive.Popup
          data-hc-ui="" data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn("ds-font-sans ds-text-xs ds-font-normal ds-leading-4 ds-antialiased ds-relative ds-isolate ds-z-50 ds-max-h-(--available-height) ds-w-(--anchor-width) ds-min-w-36 ds-origin-(--transform-origin) ds-overflow-x-hidden ds-overflow-y-auto ds-rounded-lg ds-bg-popover ds-text-popover-foreground ds-shadow-md ds-ring-1 ds-ring-foreground/10 ds-duration-100 ds-data-[align-trigger=true]:animate-none ds-data-[side=bottom]:slide-in-from-top-2 ds-data-[side=inline-end]:slide-in-from-left-2 ds-data-[side=inline-start]:slide-in-from-right-2 ds-data-[side=left]:slide-in-from-right-2 ds-data-[side=right]:slide-in-from-left-2 ds-data-[side=top]:slide-in-from-bottom-2 ds-data-open:animate-in ds-data-open:fade-in-0 ds-data-open:zoom-in-95 ds-data-closed:animate-out ds-data-closed:fade-out-0 ds-data-closed:zoom-out-95", className )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.GroupLabel
      data-hc-ui="" data-slot="select-label"
      className={cn("ds-px-1.5 ds-py-1 ds-text-xs ds-text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}) {
  return (
    <SelectPrimitive.Item
      data-hc-ui="" data-slot="select-item"
      className={cn(
        "ds-relative ds-flex ds-w-full ds-cursor-default ds-items-center ds-gap-1.5 ds-rounded-md ds-py-1 ds-pr-8 ds-pl-1.5 ds-text-sm ds-outline-hidden ds-select-none ds-focus:bg-accent ds-focus:text-accent-foreground ds-not-data-[variant=destructive]:focus:**:text-accent-foreground ds-data-disabled:pointer-events-none ds-data-disabled:opacity-50 ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4 ds-*:[span]:last:flex ds-*:[span]:last:items-center ds-*:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="ds-flex ds-flex-1 ds-shrink-0 ds-gap-2 ds-whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="ds-pointer-events-none ds-absolute ds-right-2 ds-flex ds-size-4 ds-items-center ds-justify-center" />
        }
      >
        <CheckIcon className="ds-pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.Separator
      data-hc-ui="" data-slot="select-separator"
      className={cn("ds-pointer-events-none ds--mx-1 ds-my-1 ds-h-px ds-bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-hc-ui="" data-slot="select-scroll-up-button"
      className={cn(
        "ds-top-0 ds-z-10 ds-flex ds-w-full ds-cursor-default ds-items-center ds-justify-center ds-bg-popover ds-py-1 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-hc-ui="" data-slot="select-scroll-down-button"
      className={cn(
        "ds-bottom-0 ds-z-10 ds-flex ds-w-full ds-cursor-default ds-items-center ds-justify-center ds-bg-popover ds-py-1 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
