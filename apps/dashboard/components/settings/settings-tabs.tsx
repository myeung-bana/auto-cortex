"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"

const TABS = [
  { label: "General", href: ROUTES.settings },
  { label: "Email Servers", href: ROUTES.settingsEmail },
  { label: "AI scanning", href: ROUTES.settingsAi },
  { label: "Website", href: ROUTES.settingsWebsite },
]

export function SettingsTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Settings" className="flex gap-6 border-b">
      {TABS.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-1 pb-3 text-sm font-medium",
              active
                ? "border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground border-transparent"
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
