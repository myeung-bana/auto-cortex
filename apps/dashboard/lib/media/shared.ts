/** Image types the Media Library stores, with their file extension. */
export const MEDIA_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

export const MEDIA_ACCEPT = Object.keys(MEDIA_TYPES).join(",")

/** Limit set by the workspace-media function (requests are capped at 6 MB, sent as base64). */
export const MAX_MEDIA_BYTES = 4 * 1024 * 1024

export const MEDIA_PAGE_SIZE = 40

/** A smaller version of an image in Nhost Storage; any other address is returned as is. */
export function mediaThumbUrl(url: string, width: number): string {
  return /\/v1\/files\/[0-9a-f-]{36}$/.test(url) ? `${url}?w=${width}` : url
}

export function formatBytes(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
