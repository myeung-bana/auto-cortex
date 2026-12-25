"use server"

import type { MediaAsset, MediaUsage } from "@autocore/utils"
import { redirect } from "next/navigation"
import { errorMessage } from "../api/errors"
import { ROUTES } from "../constants/routes"
import { getDataProvider } from "../data"
import type { MediaPage, MediaPatch } from "../data/types"
import { MAX_MEDIA_BYTES, MEDIA_PAGE_SIZE } from "../media/shared"
import { getSessionUser } from "../session"

/** Errors are returned, not thrown: Next.js hides the message of a thrown error in production. */
export type MediaResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string }

async function run<T>(
  work: (spaceId: string, userId: string) => Promise<T>,
  fallback: string
): Promise<MediaResult<T>> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  try {
    return { data: await work(user.businessSpaceId, user.id) }
  } catch (error) {
    return { error: errorMessage(error, fallback) }
  }
}

export async function listMediaAction(
  search: string,
  offset: number
): Promise<MediaResult<MediaPage>> {
  return run(
    (space) => getDataProvider().getMedia(space, { search, offset, limit: MEDIA_PAGE_SIZE }),
    "The images could not be loaded"
  )
}

export async function uploadMediaAction(form: FormData): Promise<MediaResult<MediaAsset>> {
  const file = form.get("file")
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image to upload" }
  if (file.size > MAX_MEDIA_BYTES) return { error: "Images must be 4 MB or smaller" }
  const side = (name: string) => Math.trunc(Number(form.get(name))) || null
  return run(
    async (space, userId) =>
      getDataProvider().uploadMedia(space, userId, {
        fileName: file.name,
        mimeType: file.type,
        bytes: Buffer.from(await file.arrayBuffer()),
        width: side("width"),
        height: side("height"),
      }),
    "The image could not be uploaded"
  )
}

export async function updateMediaAction(
  assetId: string,
  patch: MediaPatch
): Promise<MediaResult<MediaAsset>> {
  return run(
    (space) => getDataProvider().updateMedia(space, assetId, patch),
    "The changes could not be saved"
  )
}

export async function mediaUsageAction(assetId: string): Promise<MediaResult<MediaUsage[]>> {
  return run(
    (space) => getDataProvider().getMediaUsage(space, assetId),
    "Could not check where this image is used"
  )
}

export async function deleteMediaAction(assetId: string): Promise<MediaResult<true>> {
  return run(async (space) => {
    await getDataProvider().deleteMedia(space, assetId)
    return true as const
  }, "The image could not be deleted")
}
