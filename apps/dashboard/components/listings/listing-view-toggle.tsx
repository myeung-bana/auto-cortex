"use client"

import { useRouter } from "next/navigation"
import { Button } from "@autocore/ui"
import { LayoutGrid, List } from "lucide-react"
import { cn } from "@autocore/ui"
import { listingsHref } from "@/lib/listings/href"

export function ListingViewToggle({
  view,
  query,
  status,
  archived,
}: {
  view: "list" | "grid"
  query?: string
  status?: string
  archived: boolean
}) {
  const router = useRouter()

  function setView(next: "list" | "grid") {
    router.push(listingsHref({ archived, q: query, status, view: next }))
  }

  return (
    <div className="bg-card flex rounded-md border p-1">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label="List view"
        className={cn(view === "list" && "bg-accent")}
        onClick={() => setView("list")}
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label="Grid view"
        className={cn(view === "grid" && "bg-accent")}
        onClick={() => setView("grid")}
      >
        <LayoutGrid className="h-4 w-4" />
      </Button>
    </div>
  )
}
