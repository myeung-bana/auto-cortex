import { PageHeader } from "@autocore/ui"
import { GeneralSettingsForm } from "@/components/settings/general-settings-form"
import { getDataProvider } from "@/lib/data"
import { getSessionUser } from "@/lib/session"
import { spaceTimeZone, timeZoneGroups } from "@/lib/settings/time-zones"

export default async function GeneralSettingsPage() {
  const user = await getSessionUser()
  if (!user) return null

  const space = await getDataProvider().getBusinessSpace(user.businessSpaceId)
  if (!space) return null

  const readOnly = user.role !== "BUSINESS_OWNER"
  const timezone = spaceTimeZone(space)

  return (
    <div className="space-y-6">
      <PageHeader
        title="General settings"
        description={
          readOnly
            ? "Only the business owner can change these settings."
            : "How your business space is named and which timezone it runs on."
        }
      />
      <GeneralSettingsForm
        defaultValues={{
          name: space.name,
          siteTitle: space.settings?.siteTitle ?? "",
          tagline: space.settings?.tagline ?? "",
          timezone,
        }}
        timeZones={timeZoneGroups(timezone)}
        readOnly={readOnly}
      />
    </div>
  )
}
