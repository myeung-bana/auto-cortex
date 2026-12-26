import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Badge, Button, Card, CardContent, PageHeader } from "@autocore/ui"
import { ArrowLeft } from "lucide-react"
import { SpaceTime } from "@/components/settings/space-time"
import { UserAccessCard } from "@/components/settings/user-access-card"
import { UserDetailsForm } from "@/components/settings/user-details-form"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import { getSessionUser } from "@/lib/session"
import { userStatus } from "@/lib/users"

export default async function UserPage({ params }: { params: Promise<{ userId: string }> }) {
  const me = await getSessionUser()
  if (!me) return null
  if (me.role !== "BUSINESS_OWNER") redirect(ROUTES.dashboard)

  const { userId } = await params
  const user = await getDataProvider().getUser(me.businessSpaceId, userId)
  if (!user) notFound()
  const isSelf = user.id === me.id

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.displayName}
        description={user.email}
        actions={
          <Button asChild variant="outline">
            <Link href={ROUTES.userManagement}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="max-w-4xl space-y-6">
        <Card>
          <CardContent className="p-0">
            <dl className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Fact label="Status">
                <Badge variant={user.isActive ? "secondary" : "outline"}>{userStatus(user)}</Badge>
              </Fact>
              <Fact label="Added">
                <SpaceTime value={user.createdAt} />
              </Fact>
              <Fact label="Last seen">
                {user.lastSeenAt ? <SpaceTime value={user.lastSeenAt} format="datetime" /> : "Never"}
              </Fact>
            </dl>
          </CardContent>
        </Card>

        <section aria-labelledby="details-heading" className="space-y-3">
          <h2 id="details-heading" className="text-lg font-semibold">
            Details
          </h2>
          {/* Remounted after a save, so the form compares with what is stored. */}
          <UserDetailsForm key={`${user.displayName}|${user.role}`} user={user} isSelf={isSelf} />
        </section>

        <section aria-labelledby="access-heading" className="space-y-3">
          <h2 id="access-heading" className="text-lg font-semibold">
            Access
          </h2>
          {isSelf ? (
            <Card>
              <CardContent className="text-muted-foreground p-6 text-sm">
                {user.isLastOwner
                  ? "You are the only active Business Owner. Your account can't be deactivated or removed until there is another one."
                  : "You can't deactivate or remove your own account. Another Business Owner can."}
              </CardContent>
            </Card>
          ) : (
            <UserAccessCard user={user} />
          )}
        </section>
      </div>
    </div>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1 p-6">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  )
}
