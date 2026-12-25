import type { ListingImage } from "@autocore/utils"
import { mediaThumbUrl } from "../media/shared"

export const LISTING_FALLBACK_IMAGE = "/images/listing-fallback.svg"

/** The cover image, sized for the listing table and cards. */
export function listingCoverUrl(images: ListingImage[]): string {
  if (images.length === 0) return LISTING_FALLBACK_IMAGE
  const cover = images.find((image) => image.isCover) ?? images[0]
  return cover.sourceUrl ? mediaThumbUrl(cover.sourceUrl, 600) : LISTING_FALLBACK_IMAGE
}
