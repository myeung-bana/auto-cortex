import { PageHeader } from "@autocore/ui"
import { SettingsTabs } from "@/components/settings/settings-tabs"
import { getSessionUser } from "@/lib/session"

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) return null
  const isOwner = user.role === "BUSINESS_OWNER"

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description={
          isOwner
            ? "Manage your business space."
            : "Only the business owner can change these settings."
        }
      />
      {/* Staff only have General, so they need no tabs. */}
      {isOwner && <SettingsTabs />}
      {children}
    </div>
  )
}
