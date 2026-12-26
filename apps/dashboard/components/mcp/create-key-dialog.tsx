"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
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
} from "@autocore/ui"
import { createMcpKeyAction } from "@/lib/actions/mcp"
import type { NewMcpKey } from "@/lib/data/types"

const ACCESS = [
  {
    value: "read",
    label: "Read only",
    description: "Look up listings and clients. Can't change anything.",
  },
  {
    value: "edit",
    label: "Read and edit",
    description:
      "Also add, change, publish and archive listings and clients, and add photos. New listings start as drafts. Can't delete anything or change settings or users.",
  },
]

export function CreateKeyDialog({ onCreated }: { onCreated: (key: NewMcpKey) => void }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const result = await createMcpKeyAction(
      String(form.get("name") ?? ""),
      form.get("access") === "edit"
    )
    setPending(false)
    if ("error" in result) {
      setError(result.error)
      return
    }
    setOpen(false)
    onCreated(result.created)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setError(null)
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Create key
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create key</DialogTitle>
          <DialogDescription>
            Anyone with the key gets the access you choose here. Use a separate key for each
            computer, so you can remove one without affecting the others.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={create} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="key-name">Name</Label>
            <Input
              id="key-name"
              name="name"
              placeholder="Office laptop"
              maxLength={100}
              autoComplete="off"
              required
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Access</legend>
            {ACCESS.map(({ value, label, description }) => (
              <label
                key={value}
                className="has-[:checked]:border-primary has-[:focus-visible]:ring-ring flex cursor-pointer gap-3 rounded-lg border p-3 text-sm has-[:focus-visible]:ring-2"
              >
                <input
                  type="radio"
                  name="access"
                  value={value}
                  defaultChecked={value === "read"}
                  className="accent-primary mt-0.5 h-4 w-4 shrink-0"
                />
                <span className="space-y-0.5">
                  <span className="block font-medium">{label}</span>
                  <span className="text-muted-foreground block">{description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Creating…" : "Create key"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
