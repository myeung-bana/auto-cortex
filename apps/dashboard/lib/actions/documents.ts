"use server"

import { redirect } from "next/navigation"
import { errorMessage } from "../api/errors"
import { ROUTES } from "../constants/routes"
import { getDataProvider } from "../data"
import type { DocumentScan } from "../data/types"
import { MAX_DOCUMENT_BYTES } from "../listings/document-limits"
import { getSessionUser } from "../session"

/** Passes the image on to be read. It is never stored, logged or put in the Media Library. */
export async function scanDocumentAction(
  form: FormData
): Promise<{ data: DocumentScan; error?: undefined } | { data?: undefined; error: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  const image = form.get("image")
  if (!(image instanceof File) || image.size === 0) return { error: "Choose a document first" }
  if (image.size > MAX_DOCUMENT_BYTES) return { error: "This image is too large. Crop it, then try again." }
  try {
    const bytes = Buffer.from(await image.arrayBuffer())
    return { data: await getDataProvider().scanDocument(user.businessSpaceId, bytes) }
  } catch (error) {
    return { error: errorMessage(error, "The document could not be read. Try again, or carry on by hand.") }
  }
}
