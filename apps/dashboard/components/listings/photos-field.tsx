"use client"

import { useState } from "react"
import { Button, Input, cn } from "@autocore/ui"
import type { ListingImage } from "@autocore/utils"
import { ArrowLeft, ArrowRight, ImagePlus, Images, Loader2, Star, X } from "lucide-react"
import { toast } from "@/lib/toast"
import { MediaPicker } from "@/components/media/media-picker"
import {
  MAX_PHOTOS,
  addToGallery,
  fromAsset,
  fromUrl,
  makeFeatured,
  moveInGallery,
  removeFromGallery,
  setFeatured,
  toPhotos,
  type ListingPhotos,
} from "@/lib/listings/photos"
import { mediaThumbUrl } from "@/lib/media/shared"
import { uploadImage } from "@/lib/media/upload"

/** Marks a drag that started on a gallery photo, as opposed to files from the computer. */
const PHOTO_DRAG = "application/x-listing-photo"

interface PhotosFieldProps {
  images: ListingImage[]
  /** Applied to the latest value, since uploads finish after other edits. */
  onChange: (change: (photos: ListingPhotos) => ListingPhotos) => void
  /** False when the Media Library is switched off for this space: photos are then added by URL. */
  mediaLibrary: boolean
  onUploadingChange: (uploading: boolean) => void
}

