import Link from "next/link"
import { notFound } from "next/navigation"
import { Button, PageHeader } from "@autocore/ui"
import { ArrowLeft } from "lucide-react"
import { ListingForm } from "@/components/listings/listing-form"
import { updateListingAction } from "@/lib/actions/listings"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import { instance } from "@/lib/instance"
import { mediaLibraryEnabled } from "@/lib/media/enabled"
import { getSessionUser } from "@/lib/session"
import { getListingFormOptions } from "@/lib/taxonomies/provider"

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>
}) {
  const user = await getSessionUser()
  if (!user) return null

  const { listingId } = await params
  const provider = getDataProvider()
  const [listing, businessSpace, options, mediaLibrary] = await Promise.all([
    provider.getListing(user.businessSpaceId, listingId),
    provider.getBusinessSpace(user.businessSpaceId),
    getListingFormOptions(),
    mediaLibraryEnabled(),
  ])
  if (!listing || listing.isArchived || !businessSpace) notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit listing"
        description={listing.title}
        actions={
          <Button asChild variant="outline">
            <Link href={ROUTES.listingDetail(listing.id)}>
              <ArrowLeft className="h-4 w-4" />
              Back to listing
            </Link>
          </Button>
        }
      />
      <ListingForm
        key={listing.id}
        nature={businessSpace.nature}
        options={options}
        mediaLibrary={mediaLibrary}
        onSubmit={updateListingAction.bind(null, listing.id)}
        updatedAt={listing.updatedAt}
        submitLabel="Save listing"
        defaultValues={{
          title: listing.title,
          make: listing.make,
          model: listing.model,
          variant: listing.variant ?? "",
          year: listing.year,
          bodyType: listing.bodyType ?? "",
          vin: listing.vin ?? "",
          images: listing.images,
          mileage: listing.mileage?.value ?? null,
          fuelType: listing.fuelType ?? "",
          transmission: listing.transmission ?? "",
          engineCc: listing.engineCc,
          engineSize: listing.engineSize ?? "",
          seats: listing.seats,
          doors: listing.doors,
          exteriorColor: listing.exteriorColor ?? "",
          interiorColor: listing.interiorColor ?? "",
          features: listing.features,
          description: listing.description ?? "",
          price: listing.price?.amount ?? null,
          currency: listing.price?.currency ?? instance.money.currency,
          status: listing.status,
        }}
      />
    </div>
  )
}
