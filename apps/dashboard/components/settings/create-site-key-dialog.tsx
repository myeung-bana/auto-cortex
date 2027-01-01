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
import { createSiteKeyAction } from "@/lib/actions/site-keys"
import type { NewSiteKey } from "@/lib/data/types"

export function CreateSiteKeyDialog({ onCreated }: { onCreated: (key: NewSiteKey) => void }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const result = await createSiteKeyAction(String(form.get("name") ?? ""))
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
          <DialogTitle>Create website key</DialogTitle>
          <DialogDescription>
            Use a separate key for the live website and for testing, so you can replace one without
            affecting the other.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={create} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="site-key-name">Name</Label>
            <Input
              id="site-key-name"
              name="name"
              placeholder="Live website"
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
