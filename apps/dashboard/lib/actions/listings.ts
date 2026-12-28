"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { errorMessage } from "../api/errors"
import { getDataProvider } from "../data"
import { ROUTES } from "../constants/routes"
import { listingCoverUrl } from "../listings/cover-image"
import { listingsHref } from "../listings/href"
import { listingSearchText, type ListingSuggestion } from "../listings/search"
import { saveError, type SaveResult } from "../save-result"
import { getSessionUser } from "../session"
import { getTaxonomyLabeler } from "../taxonomies/provider"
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

export async function restoreListingAction(listingId: string): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  try {
    const restored = await getDataProvider().restoreListing(user.businessSpaceId, listingId)
    if (!restored) return { error: "This listing no longer exists" }
  } catch (error) {
    return { error: errorMessage(error, "The listing could not be restored") }
  }
  revalidatePath(ROUTES.listings)
  revalidatePath(ROUTES.dashboard)
  revalidatePath(ROUTES.listingDetail(listingId), "layout")
  return {}
}

/**
 * Only archived listings, and only for the business owner. The backend checks both as well.
 * `leavePage` goes to the archived listings, for use on the page of the deleted listing.
 */
export async function deleteListingAction(
  listingId: string,
  leavePage: boolean
): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can delete listings" }
  }

  try {
    // Already gone counts as deleted.
    await getDataProvider().deleteListing(user.businessSpaceId, listingId)
  } catch (error) {
    return { error: errorMessage(error, "The listing could not be deleted") }
  }
  revalidatePath(ROUTES.listings)
  if (leavePage) redirect(listingsHref({ archived: true }))
  return {}
}

/** The current or the archived listings, newest first, cut down to what the search box shows. */
export async function listingSuggestionsAction(archived: boolean): Promise<ListingSuggestion[]> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  const [listings, labelFor] = await Promise.all([
    getDataProvider().getListings(user.businessSpaceId, { includeArchived: archived }),
    getTaxonomyLabeler(["makes"]),
  ])
  return listings.filter((listing) => listing.isArchived === archived).map((listing) => {
    const make = labelFor("makes", listing.make) ?? listing.make
    return {
      id: listing.id,
      title: listing.title,
      make,
      model: listing.model,
      year: listing.year,
      price: listing.price,
      status: listing.status,
      image: listingCoverUrl(listing.images),
      text: listingSearchText(listing, make),
    }
  })
}
