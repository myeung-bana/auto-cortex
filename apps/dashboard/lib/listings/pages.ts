import type { Listing } from "@autocore/utils"

export const LISTINGS_PER_PAGE = 25

/**
 * One page of listings, newest first. A page number that is not valid shows the first page,
 * and one past the end shows the last, for example after archiving the only listing on it.
 */
export function listingsPage(listings: Listing[], requested?: string) {
  const pageCount = Math.max(1, Math.ceil(listings.length / LISTINGS_PER_PAGE))
  const wanted = Math.trunc(Number(requested)) || 1
  const page = Math.min(Math.max(wanted, 1), pageCount)
  const start = (page - 1) * LISTINGS_PER_PAGE
  // Listings added together can share a time. The id keeps their order the same on every page.
  const items = [...listings]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || (a.id < b.id ? -1 : 1))
    .slice(start, start + LISTINGS_PER_PAGE)
  return { items, page, pageCount, from: start + 1, to: start + items.length }
}
