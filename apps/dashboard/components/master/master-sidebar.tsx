"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2, LayoutDashboard, ShieldCheck } from "lucide-react"
import { cn } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"
import { instance } from "@/lib/instance"
import { useSidebar } from "@/components/layout/sidebar-context"

const MASTER_NAV = [
  { href: ROUTES.masterConsole, label: "Overview", icon: LayoutDashboard },
  { href: ROUTES.masterSpaces, label: "Business Spaces", icon: Building2 },
]

export function MasterSidebar() {
  const pathname = usePathname()
  const { compact } = useSidebar()

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground border-sidebar-border flex min-h-0 shrink-0 flex-col overflow-hidden rounded-xl border transition-[width] duration-200",
        compact ? "w-16" : "w-64"
      )}
    >
      <div className={cn("border-sidebar-border border-b", compact ? "p-3" : "p-4")}>
        <div className={cn("flex items-center gap-2", compact && "justify-center")}>
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className={cn("min-w-0", compact && "sr-only")}>
            <p className="text-sm font-semibold">Master Console</p>
            <p className="text-muted-foreground text-xs">{instance.product.platformLabel}</p>
          </div>
        </div>
      </div>

      <nav className={cn("flex-1 space-y-1 overflow-y-auto", compact ? "p-3" : "p-4")}>
        {MASTER_NAV.map((item) => {
          const isActive =
            item.href === ROUTES.masterConsole
              ? pathname === item.href
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              title={compact ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md py-2 text-sm font-medium transition-colors",
                compact ? "justify-center px-0" : "px-3",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className={cn(compact && "sr-only")}>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
