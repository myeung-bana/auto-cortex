"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@autocore/ui"
import type { MediaAsset, MediaUsage } from "@autocore/utils"
import { Copy, Trash2 } from "lucide-react"
import { toast } from "@/lib/toast"
import { deleteMediaAction, mediaUsageAction, updateMediaAction } from "@/lib/actions/media"
import { ROUTES } from "@/lib/constants/routes"
import { SpaceTime } from "@/components/settings/space-time"
import { formatBytes, mediaThumbUrl } from "@/lib/media/shared"

interface MediaDetailsDialogProps {
  asset: MediaAsset
  onClose: () => void
  onSaved: (asset: MediaAsset) => void
  onDeleted: (assetId: string) => void
}

const usageHref = (usage: MediaUsage) =>
  usage.type === "listing" ? ROUTES.listingDetail(usage.id) : `/taxonomies/makes/${usage.id}/edit`

/** Details of one image: title, alt text, address, where it is used, and delete. */
export function MediaDetailsDialog({ asset, onClose, onSaved, onDeleted }: MediaDetailsDialogProps) {
  const [title, setTitle] = useState(asset.title)
  const [altText, setAltText] = useState(asset.altText ?? "")
  const [usage, setUsage] = useState<MediaUsage[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let current = true
    mediaUsageAction(asset.id)
      .then((result) => {
        if (!current) return
        if (result.data) setUsage(result.data)
        else setError(result.error)
      })
      .catch(() => current && setError("Could not check where this image is used"))
    return () => {
      current = false
    }
  }, [asset.id])

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    const result = await updateMediaAction(asset.id, { title, altText }).catch(() => null)
    setPending(false)
    if (!result?.data) {
      setError(result?.error ?? "The changes could not be saved")
      return
    }
    toast.success("Image details saved")
    onSaved(result.data)
  }

  async function remove() {
    setPending(true)
    const result = await deleteMediaAction(asset.id).catch(() => null)
    setPending(false)
    setConfirming(false)
    if (!result?.data) {
      setError(result?.error ?? "The image could not be deleted")
      return
    }
    toast.success("Image deleted")
    onDeleted(asset.id)
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(new URL(asset.url, window.location.origin).href)
      toast.success("Image URL copied")
    } catch {
      toast.error("The URL could not be copied")
    }
  }

  const facts: [string, React.ReactNode][] = [
    ["Uploaded", <SpaceTime key="date" value={asset.createdAt} />],
    ["Size", formatBytes(asset.sizeBytes)],
    ["Dimensions", asset.width && asset.height ? `${asset.width} × ${asset.height} px` : "Unknown"],
    ["File path", asset.path],
  ]

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Image details</DialogTitle>
          <DialogDescription>
            Title and alt text are saved in the Media Library.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-muted flex items-center justify-center overflow-hidden rounded-lg border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mediaThumbUrl(asset.url, 1000)}
              alt={asset.altText ?? asset.title}
              className="max-h-[50dvh] w-full object-contain"
            />
          </div>

          <div className="min-w-0 space-y-4">
            <dl className="space-y-1 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="text-muted-foreground w-24 shrink-0">{label}</dt>
                  <dd className="min-w-0 break-all">{value}</dd>
                </div>
              ))}
              <div className="flex gap-2">
                <dt className="text-muted-foreground w-24 shrink-0">Used in</dt>
                <dd className="min-w-0">
                  {usage === null
                    ? "Checking..."
                    : usage.length === 0
                      ? "Not used yet"
                      : usage.map((item) => (
                          <Link
                            key={`${item.type}-${item.id}`}
                            href={usageHref(item)}
                            className="text-primary-text block truncate hover:underline"
                          >
                            {item.label}
                          </Link>
                        ))}
                </dd>
              </div>
            </dl>

            <form onSubmit={save} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="media-title">Title</Label>
                <Input
                  id="media-title"
                  value={title}
                  maxLength={200}
                  required
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="media-alt">Alt text</Label>
                <Input
                  id="media-alt"
                  value={altText}
                  maxLength={500}
                  placeholder="Describe the image for people who cannot see it"
                  onChange={(event) => setAltText(event.target.value)}
                />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={pending}>
                  Save details
                </Button>
                <Button type="button" variant="outline" onClick={copyUrl}>
                  <Copy className="h-4 w-4" />
                  Copy URL
                </Button>
              </div>
            </form>

            <div className="border-t pt-4">
              {confirming ? (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm">Delete this image for good?</p>
                  <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={remove}>
                    Delete
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setConfirming(false)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  disabled={usage === null || usage.length > 0}
                  onClick={() => setConfirming(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  {usage?.length ? "Remove it from where it is used to delete" : "Delete image"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
