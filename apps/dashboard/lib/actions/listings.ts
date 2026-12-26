"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { errorMessage } from "../api/errors"
import { getDataProvider } from "../data"
import { ROUTES } from "../constants/routes"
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

export async function updateListingAction(
  listingId: string,
  input: CreateListingInput
): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  try {
    const listing = await getDataProvider().updateListing(user.businessSpaceId, listingId, input)
    if (!listing) return { error: "This listing no longer exists" }
  } catch (error) {
    return { error: errorMessage(error, "The listing could not be saved") }
  }

  revalidatePath(ROUTES.listings)
  revalidatePath(ROUTES.dashboard)
  revalidatePath(ROUTES.listingDetail(listingId), "layout")
  return {}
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
