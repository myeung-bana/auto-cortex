"use client"

import { useState } from "react"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@autocore/ui"
import { UserPlus } from "lucide-react"
import { USER_ROLE_LABELS, type UserRole } from "@autocore/utils"
import { toast } from "@/lib/toast"
import { inviteUserAction } from "@/lib/actions/users"
import { isMockMode } from "@/lib/config"
import { isUnlimitedSeats } from "@/lib/master/seat-packages"

interface InviteUserDialogProps {
  seatsUsed: number
  seatLimit: number
}

const ROLES: { value: UserRole; hint: string }[] = [
  { value: "USER", hint: "Can work with clients, listings and media." },
  {
    value: "BUSINESS_OWNER",
    hint: "Can also invite users and change the settings of this Business Space.",
  },
]

export function InviteUserDialog({
  seatsUsed,
  seatLimit,
}: InviteUserDialogProps) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<UserRole>("USER")
  const atLimit = !isUnlimitedSeats(seatLimit) && seatsUsed >= seatLimit

  async function handleInvite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPending(true)
    setError(null)
    const email = String(form.get("email") ?? "").trim()
    const result = await inviteUserAction({
      email,
      role,
      displayName: String(form.get("displayName") ?? ""),
    })
    setPending(false)
    if (result.error) {
      setError(result.error)
      return
    }
    if (result.warning) {
      toast.warning(`${email} was added, but the invitation was not sent`, {
        description: `${result.warning} Use "Resend invitation" to try again.`,
      })
    } else if (isMockMode()) {
      toast.success(`${email} was added`, { description: "Demo mode does not send email." })
    } else {
      toast.success(`Invitation sent to ${email}`)
    }
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setError(null)
        setRole("USER")
      }}
    >
      <DialogTrigger asChild>
        <Button disabled={atLimit}>
          <UserPlus className="h-4 w-4" />
          Invite User
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>
            {atLimit
              ? "You've reached your seat limit. Contact your platform admin to upgrade."
              : "They get an email with a temporary password, and choose their own the first time they sign in."}
          </DialogDescription>
        </DialogHeader>
        {!atLimit && (
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="colleague@company.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Display name</Label>
              <Input
                id="name"
                name="displayName"
                placeholder="Jane Smith"
                minLength={2}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                <SelectTrigger id="role" aria-describedby="role-hint">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(({ value }) => (
                    <SelectItem key={value} value={value}>
                      {USER_ROLE_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p id="role-hint" className="text-muted-foreground text-xs">
                {ROLES.find(({ value }) => value === role)?.hint}
              </p>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Sending…" : "Send Invitation"}
            </Button>
            {isMockMode() && (
              <p className="text-muted-foreground text-center text-xs">
                Demo mode: no email is sent. Sign out to try their first sign-in.
              </p>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
