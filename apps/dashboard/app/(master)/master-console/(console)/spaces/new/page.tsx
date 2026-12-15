import { Card, CardContent, PageHeader } from "@autocore/ui"
import { createSpaceAction } from "@/lib/actions/master"
import { ApiError, errorMessage } from "@/lib/api/errors"
import { listAssignableUsers } from "@/lib/master/provider"
import type { OwnerCandidate } from "@/lib/master/types"
import { SpaceForm } from "@/components/master/space-form"

export default async function NewSpacePage() {
  let owners: OwnerCandidate[] = []
  let ownersError: string | null = null
  try {
    owners = await listAssignableUsers()
  } catch (error) {
    ownersError =
      error instanceof ApiError && error.status === 404
        ? "The users list is not on the cloud yet. Deploy the latest functions, then refresh this page."
        : errorMessage(error, "Couldn't load the users list")
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="New Business Space"
        description="Creates the space and assigns an existing user as its Business Owner."
      />
      <Card>
        <CardContent className="pt-6">
          <SpaceForm
            mode="create"
            owners={owners}
            ownersError={ownersError}
            onSubmit={createSpaceAction}
          />
        </CardContent>
      </Card>
    </div>
  )
}
