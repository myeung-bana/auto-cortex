import type {
  ActivityEvent,
  BusinessSpace,
  Client,
  CreateClientInput,
  CreateListingInput,
  Listing,
  ListingImage,
  ListingMoney,
  ListingStatus,
  StockStatus,
  MediaAsset,
  MediaUsage,
  User,
  UserDetail,
  GeneralSettingsInput,
} from "@autocore/utils"

export interface ClientFilters {
  search?: string
  includeArchived?: boolean
}

export interface ListingFilters {
  search?: string
  status?: ListingStatus
  includeArchived?: boolean
}

export interface ListingPatch {
  images?: ListingImage[]
  price?: ListingMoney | null
  year?: number
  mileage?: number | null
  transmission?: string | null
  make?: string
  bodyType?: string | null
  fuelType?: string | null
  engineCc?: number | null
  engineSize?: string | null
  exteriorColor?: string | null
  interiorColor?: string | null
  seats?: number | null
  doors?: number | null
  features?: string[]
}

export interface MediaFilters {
  search?: string
  limit?: number
  offset?: number
}

export interface MediaPage {
  items: MediaAsset[]
  total: number
}

export interface MediaUpload {
  fileName: string
  mimeType: string
  bytes: Buffer
  width: number | null
  height: number | null
}

export interface MediaPatch {
  title?: string
  altText?: string
}

/** The project's email server. The password is never sent to the Dashboard. */
export interface EmailSettings {
  configured: boolean
  /** Names of the project variables still to be set. */
  missing: string[]
  host: string
  port: number | null
  /** true: TLS from the start. false: STARTTLS when the server offers it. */
  secure: boolean
  method: string
  user: string
  passwordSet: boolean
  sender: string
}

/** The backend this Dashboard talks to. */
export interface BackendInfo {
  version: string
  api: string
}

/** Connects an AI assistant to the space. */
export interface McpKey {
  id: string
  name: string
  /** Whether the assistant may change listings and clients, or only read them. */
  canEdit: boolean
  lastFour: string
  createdBy: string
  createdAt: string
  lastUsedAt: string | null
}

export interface NewMcpKey extends McpKey {
  /** The key itself. Returned once, when it is created. */
  key: string
}

/** Lets the business's own website read its listings. */
export interface SiteKey {
  id: string
  name: string
  lastFour: string
  /** null once that person was removed. The key keeps working. */
  createdBy: string | null
  createdAt: string
  lastUsedAt: string | null
}

export interface NewSiteKey extends SiteKey {
  /** The key itself. Returned once, when it is created. */
  key: string
}

/** What the Business Owner decides about document scanning. */
export interface ScanSettings {
  enabled: boolean
  /** Scans the space may do in 24 hours. */
  dailyLimit: number
}

/** Whether the space can scan documents now. For owners and staff, so it says nothing about the key. */
export interface ScanStatus {
  ready: boolean
  /** null when ready. */
  reason: "off" | "not-set-up" | "no-model" | "no-key" | "key-refused" | "key-unreadable" | null
  scansLeft: number
}

export type ScannedField =
  | "title"
  | "make"
  | "model"
  | "variant"
  | "year"
  | "bodyType"
  | "vin"
  | "fuelType"
  | "engineCc"
  | "seats"
  | "exteriorColor"

export interface ScannedValue {
  field: ScannedField
  /** As printed on the document. */
  printed: string | null
  /** What the listing would store. null: staff have to choose or type it. */
  value: string | number | null
  status: "MATCHED" | "CHECK" | "NOT_ON_DOCUMENT"
  note: string | null
}

export interface DocumentScan {
  profile: { id: string; title: string }
  values: ScannedValue[]
}

/** The space's own OpenRouter key. The key itself is never sent to the Dashboard. */
export interface AiKeyStatus {
  /** False: the project has no master key, so keys cannot be saved or used. */
  available: boolean
  /** Whether a model that reads documents is set for the project. */
  modelSet: boolean
  settings: ScanSettings
  usedLast24h: number
  key: {
    lastFour: string
    /** REFUSED: OpenRouter did not accept it, so scanning is off until it is replaced or passes a test. */
    state: "UNTESTED" | "WORKING" | "REFUSED"
    /** null when that person was removed. */
    addedBy: string | null
    addedAt: string
    checkedAt: string | null
  } | null
}

export interface AiKeyTest {
  ok: boolean
  message: string
  status: AiKeyStatus
}

