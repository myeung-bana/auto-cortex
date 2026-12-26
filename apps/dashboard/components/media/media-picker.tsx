"use client"

import { useState } from "react"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@autocore/ui"
import type { MediaAsset } from "@autocore/utils"
import { Images } from "lucide-react"
import { MediaBrowser } from "./media-browser"

interface MediaPickerProps {
  /** Text of the button that opens the picker. */
  label: string
  multiple?: boolean
  /** Opens the picker instead of the default button. */
  trigger?: React.ReactNode
  onSelect: (assets: MediaAsset[]) => void
}

/** Button and dialog for choosing images from the Media Library, or uploading new ones to it. */
export function MediaPicker({ label, multiple = false, trigger, onSelect }: MediaPickerProps) {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState<MediaAsset[]>([])

  function toggle(asset: MediaAsset) {
    setChosen((current) => {
      if (current.some((item) => item.id === asset.id)) {
        return current.filter((item) => item.id !== asset.id)
      }
      return multiple ? [...current, asset] : [asset]
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setChosen([])
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button" variant="outline">
            <Images className="h-4 w-4" />
            {label}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            {multiple ? "Choose one or more images" : "Choose an image"}, or upload new ones to the
            Media Library.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-2 min-h-0 flex-1 overflow-y-auto p-2">
          <MediaBrowser
            selected={chosen.map((asset) => asset.id)}
            onOpen={toggle}
            onUploaded={(asset) =>
              setChosen((current) => (multiple ? [...current, asset] : [asset]))
            }
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={chosen.length === 0}
            onClick={() => {
              onSelect(chosen)
              setOpen(false)
              setChosen([])
            }}
          >
            {chosen.length > 1 ? `Use ${chosen.length} images` : "Use image"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
