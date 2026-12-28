import { notFound } from "next/navigation"
import { Badge, Card, CardContent, PageHeader } from "@autocore/ui"
import { updateSpaceAction } from "@/lib/actions/master"
import { getSpace } from "@/lib/master/provider"
import { getMasterSession } from "@/lib/session"
import { SpaceForm } from "@/components/master/space-form"
import { formatSeatUsage } from "@/lib/master/seat-packages"
import { toggleableModules } from "@/lib/modules"

export default async function EditSpacePage({
  params,
}: {
  params: Promise<{ spaceId: string }>
}) {
  if (!(await getMasterSession())) return null
  const { spaceId } = await params
  const space = await getSpace(spaceId)
  if (!space) notFound()

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title={`Edit ${space.name}`}
        description={formatSeatUsage(space.seatsUsed, space.seatLimit)}
      />
      <Card>
        <CardContent className="pt-6">
          <SpaceForm
            mode="edit"
            defaultValues={{
              name: space.name,
              nature: space.nature,
              seatLimit: space.seatLimit,
              settings: space.settings,
            }}
            moduleOptions={toggleableModules()}
            onSubmit={updateSpaceAction.bind(null, space.id)}
          />
        </CardContent>
      </Card>
      {space.aiKeySet !== undefined && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-6 text-sm">
            <div className="space-y-1">
              <p className="font-medium">OpenRouter key</p>
              <p className="text-muted-foreground">
                For AI scanning. Only the Business Owner can add, test or remove it.
              </p>
            </div>
            <Badge variant={space.aiKeySet ? "secondary" : "outline"}>
              {space.aiKeySet ? "Set" : "Not set"}
            </Badge>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
