"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  cn,
  Dialog,
  DialogContent,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@autocore/ui"
import { Search, X } from "lucide-react"
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { ListingImage } from "@/components/listings/listing-image"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { listingSuggestionsAction } from "@/lib/actions/listings"
import { ROUTES } from "@/lib/constants/routes"
import { formatListingPrice } from "@/lib/format"
import { listingsHref } from "@/lib/listings/href"
import { searchRows, type ListingSuggestion } from "@/lib/listings/search"
import { stockStatuses } from "@/lib/listings/statuses"
import type { BusinessNature, ListingStatus } from "@autocore/utils"
import { LISTING_STATUS_LABELS } from "@autocore/utils"

const MAX_SUGGESTIONS = 6

interface ListingSearchProps {
  defaultQuery?: string
  defaultStatus?: string
  view?: "list" | "grid"
  nature: BusinessNature
  /** Searches the archived listings instead of the current ones. */
  archived: boolean
}

export function ListingSearch({
  defaultQuery = "",
  defaultStatus = "",
  view = "list",
  nature,
  archived,
}: ListingSearchProps) {
  const router = useRouter()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(defaultQuery)
  const [status, setStatus] = useState(defaultStatus)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [listings, setListings] = useState<ListingSuggestion[] | null>(null)
  const [failed, setFailed] = useState(false)

  const relevantStatuses: ListingStatus[] = ["DRAFT", ...stockStatuses(nature)]
  const typed = query.trim()

  const matches = useMemo(() => {
    const rows = (listings ?? []).filter((item) => !status || item.status === status)
    return searchRows(rows, query, (item) => item.text)
  }, [listings, query, status])
  const suggestions = matches.slice(0, MAX_SUGGESTIONS)
  const showAll = typed !== "" && matches.length > 0
  const optionCount = suggestions.length + (showAll ? 1 : 0)

  const listHref = (q: string, s: string) => listingsHref({ archived, q, status: s, view })

  function applyFilters(q: string, s: string) {
    setOpen(false)
    router.push(listHref(q, s))
  }

  /** Reads the listings each time the search opens, so new and archived ones are up to date. */
  function show() {
    setQuery(defaultQuery)
    setActive(-1)
    setOpen(true)
    listingSuggestionsAction(archived).then(
      (items) => {
        setListings(items)
        setFailed(false)
      },
      () => setFailed(true)
    )
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter and the arrows belong to the input method while it is composing, e.g. Chinese.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter") {
      event.preventDefault()
      const chosen = suggestions[active]
      if (chosen) {
        setOpen(false)
        router.push(ROUTES.listingDetail(chosen.id))
      } else {
        applyFilters(query, status)
      }
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (optionCount === 0) return
      const step = event.key === "ArrowDown" ? 1 : -1
      // -1 is the text box itself, before the first option.
      setActive(((active + 1 + step + optionCount + 1) % (optionCount + 1)) - 1)
    }
  }

  const optionProps = (index: number) => ({
    id: `${listId}-${index}`,
    role: "option",
    "aria-selected": active === index,
    tabIndex: -1,
    onMouseMove: () => setActive(index),
    onClick: () => setOpen(false),
  })

  return (
    <div className="flex flex-wrap gap-3">
      <div className="relative w-64 max-w-sm flex-1">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={show}
          className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full items-center gap-2 rounded-md border pl-3 pr-9 text-left text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 md:text-sm"
        >
          <Search className="text-muted-foreground h-4 w-4 shrink-0" />
          <span className={cn("truncate", !defaultQuery && "text-muted-foreground")}>
            {defaultQuery || "Search listings..."}
          </span>
        </button>
        {defaultQuery && (
          <button
            type="button"
            aria-label="Clear search"
            className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
            onClick={() => applyFilters("", status)}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        {/* Covers the whole screen, so the search sits on the dimmed page and Close is in the corner. */}
        <DialogContent
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            if (event.isComposing) event.preventDefault()
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false)
          }}
          className="left-0 top-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col items-center gap-0 border-0 bg-transparent px-4 pb-4 backdrop-blur-sm pt-16 text-white shadow-none sm:rounded-none sm:pt-[18vh]"
        >
          <DialogTitle className="sr-only">Search listings</DialogTitle>
          <div className="bg-popover text-popover-foreground flex min-h-0 w-full max-w-2xl flex-col overflow-hidden rounded-xl border shadow-2xl">
            <div className="flex items-center gap-3 border-b px-4">
              <Search className="text-muted-foreground h-5 w-5 shrink-0" />
              <input
                ref={inputRef}
                role="combobox"
                aria-label="Search listings"
                aria-expanded={optionCount > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Make, model, year or colour"
                className="placeholder:text-muted-foreground h-14 min-w-0 flex-1 bg-transparent text-lg focus:outline-none"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(-1)
                }}
                onKeyDown={onKeyDown}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear text"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setQuery("")
                    setActive(-1)
                    inputRef.current?.focus()
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-muted-foreground px-3 pb-1 pt-3 text-xs font-medium" role="status">
              {suggestions.length > 0
                ? typed
                  ? "Suggested listings"
                  : "Newest listings"
                : failed
                  ? "Suggestions could not be loaded. Press Enter to search."
                  : listings === null
                    ? "Loading listings..."
                    : typed
                      ? `No listings match “${typed}”`
                      : "No listings yet"}
            </p>
            <div
              id={listId}
              role="listbox"
              aria-label="Suggested listings"
              className="min-h-0 overflow-y-auto p-1"
            >
              {suggestions.map((item, index) => (
                <Link
                  key={item.id}
                  href={ROUTES.listingDetail(item.id)}
                  prefetch={false}
                  {...optionProps(index)}
                  className={cn(
                    "flex items-center gap-3 rounded-md p-2",
                    active === index && "bg-accent text-accent-foreground"
                  )}
                >
                  <ListingImage
                    src={item.image}
                    className="bg-muted h-10 w-14 shrink-0 rounded object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.title}</span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {item.make} {item.model} · {item.year} · {formatListingPrice(nature, item.price)}
                    </span>
                  </span>
                  <ListingStatusBadge status={item.status} />
                </Link>
              ))}
              {showAll && (
                <Link
                  href={listHref(query, status)}
                  prefetch={false}
                  {...optionProps(suggestions.length)}
                  className={cn(
                    "text-primary-text flex items-center gap-2 rounded-md p-2 text-sm font-medium",
                    active === suggestions.length && "bg-accent"
                  )}
                >
                  <Search className="h-4 w-4" />
                  {matches.length === 1 ? "Show 1 result" : `Show all ${matches.length} results`}
                </Link>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Select
        value={status || "all"}
        onValueChange={(v) => {
          const newStatus = v === "all" ? "" : v
          setStatus(newStatus)
          applyFilters(defaultQuery, newStatus)
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {relevantStatuses.map((s) => (
            <SelectItem key={s} value={s}>
              {LISTING_STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
