import { MAX_MEDIA_BYTES, MEDIA_TYPES } from "./shared"

/** Longest side kept, the same as WordPress. Camera photos are far larger than any page shows. */
const MAX_SIDE = 2560
const RESIZABLE = ["image/jpeg", "image/png", "image/webp"]

export interface PreparedImage {
  file: Blob
  width: number | null
  height: number | null
}

/**
 * Checks an image in the browser and, when it is very large, scales it down before upload.
 * Throws an Error with a message for the user.
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!MEDIA_TYPES[file.type]) throw new Error("Use a JPEG, PNG, WebP, GIF or AVIF image")

  // Applies the photo's EXIF rotation, so width and height are as seen.
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error("This image could not be read")
  const { width, height } = bitmap

  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
    if (scale === 1 && file.size <= MAX_MEDIA_BYTES) return { file, width, height }

    if (RESIZABLE.includes(file.type)) {
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      // A PNG that stays too big (a photo saved as PNG) is stored as WebP, which keeps transparency.
      for (const type of [file.type, "image/webp"]) {
        const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85))
        if (blob && blob.size <= MAX_MEDIA_BYTES) {
          return { file: blob, width: canvas.width, height: canvas.height }
        }
      }
    } else if (file.size <= MAX_MEDIA_BYTES) {
      // GIF and AVIF are kept as they are: redrawing would drop animation.
      return { file, width, height }
    }
    throw new Error("Images must be 4 MB or smaller")
  } finally {
    bitmap.close()
  }
}
