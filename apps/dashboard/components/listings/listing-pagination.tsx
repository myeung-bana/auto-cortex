import Link from "next/link"
import { Button } from "@autocore/ui"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { listingsHref, type ListingsQuery } from "@/lib/listings/href"

interface ListingPaginationProps {
  page: number
  pageCount: number
  from: number
  to: number
  total: number
  /** The filters and view in use, kept when moving between pages. */
  query: ListingsQuery
}

export function ListingPagination({
  page,
  pageCount,
  from,
  to,
  total,
  query,
}: ListingPaginationProps) {
  const step = (label: string, target: number, Icon: typeof ChevronLeft) => {
    const icon = <Icon className="h-4 w-4" />
    return target < 1 || target > pageCount || target === page ? (
      <Button type="button" size="icon" variant="outline" aria-label={label} disabled>
        {icon}
      </Button>
    ) : (
      <Button asChild size="icon" variant="outline">
        <Link href={listingsHref({ ...query, page: target })} aria-label={label} title={label}>
          {icon}
        </Link>
      </Button>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-muted-foreground text-sm">
        Showing {from}–{to} of {total}
      </p>
      {pageCount > 1 && (
        <nav aria-label="Listing pages" className="flex items-center gap-2">
          {step("First page", 1, ChevronsLeft)}
          {step("Previous page", page - 1, ChevronLeft)}
          <span className="px-2 text-sm">
            Page {page} of {pageCount}
          </span>
          {step("Next page", page + 1, ChevronRight)}
          {step("Last page", pageCount, ChevronsRight)}
        </nav>
      )}
    </div>
  )
}
