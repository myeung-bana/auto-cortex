"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { FileScan, PencilLine, ScanLine } from "lucide-react"
import { Button, Card, CardContent, cn } from "@autocore/ui"
import { DocumentScanner } from "@/components/listings/document-scanner"
import { ListingForm, type ListingFormOptions } from "@/components/listings/listing-form"
import { createListingAction } from "@/lib/actions/listings"
import { ROUTES } from "@/lib/constants/routes"
import type { DocumentScan, ScanStatus } from "@/lib/data/types"
import type { BusinessNature } from "@autocore/utils"

interface AddListingProps {
  nature: BusinessNature
  options: ListingFormOptions
  mediaLibrary: boolean
  /** null: scanning is switched off, or the Backend does not know it. Then there is nothing to choose. */
  scanning: ScanStatus | null
  isOwner: boolean
}

type Step = "choose" | "scan" | "form"

/** Two ways to start a listing. Both end in the same form, which is kept while switching. */
export function AddListing({ nature, options, mediaLibrary, scanning, isOwner }: AddListingProps) {
  const [step, setStep] = useState<Step>(scanning ? "choose" : "form")
  const [scan, setScan] = useState<DocumentScan | null>(null)
  const top = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  // The new step replaces the page's content, so start reading at its top.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView({ block: "start" })
  }, [step])

  const blocked = scanning && whyBlocked(scanning, isOwner)

  return (
    <div ref={top} tabIndex={-1} className="scroll-mt-20 space-y-6 focus:outline-none">
      {step === "choose" && (
        <div className="grid max-w-4xl gap-4 sm:grid-cols-2">
          <Choice
            icon={PencilLine}
            title="Manual Upload"
            description="Start with an empty form and type everything."
            onChoose={() => setStep("form")}
          />
          <Choice
            icon={FileScan}
            title="Upload Document"
            description="Take a photo or choose a PDF of the registration document. It fills in the form for you to check, and saves as a draft."
            onChoose={() => setStep("scan")}
            blocked={blocked}
          />
        </div>
      )}

      {step === "scan" && (
        <div className="max-w-4xl">
          <DocumentScanner
            onRead={(result) => {
              setScan(result)
              setStep("form")
            }}
            onManual={() => setStep("form")}
          />
        </div>
      )}

      {/* Hidden, not removed, so nothing typed is lost while a document is read. */}
      {(step === "form" || scanning) && (
        <div hidden={step !== "form"} className="space-y-6">
          {scan && (
            <div role="status" className="border-primary space-y-1 rounded-lg border p-4 text-sm">
              <p className="font-medium">Check the values against the document</p>
              <p className="text-muted-foreground">
                Each field shows what the document said. Anything you typed yourself was kept. Still
                to add: mileage, transmission, interior colour, doors, features, price and photos.
              </p>
            </div>
          )}
          {scanning && !blocked && (
            <Button type="button" variant="outline" onClick={() => setStep("scan")}>
              <ScanLine className="h-4 w-4" />
              {scan ? "Scan again" : "Scan a document"}
            </Button>
          )}
          <ListingForm
            nature={nature}
            options={options}
            mediaLibrary={mediaLibrary}
            scan={scan}
            onSubmit={createListingAction}
            submitLabel={scan ? "Save draft" : "Create listing"}
          />
        </div>
      )}
    </div>
  )
}

function whyBlocked({ ready, reason, scansLeft }: ScanStatus, isOwner: boolean): React.ReactNode | null {
  if (ready) {
    return scansLeft > 0
      ? null
      : "Your business has used all its scans for the last 24 hours. Try again later."
  }
  if (reason === "not-set-up" || reason === "no-model") {
    return "Document scanning is not set up for this system yet."
  }
  const what =
    reason === "no-key"
      ? "Scanning needs an OpenRouter key."
      : reason === "key-refused"
        ? "OpenRouter refused the saved key."
        : "The saved OpenRouter key can no longer be used."
  if (!isOwner) return `${what} Ask your Business Owner to ${reason === "no-key" ? "add" : "replace"} it in Settings.`
  return (
    <>
      {what}{" "}
      <Link href={ROUTES.settingsAi} className="text-primary-text underline underline-offset-4">
        {reason === "no-key" ? "Add your key" : "Replace the key"}
      </Link>
    </>
  )
}

function Choice({
  icon: Icon,
  title,
  description,
  onChoose,
  blocked,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  onChoose: () => void
  blocked?: React.ReactNode
}) {
  return (
    <Card className={cn(blocked && "bg-muted")}>
      <CardContent className="flex h-full flex-col items-start gap-3 p-6">
        <Icon className={cn("h-6 w-6", blocked ? "text-muted-foreground" : "text-primary-text")} />
        <div className="flex-1 space-y-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
        {blocked && <p className="text-sm">{blocked}</p>}
        <Button type="button" disabled={Boolean(blocked)} onClick={onChoose}>
          {title}
        </Button>
      </CardContent>
    </Card>
  )
}
