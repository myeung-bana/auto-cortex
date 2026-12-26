"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  BarChart3,
  Calendar,
  Car,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  FileText,
  Images,
  LayoutDashboard,
  Plug,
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
import { SidebarFrame, sidebarItemClass } from "./sidebar-frame"

/** Icons a module may name. Add-ons pick from these; unknown names fall back to Puzzle. */
export const MODULE_ICONS: Record<string, LucideIcon> = {
  BarChart3,
  Calendar,
  Car,
  CircleHelp,
  ClipboardList,
  FileText,
  Images,
  LayoutDashboard,
  Plug,
  Puzzle,
  Repeat,
  Settings,
  Tags,
  UserCog,
  Users,
  Wrench,
}

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
}

function ModuleLink({ module, pathname }: { module: WorkspaceModule; pathname: string }) {
  const { compact } = useSidebar()
  const Icon = MODULE_ICONS[module.icon] ?? Puzzle
  return (
    <Link
      href={module.href}
      title={compact ? module.label : undefined}
      className={sidebarItemClass(isActivePath(pathname, module.href), compact)}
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
    <div>
      <button
        type="button"
        onClick={onClick}
        title={compact ? module.label : undefined}
        aria-expanded={!compact && open}
        className={cn(sidebarItemClass(active, compact), "w-full")}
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
              className={cn(sidebarItemClass(isActivePath(pathname, child.href)), "py-2.5 md:py-1.5")}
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
  const main = modules.filter((m) => (m.placement ?? "main") === "main")
  const footer = modules.filter((m) => m.placement === "footer")

  return (
    <SidebarFrame
      title={instance.product.name}
      logo={
        instance.product.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={instance.product.logoUrl} alt="" className="h-8 w-8 shrink-0 rounded-lg object-contain" />
        ) : (
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
            <Car className="h-4 w-4" />
          </div>
        )
      }
      footer={
        footer.length > 0 &&
        footer.map((module) => <ModuleLink key={module.id} module={module} pathname={pathname} />)
      }
    >
      {main.map((module) =>
        module.children?.length ? (
          <ModuleGroup key={module.id} module={module} pathname={pathname} />
        ) : (
          <ModuleLink key={module.id} module={module} pathname={pathname} />
        )
      )}
    </SidebarFrame>
  )
}
