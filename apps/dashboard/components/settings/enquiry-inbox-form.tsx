"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@autocore/ui"
import { SettingsRow } from "@/components/settings/settings-row"
import { saveEnquiryInboxAction } from "@/lib/actions/settings"
import { ROUTES } from "@/lib/constants/routes"
import { toast } from "@/lib/toast"

interface EnquiryInboxFormProps {
  saved: string
  /** An example address for the placeholder. */
  suggestion: string
  /** The install has no email server, so nothing can be sent yet. */
  emailServerMissing: boolean
}

export function EnquiryInboxForm({ saved, suggestion, emailServerMissing }: EnquiryInboxFormProps) {
  const [email, setEmail] = useState(saved)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const value = email.trim()

  function save(event: React.FormEvent) {
    event.preventDefault()
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await saveEnquiryInboxAction(value)
        if (result.error) {
          setError(result.error)
          return
        }
        setEmail(value)
        toast.success(value ? `Enquiries now go to ${value}` : "Website enquiries are switched off")
      } catch {
        setError("The inbox could not be saved. Try again.")
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Enquiries</CardTitle>
        <CardDescription>
          Messages from the forms on your website are emailed to you. They aren&apos;t saved here.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <form onSubmit={save} noValidate>
          <SettingsRow
            label="Enquiries inbox"
            hint="One address. Leave it blank to stop your website's forms from sending."
            error={error}
          >
            {(props) => (
              <>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    {...props}
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      setError(undefined)
                    }}
                    placeholder={`e.g. ${suggestion}`}
                    autoComplete="email"
                  />
                  <Button type="submit" className="shrink-0" disabled={pending || value === saved}>
                    {pending ? "Saving..." : "Save inbox"}
                  </Button>
                </div>
                {emailServerMissing ? (
                  <p className="text-destructive text-sm">
                    The email server is not set up, so enquiries can&apos;t be sent. See{" "}
                    <Link href={ROUTES.settingsEmail} className="underline">
                      Email Servers
                    </Link>
                    .
                  </p>
                ) : (
                  !saved && (
                    <p className="text-muted-foreground text-sm">
                      No inbox yet. Your website&apos;s forms can&apos;t send until you add one.
                    </p>
                  )
                )}
              </>
            )}
          </SettingsRow>
        </form>
      </CardContent>
    </Card>
  )
}
