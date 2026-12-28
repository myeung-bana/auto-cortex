import Link from "next/link"
import { Button, PageHeader } from "@autocore/ui"
import { ArrowLeft } from "lucide-react"
import { getDataProvider } from "@/lib/data"
import { mediaLibraryEnabled } from "@/lib/media/enabled"
import { getSessionUser } from "@/lib/session"
import { ROUTES } from "@/lib/constants/routes"
import { AddListing } from "@/components/listings/add-listing"
import { getListingFormOptions } from "@/lib/taxonomies/provider"

/** Reading a document can take longer than a host's usual limit for a request. */
export const maxDuration = 180

export default async function NewListingPage() {
  const user = await getSessionUser()
  if (!user) return null

  const provider = getDataProvider()
  const [businessSpace, options, mediaLibrary, scanning] = await Promise.all([
    provider.getBusinessSpace(user.businessSpaceId),
    getListingFormOptions(),
    mediaLibraryEnabled(),
    // Scanning is an extra: without an answer, listings are added by hand as before.
    provider.getScanStatus(user.businessSpaceId).catch(() => null),
  ])
  if (!businessSpace) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Listing"
        description="Create a new vehicle listing in your inventory."
        actions={
          <Button asChild variant="outline">
            <Link href={ROUTES.listings}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />

      <AddListing
        nature={businessSpace.nature}
        options={options}
        mediaLibrary={mediaLibrary}
        scanning={scanning?.reason === "off" ? null : scanning}
        isOwner={user.role === "BUSINESS_OWNER"}
      />
    </div>
  )
}
