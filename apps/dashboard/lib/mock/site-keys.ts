import "server-only"
import { randomBytes } from "node:crypto"
import { generateId, getMemoryStore } from "../data/memory-store"
import type { NewSiteKey, SiteKey } from "../data/types"

/** Demo keys: they can be made and removed, but there is no server for a website to connect to. */
export function listMockSiteKeys(businessSpaceId: string): SiteKey[] {
  return getMemoryStore()
    .siteKeys.filter((key) => key.businessSpaceId === businessSpaceId)
    .map(({ businessSpaceId: _space, ...key }) => key)
}

export function createMockSiteKey(
  businessSpaceId: string,
  createdBy: string,
  name: string
): NewSiteKey {
  const key = `acsite_demo_${randomBytes(24).toString("base64url")}`
  const stored: SiteKey = {
    id: generateId("site-key"),
    name,
    lastFour: key.slice(-4),
    createdBy,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  }
  getMemoryStore().siteKeys.unshift({ ...stored, businessSpaceId })
  return { ...stored, key }
}

export function removeMockSiteKey(businessSpaceId: string, keyId: string) {
  const store = getMemoryStore()
  store.siteKeys = store.siteKeys.filter(
    (key) => key.id !== keyId || key.businessSpaceId !== businessSpaceId
  )
}
