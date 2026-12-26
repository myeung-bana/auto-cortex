"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Button,
  Input,
  Label,
  Textarea,
} from "@autocore/ui"
import {
  CreateClientSchema,
  type CreateClientInput,
} from "@autocore/utils"
import { ChangedNotice } from "@/components/actions/changed-notice"
import { isRedirect } from "@/lib/is-redirect"
import type { SaveResult } from "@/lib/save-result"
import { toast } from "@/lib/toast"
import { useLeaveWarning } from "@/lib/use-leave-warning"
import { useRecordVersion } from "@/lib/use-record-version"

interface ClientFormProps {
  defaultValues?: Partial<CreateClientInput>
  /** The version the values come from, when editing. */
  updatedAt?: string
  /** Returns why the client was not saved. A redirect ends the form. */
  onSubmit: (values: CreateClientInput, expectedUpdatedAt?: string) => Promise<SaveResult | void>
  submitLabel?: string
}

export function ClientForm({
  defaultValues,
  updatedAt,
  onSubmit,
  submitLabel = "Save Client",
}: ClientFormProps) {
  const form = useForm<CreateClientInput>({
    resolver: zodResolver(CreateClientSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      notes: "",
      ...defaultValues,
    },
  })

  const { register, handleSubmit: rhfHandleSubmit, formState } = form
  const { dirtyFields, isDirty, isSubmitting } = formState
  const record = useRecordVersion(updatedAt)
  useLeaveWarning(isDirty && !isSubmitting)

  async function save(values: CreateClientInput, expected?: string) {
    try {
      const result = await onSubmit(values, expected)
      if (result?.changed) record.refuse()
      else if (result?.error) toast.error(result.error)
    } catch (error) {
      if (isRedirect(error)) throw error
      toast.error("The client could not be saved")
    }
  }

  /** Keeps what the other person changed, except in the fields changed here. */
  function saveOverLatest(values: CreateClientInput) {
    const mine = Object.fromEntries(
      Object.entries(values).filter(([name]) => name in dirtyFields)
    ) as CreateClientInput
    return save(mine)
  }

  return (
    <form
      onSubmit={rhfHandleSubmit((values) => save(values, record.version))}
      className="space-y-4"
    >
      {record.changed && !isSubmitting && (
        <ChangedNotice
          record="client"
          canOverwrite={isDirty}
          pending={isSubmitting}
          onOverwrite={rhfHandleSubmit(saveOverLatest)}
        />
      )}
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name *</Label>
        <Input
          id="fullName"
          placeholder="John Doe"
          {...register("fullName")}
        />
        {formState.errors.fullName && (
          <p className="text-destructive text-sm">
            {formState.errors.fullName.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="john@example.com"
            {...register("email")}
          />
          {formState.errors.email && (
            <p className="text-destructive text-sm">
              {formState.errors.email.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            placeholder="+1 555-0100"
            {...register("phone")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          placeholder="123 Main St, City"
          {...register("address")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="Internal notes about this client..."
          rows={4}
          {...register("notes")}
        />
      </div>

      <Button type="submit" disabled={isSubmitting || record.changed}>
        {isSubmitting ? "Saving..." : submitLabel}
      </Button>
    </form>
  )
}
