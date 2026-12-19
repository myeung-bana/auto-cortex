"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  Car,
  ChevronDown,
  LayoutDashboard,
  Settings,
  Tags,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@autocore/ui"
import { NAV_ITEMS, ROUTES } from "@/lib/constants/routes"
import { TAXONOMY_CONFIGS } from "@/lib/taxonomies/registry"
import type { User } from "@autocore/utils"
import { instance } from "@/lib/instance"

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  Car,
  UserCog,
  Settings,
}

function itemClass(active: boolean) {
  return cn(
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-sidebar-primary text-sidebar-primary-foreground"
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
  )
}

export function AppSidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const taxonomyActive = pathname.startsWith("/taxonomies")
  const [taxonomiesOpen, setTaxonomiesOpen] = useState(taxonomyActive)
  const primaryNav = NAV_ITEMS.filter((item) => {
    if (item.href === ROUTES.settings) return false
    if (
      item.href === ROUTES.userManagement &&
      user.role !== "BUSINESS_OWNER"
    ) {
      return false
    }
    return true
  })
  const settingsNav = NAV_ITEMS.find((item) => item.href === "/settings")

  return (
    <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border flex w-64 shrink-0 flex-col rounded-xl border">
      <div className="border-sidebar-border border-b p-4">
        <div className="flex items-center gap-2">
          {instance.product.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={instance.product.logoUrl} alt="" className="h-8 w-8 rounded-lg object-contain" />
          ) : (
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
              <Car className="h-4 w-4" />
            </div>
          )}
          <p className="text-sm font-semibold">{instance.product.name}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {primaryNav.map((item) => {
          const Icon = ICON_MAP[item.icon]
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={itemClass(isActive)}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setTaxonomiesOpen((open) => !open)}
            className={cn(itemClass(taxonomyActive), "w-full")}
          >
            <Tags className="h-4 w-4" />
            Taxonomies
            <ChevronDown
              className={cn(
                "ml-auto h-4 w-4 transition-transform",
                taxonomiesOpen && "rotate-180"
              )}
            />
          </button>
          {taxonomiesOpen && (
            <div className="mt-1 space-y-1 pl-4">
              {TAXONOMY_CONFIGS.map((item) => {
                const href = `/taxonomies/${item.key}`
                const isActive = pathname === href || pathname.startsWith(`${href}/`)
                return (
                  <Link
                    key={item.key}
                    href={href}
                    className={cn(itemClass(isActive), "py-1.5")}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {settingsNav && (
          <Link
            href={settingsNav.href}
            className={cn(itemClass(pathname.startsWith(settingsNav.href)), "mt-2")}
          >
            <Settings className="h-4 w-4" />
            {settingsNav.label}
          </Link>
        )}
      </nav>
    </aside>
  )
}
