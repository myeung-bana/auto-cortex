"use client"

import { useTransition } from "react"
import { Trash2, UserCheck, UserX } from "lucide-react"
import { Button, Card, CardContent } from "@autocore/ui"
import type { UserDetail } from "@autocore/utils"
import { ConfirmAction } from "@/components/actions/confirm-action"
import { ResendInviteButton } from "@/components/settings/resend-invite-button"
import { removeUserAction, setUserActiveAction } from "@/lib/actions/users"
import { toast } from "@/lib/toast"

/** Deactivate, reactivate and remove. Not shown for the signed-in user's own account. */
export function UserAccessCard({ user }: { user: UserDetail }) {
  const [pending, startTransition] = useTransition()
  const name = user.displayName
  const invited = (user.inviteStatus ?? "ACTIVE") !== "ACTIVE"

  async function setActive(isActive: boolean) {
    const { error } = await setUserActiveAction(user.id, isActive)
    if (error) toast.error(error)
    else toast.success(isActive ? `${name} can sign in again` : `${name} was deactivated`)
  }

  async function remove() {
    // On success the action goes back to the list and shows the message there.
    const { error } = await removeUserAction(user.id)
    if (error) toast.error(error)
  }

  return (
    <Card>
      <CardContent className="divide-y p-0">
        {invited && user.isActive && (
          <Row title="Invitation" text="Sends a new temporary password. The old one stops working.">
            <ResendInviteButton userId={user.id} email={user.email} />
          </Row>
        )}
        {!user.isActive && (
          <Row title="Reactivate" text="They can sign in again with their own password. This uses a seat.">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => startTransition(() => setActive(true))}
            >
              <UserCheck className="h-4 w-4" />
              {pending ? "Reactivating…" : "Reactivate"}
            </Button>
          </Row>
        )}
        {user.isActive && !invited && (
          <Row
            title="Deactivate"
            text="Signs them out and stops them signing in. Frees their seat, and you can undo it."
          >
            <ConfirmAction
              showLabel
              label="Deactivate"
              description={`${name} will be signed out and unable to sign in until you reactivate them.`}
              confirmLabel="Deactivate"
              icon={<UserX className="h-4 w-4" />}
              onConfirm={() => setActive(false)}
            />
          </Row>
        )}
        <Row
          title={invited ? "Cancel invitation" : "Remove"}
          text={
            invited
              ? "Deletes the account. The temporary password stops working."
              : "Deletes the account for good. Clients, listings and images they added stay."
          }
        >
          <ConfirmAction
            showLabel
            label={invited ? "Cancel invitation" : "Remove user"}
            description={`${name}'s account will be deleted. This cannot be undone.`}
            confirmLabel={invited ? "Cancel invitation" : "Remove user"}
            icon={<Trash2 className="h-4 w-4" />}
            onConfirm={remove}
          />
        </Row>
      </CardContent>
    </Card>
  )
}

function Row({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="space-y-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="text-muted-foreground text-sm">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