export interface DashboardStats {
  totalClients: number
  newClientsLast30Days: number
  /** Without drafts. */
  totalListings: number
  /** Missing from a Backend older than v0.11.0. */
  draftListings?: number
  listingsByStatus: Record<StockStatus, number>
  seatLimit: number
  seatsUsed: number
  soldThisMonth?: number
  reservedCount?: number
  currentlyRented?: number
  availableFleet?: number
  revenueMtd?: number
}

export interface DataProvider {
  getBusinessSpace(businessSpaceId: string): Promise<BusinessSpace | null>
  updateGeneralSettings(
    businessSpaceId: string,
    input: GeneralSettingsInput
  ): Promise<void>
  /** Business Owners only. Empty: website enquiries are not sent anywhere. */
  setEnquiryInbox(businessSpaceId: string, enquiryEmail: string): Promise<void>
  /** Business Owners only. */
  getEmailSettings(): Promise<EmailSettings>
  sendTestEmail(to: string): Promise<void>
  /** Business Owners only. */
  getMcpKeys(businessSpaceId: string): Promise<McpKey[]>
  /** Business Owners only. */
  getSiteKeys(businessSpaceId: string): Promise<SiteKey[]>
  /** Business Owners only. */
  getAiKeyStatus(businessSpaceId: string): Promise<AiKeyStatus>
  getScanStatus(businessSpaceId: string): Promise<ScanStatus>
  /** Reads a registration document. The image is not stored anywhere. */
  scanDocument(businessSpaceId: string, image: Buffer): Promise<DocumentScan>
  /** null when there is no backend (demo data). */
  getBackendInfo(): Promise<BackendInfo | null>
  /** Everyone in the space, deactivated people included. */
  getUsers(businessSpaceId: string): Promise<User[]>
  getUser(businessSpaceId: string, userId: string): Promise<UserDetail | null>
  getClients(
    businessSpaceId: string,
    filters?: ClientFilters
  ): Promise<Client[]>
  getClient(businessSpaceId: string, clientId: string): Promise<Client | null>
  createClient(
    businessSpaceId: string,
    userId: string,
    input: CreateClientInput
  ): Promise<Client>
  updateClient(
    businessSpaceId: string,
    clientId: string,
    input: Partial<CreateClientInput>,
    /** Refuses (ApiError 409, `record-changed`) when the client no longer has this `updatedAt`. */
    expectedUpdatedAt?: string
  ): Promise<Client | null>
  archiveClient(businessSpaceId: string, clientId: string): Promise<boolean>
  getListings(
    businessSpaceId: string,
    filters?: ListingFilters
  ): Promise<Listing[]>
  getListing(
    businessSpaceId: string,
    listingId: string
  ): Promise<Listing | null>
  createListing(
    businessSpaceId: string,
    userId: string,
    input: CreateListingInput
  ): Promise<Listing>
  updateListing(
    businessSpaceId: string,
    listingId: string,
    input: Partial<CreateListingInput>,
    /** Refuses (ApiError 409, `record-changed`) when the listing no longer has this `updatedAt`. */
    expectedUpdatedAt?: string
  ): Promise<Listing | null>
  patchListing(
    businessSpaceId: string,
    listingId: string,
    patch: ListingPatch
  ): Promise<Listing | null>
  archiveListing(businessSpaceId: string, listingId: string): Promise<boolean>
  restoreListing(businessSpaceId: string, listingId: string): Promise<boolean>
  /** Deletes an archived listing for good. False when there is none. */
  deleteListing(businessSpaceId: string, listingId: string): Promise<boolean>
  getMedia(businessSpaceId: string, filters?: MediaFilters): Promise<MediaPage>
  getMediaUsage(businessSpaceId: string, assetId: string): Promise<MediaUsage[]>
  uploadMedia(businessSpaceId: string, userId: string, upload: MediaUpload): Promise<MediaAsset>
  updateMedia(businessSpaceId: string, assetId: string, patch: MediaPatch): Promise<MediaAsset>
  /** Refuses (ApiError 409) while an active listing or make still shows the image. */
  deleteMedia(businessSpaceId: string, assetId: string): Promise<void>
  getActivityEvents(
    businessSpaceId: string,
    limit?: number
  ): Promise<ActivityEvent[]>
  getDashboardStats(businessSpaceId: string): Promise<DashboardStats>
}

export type { CreateClientInput, CreateListingInput }
