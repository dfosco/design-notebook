import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { cn } from "../utils.js"
import { ChevronRightIcon, CheckIcon } from "lucide-react"

function DropdownMenu({
  ...props
}) {
  return <MenuPrimitive.Root data-hc-ui="" data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}) {
  return <MenuPrimitive.Portal data-hc-ui="" data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({
  ...props
}) {
  return <MenuPrimitive.Trigger data-hc-ui="" data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  ...props
}) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="ds-isolate ds-z-50 ds-outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-hc-ui="" data-slot="dropdown-menu-content"
          className={cn("ds-z-50 ds-max-h-(--available-height) ds-w-(--anchor-width) ds-min-w-32 ds-origin-(--transform-origin) ds-overflow-x-hidden ds-overflow-y-auto ds-rounded-lg ds-bg-popover ds-p-1 ds-text-popover-foreground ds-shadow-md ds-ring-1 ds-ring-foreground/10 ds-duration-100 ds-outline-none ds-data-[side=bottom]:slide-in-from-top-2 ds-data-[side=inline-end]:slide-in-from-left-2 ds-data-[side=inline-start]:slide-in-from-right-2 ds-data-[side=left]:slide-in-from-right-2 ds-data-[side=right]:slide-in-from-left-2 ds-data-[side=top]:slide-in-from-bottom-2 ds-data-open:animate-in ds-data-open:fade-in-0 ds-data-open:zoom-in-95 ds-data-closed:animate-out ds-data-closed:overflow-hidden ds-data-closed:fade-out-0 ds-data-closed:zoom-out-95", className )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}) {
  return <MenuPrimitive.Group data-hc-ui="" data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-hc-ui="" data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "ds-px-1.5 ds-py-1 ds-text-xs ds-font-medium ds-text-muted-foreground ds-data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}) {
  return (
    <MenuPrimitive.Item
      data-hc-ui="" data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "ds-group/dropdown-menu-item ds-relative ds-flex ds-cursor-default ds-items-center ds-gap-1.5 ds-rounded-md ds-px-1.5 ds-py-1 ds-text-sm ds-outline-hidden ds-select-none ds-focus:bg-accent ds-focus:text-accent-foreground ds-not-data-[variant=destructive]:focus:**:text-accent-foreground ds-data-inset:pl-7 ds-data-[variant=destructive]:text-destructive ds-data-[variant=destructive]:focus:bg-destructive/10 ds-data-[variant=destructive]:focus:text-destructive ds-dark:data-[variant=destructive]:focus:bg-destructive/20 ds-data-disabled:pointer-events-none ds-data-disabled:opacity-50 ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4 ds-data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}) {
  return <MenuPrimitive.SubmenuRoot data-hc-ui="" data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-hc-ui="" data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "ds-flex ds-cursor-default ds-items-center ds-gap-1.5 ds-rounded-md ds-px-1.5 ds-py-1 ds-text-sm ds-outline-hidden ds-select-none ds-focus:bg-accent ds-focus:text-accent-foreground ds-not-data-[variant=destructive]:focus:**:text-accent-foreground ds-data-inset:pl-7 ds-data-popup-open:bg-accent ds-data-popup-open:text-accent-foreground ds-data-open:bg-accent ds-data-open:text-accent-foreground ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ds-ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}) {
  return (
    <DropdownMenuContent
      data-hc-ui="" data-slot="dropdown-menu-sub-content"
      className={cn("ds-w-auto ds-min-w-[96px] ds-rounded-lg ds-bg-popover ds-p-1 ds-text-popover-foreground ds-shadow-lg ds-ring-1 ds-ring-foreground/10 ds-duration-100 ds-data-[side=bottom]:slide-in-from-top-2 ds-data-[side=left]:slide-in-from-right-2 ds-data-[side=right]:slide-in-from-left-2 ds-data-[side=top]:slide-in-from-bottom-2 ds-data-open:animate-in ds-data-open:fade-in-0 ds-data-open:zoom-in-95 ds-data-closed:animate-out ds-data-closed:fade-out-0 ds-data-closed:zoom-out-95", className )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-hc-ui="" data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "ds-relative ds-flex ds-cursor-default ds-items-center ds-gap-1.5 ds-rounded-md ds-py-1 ds-pr-8 ds-pl-1.5 ds-text-sm ds-outline-hidden ds-select-none ds-focus:bg-accent ds-focus:text-accent-foreground ds-focus:**:text-accent-foreground ds-data-inset:pl-7 ds-data-disabled:pointer-events-none ds-data-disabled:opacity-50 ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="ds-pointer-events-none ds-absolute ds-right-2 ds-flex ds-items-center ds-justify-center"
        data-hc-ui="" data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}) {
  return (
    <MenuPrimitive.RadioGroup
      data-hc-ui="" data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}) {
  return (
    <MenuPrimitive.RadioItem
      data-hc-ui="" data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "ds-relative ds-flex ds-cursor-default ds-items-center ds-gap-1.5 ds-rounded-md ds-py-1 ds-pr-8 ds-pl-1.5 ds-text-sm ds-outline-hidden ds-select-none ds-focus:bg-accent ds-focus:text-accent-foreground ds-focus:**:text-accent-foreground ds-data-inset:pl-7 ds-data-disabled:pointer-events-none ds-data-disabled:opacity-50 ds-[&_svg]:pointer-events-none ds-[&_svg]:shrink-0 ds-[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="ds-pointer-events-none ds-absolute ds-right-2 ds-flex ds-items-center ds-justify-center"
        data-hc-ui="" data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}) {
  return (
    <MenuPrimitive.Separator
      data-hc-ui="" data-slot="dropdown-menu-separator"
      className={cn("ds--mx-1 ds-my-1 ds-h-px ds-bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}) {
  return (
    <span
      data-hc-ui="" data-slot="dropdown-menu-shortcut"
      className={cn(
        "ds-ml-auto ds-text-xs ds-tracking-widest ds-text-muted-foreground ds-group-focus/dropdown-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
