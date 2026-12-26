"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@autocore/ui"
import { toast } from "@/lib/toast"

/** Text to paste elsewhere, with a copy button. */
export function CopyBlock({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2_000)
    } catch {
      toast.error("Copying is blocked by your browser. Select the text and copy it.")
    }
  }

  return (
    <div className="bg-muted/50 overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between gap-3 border-b py-1 pl-4 pr-1">
        <span className="text-muted-foreground truncate text-xs">{label}</span>
        <Button type="button" variant="ghost" size="sm" onClick={copy} aria-label={`Copy ${label}`}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
        <code>{text}</code>
      </pre>
    </div>
  )
}
