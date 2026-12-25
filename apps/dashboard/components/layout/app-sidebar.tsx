"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  BarChart3,
  Calendar,
  Car,
  ChevronDown,
  ClipboardList,
  FileText,
  Images,
  LayoutDashboard,
  Puzzle,
  Repeat,
  Settings,
  Tags,
  UserCog,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@autocore/ui"
import { instance } from "@/lib/instance"
import type { WorkspaceModule } from "@/lib/modules/types"
import { useSidebar } from "./sidebar-context"

/** Icons a module may name. Add-ons pick from these; unknown names fall back to Puzzle. */
export const MODULE_ICONS: Record<string, LucideIcon> = {
  BarChart3,
  Calendar,
  Car,
  ClipboardList,
  FileText,
  Images,
  LayoutDashboard,
  Puzzle,
  Repeat,
  Settings,
  Tags,
  UserCog,
  Users,
  Wrench,
}

function itemClass(active: boolean, compact = false) {
  return cn(
    "flex items-center gap-3 rounded-md py-2 text-sm font-medium transition-colors",
    compact ? "justify-center px-0" : "px-3",
    active
      ? "bg-sidebar-primary text-sidebar-primary-foreground"
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
  )
}

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
}

function ModuleLink({ module, pathname, className }: { module: WorkspaceModule; pathname: string; className?: string }) {
  const { compact } = useSidebar()
  const Icon = MODULE_ICONS[module.icon] ?? Puzzle
  return (
    <Link
      href={module.href}
      title={compact ? module.label : undefined}
      className={cn(itemClass(isActivePath(pathname, module.href), compact), className)}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className={cn(compact && "sr-only")}>{module.label}</span>
    </Link>
  )
}

function ModuleGroup({ module, pathname }: { module: WorkspaceModule; pathname: string }) {
  const { compact, setCollapsed } = useSidebar()
  const Icon = MODULE_ICONS[module.icon] ?? Puzzle
  const active = isActivePath(pathname, module.href)
  const [open, setOpen] = useState(active)

  // Collapsed, the group is one icon: clicking it expands the sidebar with the group open.
  function onClick() {
    if (compact) {
      setCollapsed(false)
      setOpen(true)
    } else setOpen((value) => !value)
  }

  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={onClick}
        title={compact ? module.label : undefined}
        aria-expanded={!compact && open}
        className={cn(itemClass(active, compact), "w-full")}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className={cn(compact && "sr-only")}>{module.label}</span>
        {!compact && (
          <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", open && "rotate-180")} />
        )}
      </button>
      {open && !compact && (
        <div className="mt-1 space-y-1 pl-4">
          {module.children?.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              className={cn(itemClass(isActivePath(pathname, child.href)), "py-1.5")}
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

/** Sidebar for the Business Space app. `modules` is already filtered for this user and space. */
export function AppSidebar({ modules }: { modules: WorkspaceModule[] }) {
  const pathname = usePathname()
  const { compact } = useSidebar()
  const main = modules.filter((m) => (m.placement ?? "main") === "main")
  const footer = modules.filter((m) => m.placement === "footer")

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground border-sidebar-border flex min-h-0 shrink-0 flex-col overflow-hidden rounded-xl border transition-[width] duration-200",
        compact ? "w-16" : "w-64"
      )}
    >
      <div className={cn("border-sidebar-border border-b", compact ? "p-3" : "p-4")}>
        <div className={cn("flex items-center gap-2", compact && "justify-center")}>
          {instance.product.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={instance.product.logoUrl} alt="" className="h-8 w-8 shrink-0 rounded-lg object-contain" />
          ) : (
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Car className="h-4 w-4" />
            </div>
          )}
          <p className={cn("truncate text-sm font-semibold", compact && "sr-only")}>{instance.product.name}</p>
        </div>
      </div>

      <nav className={cn("flex-1 space-y-1 overflow-y-auto", compact ? "p-3" : "p-4")}>
        {main.map((module) =>
          module.children?.length ? (
            <ModuleGroup key={module.id} module={module} pathname={pathname} />
          ) : (
            <ModuleLink key={module.id} module={module} pathname={pathname} />
          )
        )}
        {footer.map((module) => (
          <ModuleLink key={module.id} module={module} pathname={pathname} className="mt-2" />
        ))}
      </nav>
    </aside>
  )
}
