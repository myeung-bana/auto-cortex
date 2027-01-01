import "server-only"
import { cache } from "react"
import type {
  ActivityEvent,
  BusinessSpace,
  Client,
  CreateClientInput,
  CreateListingInput,
  Listing,
  MediaAsset,
  MediaUsage,
  UpdateUserInput,
  User,
  UserDetail,
  GeneralSettingsInput,
  InviteUserInput,
} from "@autocore/utils"
import type {
  AiKeyStatus,
  AiKeyTest,
  BackendInfo,
  ClientFilters,
  DashboardStats,
  DocumentScan,
  EmailSettings,
  ListingFilters,
  ListingPatch,
  McpKey,
  MediaFilters,
  MediaPage,
  MediaPatch,
  MediaUpload,
  NewMcpKey,
  NewSiteKey,
  ScanSettings,
  ScanStatus,
  SiteKey,
} from "../data/types"
import type { TaxonomyInput, TaxonomyKey, TaxonomyRecord } from "../taxonomies/types"
import { callFunction } from "./http"

export interface InviteResponse {
  email: string
  inviteSent: boolean
  /** Why the email was not sent. */
  reason: string | null
}

export const workspaceApi = {
  space: {
    /** Memoized per request: the session check, layout, and page all need it. */
    get: cache(() =>
      callFunction<{ space: BusinessSpace | null; me: User | null }>("workspace-space", "get")
    ),
    update: (input: GeneralSettingsInput) =>
      callFunction<BusinessSpace>("workspace-space", "update", { input }),
    setEnquiryInbox: (enquiryEmail: string) =>
      callFunction<BusinessSpace>("workspace-space", "setEnquiryInbox", { input: { enquiryEmail } }),
  },

  email: {
    get: () => callFunction<EmailSettings>("workspace-email", "get"),
    sendTest: (to: string) =>
      callFunction<{ to: string }>("workspace-email", "sendTest", { input: { to } }),
  },

  mcp: {
    list: () => callFunction<McpKey[]>("workspace-mcp", "list"),
    create: (name: string, canEdit: boolean) =>
      callFunction<NewMcpKey>("workspace-mcp", "create", { input: { name, canEdit } }),
    remove: (id: string) => callFunction<boolean>("workspace-mcp", "remove", { id }),
  },

  siteKeys: {
    list: () => callFunction<SiteKey[]>("workspace-site-keys", "list"),
    create: (name: string) =>
      callFunction<NewSiteKey>("workspace-site-keys", "create", { input: { name } }),
    remove: (id: string) => callFunction<boolean>("workspace-site-keys", "remove", { id }),
  },

  ai: {
    status: () => callFunction<AiKeyStatus>("workspace-ai", "status"),
    save: (key: string) => callFunction<AiKeyStatus>("workspace-ai", "save", { input: { key } }),
    /** Waits for a model to answer, which can take longer than other calls. */
    test: () => callFunction<AiKeyTest>("workspace-ai", "test", {}, { timeoutMs: 45_000 }),
    remove: () => callFunction<boolean>("workspace-ai", "remove"),
    saveSettings: (input: ScanSettings) =>
      callFunction<AiKeyStatus>("workspace-ai", "saveSettings", { input }),
  },

  documents: {
    status: () => callFunction<ScanStatus>("workspace-documents", "status"),
    /** The Backend's own limit for a scan is at most 150 seconds. */
    scan: (image: Buffer) =>
      callFunction<DocumentScan>(
        "workspace-documents",
        "scan",
        { input: { image: image.toString("base64") } },
        { timeoutMs: 170_000 }
      ),
  },

  about: {
    get: () => callFunction<BackendInfo>("workspace-about", "get"),
  },

  dashboard: {
    stats: () => callFunction<DashboardStats>("workspace-dashboard", "stats"),
    activity: (limit = 10) =>
      callFunction<ActivityEvent[]>("workspace-dashboard", "activity", { limit }),
  },

  users: {
    /** Deactivated people included. */
    list: () => callFunction<User[]>("workspace-users", "list", { includeInactive: true }),
    get: (id: string) => callFunction<UserDetail | null>("workspace-users", "get", { id }),
    update: (id: string, input: UpdateUserInput) =>
      callFunction<User>("workspace-users", "update", { id, input }),
    setActive: (id: string, isActive: boolean) =>
      callFunction<User>("workspace-users", "setActive", { id, isActive }),
    remove: (id: string) => callFunction<boolean>("workspace-users", "remove", { id }),
    invite: (input: InviteUserInput) =>
      callFunction<InviteResponse>("workspace-users", "invite", { input }),
    resendInvite: (id: string) =>
      callFunction<InviteResponse>("workspace-users", "resendInvite", { id }),
  },

  clients: {
    list: (filters: ClientFilters = {}) =>
      callFunction<Client[]>("workspace-clients", "list", { filters }),
    get: (id: string) => callFunction<Client | null>("workspace-clients", "get", { id }),
    create: (input: CreateClientInput) =>
      callFunction<Client>("workspace-clients", "create", { input }),
    update: (id: string, input: Partial<CreateClientInput>, expectedUpdatedAt?: string) =>
      callFunction<Client | null>("workspace-clients", "update", { id, input, expectedUpdatedAt }),
    archive: (id: string) => callFunction<boolean>("workspace-clients", "archive", { id }),
  },

  listings: {
    list: (filters: ListingFilters = {}) =>
      callFunction<Listing[]>("workspace-listings", "list", { filters }),
    get: (id: string) => callFunction<Listing | null>("workspace-listings", "get", { id }),
    create: (input: CreateListingInput) =>
      callFunction<Listing>("workspace-listings", "create", { input }),
    update: (id: string, input: Partial<CreateListingInput>, expectedUpdatedAt?: string) =>
      callFunction<Listing | null>("workspace-listings", "update", { id, input, expectedUpdatedAt }),
    patch: (id: string, patch: ListingPatch) =>
      callFunction<Listing | null>("workspace-listings", "patch", { id, patch }),
    archive: (id: string) => callFunction<boolean>("workspace-listings", "archive", { id }),
    restore: (id: string) => callFunction<boolean>("workspace-listings", "restore", { id }),
    remove: (id: string) => callFunction<boolean>("workspace-listings", "delete", { id }),
  },

  media: {
    list: (filters: MediaFilters = {}) =>
      callFunction<MediaPage>("workspace-media", "list", { filters }),
    usage: (id: string) => callFunction<MediaUsage[]>("workspace-media", "usage", { id }),
    upload: ({ fileName, bytes, width, height }: MediaUpload) =>
      callFunction<MediaAsset>("workspace-media", "upload", {
        input: { fileName, data: bytes.toString("base64"), width, height },
      }),
    update: (id: string, input: MediaPatch) =>
      callFunction<MediaAsset>("workspace-media", "update", { id, input }),
    remove: (id: string) => callFunction<boolean>("workspace-media", "delete", { id }),
  },

  taxonomies: {
    list: (key: TaxonomyKey) =>
      callFunction<{
        records: TaxonomyRecord[]
        usage: Record<string, number>
        canManage: boolean
      }>("workspace-taxonomies", "list", { key }),
    catalog: (keys?: TaxonomyKey[]) =>
      callFunction<Partial<Record<TaxonomyKey, TaxonomyRecord[]>>>(
        "workspace-taxonomies",
        "catalog",
        { keys }
      ),
    get: (key: TaxonomyKey, id: string) =>
      callFunction<TaxonomyRecord | null>("workspace-taxonomies", "get", { key, id }),
    create: (key: TaxonomyKey, input: TaxonomyInput) =>
      callFunction<TaxonomyRecord>("workspace-taxonomies", "create", { key, input }),
    update: (key: TaxonomyKey, id: string, input: TaxonomyInput) =>
      callFunction<TaxonomyRecord | null>("workspace-taxonomies", "update", {
        key,
        id,
        input,
      }),
    remove: (key: TaxonomyKey, id: string) =>
      callFunction<"deleted" | "deactivated" | "missing">("workspace-taxonomies", "remove", {
        key,
        id,
      }),
  },
}
