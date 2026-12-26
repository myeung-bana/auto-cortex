"use client"

import { useState } from "react"
import { Button, Input, Label } from "@autocore/ui"
import { BUSINESS_NATURE_LABELS, type BusinessNature, type SpaceSettings } from "@autocore/utils"
import { toast } from "@/lib/toast"
import { seatPackageOptions } from "@/lib/master/seat-packages"
import type { ActionResult, OwnerCandidate } from "@/lib/master/types"
import { instance } from "@/lib/instance"

export interface SpaceFormValues {
  name: string
  nature: BusinessNature
  seatLimit: number
  ownerName: string
  ownerEmail: string
  /** Existing settings (edit). disabledModules is edited here; other keys are kept as they are. */
  settings?: SpaceSettings
}

interface SpaceFormProps {
  mode: "create" | "edit"
  defaultValues?: Partial<SpaceFormValues>
  owners?: OwnerCandidate[]
  ownersError?: string | null
  /** Modules that can be switched off for this space (edit only). */
  moduleOptions?: { id: string; label: string }[]
  onSubmit: (values: SpaceFormValues) => Promise<ActionResult>
}

const fieldClass = "border-input bg-background h-10 w-full rounded-md border px-3 text-sm"

function isRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  )
}

function ownerLabel(owner: OwnerCandidate) {
  const name = owner.displayName.trim() || owner.email
  const notes = [
    owner.emailVerified ? "" : "unverified",
    owner.unavailableReason ?? "",
  ].filter(Boolean)
  return notes.length > 0 ? `${name} (${owner.email}) — ${notes.join(", ")}` : `${name} (${owner.email})`
}

export function SpaceForm({
  mode,
  defaultValues,
  owners = [],
  ownersError = null,
  moduleOptions = [],
  onSubmit,
}: SpaceFormProps) {
  const [values, setValues] = useState<SpaceFormValues>({
    name: "",
    nature: instance.verticals[0],
    seatLimit: 5,
    ownerName: "",
    ownerEmail: "",
    ...defaultValues,
  })
  const [ownerId, setOwnerId] = useState("")
  const [disabledModules, setDisabledModules] = useState<string[]>(
    defaultValues?.settings?.disabledModules ?? []
  )
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const packages = seatPackageOptions(mode === "edit" ? defaultValues?.seatLimit : undefined)
  const selectedOwner = owners.find((owner) => owner.id === ownerId)
  const canChooseOwner = owners.some((owner) => owner.available)

  function set<K extends keyof SpaceFormValues>(key: K, value: SpaceFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function selectOwner(id: string) {
    const owner = owners.find((candidate) => candidate.id === id && candidate.available)
    setOwnerId(owner?.id ?? "")
    setValues((current) => ({
      ...current,
      ownerName: owner ? owner.displayName.trim() || owner.email.split("@")[0] : "",
      ownerEmail: owner?.email ?? "",
    }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    if (mode === "create") {
      if (!values.ownerEmail) {
        setError("Select an owner")
        setPending(false)
        return
      }
      if (!values.ownerName.trim()) {
        setError("Owner name is required")
        setPending(false)
        return
      }
    }
    try {
      const result = await onSubmit({
        ...values,
        seatLimit: Number(values.seatLimit),
        ownerName: values.ownerName.trim(),
        ownerEmail: values.ownerEmail.trim(),
        ...(mode === "edit" && { settings: { ...values.settings, disabledModules } }),
      })
      if (result?.error) {
        setError(result.error)
        toast.error(result.error)
        setPending(false)
      }
    } catch (err) {
      if (isRedirect(err)) {
        toast.success(mode === "create" ? "Business Space created" : "Business Space saved")
        throw err
      }
      setError("Failed to save Business Space")
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Space name *</Label>
        <Input
          id="name"
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nature">Business nature</Label>
          <select
            id="nature"
            className={fieldClass}
            value={values.nature}
            onChange={(event) => set("nature", event.target.value as BusinessNature)}
          >
            {(Object.entries(BUSINESS_NATURE_LABELS) as [BusinessNature, string][])
              .filter(([value]) => instance.verticals.includes(value) || value === values.nature)
              .map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="seatLimit">Seat package *</Label>
          <select
            id="seatLimit"
            className={fieldClass}
            value={values.seatLimit}
            onChange={(event) => set("seatLimit", Number(event.target.value))}
          >
            {packages.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mode === "create" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="owner">Owner *</Label>
            {ownersError ? (
              <p className="text-destructive text-sm">{ownersError}</p>
            ) : (
              <select
                id="owner"
                className={fieldClass}
                value={ownerId}
                onChange={(event) => selectOwner(event.target.value)}
                required
              >
                <option value="">Select a user</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id} disabled={!owner.available}>
                    {ownerLabel(owner)}
                  </option>
                ))}
              </select>
            )}
            {!ownersError && owners.length === 0 && (
              <p className="text-muted-foreground text-sm">
                No users found. Create a user in Nhost, then refresh this page.
              </p>
            )}
            {!ownersError && owners.length > 0 && !canChooseOwner && (
              <p className="text-muted-foreground text-sm">
                No users are free to own a new space. People already in a space stay listed so you
                can see them, and they cannot be selected.
              </p>
            )}
          </div>

          {selectedOwner && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ownerName">Owner name</Label>
                <Input
                  id="ownerName"
                  value={values.ownerName}
                  onChange={(event) => set("ownerName", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerEmail">Owner email</Label>
                <Input id="ownerEmail" type="email" value={values.ownerEmail} readOnly className="bg-muted" />
                {!selectedOwner.emailVerified && (
                  <p className="text-muted-foreground text-sm">
                    This account is not verified yet. They can sign in after they verify their email.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "edit" && moduleOptions.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Modules</legend>
          <p className="text-muted-foreground text-sm">
            Untick a module to hide it from this space. Its pages return 404 for the space&apos;s users.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {moduleOptions.map((option) => (
              <label key={option.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!disabledModules.includes(option.id)}
                  onChange={(event) =>
                    setDisabledModules((current) =>
                      event.target.checked
                        ? current.filter((id) => id !== option.id)
                        : [...current, option.id]
                    )
                  }
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button
        type="submit"
        disabled={pending || (mode === "create" && (Boolean(ownersError) || !canChooseOwner))}
      >
        {pending ? "Saving..." : mode === "create" ? "Create Business Space" : "Save changes"}
      </Button>
    </form>
  )
}
