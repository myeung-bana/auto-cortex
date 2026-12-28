import "server-only"
import { ApiError } from "../api/errors"
import { getMemoryStore } from "../data/memory-store"
import type { AiKeyStatus, DocumentScan, ScanSettings, ScanStatus } from "../data/types"

const DAY_MS = 24 * 60 * 60_000

function findSpace(businessSpaceId: string) {
  const space = getMemoryStore().businessSpaces.find((item) => item.id === businessSpaceId)
  if (!space) throw new ApiError(404, "Business Space not found")
  return space
}

function scanSettings(businessSpaceId: string): ScanSettings {
  const settings = findSpace(businessSpaceId).settings
  return {
    enabled: settings?.documentScanning !== false,
    dailyLimit: settings?.documentScanDailyLimit ?? 50,
  }
}

const recentScans = (businessSpaceId: string) =>
  (getMemoryStore().documentScans.get(businessSpaceId) ?? []).filter((at) => Date.now() - at < DAY_MS)

/** Demo keys are not checked or used, and only their last four characters are kept. */
export function mockAiKeyStatus(businessSpaceId: string): AiKeyStatus {
  return {
    available: true,
    modelSet: true,
    settings: scanSettings(businessSpaceId),
    usedLast24h: recentScans(businessSpaceId).length,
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

export function saveMockScanSettings(businessSpaceId: string, { enabled, dailyLimit }: ScanSettings) {
  const space = findSpace(businessSpaceId)
  space.settings = {
    ...space.settings,
    documentScanning: enabled,
    documentScanDailyLimit: dailyLimit,
  }
}

export function mockScanStatus(businessSpaceId: string): ScanStatus {
  const { enabled, dailyLimit } = scanSettings(businessSpaceId)
  const reason = !enabled ? "off" : getMemoryStore().aiKeys.has(businessSpaceId) ? null : "no-key"
  return {
    ready: reason === null,
    reason,
    scansLeft: reason ? 0 : Math.max(0, dailyLimit - recentScans(businessSpaceId).length),
  }
}

/** The same made-up car every time: demo mode does not look at the image or send it anywhere. */
const DEMO_SCAN: DocumentScan = {
  profile: { id: "hk-vrd", title: "Hong Kong Vehicle Registration Document" },
  values: [
    { field: "title", printed: null, value: "Volvo XC40 B4 Momentum", status: "CHECK", note: "Made from the make, model and variant." },
    { field: "make", printed: "VOLVO", value: "volvo", status: "MATCHED", note: null },
    { field: "model", printed: "XC40 B4 MOMENTUM", value: "XC40", status: "CHECK", note: "Check where the model ends and the variant starts." },
    { field: "variant", printed: "XC40 B4 MOMENTUM", value: "B4 Momentum", status: "CHECK", note: "Check where the model ends and the variant starts." },
    { field: "year", printed: "2020", value: 2020, status: "MATCHED", note: null },
    { field: "bodyType", printed: "STATION WAGGON", value: "wagon", status: "CHECK", note: "Registration documents use broad body types. Choose what a buyer would search for." },
    { field: "vin", printed: "DEMO0000000012345", value: "DEMO0000000012345", status: "CHECK", note: "Compare every character with the document." },
    { field: "fuelType", printed: null, value: null, status: "NOT_ON_DOCUMENT", note: null },
    { field: "engineCc", printed: "1969", value: 1969, status: "MATCHED", note: null },
    { field: "seats", printed: "4", value: 5, status: "MATCHED", note: "The document leaves out the driver, so 1 is added." },
    { field: "exteriorColor", printed: "THUNDER GREY", value: null, status: "CHECK", note: "Not in your list. Choose one." },
  ],
}

export async function scanMockDocument(businessSpaceId: string): Promise<DocumentScan> {
  const { ready, scansLeft } = mockScanStatus(businessSpaceId)
  if (!ready) throw new ApiError(409, "Scanning needs an OpenRouter key. A Business Owner can add one in Settings.")
  if (scansLeft === 0) throw new ApiError(429, "This business has used its scans for the last 24 hours. Carry on by hand.")
  getMemoryStore().documentScans.set(businessSpaceId, [...recentScans(businessSpaceId), Date.now()])
  await new Promise((done) => setTimeout(done, 1200))
  return DEMO_SCAN
}
