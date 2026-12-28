"use client"

import { useState, useTransition } from "react"
import { Button, Input } from "@autocore/ui"
import { SettingsRow } from "@/components/settings/settings-row"
import { saveAiKeyAction } from "@/lib/actions/ai"
import { toast } from "@/lib/toast"

export function AiKeyForm({ replacing }: { replacing: boolean }) {
  const [key, setKey] = useState("")
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  function save(event: React.FormEvent) {
    event.preventDefault()
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await saveAiKeyAction(key)
        if (result.error) {
          setError(result.error)
          return
        }
        // Not kept in the page once it is saved.
        setKey("")
        toast.success(replacing ? "The key was replaced" : "The key was saved")
      } catch {
        setError("The key could not be saved. Try again.")
      }
    })
  }

  return (
    <form onSubmit={save}>
      <SettingsRow
        label={replacing ? "Replace key" : "Add key"}
        hint={
          replacing
            ? "If OpenRouter refuses the new key, the saved one stays in use."
            : "Create one at openrouter.ai, under Keys. It starts with sk-or-."
        }
        error={error}
      >
        {(props) => (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              {...props}
              type="password"
              required
              maxLength={200}
              value={key}
              onChange={(event) => {
                setKey(event.target.value)
                setError(undefined)
              }}
              // Browsers ignore "off" on password fields and would offer the sign-in password.
              autoComplete="new-password"
              spellCheck={false}
            />
            <Button type="submit" className="shrink-0" disabled={pending || !key.trim()}>
              {pending ? "Checking..." : replacing ? "Replace key" : "Save key"}
            </Button>
          </div>
        )}
      </SettingsRow>
    </form>
  )
}
