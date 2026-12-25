import { isMockMode } from "@/lib/config"
import { getMemoryStore } from "@/lib/data/memory-store"

/** Serves uploads kept in memory in mock mode. With a backend, images come from Nhost Storage. */
export async function GET(_request: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params
  const file = isMockMode() ? getMemoryStore().mediaFiles.get(fileId) : undefined
  if (!file) return new Response("Not found", { status: 404 })
  return new Response(new Uint8Array(file.bytes), {
    headers: { "Content-Type": file.mimeType, "X-Content-Type-Options": "nosniff" },
  })
}
