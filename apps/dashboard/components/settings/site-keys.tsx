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
} from "@autocore/ui"
import { ConfirmAction } from "@/components/actions/confirm-action"
import { CopyBlock } from "@/components/mcp/copy-block"
import { removeSiteKeyAction } from "@/lib/actions/site-keys"
import type { NewSiteKey, SiteKey } from "@/lib/data/types"
import { toast } from "@/lib/toast"
import { CreateSiteKeyDialog } from "./create-site-key-dialog"
import { SpaceTime } from "./space-time"

export function SiteKeys({ keys, url }: { keys: SiteKey[]; url: string }) {
  /** Held on this page only. After a reload nobody can see it again. */
  const [fresh, setFresh] = useState<NewSiteKey | null>(null)

  async function remove(key: SiteKey) {
    const result = await removeSiteKeyAction(key.id)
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
            <CardTitle className="text-lg">Website keys</CardTitle>
            <CardDescription>
              A key lets your own website show this business&apos;s listings and send you enquiries.
              It can&apos;t change anything.
            </CardDescription>
          </div>
          <CreateSiteKeyDialog onCreated={setFresh} />
        </CardHeader>
        <CardContent className="space-y-6">
          {fresh && (
            <div role="status" className="border-primary space-y-3 rounded-lg border p-4">
              <div className="flex gap-3">
                <KeyRound className="text-primary-text mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Copy the key for {fresh.name} now</p>
                  <p className="text-muted-foreground">
                    It won&apos;t be shown again after you leave this page.
                  </p>
                </div>
              </div>
              <CopyBlock label="Website key" text={fresh.key} />
            </div>
          )}

          {keys.length === 0 ? (
            <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
              No keys yet. A website can&apos;t show your listings until you create one.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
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
                    <TableCell className="whitespace-nowrap font-mono text-xs">…{key.lastFour}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <SpaceTime value={key.createdAt} /> by {key.createdBy ?? "a removed user"}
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
                        description={`A website that uses ${key.name} can no longer load your listings. This can't be undone.`}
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
          <CardTitle className="text-lg">Connect your website</CardTitle>
          <CardDescription>For the person who looks after your website.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Create a key above and copy it.</li>
            <li>
              Save it in the website&apos;s server settings as <code>AUTO_CORTEX_SITE_KEY</code>.
              Never put it in the website&apos;s pages.
            </li>
            <li>Restart or redeploy the website.</li>
          </ol>
          <CopyBlock label="Server address" text={url} />
          <p className="text-muted-foreground text-xs">
            The website shows listings that are Available or Reserved. Drafts, sold and archived
            listings stay hidden, and so do chassis numbers, clients and custom fields.
          </p>
        </CardContent>
      </Card>
    </>
  )
}
