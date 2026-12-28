"use client"

import { useTransition } from "react"
import { ArchiveRestore, Trash2 } from "lucide-react"
import { Button } from "@autocore/ui"
import { ConfirmAction } from "@/components/actions/confirm-action"
import { deleteListingAction, restoreListingAction } from "@/lib/actions/listings"
import { isRedirect } from "@/lib/is-redirect"
import { toast } from "@/lib/toast"

/** Brings an archived listing back or, for owners, deletes it for good. */
export function ArchivedActions({
  listingId,
  title,
  canDelete,
  onListingPage = false,
}: {
  listingId: string
  title: string
  canDelete: boolean
  /** On the listing's own page: buttons with text, and deleting leaves the page. */
  onListingPage?: boolean
}) {
  const [pending, startTransition] = useTransition()

  function restore() {
    startTransition(async () => {
      const { error } = await restoreListingAction(listingId)
      if (error) toast.error(error)
      else toast.success(`${title} is back in your current listings`)
    })
  }

  return (
    <div className="flex justify-end gap-1">
      <Button
        type="button"
        variant={onListingPage ? "outline" : "ghost"}
        size={onListingPage ? "sm" : "icon"}
        disabled={pending}
        aria-label={`Restore ${title}`}
        title="Restore"
        onClick={restore}
      >
        <ArchiveRestore className="h-4 w-4" />
        {onListingPage && "Restore"}
      </Button>
      {canDelete && (
        <ConfirmAction
          label="Delete permanently"
          description={`Delete ${title} permanently? This cannot be undone. Its photos stay in the Media Library.`}
          confirmLabel="Delete permanently"
          icon={<Trash2 className="h-4 w-4" />}
          showLabel={onListingPage}
          onConfirm={async () => {
            const deleted = () => toast.success(`${title} was deleted`)
            try {
              const result = await deleteListingAction(listingId, onListingPage)
              if (!result.error) deleted()
              return result
            } catch (error) {
              if (isRedirect(error)) deleted()
              throw error
            }
          }}
        />
      )}
    </div>
  )
}
