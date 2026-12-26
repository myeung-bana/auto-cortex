"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { errorMessage } from "../api/errors"
import { getDataProvider } from "../data"
import { ROUTES } from "../constants/routes"
import { saveError, type SaveResult } from "../save-result"
import { getSessionUser } from "../session"
import type { CreateListingInput, Listing } from "@autocore/utils"

/** Errors are returned, not thrown: Next.js hides the message of a thrown error in production. */
export async function createListingAction(input: CreateListingInput): Promise<{ error: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  let listing: Listing
  try {
    listing = await getDataProvider().createListing(user.businessSpaceId, user.id, input)
  } catch (error) {
    return { error: errorMessage(error, "The listing could not be saved") }
  }

  revalidatePath(ROUTES.listings)
  revalidatePath(ROUTES.dashboard)
  redirect(ROUTES.listingDetail(listing.id))
}

/** With `expectedUpdatedAt`, refuses when the listing changed after the caller read it. */
export async function updateListingAction(
  listingId: string,
  input: Partial<CreateListingInput>,
  expectedUpdatedAt?: string
): Promise<SaveResult> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  let result: SaveResult
  try {
    const listing = await getDataProvider().updateListing(
      user.businessSpaceId,
      listingId,
      input,
      expectedUpdatedAt
    )
    result = listing ? { updatedAt: listing.updatedAt } : { error: "This listing no longer exists" }
  } catch (error) {
    result = saveError(error, "The listing could not be saved")
  }
  if (result.error && !result.changed) return result

  // Also when it changed elsewhere, so the page shows the current version.
  revalidatePath(ROUTES.listings)
  revalidatePath(ROUTES.dashboard)
  revalidatePath(ROUTES.mcp)
  revalidatePath(ROUTES.listingDetail(listingId), "layout")
  return result
}

export async function publishListingAction(listingId: string, expectedUpdatedAt: string) {
  return updateListingAction(listingId, { status: "AVAILABLE" }, expectedUpdatedAt)
}

export async function archiveListingAction(listingId: string) {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  const provider = getDataProvider()
  await provider.archiveListing(user.businessSpaceId, listingId)

  revalidatePath(ROUTES.listings)
  revalidatePath(ROUTES.dashboard)
  redirect(ROUTES.listings)
}
