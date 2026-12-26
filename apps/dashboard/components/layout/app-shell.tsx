"use client"

import { useEffect, useRef } from "react"
import { cn } from "@autocore/ui"
import { SidebarProvider, SidebarToggle, useSidebar } from "./sidebar-context"

/**
 * Window-height app shell shared by the Business Space and the Master Console.
 *
 * Edge to edge: the sidebar fills the window from top to bottom, the header
 * sits beside it, and only the page content scrolls.
 * The toggle in the header shrinks the sidebar to icons on desktop (the choice
 * is remembered in a cookie) and opens it as a drawer on small screens, where
 * it is hidden by default.
 */
export function AppShell({
  sidebar,
  header,
  defaultCollapsed = false,
  children,
}: {
  sidebar: React.ReactNode
  header: React.ReactNode
  /** From the sidebar cookie, read by the layout, so the first render matches. */
  defaultCollapsed?: boolean
  children: React.ReactNode
}) {
  return (
    <SidebarProvider defaultCollapsed={defaultCollapsed}>
      <Shell sidebar={sidebar} header={header}>
        {children}
      </Shell>
    </SidebarProvider>
  )
}

function Shell({
  sidebar,
  header,
  children,
}: {
  sidebar: React.ReactNode
  header: React.ReactNode
  children: React.ReactNode
}) {
  const { mobileOpen, setMobileOpen } = useSidebar()
  const drawer = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  // Keyboard and screen-reader focus follows the drawer in, and goes back to the toggle when it closes.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (mobileOpen) drawer.current?.querySelector<HTMLElement>("[data-drawer-close]")?.focus()
    else if (wasOpen.current) headerRef.current?.querySelector("button")?.focus()
    wasOpen.current = mobileOpen
  }, [mobileOpen])

  return (
    <div className="bg-background flex h-dvh overflow-hidden">
      <div
        aria-hidden
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 md:hidden",
          !mobileOpen && "pointer-events-none opacity-0"
        )}
        onClick={() => setMobileOpen(false)}
      />
      <div
        ref={drawer}
        {...(mobileOpen && { role: "dialog", "aria-modal": true, "aria-label": "Menu" })}
        className={cn(
          "fixed inset-y-0 left-0 z-50 duration-200 md:visible md:static md:z-auto md:translate-x-0",
          // Closed, the drawer is also invisible so its links cannot be tabbed to.
          mobileOpen
            ? "translate-x-0 shadow-xl transition-transform"
            : "invisible -translate-x-full transition-[transform,visibility]"
        )}
      >
        {sidebar}
      </div>
      <div inert={mobileOpen} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header
          ref={headerRef}
          className="bg-background shrink-0 border-b pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] md:pl-0"
        >
          <div className="flex h-16 items-center gap-2 px-2 md:px-4">
            <SidebarToggle />
            <div className="flex min-w-0 flex-1 items-center justify-between gap-4">{header}</div>
          </div>
        </header>
        {/* relative: keeps absolutely placed content (hidden form controls) inside the scroll area. */}
        <main className="relative min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:pl-0">
          <div className="mx-auto max-w-7xl p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