/** Featured image and gallery of a listing. New photos are stored in the Media Library. */
export function PhotosField({
  images,
  onChange,
  mediaLibrary,
  onUploadingChange,
}: PhotosFieldProps) {
  const { featured, gallery } = toPhotos(images)
  const [progress, setProgress] = useState<{
    target: "featured" | "gallery"
    done: number
    count: number
  } | null>(null)
  const [dragged, setDragged] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)

  async function upload(files: File[], target: "featured" | "gallery") {
    if (files.length === 0) return
    if (progress) {
      toast.error("Wait for the current upload to finish")
      return
    }
    const room = target === "gallery" ? MAX_PHOTOS - images.length : 1
    if (files.length > room) {
      toast.error(
        target === "gallery"
          ? `A listing can have ${MAX_PHOTOS} photos. Room for ${Math.max(0, room)} more.`
          : "The featured image is one photo. Drop the others on the gallery."
      )
      return
    }
    onUploadingChange(true)
    setProgress({ target, done: 0, count: files.length })
    for (const [index, file] of files.entries()) {
      try {
        const image = fromAsset(await uploadImage(file))
        onChange((photos) =>
          target === "featured" ? setFeatured(photos, image) : addToGallery(photos, [image])
        )
      } catch (cause) {
        const reason = cause instanceof Error ? cause.message : "The image could not be uploaded"
        toast.error(`${file.name}: ${reason}`)
      }
      setProgress({ target, done: index + 1, count: files.length })
    }
    setProgress(null)
    onUploadingChange(false)
  }

  function status(target: "featured" | "gallery") {
    if (progress?.target !== target) return null
    return (
      <p className="text-muted-foreground flex items-center gap-2 text-sm" role="status">
        <Loader2 className="h-4 w-4 animate-spin" />
        Uploading {Math.min(progress.done + 1, progress.count)} of {progress.count}...
      </p>
    )
  }

  function endDrag() {
    setDragged(null)
    setOver(null)
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-3">
        <PhotoHeading
          title="Featured image"
          hint="The main photo, shown first and in your listings table."
        />
        <DropArea
          acceptFiles={mediaLibrary}
          acceptPhoto={dragged !== null}
          onFiles={(files) => void upload(files, "featured")}
          onPhoto={() => {
            if (dragged !== null) onChange((photos) => makeFeatured(photos, dragged))
            endDrag()
          }}
          message={dragged !== null ? "Make featured" : "Drop to set the featured image"}
        >
          {featured ? (
            <Photo image={featured} width={800} alt="Featured image" className="aspect-[3/2]" />
          ) : mediaLibrary ? (
            <MediaPicker
              label="Set featured image"
              onSelect={([asset]) => onChange((photos) => setFeatured(photos, fromAsset(asset)))}
              trigger={
                <EmptyBox
                  title="Drop a photo here"
                  hint="or click to choose from the Media Library"
                  className="aspect-[3/2]"
                />
              }
            />
          ) : (
            <EmptyBox title="No featured image" className="aspect-[3/2]" />
          )}
        </DropArea>
        {status("featured")}
        {featured && (
          <div className="flex flex-wrap gap-2">
            {mediaLibrary && (
              <MediaPicker
                label="Replace"
                onSelect={([asset]) => onChange((photos) => setFeatured(photos, fromAsset(asset)))}
              />
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange((photos) => setFeatured(photos, null))}
            >
              Remove
            </Button>
          </div>
        )}
        {!mediaLibrary && (
          <UrlInput
            label="Featured image URL"
            onAdd={(url) => onChange((photos) => setFeatured(photos, fromUrl(url)))}
          />
        )}
        {!featured && gallery.length > 0 && (
          <p className="text-muted-foreground text-xs">
            Without a featured image, the first gallery photo is shown.
          </p>
        )}
      </div>

      <div className="space-y-3">
        <PhotoHeading
          title={gallery.length > 0 ? `Gallery (${gallery.length})` : "Gallery"}
          hint="More photos of the car. Drag to change the order."
        />
        <DropArea
          acceptFiles={mediaLibrary}
          onFiles={(files) => void upload(files, "gallery")}
          message="Drop to add to the gallery"
        >
          {gallery.length === 0 ? (
            mediaLibrary ? (
              <MediaPicker
                label="Add to gallery"
                multiple
                onSelect={(assets) =>
                  onChange((photos) => addToGallery(photos, assets.map(fromAsset)))
                }
                trigger={
                  <EmptyBox
                    title="Drop photos here"
                    hint="or click to choose from the Media Library"
                    className="min-h-48"
                  />
                }
              />
            ) : (
              <EmptyBox title="No gallery photos" className="min-h-48" />
            )
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((image, index) => (
                <li
                  key={image.storageFileId ?? `${image.sourceUrl}-${index}`}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData(PHOTO_DRAG, String(index))
                    event.dataTransfer.effectAllowed = "move"
                    setDragged(index)
                  }}
                  onDragEnd={endDrag}
                  onDragOver={(event) => {
                    if (dragged === null) return
                    event.preventDefault()
                    setOver(index)
                  }}
                  onDrop={(event) => {
                    if (dragged === null) return
                    event.preventDefault()
                    onChange((photos) => moveInGallery(photos, dragged, index))
                    endDrag()
                  }}
                  className={cn(
                    "bg-card cursor-grab overflow-hidden rounded-lg border active:cursor-grabbing",
                    dragged === index && "opacity-40",
                    over === index && dragged !== index && "ring-primary ring-2 ring-offset-2"
                  )}
                >
                  <Photo
                    image={image}
                    width={400}
                    alt={`Gallery photo ${index + 1}`}
                    className="aspect-[3/2] rounded-none border-0"
                  />
                  <div className="flex items-center justify-between p-1">
                    <IconButton
                      label={`Move photo ${index + 1} earlier`}
                      disabled={index === 0}
                      onClick={() => onChange((photos) => moveInGallery(photos, index, index - 1))}
                    >
                      <ArrowLeft />
                    </IconButton>
                    <IconButton
                      label={`Move photo ${index + 1} later`}
                      disabled={index === gallery.length - 1}
                      onClick={() => onChange((photos) => moveInGallery(photos, index, index + 1))}
                    >
                      <ArrowRight />
                    </IconButton>
                    <IconButton
                      label={`Make photo ${index + 1} the featured image`}
                      onClick={() => onChange((photos) => makeFeatured(photos, index))}
                    >
                      <Star />
                    </IconButton>
                    <IconButton
                      label={`Remove photo ${index + 1}`}
                      onClick={() => onChange((photos) => removeFromGallery(photos, index))}
                    >
                      <X />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DropArea>
        {status("gallery")}
        {gallery.length > 0 && mediaLibrary && (
          <MediaPicker
            label="Add to gallery"
            multiple
            onSelect={(assets) => onChange((photos) => addToGallery(photos, assets.map(fromAsset)))}
          />
        )}
        {!mediaLibrary && (
          <UrlInput
            label="Gallery photo URL"
            onAdd={(url) => onChange((photos) => addToGallery(photos, [fromUrl(url)]))}
          />
        )}
      </div>
    </div>
  )
}

function PhotoHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="text-muted-foreground text-xs">{hint}</p>
    </div>
  )
}

