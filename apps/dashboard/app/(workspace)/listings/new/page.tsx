import Link from "next/link"
import { Button, PageHeader } from "@autocore/ui"
import { ArrowLeft } from "lucide-react"
import { getDataProvider } from "@/lib/data"
import { mediaLibraryEnabled } from "@/lib/media/enabled"
import { getSessionUser } from "@/lib/session"
import { ROUTES } from "@/lib/constants/routes"
import { ListingForm } from "@/components/listings/listing-form"
import { createListingAction } from "@/lib/actions/listings"
import { getListingFormOptions } from "@/lib/taxonomies/provider"

export default async function NewListingPage() {
  const user = await getSessionUser()
  if (!user) return null

  const provider = getDataProvider()
  const [businessSpace, options, mediaLibrary] = await Promise.all([
    provider.getBusinessSpace(user.businessSpaceId),
    getListingFormOptions(),
    mediaLibraryEnabled(),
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

      <ListingForm
        nature={businessSpace.nature}
        options={options}
        mediaLibrary={mediaLibrary}
        onSubmit={createListingAction}
        submitLabel="Create listing"
      />
    </div>
  )
}
