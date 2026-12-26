"use client"

import { useTransition } from "react"
import { Send } from "lucide-react"
import { Button } from "@autocore/ui"
import { resendInviteAction } from "@/lib/actions/users"
import { toast } from "@/lib/toast"

export function ResendInviteButton({ userId, email }: { userId: string; email: string }) {
  const [pending, startTransition] = useTransition()

  function resend() {
    startTransition(async () => {
      const result = await resendInviteAction(userId)
      if (result.error) toast.error(result.error)
      else if (result.warning) {
        toast.warning("The invitation was not sent", { description: result.warning })
      } else {
        toast.success(`Invitation sent to ${email}`, {
          description: "The previous temporary password no longer works.",
        })
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={resend}
      aria-label={`Resend invitation to ${email}`}
    >
      <Send className="h-4 w-4" />
      {pending ? "Sending…" : "Resend invitation"}
    </Button>
  )
}
