"use client"

import { useActionState } from "react"
import { Button } from "@autocore/ui"
import { NewPasswordFields } from "@/components/auth/new-password-fields"
import { setPasswordAction, type FormState } from "@/lib/actions/auth"

export function ResetPasswordForm({ ticket }: { ticket: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    setPasswordAction,
    {}
  )

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="ticket" value={state.ticket ?? ticket} />
      <NewPasswordFields />
      {state.error && <p className="text-destructive text-sm">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Set password and sign in"}
      </Button>
    </form>
  )
}
