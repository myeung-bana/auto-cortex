export type BusinessNature = "SECOND_HAND_DEALER" | "LUXURY_CAR_RENTAL"

export type UserRole = "BUSINESS_OWNER" | "USER"

export type FuelType = "PETROL" | "DIESEL" | "ELECTRIC" | "HYBRID"

export type Transmission = "AUTOMATIC" | "MANUAL"

export type VehicleCondition = "NEW" | "USED" | "CERTIFIED_PRE_OWNED"

/** DRAFT is still being prepared: not counted as stock, not for a public website. */
export type ListingStatus = "DRAFT" | StockStatus
export type StockStatus = "AVAILABLE" | "RESERVED" | "SOLD" | "RENTED"

/** Per-space settings stored in business_spaces.settings (jsonb). Add-ons may add keys. */
export interface SpaceSettings {
  /** Module ids switched off for this space only. */
  disabledModules?: string[]
  /** Public website title. Empty or missing: use the space's name. */
  siteTitle?: string
  tagline?: string
  /** IANA name, e.g. "Asia/Hong_Kong". Missing: the install's default. */
  timezone?: string
  /** false: document scanning is switched off by the Business Owner. */
  documentScanning?: boolean
  /** Document scans allowed in 24 hours. */
  documentScanDailyLimit?: number
  /** Where enquiries from the business's website are emailed. Empty or missing: nowhere. */
  enquiryEmail?: string
  [key: string]: unknown
}

/** Free-form extra fields on clients and listings (custom_fields jsonb), for add-ons and light customisation. */
export type CustomFields = Record<string, unknown>

export interface BusinessSpace {
  id: string
  name: string
  nature: BusinessNature
  seatLimit: number
  seatsUsed: number
  isActive: boolean
  createdAt: string
  settings?: SpaceSettings
}

/** EXPIRED: the temporary password ran out. NOT_SENT: the invitation email failed. */
export type InviteStatus = "ACTIVE" | "INVITED" | "EXPIRED" | "NOT_SENT"

export interface InviteUserInput {
  email: string
  displayName: string
  role: UserRole
}

export interface UpdateUserInput {
  displayName: string
  role: UserRole
}

export interface User {
  id: string
  businessSpaceId: string
  role: UserRole
  displayName: string
  email: string
  /** Missing from a Backend older than v0.10.0, where every user is active. */
  inviteStatus?: InviteStatus
  isActive: boolean
  createdAt: string
}

export interface UserDetail extends User {
  /** null: never signed in, or not known. */
  lastSeenAt: string | null
  /** The only active Business Owner: cannot be demoted, deactivated or removed. */
  isLastOwner: boolean
}

export interface Client {
  id: string
  businessSpaceId: string
  customFields?: CustomFields
  fullName: string
  email: string | null
  phone: string | null
  address: string | null
  notes: string | null
  isArchived: boolean
  createdById: string | null
  createdAt: string
  updatedAt: string
}

export interface ListingImage {
  position: number
  isCover: boolean
  storageFileId: string | null
  sourceUrl: string
}

export interface ListingMoney {
  amount: number
  currency: string
}

export interface ListingMileage {
  value: number
  unit: string
}

export interface Listing {
  id: string
  businessSpaceId: string
  customFields?: CustomFields
  slug: string
  title: string
  make: string
  model: string
  variant: string | null
  year: number
  bodyType: string | null
  transmission: string | null
  fuelType: string | null
  exteriorColor: string | null
  interiorColor: string | null
  price: ListingMoney | null
  mileage: ListingMileage | null
  engineCc: number | null
  /** Slug in the engine-sizes taxonomy; engineCc is the exact capacity. */
  engineSize: string | null
  seats: number | null
  doors: number | null
  features: string[]
  images: ListingImage[]
  description: string | null
  status: ListingStatus
  vin: string | null
  clientId: string | null
  isArchived: boolean
  createdById: string | null
  createdAt: string
  updatedAt: string
}

/** An image in a space's Media Library, stored once and reused by reference. */
export interface MediaAsset {
  id: string
  businessSpaceId: string
  storageFileId: string
  /** Public address of the full-size image. */
  url: string
  /** Folder and file name: {space}/images/{year}/{month}/{file}. */
  path: string
  title: string
  altText: string | null
  mimeType: string
  sizeBytes: number
  width: number | null
  height: number | null
  createdById: string | null
  createdAt: string
  updatedAt: string
}

/** A record that shows a Media Library image. */
export interface MediaUsage {
  type: "listing" | "make"
  id: string
  label: string
}

export interface ActivityEvent {
  id: string
  businessSpaceId: string
  type: "CLIENT_CREATED" | "LISTING_CREATED" | "LISTING_STATUS_CHANGED"
  description: string
  createdAt: string
}

export const BUSINESS_NATURE_LABELS: Record<BusinessNature, string> = {
  SECOND_HAND_DEALER: "Second-Hand Dealer",
  LUXURY_CAR_RENTAL: "Luxury Car Rental",
}

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  DRAFT: "Draft",
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
  RENTED: "Rented",
}

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  PETROL: "Petrol",
  DIESEL: "Diesel",
  ELECTRIC: "Electric",
  HYBRID: "Hybrid",
}

export const TRANSMISSION_LABELS: Record<Transmission, string> = {
  AUTOMATIC: "Automatic",
  MANUAL: "Manual",
}

export const CONDITION_LABELS: Record<VehicleCondition, string> = {
  NEW: "New",
  USED: "Used",
  CERTIFIED_PRE_OWNED: "Certified Pre-Owned",
}

export const INVITE_STATUS_LABELS: Record<InviteStatus, string> = {
  ACTIVE: "Active",
  INVITED: "Invited",
  EXPIRED: "Invitation expired",
  NOT_SENT: "Invitation not sent",
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  BUSINESS_OWNER: "Business Owner",
  USER: "User",
}
