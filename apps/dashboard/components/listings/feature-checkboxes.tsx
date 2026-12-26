"use client"

import { useState } from "react"
import { groupFeatures } from "@/lib/taxonomies/feature-groups"
import type { ListingOption } from "@/lib/taxonomies/types"

export function FeatureCheckboxes({
  features,
  selected,
  onChange,
}: {
  features: ListingOption[]
  selected: string[]
  onChange: (selected: string[]) => void
}) {
  // Grouped from the first selection, so a retired feature stays visible after unticking it.
  const [initial] = useState(selected)
  const groups = groupFeatures(features, initial)

  if (groups.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No features yet. Add them under Taxonomies, Features.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.name}>
          <p className="text-muted-foreground mb-2 text-xs capitalize">{group.name}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {group.items.map((feature) => (
              <label key={feature.slug} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(feature.slug)}
                  onChange={() =>
                    onChange(
                      selected.includes(feature.slug)
                        ? selected.filter((slug) => slug !== feature.slug)
                        : [...selected, feature.slug]
                    )
                  }
                />
                {feature.label}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
