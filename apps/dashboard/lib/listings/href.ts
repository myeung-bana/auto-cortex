import { ROUTES } from "@/lib/constants/routes"

/** What the listings page shows, as kept in its address. */
export interface ListingsQuery {
  archived?: boolean
  q?: string
  status?: string
  view?: "list" | "grid"
  page?: number
}

export function listingsHref({ archived, q, status, view, page }: ListingsQuery) {
  const params = new URLSearchParams()
  if (archived) params.set("tab", "archived")
  if (q?.trim()) params.set("q", q.trim())
  if (status) params.set("status", status)
  if (view === "grid") params.set("view", "grid")
  if (page && page > 1) params.set("page", String(page))
  const search = params.toString()
  return search ? `${ROUTES.listings}?${search}` : ROUTES.listings
}
