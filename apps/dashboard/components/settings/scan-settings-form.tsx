"use client"

import { useState, useTransition } from "react"
import { Button, Input } from "@autocore/ui"
import { SettingsRow } from "@/components/settings/settings-row"
import { saveScanSettingsAction } from "@/lib/actions/ai"
import type { ScanSettings } from "@/lib/data/types"
import { toast } from "@/lib/toast"

export function ScanSettingsForm({ settings, used }: { settings: ScanSettings; used: number }) {
  const [enabled, setEnabled] = useState(settings.enabled)
  const [limit, setLimit] = useState(String(settings.dailyLimit))
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const changed = enabled !== settings.enabled || limit !== String(settings.dailyLimit)

  function save(event: React.FormEvent) {
    event.preventDefault()
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await saveScanSettingsAction({ enabled, dailyLimit: Number(limit) })
        if (result.error) setError(result.error)
        else toast.success("Settings saved")
      } catch {
        setError("The settings could not be saved. Try again.")
      }
    })
  }

  return (
    <form onSubmit={save} className="divide-y">
      <SettingsRow
        label="Document scanning"
        hint="When it is off, Add Listing opens the form straight away."
      >
        {({ id, "aria-describedby": describedBy }) => (
          <label className="flex items-center gap-3 text-sm">
            <input
              id={id}
              aria-describedby={describedBy}
              type="checkbox"
              className="accent-primary h-4 w-4"
              checked={enabled}
              onChange={(event) => setEnabled(event.target.checked)}
            />
            Staff can scan documents
          </label>
        )}
      </SettingsRow>
      <SettingsRow
        label="Daily limit"
        hint="Most scans your business can do in any 24 hours, from 1 to 1000."
        error={error}
      >
        {(props) => (
          <>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                {...props}
                type="number"
                min={1}
                max={1000}
                step={1}
                required
                value={limit}
                onChange={(event) => {
                  setLimit(event.target.value)
                  setError(undefined)
                }}
              />
              <Button type="submit" className="shrink-0" disabled={pending || !changed}>
                {pending ? "Saving..." : "Save changes"}
              </Button>
            </div>
            <p className="text-muted-foreground text-sm">
              {used} used in the last 24 hours.
            </p>
          </>
        )}
      </SettingsRow>
    </form>
  )
}
