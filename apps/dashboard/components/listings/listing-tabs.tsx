import Link from "next/link"
import { cn } from "@autocore/ui"
import { listingsHref } from "@/lib/listings/href"

/** Switches between the listings in use and the archived ones. */
export function ListingTabs({
  archived,
  counts,
  view,
}: {
  archived: boolean
  counts: { current: number; archived: number }
  view: "list" | "grid"
}) {
  const tabs = [
    { label: "Current", count: counts.current, active: !archived, href: listingsHref({ view }) },
    {
      label: "Archived",
      count: counts.archived,
      active: archived,
      href: listingsHref({ view, archived: true }),
    },
  ]
  return (
    <nav aria-label="Listings" className="flex gap-6 border-b">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "-mb-px border-b-2 px-1 pb-3 text-sm font-medium",
            tab.active
              ? "border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground border-transparent"
          )}
        >
          {tab.label} <span className="text-muted-foreground font-normal">{tab.count}</span>
        </Link>
      ))}
    </nav>
  )
}
