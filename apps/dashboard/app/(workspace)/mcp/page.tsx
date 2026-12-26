import Link from "next/link"
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
} from "@autocore/ui"
import { FilePen, Pencil, RefreshCw, ShieldCheck, type LucideIcon } from "lucide-react"
import { ListingImage } from "@/components/listings/listing-image"
import { PublishButton } from "@/components/listings/publish-button"
import { SpaceTime } from "@/components/settings/space-time"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import { listingCoverUrl } from "@/lib/listings/cover-image"
import { hasModule } from "@/lib/modules"
import { getSessionUser } from "@/lib/session"

const PROTECTIONS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: FilePen,
    title: "Drafts",
    text: "A listing can be saved as a draft. It isn't counted as stock until someone publishes it.",
  },
  {
    icon: ShieldCheck,
    title: "No silent overwriting",
    text: "If a listing or client changed after you opened it, saving stops and lets you choose what to keep.",
  },
  {
    icon: RefreshCw,
    title: "Up-to-date pages",
    text: "Listings and clients refresh when you come back to the page. What you are typing stays.",
  },
]

export default async function McpPage() {
  const user = await getSessionUser()
  if (!user) return null

  const provider = getDataProvider()
  const space = await provider.getBusinessSpace(user.businessSpaceId)
  const showDrafts = hasModule("listings", user, space)
  const drafts = showDrafts
    ? await provider.getListings(user.businessSpaceId, { status: "DRAFT" })
    : []

  return (
    <div className="space-y-6">
      <PageHeader
        title="MCP"
        description="Connect Claude to this Business Space and check its work."
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle className="text-lg">Claude connection</CardTitle>
            <Badge variant="outline">Not available yet</Badge>
          </div>
          <CardDescription>
            Claude can&apos;t read or change anything in this Business Space. The connection will be
            set up here once it is ready.
          </CardDescription>
        </CardHeader>
      </Card>

      {showDrafts && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Drafts to review</CardTitle>
            <CardDescription>
              Check each draft, then publish it to make the listing available.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {drafts.length === 0 ? (
              <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                No drafts. To make one, set a listing&apos;s status to Draft.
              </p>
            ) : (
              <ul className="divide-y">
                {drafts.map((draft) => (
                  <li
                    key={draft.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ListingImage
                        src={listingCoverUrl(draft.images)}
                        className="bg-muted h-12 w-16 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <Link
                          href={ROUTES.listingDetail(draft.id)}
                          className="text-primary-text font-medium hover:underline"
                        >
                          {draft.title}
                        </Link>
                        <p className="text-muted-foreground text-xs">
                          Updated <SpaceTime value={draft.updatedAt} format="datetime" />
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={ROUTES.listingEdit(draft.id)} aria-label={`Edit ${draft.title}`}>
                          <Pencil className="h-4 w-4" />
                          Edit
                        </Link>
                      </Button>
                      <PublishButton
                        listingId={draft.id}
                        title={draft.title}
                        updatedAt={draft.updatedAt}
                        size="sm"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Safe editing</CardTitle>
          <CardDescription>Always on, for everyone in this Business Space.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-6 md:grid-cols-3">
            {PROTECTIONS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="space-y-1">
                <Icon className="text-primary-text h-5 w-5" />
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="text-muted-foreground text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
