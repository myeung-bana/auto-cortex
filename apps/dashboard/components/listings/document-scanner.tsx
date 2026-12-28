"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Crop, Eraser, FileUp, RotateCcw, ScanLine, Undo2 } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, cn } from "@autocore/ui"
import { scanDocumentAction } from "@/lib/actions/documents"
import type { DocumentScan } from "@/lib/data/types"
import {
  applyEdits,
  DOCUMENT_ACCEPT,
  exportDocument,
  openDocument,
  type Area,
  type Edit,
} from "@/lib/listings/document-image"

/** Smaller drags are taps or slips, not a choice. In pixels of the image. */
const MIN_SIDE = 12

const TOOLS = [
  { type: "cover", label: "Cover", hint: "Drag over the owner's details to black them out.", icon: Eraser },
  { type: "crop", label: "Crop", hint: "Drag around the part to keep.", icon: Crop },
] as const

interface DocumentScannerProps {
  onRead: (scan: DocumentScan) => void
  onManual: () => void
}

/** Choose, cover and read a registration document. The image lives only here and is gone afterwards. */
export function DocumentScanner({ onRead, onManual }: DocumentScannerProps) {
  const [original, setOriginal] = useState<HTMLCanvasElement | null>(null)
  const [edits, setEdits] = useState<Edit[]>([])
  const [tool, setTool] = useState<Edit["type"]>("cover")
  const [covered, setCovered] = useState(false)
  const [busy, setBusy] = useState<"opening" | "reading" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  /** False once this screen is left, so a late answer does not change the form. */
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])

  const image = useMemo(() => original && applyEdits(original, edits), [original, edits])

  function change(next: Edit[]) {
    setEdits(next)
    // What was confirmed is no longer what would be sent.
    setCovered(false)
    setError(null)
  }

  async function open(file: File | undefined) {
    if (!file) return
    setBusy("opening")
    setError(null)
    try {
      const opened = await openDocument(file)
      if (!active.current) return
      setOriginal(opened)
      change([])
    } catch (reason) {
      if (active.current) setError((reason as Error).message)
    } finally {
      if (active.current) setBusy(null)
    }
  }

  async function read() {
    if (!image) return
    setBusy("reading")
    setError(null)
    try {
      const form = new FormData()
      form.append("image", await exportDocument(image), "document.jpg")
      const result = await scanDocumentAction(form)
      if (!active.current) return
      if (result.data) onRead(result.data)
      else setError(result.error)
    } catch (reason) {
      const message = (reason as Error).message
      if (active.current) {
        setError(
          message.startsWith("This image is too large")
            ? message
            : "The document could not be read. Try again, or carry on by hand."
        )
      }
    } finally {
      if (active.current) setBusy(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Upload document</CardTitle>
        <p className="text-muted-foreground text-sm">
          A photo or PDF of the Hong Kong Vehicle Registration Document. Only the first page of a
          PDF is used.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={input}
          type="file"
          accept={DOCUMENT_ACCEPT}
          className="sr-only"
          aria-label="Registration document"
          tabIndex={-1}
          onChange={(event) => {
            void open(event.target.files?.[0])
            // Choosing the same file again should open it again.
            event.target.value = ""
          }}
        />

        {!image && (
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              if (!busy) void open(event.dataTransfer.files[0])
            }}
            className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center"
          >
            <FileUp className="text-muted-foreground h-8 w-8" />
            <Button type="button" disabled={busy !== null} onClick={() => input.current?.click()}>
              {busy === "opening" ? "Opening..." : "Choose a photo or PDF"}
            </Button>
            <p className="text-muted-foreground text-sm">
              It opens on this device first, so you can hide the owner&apos;s details before anything
              is sent.
            </p>
          </div>
        )}

        {image && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label="Editing tool" className="flex gap-2">
                {TOOLS.map(({ type, label, icon: Icon }) => (
                  <Button
                    key={type}
                    type="button"
                    size="sm"
                    variant={tool === type ? "default" : "outline"}
                    aria-pressed={tool === type}
                    disabled={busy !== null}
                    onClick={() => setTool(type)}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Button>
                ))}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={edits.length === 0 || busy !== null}
                onClick={() => change(edits.slice(0, -1))}
              >
                <Undo2 className="h-4 w-4" />
                Undo
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy !== null}
                onClick={() => input.current?.click()}
              >
                <RotateCcw className="h-4 w-4" />
                Choose another
              </Button>
              <p className="text-muted-foreground text-sm">
                {TOOLS.find((item) => item.type === tool)!.hint}
              </p>
            </div>
            <DocumentCanvas
              image={image}
              disabled={busy !== null}
              onDraw={(area) => change([...edits, { type: tool, area }])}
            />
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="accent-primary mt-0.5 h-4 w-4 shrink-0"
                checked={covered}
                disabled={busy !== null}
                onChange={(event) => setCovered(event.target.checked)}
              />
              The owner&apos;s name, address, identity number and signature are covered or cropped
              out.
            </label>
            <p className="text-muted-foreground text-sm">
              The image is sent to OpenRouter and on to an AI provider, which may be outside Hong
              Kong. Only providers that do not keep it are used, and it is not saved here.
            </p>
          </>
        )}

        <div role="status" className="text-sm">
          {error && <p className="text-destructive">{error}</p>}
          {busy === "reading" && (
            <p className="text-muted-foreground">Reading the document. This can take up to a minute.</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {image && (
            <Button type="button" disabled={!covered || busy !== null} onClick={read}>
              <ScanLine className="h-4 w-4" />
              {busy === "reading" ? "Reading..." : "Read document"}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onManual}>
            Carry on by hand
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function DocumentCanvas({
  image,
  disabled,
  onDraw,
}: {
  image: HTMLCanvasElement
  disabled: boolean
  onDraw: (area: Area) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)
  const [drawn, setDrawn] = useState<Area | null>(null)

  useEffect(() => {
    const view = canvas.current
    if (!view) return
    view.width = image.width
    view.height = image.height
    view.getContext("2d")?.drawImage(image, 0, 0)
  }, [image])

  /** Where the pointer is on the image, never outside it. */
  function point(event: React.PointerEvent) {
    const box = canvas.current!.getBoundingClientRect()
    const along = (at: number, from: number, length: number, pixels: number) =>
      Math.min(pixels, Math.max(0, ((at - from) / length) * pixels))
    return {
      x: along(event.clientX, box.left, box.width, image.width),
      y: along(event.clientY, box.top, box.height, image.height),
    }
  }

  function areaTo(event: React.PointerEvent): Area | null {
    if (!start) return null
    const end = point(event)
    return {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x),
      height: Math.abs(end.y - start.y),
    }
  }

  const share = (value: number, of: number) => `${(value / of) * 100}%`

  return (
    <div className="bg-muted flex justify-center overflow-hidden rounded-lg border p-2">
      <div
        className={cn("relative touch-none select-none", disabled ? "opacity-60" : "cursor-crosshair")}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          setStart(point(event))
        }}
        onPointerMove={(event) => setDrawn(areaTo(event))}
        onPointerUp={(event) => {
          const area = areaTo(event)
          setStart(null)
          setDrawn(null)
          if (area && area.width >= MIN_SIDE && area.height >= MIN_SIDE) onDraw(area)
        }}
        onPointerCancel={() => {
          setStart(null)
          setDrawn(null)
        }}
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label="The document, as it will be sent"
          className="block max-h-[70vh] max-w-full"
        />
        {drawn && (
          <div
            className="border-primary bg-primary/30 pointer-events-none absolute border-2"
            style={{
              left: share(drawn.x, image.width),
              top: share(drawn.y, image.height),
              width: share(drawn.width, image.width),
              height: share(drawn.height, image.height),
            }}
          />
        )}
      </div>
    </div>
  )
}
