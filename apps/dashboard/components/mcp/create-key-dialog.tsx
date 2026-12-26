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

export function CreateKeyDialog({ onCreated }: { onCreated: (key: NewMcpKey) => void }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name") ?? "")
    setPending(true)
    setError(null)
    const result = await createMcpKeyAction(name)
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
            Anyone with the key can read this Business Space&apos;s listings and clients. Use a
            separate key for each computer, so you can remove one without affecting the others.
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
