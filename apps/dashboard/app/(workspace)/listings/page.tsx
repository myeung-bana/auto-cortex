import Link from "next/link"
import {
  Button,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@autocore/ui"
import { Archive, Car, Plus } from "lucide-react"
import { TableRowActions } from "@/components/actions/table-row-actions"
import { archiveListingAction } from "@/lib/actions/listings"
import { getDataProvider } from "@/lib/data"
import { getSessionUser } from "@/lib/session"
import { ROUTES } from "@/lib/constants/routes"
import { type ListingStatus } from "@autocore/utils"
import { formatListingPrice } from "@/lib/format"
import { getTaxonomyLabeler } from "@/lib/taxonomies/provider"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { ListingPagination } from "@/components/listings/listing-pagination"
import { ListingSearch } from "@/components/listings/listing-search"
import { ListingTabs } from "@/components/listings/listing-tabs"
import { ArchivedActions } from "@/components/listings/archived-actions"
import { ListingViewToggle } from "@/components/listings/listing-view-toggle"
import { listingsPage } from "@/lib/listings/pages"
import { listingSearchText, searchRows } from "@/lib/listings/search"
import { listingCoverUrl } from "@/lib/listings/cover-image"
import { ListingImage } from "@/components/listings/listing-image"

interface ListingsPageProps {
  searchParams: Promise<{ q?: string; status?: string; view?: string; page?: string; tab?: string }>
}

export default async function ListingsPage({
  searchParams,
}: ListingsPageProps) {
  const user = await getSessionUser()
  if (!user) return null

  const { q, status, view: viewParam, page: pageParam, tab } = await searchParams
  const view = viewParam === "grid" ? "grid" : "list"
  const archived = tab === "archived"
  const canDelete = user.role === "BUSINESS_OWNER"
  const provider = getDataProvider()
  const labelFor = await getTaxonomyLabeler(["makes"])
  const validStatuses: ListingStatus[] = [
    "DRAFT",
    "AVAILABLE",
    "RESERVED",
    "SOLD",
    "RENTED",
  ]
  const statusFilter = validStatuses.includes(status as ListingStatus)
    ? (status as ListingStatus)
    : undefined

  const [all, businessSpace] = await Promise.all([
    provider.getListings(user.businessSpaceId, {
      includeArchived: true,
    }),
    provider.getBusinessSpace(user.businessSpaceId),
  ])

  if (!businessSpace) return null

  const inTab = all.filter((listing) => listing.isArchived === archived)
  const inStatus = statusFilter
    ? inTab.filter((listing) => listing.status === statusFilter)
    : inTab
  // Searched here, not by the backend, so the page finds what the search box suggested.
  const listings = searchRows(inStatus, q ?? "", (listing) =>
    listingSearchText(listing, labelFor("makes", listing.make))
  )
  const { items, ...position } = listingsPage(listings, pageParam)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listings"
        description="Manage your vehicle inventory and listing status."
        actions={
          <Button asChild>
            <Link href={ROUTES.listingNew}>
              <Plus className="h-4 w-4" />
              Add Listing
            </Link>
          </Button>
        }
      />

      <ListingTabs
        archived={archived}
        counts={{
          current: archived ? all.length - inTab.length : inTab.length,
          archived: archived ? inTab.length : all.length - inTab.length,
        }}
        view={view}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ListingSearch
          // Starts fresh in the other tab, which has its own filters.
          key={tab}
          archived={archived}
          defaultQuery={q}
          defaultStatus={status}
          view={view}
          nature={businessSpace.nature}
        />
        <ListingViewToggle view={view} query={q} status={status} archived={archived} />
      </div>

      {listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <Car className="text-muted-foreground mb-4 h-12 w-12" />
          <h3 className="text-lg font-semibold">
            {archived && !q && !status ? "Nothing archived" : "No listings found"}
          </h3>
          <p className="text-muted-foreground mt-1 text-sm">
            {q || status
              ? "Try adjusting your filters."
              : archived
                ? "Listings you archive are kept here. You can restore them later."
                : "Add your first vehicle listing to get started."}
          </p>
          {!q && !status && !archived && (
            <Button asChild className="mt-4">
              <Link href={ROUTES.listingNew}>Add Listing</Link>
            </Button>
          )}
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((listing) => (
            <article key={listing.id} className="bg-card overflow-hidden rounded-lg border">
              <Link href={ROUTES.listingDetail(listing.id)} className="block">
                <ListingImage
                  src={listingCoverUrl(listing.images)}
                  className="bg-muted h-48 w-full object-cover"
                />
              </Link>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={ROUTES.listingDetail(listing.id)}
                      className="font-medium hover:underline"
                    >
                      {listing.title}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {labelFor("makes", listing.make)} {listing.model} · {listing.year}
                    </p>
                  </div>
                  <ListingStatusBadge status={listing.status} />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {formatListingPrice(businessSpace.nature, listing.price)}
                  </p>
                  {archived ? (
                    <ArchivedActions
                      listingId={listing.id}
                      title={listing.title}
                      canDelete={canDelete}
                    />
                  ) : (
                    <TableRowActions
                      viewHref={ROUTES.listingDetail(listing.id)}
                      editHref={ROUTES.listingEdit(listing.id)}
                      destructive={{
                        label: "Archive listing",
                        description: `Archive ${listing.title}? It moves to the Archived tab, where you can restore it.`,
                        confirmLabel: "Archive listing",
                        icon: <Archive className="h-4 w-4" />,
                        onConfirm: archiveListingAction.bind(null, listing.id),
                      }}
                    />
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead className="pl-0">Make</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell>
                    <div className="flex min-w-36 items-center gap-3">
                      <ListingImage
                        src={listingCoverUrl(listing.images)}
                        className="bg-muted h-9 w-12 shrink-0 rounded-md object-cover xl:h-12 xl:w-16"
                      />
                      <div>
                        <Link
                          href={ROUTES.listingDetail(listing.id)}
                          className="text-primary-text font-medium hover:underline"
                        >
                          {listing.title}
                        </Link>
                        <p className="text-muted-foreground text-xs">
                          {listing.model}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="pl-0">{labelFor("makes", listing.make)}</TableCell>
                  <TableCell>{listing.year}</TableCell>
                  <TableCell>
                    {formatListingPrice(businessSpace.nature, listing.price)}
                  </TableCell>
                  <TableCell>
                    <ListingStatusBadge status={listing.status} />
                  </TableCell>
                  <TableCell>
                    {archived ? (
                      <ArchivedActions
                        listingId={listing.id}
                        title={listing.title}
                        canDelete={canDelete}
                      />
                    ) : (
                      <TableRowActions
                        viewHref={ROUTES.listingDetail(listing.id)}
                        editHref={ROUTES.listingEdit(listing.id)}
                        destructive={{
                          label: "Archive listing",
                          description: `Archive ${listing.title}? It moves to the Archived tab, where you can restore it.`,
                          confirmLabel: "Archive listing",
                          icon: <Archive className="h-4 w-4" />,
                          onConfirm: archiveListingAction.bind(null, listing.id),
                        }}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {listings.length > 0 && (
        <ListingPagination {...position} total={listings.length} query={{ archived, q, status, view }} />
      )}
    </div>
  )
}
