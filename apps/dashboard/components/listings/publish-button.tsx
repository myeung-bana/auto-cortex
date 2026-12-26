"use client"

import { useTransition } from "react"
import { Send } from "lucide-react"
import { Button } from "@autocore/ui"
import { publishListingAction } from "@/lib/actions/listings"
import { toast } from "@/lib/toast"

/** Makes a draft available. `updatedAt` is the version on screen: a newer one is not published. */
export function PublishButton({
  listingId,
  title,
  updatedAt,
  size,
}: {
  listingId: string
  title: string
  updatedAt: string
  size?: "sm"
}) {
  const [pending, startTransition] = useTransition()

  function publish() {
    startTransition(async () => {
      const result = await publishListingAction(listingId, updatedAt)
      if (result.changed) {
        toast.warning("This draft changed after you opened it", {
          description: "It now shows the latest version. Check it, then publish again.",
        })
      } else if (result.error) toast.error(result.error)
      else toast.success(`${title} is now available`)
    })
  }

  return (
    <Button type="button" size={size} disabled={pending} onClick={publish} aria-label={`Publish ${title}`}>
      <Send className="h-4 w-4" />
      {pending ? "Publishing…" : "Publish"}
    </Button>
  )
}
