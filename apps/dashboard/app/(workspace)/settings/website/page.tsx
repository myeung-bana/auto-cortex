import { redirect } from "next/navigation"
import { Card, CardContent } from "@autocore/ui"
import { SiteKeys } from "@/components/settings/site-keys"
import { isMockMode, nhostConfig } from "@/lib/config"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import type { SiteKey } from "@/lib/data/types"
import { getSessionUser } from "@/lib/session"

export default async function WebsitePage() {
  const user = await getSessionUser()
  if (!user) return null
  if (user.role !== "BUSINESS_OWNER") redirect(ROUTES.settings)

  let keys: SiteKey[]
  try {
    keys = await getDataProvider().getSiteKeys(user.businessSpaceId)
  } catch {
    return (
      <Card className="max-w-4xl">
        <CardContent className="space-y-1 p-6 text-sm">
          <p className="font-medium">The website keys could not be loaded</p>
          <p className="text-muted-foreground">
            Reload the page to try again. If this keeps happening, the backend may need updating to
            the version that includes website keys.
          </p>
        </CardContent>
      </Card>
    )
  }
  const mock = isMockMode()

  return (
    <div className="max-w-4xl space-y-6">
      {mock && (
        <p className="bg-muted rounded-lg border p-4 text-sm">
          Demo mode: you can try this page, but there is no server for a website to connect to.
        </p>
      )}
      <SiteKeys
        keys={keys}
        url={`${mock ? "https://demo.example.com/v1" : nhostConfig.functionsUrl}/public/v1`}
      />
    </div>
  )
}
