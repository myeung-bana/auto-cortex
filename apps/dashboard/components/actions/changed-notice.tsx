"use client"

import { TriangleAlert } from "lucide-react"
import { Button } from "@autocore/ui"

/** Shown in a form when the record was changed elsewhere after the form was opened. */
export function ChangedNotice({
  record,
  canOverwrite,
  pending,
  onOverwrite,
}: {
  record: string
  /** False while this form has no changes of its own. */
  canOverwrite: boolean
  pending: boolean
  onOverwrite: () => void
}) {
  return (
    <div role="alert" className="bg-card space-y-3 rounded-lg border border-amber-500 p-4 text-sm">
      <div className="flex gap-3">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-medium">Someone else changed this {record} after you opened it</p>
          <p className="text-muted-foreground">
            {canOverwrite
              ? "Load the latest version and lose your changes, or save only the fields you changed on top of it."
              : "Load the latest version before you edit."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pl-7">
        {/* A real reload: the browser asks first when the form has unsaved changes. */}
        <Button type="button" size="sm" disabled={pending} onClick={() => window.location.reload()}>
          Load latest
        </Button>
        {canOverwrite && (
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={onOverwrite}>
            Save my changes
          </Button>
        )}
      </div>
    </div>
  )
}
