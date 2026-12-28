"use client"

import { useState, useTransition } from "react"
import { Button } from "@autocore/ui"
import { CircleAlert, CircleCheck, Trash2 } from "lucide-react"
import { ConfirmAction } from "@/components/actions/confirm-action"
import { removeAiKeyAction, testAiKeyAction } from "@/lib/actions/ai"
import { toast } from "@/lib/toast"

/** Test and remove, for a saved key. */
export function AiKeyTools({ canTest }: { canTest: boolean }) {
  const [result, setResult] = useState<{ ok: boolean; message: string }>()
  const [pending, startTransition] = useTransition()

  function test() {
    setResult(undefined)
    startTransition(async () => {
      try {
        setResult(await testAiKeyAction())
      } catch {
        setResult({ ok: false, message: "The key could not be tested. Try again." })
      }
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {canTest && (
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={test}>
            {pending ? "Testing..." : "Test key"}
          </Button>
        )}
        <ConfirmAction
          label="Remove key"
          description="Staff can no longer scan documents. Listings can still be added by hand."
          confirmLabel="Remove key"
          icon={<Trash2 className="h-4 w-4" />}
          showLabel
          onConfirm={async () => {
            const { error } = await removeAiKeyAction()
            if (error) return { error }
            toast.success("The key was removed")
          }}
        />
      </div>
      {canTest && (
        <p className="text-muted-foreground text-sm">
          A test sends a made-up picture to the scanning model. It costs a very small amount.
        </p>
      )}
      {/* Stays on the page, unlike a toast, so an error can be read while fixing it. */}
      <div role="status">
        {result && (
          <p className={`flex items-start gap-2 text-sm ${result.ok ? "" : "text-destructive"}`}>
            {result.ok ? (
              <CircleCheck className="text-primary-text mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="min-w-0 break-words">{result.message}</span>
          </p>
        )}
      </div>
    </div>
  )
}
