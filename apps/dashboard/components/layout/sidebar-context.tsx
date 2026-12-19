"use client"

import { usePathname } from "next/navigation"
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { PanelLeft } from "lucide-react"
import { Button } from "@autocore/ui"
import { cookieName } from "@/lib/instance"

/** Remembers the desktop sidebar state; layouts read it with sidebarCollapsed() in lib/session. */
const SIDEBAR_COOKIE = cookieName("sidebar")
const DESKTOP = "(min-width: 768px)"

interface SidebarState {
  /** Desktop: sidebar shrunk to an icon rail. */
  collapsed: boolean
  /** Small screens: sidebar open as a drawer over the page. */
  mobileOpen: boolean
  /** What sidebars should draw: icons only (collapsed on desktop, never in the drawer). */
  compact: boolean
  setCollapsed: (value: boolean) => void
  setMobileOpen: (value: boolean) => void
  /** Collapse or expand on desktop; open or close the drawer on small screens. */
  toggle: () => void
}

const SidebarContext = createContext<SidebarState | null>(null)

export function useSidebar(): SidebarState {
  const value = useContext(SidebarContext)
  if (!value) throw new Error("useSidebar must be used inside <SidebarProvider>")
  return value
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
}

export function SidebarProvider({
  defaultCollapsed,
  children,
}: {
  defaultCollapsed: boolean
  children: React.ReactNode
}) {
  const [collapsed, setCollapsedState] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value)
    document.cookie = `${SIDEBAR_COOKIE}=${value ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`
  }, [])

  const toggle = useCallback(() => {
    if (window.matchMedia(DESKTOP).matches) setCollapsed(!collapsed)
    else setMobileOpen((open) => !open)
  }, [collapsed, setCollapsed])

  // The drawer closes when a link is followed or the window grows to desktop size.
  useEffect(() => setMobileOpen(false), [pathname])
  useEffect(() => {
    const query = window.matchMedia(DESKTOP)
    const onChange = () => query.matches && setMobileOpen(false)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  // Ctrl/Cmd + B toggles the sidebar (not while typing); Escape closes the drawer.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
      if (event.key.toLowerCase() === "b" && (event.metaKey || event.ctrlKey) && !isTyping(event.target)) {
        event.preventDefault()
        toggle()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [toggle])

  return (
    <SidebarContext.Provider
      value={{
        collapsed,
        mobileOpen,
        compact: collapsed && !mobileOpen,
        setCollapsed,
        setMobileOpen,
        toggle,
      }}
    >
      {children}
    </SidebarContext.Provider>
  )
}

export function SidebarToggle() {
  const { toggle } = useSidebar()
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label="Toggle sidebar"
      title="Toggle sidebar (Ctrl/⌘ B)"
      className="shrink-0"
    >
      <PanelLeft className="h-4 w-4" />
    </Button>
  )
}
