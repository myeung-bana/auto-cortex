"use client"

import { X } from "lucide-react"
import { Button, cn } from "@autocore/ui"
import { useSidebar } from "./sidebar-context"

/** Look of a sidebar entry. Rows are taller on phones, where they are tapped. */
export function sidebarItemClass(active: boolean, compact = false) {
  return cn(
    "flex items-center gap-3 rounded-md py-3 text-sm font-medium transition-colors md:py-2",
    compact ? "justify-center px-0" : "px-3",
    active
      ? "bg-sidebar-primary text-sidebar-primary-foreground"
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
  )
}

/**
 * Full-height sidebar shared by the Business Space and the Master Console:
 * brand at the top (level with the page header), navigation that scrolls on
 * its own, and an optional footer pinned to the bottom of the window.
 */
export function SidebarFrame({
  logo,
  title,
  subtitle,
  footer,
  children,
}: {
  logo: React.ReactNode
  title: string
  subtitle?: string
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  const { compact, setMobileOpen } = useSidebar()
  const padding = compact ? "p-3" : "p-3 md:p-4"

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground border-sidebar-border flex h-full shrink-0 flex-col overflow-hidden border-r transition-[width] duration-200",
        "pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pt-[env(safe-area-inset-top)]",
        compact ? "w-16" : "w-72 max-w-[85vw] md:w-64"
      )}
    >
      <div
        className={cn(
          "border-sidebar-border flex h-16 shrink-0 items-center gap-2 border-b",
          compact ? "justify-center px-3" : "px-4"
        )}
      >
        {logo}
        <div className={cn("min-w-0 flex-1", compact && "sr-only")}>
          <p className="truncate text-sm font-semibold">{title}</p>
          {subtitle && <p className="text-muted-foreground truncate text-xs">{subtitle}</p>}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-drawer-close
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="-mr-2 shrink-0 md:hidden"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav aria-label="Main" className={cn("min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain", padding)}>
        {children}
      </nav>

      {footer && (
        <div className={cn("border-sidebar-border shrink-0 space-y-1 border-t", padding)}>{footer}</div>
      )}
    </aside>
  )
}
