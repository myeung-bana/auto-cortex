import { redirect } from "next/navigation"
import { Card, CardContent, PageHeader } from "@autocore/ui"
import { McpSetup } from "@/components/mcp/mcp-setup"
import { isMockMode, nhostConfig } from "@/lib/config"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import type { McpKey } from "@/lib/data/types"
import { getSessionUser } from "@/lib/session"

export default async function McpPage() {
  const user = await getSessionUser()
  if (!user) return null
  if (user.role !== "BUSINESS_OWNER") redirect(ROUTES.dashboard)

  const provider = getDataProvider()
  const [space, keys] = await Promise.all([
    provider.getBusinessSpace(user.businessSpaceId),
    provider.getMcpKeys(user.businessSpaceId).catch((): McpKey[] | null => null),
  ])
  if (!space) return null
  const mock = isMockMode()

  return (
    <div className="space-y-6">
      <PageHeader
        title="MCP"
        description="Connect Claude to this Business Space. Each key decides whether it can only look things up, or also make changes."
      />
      {mock && (
        <p className="bg-muted rounded-lg border p-4 text-sm">
          Demo mode: you can try this page, but there is no server for Claude to connect to.
        </p>
      )}
      {keys ? (
        <McpSetup
          keys={keys}
          url={`${mock ? "https://demo.example.com/v1" : nhostConfig.functionsUrl}/mcp`}
          spaceName={space.name}
        />
      ) : (
        <Card>
          <CardContent className="space-y-1 p-6 text-sm">
            <p className="font-medium">The keys could not be loaded</p>
            <p className="text-muted-foreground">
              Reload the page to try again. If this keeps happening, the backend may need updating
              to the version that includes MCP keys.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
