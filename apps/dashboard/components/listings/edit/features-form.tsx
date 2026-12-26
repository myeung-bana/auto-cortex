"use client"

import { useState } from "react"
import { Button } from "@autocore/ui"
import { toast } from "sonner"
import { saveListingFeaturesAction } from "@/lib/actions/listings"
import { FeatureCheckboxes } from "@/components/listings/feature-checkboxes"
import type { ListingOption } from "@/lib/taxonomies/types"

export function FeaturesForm({
  listingId,
  selected,
  features,
}: {
  listingId: string
  selected: string[]
  features: ListingOption[]
}) {
  const [chosen, setChosen] = useState(selected)
  const [pending, setPending] = useState(false)

  async function save() {
    setPending(true)
    try {
      await saveListingFeaturesAction(listingId, chosen)
      toast.success("Features saved")
    } catch {
      toast.error("Failed to save features")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-6">
      <FeatureCheckboxes features={features} selected={chosen} onChange={setChosen} />
      <Button type="button" onClick={save} disabled={pending}>
        {pending ? "Saving..." : "Save features"}
      </Button>
    </div>
  )
}
