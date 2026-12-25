"use client"

import { useState } from "react"
import type { MediaAsset } from "@autocore/utils"
import type { MediaPage } from "@/lib/data/types"
import { MediaBrowser } from "./media-browser"
import { MediaDetailsDialog } from "./media-details-dialog"

/** The Media Library page: browse images and open one to see or change its details. */
export function MediaLibrary({ initial }: { initial: MediaPage }) {
  const [open, setOpen] = useState<MediaAsset | null>(null)
  const [change, setChange] = useState<{ asset: MediaAsset } | { deletedId: string } | null>(null)

  return (
    <>
      <MediaBrowser initial={initial} onOpen={setOpen} change={change} />
      {open && (
        <MediaDetailsDialog
          key={open.id}
          asset={open}
          onClose={() => setOpen(null)}
          onSaved={(asset) => {
            setChange({ asset })
            setOpen(null)
          }}
          onDeleted={(deletedId) => {
            setChange({ deletedId })
            setOpen(null)
          }}
        />
      )}
    </>
  )
}
