import type { Listing, ListingStatus } from "@autocore/utils"

/** What the search box needs to know about a listing to suggest it. */
export interface ListingSuggestion {
  id: string
  title: string
  make: string
  model: string
  year: number
  price: Listing["price"]
  status: ListingStatus
  image: string
  /** Words that find this listing: see listingSearchText. */
  text: string
}

/** Everything a listing can be found by. Taxonomy values are slugs, such as "dark-blue". */
export function listingSearchText(listing: Listing, makeLabel: string | null) {
  return [
    listing.title,
    makeLabel,
    listing.make,
    listing.model,
    listing.variant,
    listing.year,
    listing.bodyType,
    listing.fuelType,
    listing.exteriorColor,
    listing.vin,
  ]
    .filter(Boolean)
    .join(" ")
}

function words(value: string) {
  return (
    value
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  )
}

/** Fewest edits (a swap of two letters is one) that turn `typed` into the start of `word`. */
function editsToStart(typed: string, word: string) {
  let before: number[] = []
  let row = Array.from({ length: word.length + 1 }, (_, j) => j)
  for (let i = 1; i <= typed.length; i++) {
    const next = [i]
    for (let j = 1; j <= word.length; j++) {
      const same = typed[i - 1] === word[j - 1]
      let cost = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (same ? 0 : 1))
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) {
        cost = Math.min(cost, before[j - 2] + 1)
      }
      next[j] = cost
    }
    before = row
    row = next
  }
  return Math.min(...row)
}

/** Short words and numbers must be typed exactly: "Q2" is not a misspelt "Q3". */
function isTypoOf(typed: string, word: string) {
  if (typed.length < 4 || /\d/.test(typed) || typed[0] !== word[0]) return false
  return editsToStart(typed, word) <= (typed.length >= 7 ? 2 : 1)
}

/** 0 when any typed word is missing. Whole words count most, then beginnings, then middles. */
function score(typed: string[], text: string[], typos: boolean) {
  let total = 0
  for (const part of typed) {
    let best = 0
    for (const word of text) {
      if (word === part) best = Math.max(best, 4)
      else if (word.startsWith(part)) best = Math.max(best, 3)
      else if (word.includes(part)) best = Math.max(best, 2)
      else if (typos && isTypoOf(part, word)) best = Math.max(best, 1)
    }
    if (best === 0) return 0
    total += best
  }
  return total
}

/**
 * The rows that match, best first and otherwise in the order given. Words can be in any order,
 * and spaces and dashes don't matter ("crv" finds "CR-V"). Misspellings are only considered
 * when nothing matches as typed.
 */
export function searchRows<T>(rows: T[], query: string, textOf: (row: T) => string): T[] {
  const typed = words(query)
  if (typed.length === 0) return query.trim() ? [] : rows
  const joined = typed.join("")
  const indexed = rows.map((row) => ({ row, text: words(textOf(row)) }))

  for (const typos of [false, true]) {
    const found = indexed
      .map(({ row, text }) => ({
        row,
        score: score(typed, text, typos) || (text.join("").includes(joined) ? 1 : 0),
      }))
      .filter((item) => item.score > 0)
    if (found.length > 0) return found.sort((a, b) => b.score - a.score).map((item) => item.row)
  }
  return []
}
