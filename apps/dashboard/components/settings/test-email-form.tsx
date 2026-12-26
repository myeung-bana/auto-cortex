"use client"

import { useState, useTransition } from "react"
import { Button, Input } from "@autocore/ui"
import { CircleAlert, CircleCheck, Send } from "lucide-react"
import { SettingsRow } from "@/components/settings/settings-row"
import { sendTestEmailAction } from "@/lib/actions/settings"

interface TestEmailFormProps {
  defaultTo: string
  /** The server is not set up, so there is nothing to test. */
  disabled: boolean
}

export function TestEmailForm({ defaultTo, disabled }: TestEmailFormProps) {
  const [to, setTo] = useState(defaultTo)
  const [result, setResult] = useState<{ ok: boolean; message: string }>()
  const [pending, startTransition] = useTransition()

  function send(event: React.FormEvent) {
    event.preventDefault()
    setResult(undefined)
    startTransition(async () => {
      try {
        const { error } = await sendTestEmailAction(to)
        setResult(
          error
            ? { ok: false, message: error }
            : {
                ok: true,
                message: `The server accepted the email for ${to.trim()}. Check that inbox, and the spam folder.`,
              }
        )
      } catch {
        setResult({ ok: false, message: "The test email could not be sent. Try again." })
      }
    })
  }

  return (
    <form onSubmit={send}>
      <SettingsRow label="Recipient email" hint="Where to send the test email.">
        {(props) => (
          <>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                {...props}
                type="email"
                required
                value={to}
                onChange={(event) => {
                  setTo(event.target.value)
                  setResult(undefined)
                }}
                disabled={disabled}
                autoComplete="email"
              />
              <Button type="submit" className="shrink-0" disabled={disabled || pending}>
                <Send className="h-4 w-4" />
                {pending ? "Sending..." : "Send test email"}
              </Button>
            </div>
            {disabled && (
              <p className="text-muted-foreground text-sm">Set up the email server first.</p>
            )}
            {/* Stays on the page, unlike a toast, so an error can be read while fixing it. */}
            <div role="status">
              {result && (
                <p
                  className={`flex items-start gap-2 text-sm ${result.ok ? "" : "text-destructive"}`}
                >
                  {result.ok ? (
                    <CircleCheck className="text-primary-text mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span className="min-w-0 break-words">{result.message}</span>
                </p>
              )}
            </div>
          </>
        )}
      </SettingsRow>
    </form>
  )
}
