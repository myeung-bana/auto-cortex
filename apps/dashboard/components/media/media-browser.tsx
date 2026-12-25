"use client"

import { useEffect, useRef, useState } from "react"
import { Button, Input, cn } from "@autocore/ui"
import type { MediaAsset } from "@autocore/utils"
import { Check, ImageUp, Images, Loader2, Search } from "lucide-react"
import { toast } from "sonner"
import { listMediaAction, uploadMediaAction } from "@/lib/actions/media"
import type { MediaPage } from "@/lib/data/types"
import { prepareImage } from "@/lib/media/prepare-image"
import { MEDIA_ACCEPT, mediaThumbUrl } from "@/lib/media/shared"

interface MediaBrowserProps {
  /** First page, when the server already loaded it. Without it the browser loads its own. */
  initial?: MediaPage
  /** Ids shown as selected (picker). */
  selected?: string[]
  onOpen: (asset: MediaAsset) => void
  /** Called for each finished upload. */
  onUploaded?: (asset: MediaAsset) => void
  /** Latest saved version of an image, or the id of a deleted one, applied to the grid. */
  change?: { asset: MediaAsset } | { deletedId: string } | null
}

/** Upload, search and browse the space's images. Used by the Media Library page and the picker. */
export function MediaBrowser({
  initial,
  selected,
  onOpen,
  onUploaded,
  change,
}: MediaBrowserProps) {
  const [items, setItems] = useState<MediaAsset[]>(initial?.items ?? [])
  const [total, setTotal] = useState(initial?.total ?? 0)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(!initial)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<{ done: number; count: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const firstRender = useRef(true)

  async function load(query: string, offset: number) {
    const id = ++request.current
    setLoading(true)
    const result = await listMediaAction(query, offset).catch(() => ({
      data: undefined,
      error: "The images could not be loaded",
    }))
    if (id !== request.current) return // a newer search replaced this one
    setLoading(false)
    if (!result.data) {
      setError(result.error)
      return
    }
    const page = result.data
    setError(null)
    setTotal(page.total)
    setItems((current) => {
      if (offset === 0) return page.items
      const known = new Set(current.map((item) => item.id))
      return [...current, ...page.items.filter((item) => !known.has(item.id))]
    })
  }

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      if (!initial) void load("", 0)
      return
    }
    const timer = setTimeout(() => void load(search, 0), 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    if (!change) return
    if ("asset" in change) {
      setItems((current) =>
        current.map((item) => (item.id === change.asset.id ? change.asset : item))
      )
    } else {
      setItems((current) => current.filter((item) => item.id !== change.deletedId))
      setTotal((current) => Math.max(0, current - 1))
    }
  }, [change])

  async function upload(files: File[]) {
    if (files.length === 0 || progress) return
    let uploaded = 0
    setProgress({ done: 0, count: files.length })
    for (const [index, file] of files.entries()) {
      try {
        const image = await prepareImage(file)
        const form = new FormData()
        form.append("file", image.file, file.name)
        if (image.width) form.append("width", String(image.width))
        if (image.height) form.append("height", String(image.height))
        const result = await uploadMediaAction(form)
        if (!result.data) throw new Error(result.error)
        const asset = result.data
        uploaded++
        setItems((current) => [asset, ...current])
        setTotal((current) => current + 1)
        onUploaded?.(asset)
      } catch (cause) {
        const reason = cause instanceof Error ? cause.message : "The image could not be uploaded"
        toast.error(`${file.name}: ${reason}`)
      }
      setProgress({ done: index + 1, count: files.length })
    }
    setProgress(null)
    if (uploaded > 0) toast.success(uploaded === 1 ? "Image uploaded" : `${uploaded} images uploaded`)
  }

  const empty = !loading && !error && items.length === 0

  return (
    <div
      className="relative space-y-4"
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        void upload([...event.dataTransfer.files])
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <Input
            aria-label="Search images"
            placeholder="Search images..."
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <p className="text-muted-foreground text-sm sm:mr-auto" aria-live="polite">
          {progress
            ? `Uploading ${Math.min(progress.done + 1, progress.count)} of ${progress.count}...`
            : `${total} ${total === 1 ? "image" : "images"}`}
        </p>
        <Button type="button" onClick={() => input.current?.click()} disabled={progress !== null}>
          {progress ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
          Upload images
        </Button>
        <input
          ref={input}
          type="file"
          accept={MEDIA_ACCEPT}
          multiple
          hidden
          aria-label="Choose images to upload"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])]
            event.target.value = "" // lets the same file be chosen again
            void upload(files)
          }}
        />
      </div>

      {error && (
        <div className="flex items-center gap-3">
          <p className="text-destructive text-sm">{error}</p>
          <Button type="button" size="sm" variant="outline" onClick={() => void load(search, 0)}>
            Try again
          </Button>
        </div>
      )}

      {empty && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <Images className="text-muted-foreground mb-4 h-12 w-12" />
          <h3 className="text-lg font-semibold">{search ? "No images found" : "No images yet"}</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            {search ? "Try a different search term." : "Drop images here, or use Upload images."}
          </p>
        </div>
      )}

      {items.length > 0 && (
        <ul
          className={cn(
            "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
            loading && "opacity-60"
          )}
        >
          {items.map((asset) => {
            const isSelected = selected?.includes(asset.id) ?? false
            return (
              <li key={asset.id}>
                <button
                  type="button"
                  aria-pressed={selected ? isSelected : undefined}
                  onClick={() => onOpen(asset)}
                  className={cn(
                    "bg-muted focus-visible:ring-ring group relative block aspect-square w-full overflow-hidden rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                    isSelected && "ring-primary ring-2 ring-offset-2"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaThumbUrl(asset.url, 400)}
                    alt={asset.altText ?? asset.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span
                    aria-hidden
                    className="bg-background/90 absolute inset-x-0 bottom-0 truncate px-2 py-1 text-left text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {asset.title}
                  </span>
                  {isSelected && (
                    <span className="bg-primary text-primary-foreground absolute right-2 top-2 rounded-full p-1">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {loading && items.length === 0 && (
        <p className="text-muted-foreground py-12 text-center text-sm">Loading images...</p>
      )}

      {items.length > 0 && items.length < total && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => void load(search, items.length)}
          >
            {loading ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}

      {dragging && (
        <div className="border-primary bg-background/80 pointer-events-none absolute -inset-2 z-10 flex items-center justify-center rounded-lg border-2 border-dashed">
          <p className="font-medium">Drop images to upload</p>
        </div>
      )}
    </div>
  )
}