function Photo({
  image,
  width,
  alt,
  className,
}: {
  image: ListingImage
  width: number
  alt: string
  className?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaThumbUrl(image.sourceUrl, width)}
      alt={alt}
      draggable={false}
      className={cn("bg-muted w-full rounded-lg border object-cover", className)}
    />
  )
}

/** Accepts files, and optionally a dragged gallery photo, anywhere over its children. */
function DropArea({
  acceptFiles,
  acceptPhoto = false,
  onFiles,
  onPhoto,
  message,
  children,
}: {
  acceptFiles: boolean
  acceptPhoto?: boolean
  onFiles: (files: File[]) => void
  onPhoto?: () => void
  message: string
  children: React.ReactNode
}) {
  const [active, setActive] = useState(false)

  // React also sends events from the picker dialog here, although it is outside this element.
  function accepts(event: React.DragEvent) {
    if (!event.currentTarget.contains(event.target as Node)) return false
    const types = event.dataTransfer.types
    return (acceptPhoto && types.includes(PHOTO_DRAG)) || (acceptFiles && types.includes("Files"))
  }

  return (
    <div
      className="relative"
      onDragOver={(event) => {
        if (!accepts(event)) return
        event.preventDefault()
        setActive(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(false)
      }}
      onDrop={(event) => {
        setActive(false)
        if (!accepts(event)) return
        event.preventDefault()
        if (event.dataTransfer.types.includes(PHOTO_DRAG)) onPhoto?.()
        else onFiles([...event.dataTransfer.files])
      }}
    >
      {children}
      {active && (
        <div className="border-primary bg-background/80 pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-lg border-2 border-dashed">
          <p className="text-sm font-medium">{message}</p>
        </div>
      )}
    </div>
  )
}

/** Dashed placeholder. Given a hint it is a button, used as the picker's trigger. */
function EmptyBox({
  title,
  hint,
  className,
  ...props
}: { title: string; hint?: string } & React.ComponentProps<"button">) {
  const box = cn(
    "flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-4 text-center",
    className
  )
  if (!hint) {
    return (
      <div className={box}>
        <Images className="text-muted-foreground h-8 w-8" />
        <p className="text-muted-foreground text-sm">{title}</p>
      </div>
    )
  }
  return (
    <button
      type="button"
      {...props}
      className={cn(
        box,
        "hover:bg-accent focus-visible:ring-ring transition-colors focus-visible:outline-none focus-visible:ring-2"
      )}
    >
      <ImagePlus className="text-muted-foreground mb-1 h-8 w-8" />
      <span className="text-sm font-medium">{title}</span>
      <span className="text-muted-foreground text-xs">{hint}</span>
    </button>
  )
}

function IconButton({ label, ...props }: { label: string } & React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-8 w-8"
      aria-label={label}
      title={label}
      {...props}
    />
  )
}

function UrlInput({ label, onAdd }: { label: string; onAdd: (url: string) => void }) {
  const [url, setUrl] = useState("")

  function add() {
    const value = url.trim()
    if (!URL.canParse(value) || !/^https?:/.test(value)) {
      toast.error("Enter a full image address, starting with https://")
      return
    }
    onAdd(value)
    setUrl("")
  }

  return (
    <div className="flex gap-2">
      <Input
        aria-label={label}
        placeholder="https://"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return
          event.preventDefault() // would submit the listing
          add()
        }}
      />
      <Button type="button" variant="outline" onClick={add}>
        Add
      </Button>
    </div>
  )
}
