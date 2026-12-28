import { MAX_DOCUMENT_BYTES } from "./document-limits"

/** Longest side kept: enough to read a chassis number on a whole page, small enough to upload. */
const MAX_SIDE = 2400
/** Larger files are refused before they are opened, so a phone does not run out of memory. */
const MAX_FILE_BYTES = 40 * 1024 * 1024
const PDF = "application/pdf"

export const DOCUMENT_ACCEPT = `image/jpeg,image/png,image/webp,${PDF}`

/** A rectangle in the pixels of the image it was drawn on. */
export interface Area {
  x: number
  y: number
  width: number
  height: number
}
export type Edit = { type: "cover" | "crop"; area: Area }

function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser cannot open the document")
  return { canvas, context }
}

/**
 * Opens a photo, or the first page of a PDF, in the browser. Nothing is uploaded.
 * Throws an Error with a message for the user.
 */
export async function openDocument(file: File): Promise<HTMLCanvasElement> {
  if (file.size > MAX_FILE_BYTES) throw new Error("Choose a file of 40 MB or smaller")
  if (file.type === PDF) return firstPage(file)
  if (!DOCUMENT_ACCEPT.split(",").includes(file.type)) {
    throw new Error("Use a JPEG, PNG or WebP photo, or a PDF")
  }
  // Applies the photo's rotation, so it is shown the way it was taken.
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error("This photo could not be read")
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const { canvas, context } = newCanvas(bitmap.width * scale, bitmap.height * scale)
    context.imageSmoothingQuality = "high"
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    bitmap.close()
  }
}

/** Decoders for the compressed scans that office scanners put in a PDF. */
const decoders: Record<string, URL> = {
  "jbig2.wasm": new URL("pdfjs-dist/wasm/jbig2.wasm", import.meta.url),
  "openjpeg.wasm": new URL("pdfjs-dist/wasm/openjpeg.wasm", import.meta.url),
}

class DecoderFactory {
  async fetch({ filename }: { filename: string }) {
    const url = Object.hasOwn(decoders, filename) ? decoders[filename] : undefined
    const response = url && (await fetch(url))
    if (!response?.ok) throw new Error(`${filename} is not available`)
    return new Uint8Array(await response.arrayBuffer())
  }
}

/** The PDF reader is large, so it is loaded only when someone picks a PDF. */
async function firstPage(file: File): Promise<HTMLCanvasElement> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() => {
    throw new Error("The PDF reader could not be loaded. Check your connection and try again.")
  })
  const port = new Worker(new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), {
    type: "module",
  })
  const worker = new pdfjs.PDFWorker({ port } as never)
  try {
    const loading = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      worker,
      BinaryDataFactory: DecoderFactory,
      useWorkerFetch: false,
    })
    const page = await (await loading.promise).getPage(1)
    const size = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: MAX_SIDE / Math.max(size.width, size.height) })
    const { canvas } = newCanvas(viewport.width, viewport.height)
    await page.render({ canvas, viewport }).promise
    return canvas
  } catch (error) {
    throw new Error(
      (error as Error).name === "PasswordException"
        ? "This PDF is locked with a password. Use a photo instead."
        : "This PDF could not be read. Use a photo instead."
    )
  } finally {
    worker.destroy()
    port.terminate()
  }
}

/** Applies the edits to a copy. A covered area is painted over, so what was there is gone. */
export function applyEdits(original: HTMLCanvasElement, edits: Edit[]): HTMLCanvasElement {
  let { canvas, context } = newCanvas(original.width, original.height)
  context.drawImage(original, 0, 0)
  for (const { type, area } of edits) {
    if (type === "cover") {
      context.fillStyle = "black"
      context.fillRect(area.x, area.y, area.width, area.height)
      continue
    }
    const next = newCanvas(area.width, area.height)
    next.context.drawImage(canvas, -area.x, -area.y)
    ;({ canvas, context } = next)
  }
  return canvas
}

/** The image to send: a new JPEG, without the photo's location or other hidden details. */
export async function exportDocument(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const quality of [0.9, 0.8, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality))
    if (blob && blob.size <= MAX_DOCUMENT_BYTES) return blob
  }
  throw new Error("This image is too large. Crop it, then try again.")
}
