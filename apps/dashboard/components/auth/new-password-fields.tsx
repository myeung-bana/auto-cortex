import { Input, Label } from "@autocore/ui"

/** New password and confirmation, with the limits Nhost Auth enforces. */
export function NewPasswordFields() {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          aria-describedby="password-hint"
          minLength={9}
          maxLength={50}
          required
        />
        <p id="password-hint" className="text-muted-foreground text-xs">
          At least 9 characters.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm">Confirm password</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={9}
          maxLength={50}
          required
        />
      </div>
    </>
  )
}
