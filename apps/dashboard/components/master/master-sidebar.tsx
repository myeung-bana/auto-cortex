"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2, LayoutDashboard, ShieldCheck } from "lucide-react"
import { cn } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"
import { instance } from "@/lib/instance"

const MASTER_NAV = [
  { href: ROUTES.masterConsole, label: "Overview", icon: LayoutDashboard },
  { href: ROUTES.masterSpaces, label: "Business Spaces", icon: Building2 },
]

export function MasterSidebar() {
  const pathname = usePathname()

  return (
    <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border flex min-h-0 w-64 shrink-0 flex-col overflow-hidden rounded-xl border">
      <div className="border-sidebar-border border-b p-4">
        <div className="flex items-center gap-2">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">Master Console</p>
            <p className="text-muted-foreground text-xs">{instance.product.platformLabel}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {MASTER_NAV.map((item) => {
          const isActive =
            item.href === ROUTES.masterConsole
              ? pathname === item.href
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
