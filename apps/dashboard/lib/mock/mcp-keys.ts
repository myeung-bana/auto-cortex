import "server-only"
import { randomBytes } from "node:crypto"
import type { McpKey, NewMcpKey } from "../data/types"
import { generateId, getMemoryStore } from "../data/memory-store"

/** Demo keys: they can be made and removed, but there is no server to connect to. */
export function listMockMcpKeys(businessSpaceId: string): McpKey[] {
  return getMemoryStore()
    .mcpKeys.filter((key) => key.businessSpaceId === businessSpaceId)
    .map(({ businessSpaceId: _space, ...key }) => key)
}

export function createMockMcpKey(
  businessSpaceId: string,
  createdBy: string,
  name: string,
  canEdit: boolean
): NewMcpKey {
  const key = `acmcp_demo_${randomBytes(24).toString("base64url")}`
  const stored: McpKey = {
    id: generateId("mcp-key"),
    name,
    canEdit,
    lastFour: key.slice(-4),
    createdBy,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  }
  getMemoryStore().mcpKeys.unshift({ ...stored, businessSpaceId })
  return { ...stored, key }
}

export function removeMockMcpKey(businessSpaceId: string, keyId: string) {
  const store = getMemoryStore()
  store.mcpKeys = store.mcpKeys.filter(
    (key) => key.id !== keyId || key.businessSpaceId !== businessSpaceId
  )
}
