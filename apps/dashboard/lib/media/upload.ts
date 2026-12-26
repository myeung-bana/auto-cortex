import type { MediaAsset } from "@autocore/utils"
import { uploadMediaAction } from "../actions/media"
import { prepareImage } from "./prepare-image"

/** Adds one file to the Media Library. Throws an Error with a message for the user. */
export async function uploadImage(file: File): Promise<MediaAsset> {
  const image = await prepareImage(file)
  const form = new FormData()
  form.append("file", image.file, file.name)
  if (image.width) form.append("width", String(image.width))
  if (image.height) form.append("height", String(image.height))
  const result = await uploadMediaAction(form)
  if (!result.data) throw new Error(result.error)
  return result.data
}
