import type { ListingImage, MediaAsset } from "@autocore/utils"

/** Limit set by the workspace-listings function. */
export const MAX_PHOTOS = 50

/** A listing's images as the form shows them: one featured image and an ordered gallery. */
export interface ListingPhotos {
  featured: ListingImage | null
  gallery: ListingImage[]
}

export function toPhotos(images: ListingImage[]): ListingPhotos {
  const sorted = [...images].sort((a, b) => a.position - b.position)
  const featured = sorted.find((image) => image.isCover) ?? null
  return { featured, gallery: sorted.filter((image) => image !== featured) }
}

export function toImages({ featured, gallery }: ListingPhotos): ListingImage[] {
  return [...(featured ? [featured] : []), ...gallery].map((image, position) => ({
    ...image,
    position,
    isCover: image === featured,
  }))
}

export function fromAsset(asset: MediaAsset): ListingImage {
  return { position: 0, isCover: false, storageFileId: asset.storageFileId, sourceUrl: asset.url }
}

export function fromUrl(sourceUrl: string): ListingImage {
  return { position: 0, isCover: false, storageFileId: null, sourceUrl }
}

function same(a: ListingImage, b: ListingImage) {
  return a.storageFileId ? a.storageFileId === b.storageFileId : a.sourceUrl === b.sourceUrl
}

/** Replaces the featured image. A photo already in the gallery moves out of it. */
export function setFeatured(photos: ListingPhotos, image: ListingImage | null): ListingPhotos {
  return {
    featured: image,
    gallery: image ? photos.gallery.filter((item) => !same(item, image)) : photos.gallery,
  }
}

/** Adds photos to the end of the gallery, skipping any the listing already has. */
export function addToGallery(photos: ListingPhotos, images: ListingImage[]): ListingPhotos {
  const next = [...photos.gallery]
  for (const image of images) {
    const used = photos.featured ? [photos.featured, ...next] : next
    if (used.length < MAX_PHOTOS && !used.some((item) => same(item, image))) next.push(image)
  }
  return { ...photos, gallery: next }
}

export function removeFromGallery(photos: ListingPhotos, index: number): ListingPhotos {
  return { ...photos, gallery: photos.gallery.filter((_, i) => i !== index) }
}

export function moveInGallery(photos: ListingPhotos, from: number, to: number): ListingPhotos {
  if (from === to || !photos.gallery[from] || !photos.gallery[to]) return photos
  const gallery = [...photos.gallery]
  gallery.splice(to, 0, ...gallery.splice(from, 1))
  return { ...photos, gallery }
}

/** Makes a gallery photo the featured image; the previous one takes its place in the gallery. */
export function makeFeatured(photos: ListingPhotos, index: number): ListingPhotos {
  const image = photos.gallery[index]
  if (!image) return photos
  const gallery = [...photos.gallery]
  gallery.splice(index, 1, ...(photos.featured ? [photos.featured] : []))
  return { featured: image, gallery }
}
