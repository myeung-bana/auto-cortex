"use client"

import { cn } from "@autocore/ui"
import { SidebarProvider, SidebarToggle, useSidebar } from "./sidebar-context"

/**
 * Window-height app shell shared by the Business Space and the Master Console.
 *
 * The shell never grows past the window: the sidebar stays in place at full
 * height, the header stays at the top, and only the page content scrolls.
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
  return (
    <div className="bg-background flex h-dvh gap-4 overflow-hidden p-4">
      {mobileOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex p-4 transition-transform duration-200",
          "md:static md:z-auto md:translate-x-0 md:p-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebar}
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <header className="bg-card flex shrink-0 items-center gap-2 rounded-xl border px-2 py-3 pr-4">
          <SidebarToggle />
          <div className="flex min-w-0 flex-1 items-center justify-between gap-4">{header}</div>
        </header>
        {/* relative: keeps absolutely placed content (hidden form controls) inside the scroll area. */}
        <main className="relative min-h-0 flex-1 overflow-y-auto rounded-xl">
          <div className="mx-auto max-w-7xl p-2 md:p-4">{children}</div>
        </main>
      </div>
    </div>
  )
}
