import "server-only"
import { getMemoryStore } from "../data/memory-store"
import type { AiKeyStatus } from "../data/types"

/** Demo keys are not checked or used, and only their last four characters are kept. */
export function mockAiKeyStatus(businessSpaceId: string): AiKeyStatus {
  return {
    available: true,
    modelSet: true,
    key: getMemoryStore().aiKeys.get(businessSpaceId) ?? null,
  }
}

export function saveMockAiKey(businessSpaceId: string, addedBy: string, key: string) {
  getMemoryStore().aiKeys.set(businessSpaceId, {
    lastFour: key.slice(-4),
    state: "UNTESTED",
    addedBy,
    addedAt: new Date().toISOString(),
    checkedAt: null,
  })
}

export function removeMockAiKey(businessSpaceId: string) {
  getMemoryStore().aiKeys.delete(businessSpaceId)
}
