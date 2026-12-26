import { redirect } from "next/navigation"
import { Badge, Card, CardContent } from "@autocore/ui"
import { SettingsRow } from "@/components/settings/settings-row"
import { TestEmailForm } from "@/components/settings/test-email-form"
import { ROUTES } from "@/lib/constants/routes"
import { getDataProvider } from "@/lib/data"
import type { EmailSettings } from "@/lib/data/types"
import { getSessionUser } from "@/lib/session"

export default async function EmailServersPage() {
  const user = await getSessionUser()
  if (!user) return null
  if (user.role !== "BUSINESS_OWNER") redirect(ROUTES.settings)

  let settings: EmailSettings
  try {
    settings = await getDataProvider().getEmailSettings()
  } catch {
    return (
      <Card className="max-w-4xl">
        <CardContent className="space-y-1 p-6 text-sm">
          <p className="font-medium">The email settings could not be loaded</p>
          <p className="text-muted-foreground">
            Reload the page to try again. If this keeps happening, the backend may need updating to
            the version that includes Email Servers.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <section aria-labelledby="server-heading" className="space-y-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 id="server-heading" className="text-lg font-semibold">
              Email server
            </h2>
            <Badge variant={settings.configured ? "secondary" : "outline"}>
              {settings.configured ? "Set up" : "Not set up"}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            These values come from your Nhost project and can only be changed there.
          </p>
        </div>
        {!settings.configured && (
          <p className="bg-muted rounded-lg border p-4 text-sm">
            Still to be set in the Nhost project:{" "}
            <span className="font-medium">{settings.missing.join(", ")}</span>
          </p>
        )}
        <Card>
          <CardContent className="divide-y p-0">
            <Setting label="Host" hint="The address of your email server." value={settings.host} />
            <Setting
              label="Port"
              hint="Usually 587, or 465 with TLS from the start."
              value={settings.port?.toString()}
            />
            <Setting
              label="Encryption"
              hint="How the connection to the server is protected."
              value={settings.secure ? "TLS from the start" : "STARTTLS, if the server offers it"}
            />
            <Setting
              label="Sign-in method"
              hint="How the username and password are sent."
              value={settings.method}
            />
            <Setting
              label="Username"
              hint="The account that sends the email."
              value={settings.user}
            />
            <Setting
              label="Password"
              hint="Kept as a secret in Nhost and never shown here."
              value={settings.passwordSet ? "Set" : ""}
            />
            <Setting
              label="Sender"
              hint="The name and address people see the email come from."
              value={settings.sender}
            />
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="test-heading" className="space-y-3">
        <div>
          <h2 id="test-heading" className="text-lg font-semibold">
            Test connection
          </h2>
          <p className="text-muted-foreground text-sm">
            Connects to the server above and sends a short test email.
          </p>
        </div>
        <Card>
          <CardContent className="p-0">
            <TestEmailForm defaultTo={user.email} disabled={!settings.configured} />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

/** Plain text rather than an input, so nobody tries to edit it. */
function Setting({ label, hint, value }: { label: string; hint: string; value?: string }) {
  return (
    <SettingsRow label={label} hint={hint}>
      {({ id, "aria-describedby": describedBy }) => (
        <output id={id} aria-describedby={describedBy} className="block break-words text-sm">
          {value || <span className="text-muted-foreground">Not set</span>}
        </output>
      )}
    </SettingsRow>
  )
}
