"use client"

import { useActionState } from "react"
import { Button } from "@autocore/ui"
import { NewPasswordFields } from "@/components/auth/new-password-fields"
import { setFirstPasswordAction, type FormState } from "@/lib/actions/auth"

export function FirstPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(setFirstPasswordAction, {})

  return (
    <form action={action} className="space-y-4">
      <NewPasswordFields />
      {state.error && (
        <p role="alert" className="text-destructive text-sm">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Save and continue"}
      </Button>
    </form>
  )
}
