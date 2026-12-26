"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2, LayoutDashboard, ShieldCheck } from "lucide-react"
import { cn } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"
import { instance } from "@/lib/instance"
import { useSidebar } from "@/components/layout/sidebar-context"
import { SidebarFrame, sidebarItemClass } from "@/components/layout/sidebar-frame"

const MASTER_NAV = [
  { href: ROUTES.masterConsole, label: "Overview", icon: LayoutDashboard },
  { href: ROUTES.masterSpaces, label: "Business Spaces", icon: Building2 },
]

export function MasterSidebar() {
  const pathname = usePathname()
  const { compact } = useSidebar()

  return (
    <SidebarFrame
      title="Master Console"
      subtitle={instance.product.platformLabel}
      logo={
        <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
          <ShieldCheck className="h-4 w-4" />
        </div>
      }
    >
      {MASTER_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          title={compact ? item.label : undefined}
          className={sidebarItemClass(
            item.href === ROUTES.masterConsole ? pathname === item.href : pathname.startsWith(item.href),
            compact
          )}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span className={cn(compact && "sr-only")}>{item.label}</span>
        </Link>
      ))}
    </SidebarFrame>
  )
}
