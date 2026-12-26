"use client"

import { useState } from "react"
import { KeyRound, Trash2 } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@autocore/ui"
import { ConfirmAction } from "@/components/actions/confirm-action"
import { SpaceTime } from "@/components/settings/space-time"
import { removeMcpKeyAction } from "@/lib/actions/mcp"
import type { McpKey, NewMcpKey } from "@/lib/data/types"
import { claudeCodeCommand, connectionName, desktopConfig } from "@/lib/mcp/config"
import { toast } from "@/lib/toast"
import { CopyBlock } from "./copy-block"
import { CreateKeyDialog } from "./create-key-dialog"

const APPS = [
  { id: "desktop", label: "Claude Desktop" },
  { id: "code", label: "Claude Code" },
  { id: "web", label: "Claude on the web" },
] as const
type AppId = (typeof APPS)[number]["id"]

const PLACEHOLDER = "YOUR_KEY"

export function McpSetup({
  keys,
  url,
  spaceName,
}: {
  keys: McpKey[]
  url: string
  spaceName: string
}) {
  const [app, setApp] = useState<AppId>("desktop")
  /** Held on this page only. After a reload nobody can see it again. */
  const [fresh, setFresh] = useState<NewMcpKey | null>(null)
  const connection = {
    name: connectionName(spaceName),
    url,
    key: fresh?.key ?? PLACEHOLDER,
  }

  async function remove(key: McpKey) {
    const result = await removeMcpKeyAction(key.id)
    if (result.error) {
      toast.error(result.error)
      return
    }
    if (fresh?.id === key.id) setFresh(null)
    toast.success(`${key.name} was removed`)
  }

  return (
    <>
      <Card>
        <CardHeader className="flex-row flex-wrap items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle className="text-lg">Keys</CardTitle>
            <CardDescription>
              A key lets Claude into this Business Space. Remove it to disconnect Claude at once.
            </CardDescription>
          </div>
          <CreateKeyDialog onCreated={setFresh} />
        </CardHeader>
        <CardContent className="space-y-6">
          {fresh && (
            <div role="status" className="border-primary space-y-3 rounded-lg border p-4">
              <div className="flex gap-3">
                <KeyRound className="text-primary-text mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Copy the key for {fresh.name} now</p>
                  <p className="text-muted-foreground">
                    It won&apos;t be shown again after you leave this page. It is already filled in
                    below.
                  </p>
                </div>
              </div>
              <CopyBlock label="Key" text={fresh.key} />
            </div>
          )}

          {keys.length === 0 ? (
            <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
              No keys yet. Claude can&apos;t see anything until you create one.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead>Key</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Last used</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className="font-medium">{key.name}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {key.canEdit ? "Read and edit" : "Read only"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs">…{key.lastFour}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <SpaceTime value={key.createdAt} /> by {key.createdBy}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {key.lastUsedAt ? (
                        <SpaceTime value={key.lastUsedAt} format="relative" />
                      ) : (
                        "Never"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <ConfirmAction
                        label={`Remove ${key.name}`}
                        description={`Claude can no longer connect with ${key.name}. This can't be undone.`}
                        confirmLabel="Remove key"
                        icon={<Trash2 className="h-4 w-4" />}
                        onConfirm={() => remove(key)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Connect Claude</CardTitle>
          <CardDescription>
            {fresh
              ? `Ready to copy, with the key for ${fresh.name} filled in.`
              : `Create a key to fill it in here, or replace ${PLACEHOLDER} with one you saved.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div role="group" aria-label="Claude app" className="flex flex-wrap gap-2">
            {APPS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={app === id}
                onClick={() => setApp(id)}
                className={cn(
                  "focus-visible:ring-ring rounded-md border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2",
                  app === id ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {app === "desktop" && (
            <>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                <li>
                  Install{" "}
                  <a
                    href="https://nodejs.org"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary-text underline underline-offset-4"
                  >
                    Node.js
                  </a>{" "}
                  if this computer doesn&apos;t have it.
                </li>
                <li>
                  In Claude Desktop, open Settings → Developer → Edit Config. This opens the folder
                  with <code>claude_desktop_config.json</code>.
                </li>
                <li>
                  Paste this into the file. If it already has <code>mcpServers</code>, add only the{" "}
                  <code>{connection.name}</code> part to it.
                </li>
                <li>Save the file, then quit and reopen Claude Desktop.</li>
              </ol>
              <CopyBlock label="claude_desktop_config.json" text={desktopConfig(connection)} />
            </>
          )}
          {app === "code" && (
            <>
              <p className="text-sm">Run this in a terminal, in the project where you use it.</p>
              <CopyBlock label="Terminal command" text={claudeCodeCommand(connection)} />
            </>
          )}
          {app === "web" && (
            <>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                <li>In Claude, open Settings → Connectors and add a custom connector.</li>
                <li>Paste the server address.</li>
                <li>
                  Choose API key as the sign-in method, paste the key, and send it as{" "}
                  <code>Authorization: Bearer</code>.
                </li>
              </ol>
              <CopyBlock label="Server address" text={connection.url} />
              <CopyBlock label="API key" text={connection.key} />
            </>
          )}
          <p className="text-muted-foreground text-xs">
            Keep keys private, like a password. What Claude looks up is sent to Claude, client
            contact details included.
          </p>
        </CardContent>
      </Card>
    </>
  )
}
