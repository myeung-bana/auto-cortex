import type { BusinessNature, BusinessSpace, SpaceSettings } from "@autocore/utils"

export interface SpaceInput {
  name: string
  nature: BusinessNature
  seatLimit: number
  /** Replaces the space's settings when given (edit only). */
  settings?: SpaceSettings
}

export interface CreateSpaceInput extends SpaceInput {
  ownerName: string
  ownerEmail: string
}

export interface OwnerCandidate {
  id: string
  email: string
  displayName: string
  emailVerified: boolean
  available: boolean
  unavailableReason: string | null
}

export interface PlatformSpace extends BusinessSpace {
  ownerName: string | null
  listingCount: number
  /** Whether the space has its own OpenRouter key. Missing from an older Backend. */
  aiKeySet?: boolean
}

export interface MasterSession {
  id: string
  displayName: string
  email: string
}

export type PlatformEventType =
  | "SPACE_CREATED"
  | "SPACE_UPDATED"
  | "SPACE_SUSPENDED"
  | "SPACE_RESTORED"
  | "SPACE_DELETED"

export interface PlatformEvent {
  id: string
  type: PlatformEventType
  businessSpaceId: string
  description: string
  createdAt: string
}

export interface ActionResult {
  error?: string
}
