import { redirect } from "next/navigation"
import { Badge, Card, CardContent } from "@autocore/ui"
import { AiKeyForm } from "@/components/settings/ai-key-form"
import { AiKeyTools } from "@/components/settings/ai-key-tools"
import { ScanSettingsForm } from "@/components/settings/scan-settings-form"
import { SettingsRow } from "@/components/settings/settings-row"
import { SpaceTime } from "@/components/settings/space-time"
import { isMockMode } from "@/lib/config"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import type { AiKeyStatus } from "@/lib/data/types"
import { getSessionUser } from "@/lib/session"

const STATES = {
  UNTESTED: { label: "Not tested", variant: "outline" },
  WORKING: { label: "Working", variant: "secondary" },
  REFUSED: { label: "Refused", variant: "destructive" },
} as const

export default async function AiScanningPage() {
  const user = await getSessionUser()
  if (!user) return null
  if (user.role !== "BUSINESS_OWNER") redirect(ROUTES.settings)

  let status: AiKeyStatus
  try {
    status = await getDataProvider().getAiKeyStatus(user.businessSpaceId)
  } catch {
    return (
      <Card className="max-w-4xl">
        <CardContent className="space-y-1 p-6 text-sm">
          <p className="font-medium">The AI scanning settings could not be loaded</p>
          <p className="text-muted-foreground">
            Reload the page to try again. If this keeps happening, the backend may need updating to
            the version that includes AI scanning.
          </p>
        </CardContent>
      </Card>
    )
  }

  const { available, modelSet, key } = status
  const state = key ? STATES[key.state] : { label: "Not set", variant: "outline" as const }

  return (
    <div className="max-w-4xl space-y-6">
      {isMockMode() && (
        <p className="bg-muted rounded-lg border p-4 text-sm">
          Demo mode: you can try this page with a made-up key that starts with sk-or-. Don&apos;t
          enter a real one.
        </p>
      )}
      {(!available || !modelSet) && (
        <p className="bg-muted rounded-lg border p-4 text-sm">
          {available
            ? "Scanning is off: no scanning model has been chosen for this system yet. You can already add your key."
            : "AI scanning is not set up for this system yet, so keys can't be added. Contact support to turn it on."}
        </p>
      )}

      <section aria-labelledby="key-heading" className="space-y-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 id="key-heading" className="text-lg font-semibold">
              OpenRouter key
            </h2>
            <Badge variant={state.variant}>{state.label}</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Reading vehicle documents uses your own OpenRouter account, so you see and pay for only
            your own scans.
          </p>
        </div>
        {key?.state === "REFUSED" && (
          <p role="alert" className="border-destructive rounded-lg border p-4 text-sm">
            OpenRouter refused this key, so scanning is off. Replace it, or test it again once you
            have fixed it in OpenRouter.
          </p>
        )}
        <Card>
          <CardContent className="divide-y p-0">
            {key && (
              <SettingsRow label="Saved key" hint="The full key is never shown again.">
                {({ id, "aria-describedby": describedBy }) => (
                  <div className="space-y-3">
                    <output id={id} aria-describedby={describedBy} className="block text-sm">
                      <span className="font-mono">…{key.lastFour}</span>
                      <span className="text-muted-foreground block">
                        Added <SpaceTime value={key.addedAt} /> by {key.addedBy ?? "a removed user"}
                      </span>
                      {key.checkedAt && (
                        <span className="text-muted-foreground block">
                          Last checked <SpaceTime value={key.checkedAt} format="relative" />
                        </span>
                      )}
                    </output>
                    <AiKeyTools canTest={available} />
                  </div>
                )}
              </SettingsRow>
            )}
            {available && <AiKeyForm replacing={key !== null} />}
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="scanning-heading" className="space-y-3">
        <h2 id="scanning-heading" className="text-lg font-semibold">
          Scanning
        </h2>
        <Card>
          <CardContent className="p-0">
            <ScanSettingsForm settings={status.settings} used={status.usedLast24h} />
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="account-heading" className="space-y-3">
        <h2 id="account-heading" className="text-lg font-semibold">
          In your OpenRouter account
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Create a key only for this system, so you can remove it without affecting anything else.</li>
          <li>Set a spending limit on the key.</li>
          <li>Leave input and output logging off, so your documents are not kept there.</li>
        </ul>
      </section>
    </div>
  )
}
