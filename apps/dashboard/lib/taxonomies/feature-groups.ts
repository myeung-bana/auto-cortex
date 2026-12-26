import type { ListingOption } from "./types"

/** Categories offered for a feature, in display order. */
export const FEATURE_CATEGORIES = ["safety", "comfort", "technology", "exterior", "performance"]

export interface FeatureGroup {
  name: string
  items: ListingOption[]
}

/**
 * Groups every feature in the list by category, so none is hidden: known categories first,
 * then any others in the data, then features without one under "other". Slugs a listing has
 * saved that are no longer in the list are added there too, so they can still be unticked.
 * Switched-off features are left out unless the listing has them.
 */
export function groupFeatures(features: ListingOption[], selected: string[]): FeatureGroup[] {
  const known = new Set(features.map((feature) => feature.slug))
  const missing = [...new Set(selected)]
    .filter((slug) => !known.has(slug))
    .map((slug): ListingOption => ({ slug, label: slug }))

  const shown = features.filter((feature) => !feature.hidden || selected.includes(feature.slug))

  const groups = new Map<string, ListingOption[]>(FEATURE_CATEGORIES.map((name) => [name, []]))
  const other: ListingOption[] = []
  for (const feature of [...shown, ...missing]) {
    const name = feature.category?.trim().toLowerCase()
    if (!name || name === "other") other.push(feature)
    else groups.set(name, [...(groups.get(name) ?? []), feature])
  }
  groups.set("other", other)

  return [...groups]
    .filter(([, items]) => items.length > 0)
    .map(([name, items]) => ({ name, items }))
}
