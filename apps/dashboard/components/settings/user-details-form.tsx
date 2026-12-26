"use client"

import { useState } from "react"
import {
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@autocore/ui"
import { USER_ROLE_LABELS, type UserDetail, type UserRole } from "@autocore/utils"
import { SettingsRow } from "@/components/settings/settings-row"
import { updateUserAction } from "@/lib/actions/users"
import { toast } from "@/lib/toast"
import { USER_ROLES } from "@/lib/users"
import { useLeaveWarning } from "@/lib/use-leave-warning"

export function UserDetailsForm({ user, isSelf }: { user: UserDetail; isSelf: boolean }) {
  const [displayName, setDisplayName] = useState(user.displayName)
  const [role, setRole] = useState<UserRole>(user.role)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  const roleChanged = role !== user.role
  const dirty = roleChanged || displayName.trim() !== user.displayName
  useLeaveWarning(dirty && !pending)

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (displayName.trim().length < 2) {
      setError("Enter at least 2 characters")
      return
    }
    setError(undefined)
    setPending(true)
    const result = await updateUserAction(user.id, { displayName: displayName.trim(), role })
    setPending(false)
    if (result.error) toast.error(result.error)
    else toast.success("User details saved")
  }

  return (
    <form onSubmit={save}>
      <Card>
        <CardContent className="divide-y p-0">
          <SettingsRow label="Display name" hint="Shown to your team." error={error}>
            {(props) => (
              <Input
                {...props}
                value={displayName}
                maxLength={200}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            )}
          </SettingsRow>
          <SettingsRow
            label="Email address"
            hint="Used to sign in, so it can't be changed. To use another address, invite it as a new user."
          >
            {(props) => <Input {...props} value={user.email} readOnly className="bg-muted" />}
          </SettingsRow>
          <SettingsRow
            label="Role"
            hint={
              isSelf
                ? "You can't change your own role. Another Business Owner can."
                : (USER_ROLES.find(({ value }) => value === role)?.hint ?? "")
            }
          >
            {(props) => (
              <>
                <Select
                  value={role}
                  onValueChange={(value) => setRole(value as UserRole)}
                  disabled={isSelf}
                >
                  <SelectTrigger {...props}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map(({ value }) => (
                      <SelectItem key={value} value={value}>
                        {USER_ROLE_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {roleChanged && user.isActive && user.inviteStatus === "ACTIVE" && (
                  <p className="text-muted-foreground text-sm">
                    They will be signed out and get the new role when they sign in again.
                  </p>
                )}
              </>
            )}
          </SettingsRow>
          <div className="flex justify-end p-6">
            <Button type="submit" disabled={!dirty || pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
