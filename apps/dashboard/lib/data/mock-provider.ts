import type {
  ActivityEvent,
  BusinessSpace,
  Client,
  CreateClientInput,
  CreateListingInput,
  Listing,
  StockStatus,
  MediaAsset,
  MediaUsage,
  User,
} from "@autocore/utils"
import type {
  ClientFilters,
  DashboardStats,
  DataProvider,
  ListingFilters,
} from "./types"
import {
  countSeatsUsed,
  generateId,
  getMemoryStore,
  type MemoryStore,
} from "./memory-store"
import { randomUUID } from "node:crypto"
import { ApiError } from "../api/errors"
import { instance } from "../instance"
import { MEDIA_TYPES } from "../media/shared"
import { mockAiKeyStatus, mockScanStatus, scanMockDocument } from "../mock/ai-key"
import { listMockMcpKeys } from "../mock/mcp-keys"
import { listMockSiteKeys } from "../mock/site-keys"
import { getMockUser } from "../mock/users"

function assertUnchanged(
  record: { updatedAt: string },
  expected: string | undefined,
  what: string
) {
  if (expected && record.updatedAt !== expected) {
    throw new ApiError(409, `Someone else changed this ${what} after you opened it`, "record-changed")
  }
}

function matchesSearch(value: string | null | undefined, search: string): boolean {
  if (!value) return false
  return value.toLowerCase().includes(search.toLowerCase())
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

function addActivity(
  store: MemoryStore,
  businessSpaceId: string,
  type: ActivityEvent["type"],
  description: string
) {
  store.activityEvents.unshift({
    id: generateId("activity"),
    businessSpaceId,
    type,
    description,
    createdAt: new Date().toISOString(),
  })
}

function findMedia(store: MemoryStore, businessSpaceId: string, assetId: string): MediaAsset {
  const asset = store.mediaAssets.find(
    (item) => item.businessSpaceId === businessSpaceId && item.id === assetId
  )
  if (!asset) throw new ApiError(404, "Image not found")
  return asset
}

function mediaUsage(store: MemoryStore, asset: MediaAsset): MediaUsage[] {
  const listings = store.listings.filter(
    (l) =>
      l.businessSpaceId === asset.businessSpaceId &&
      !l.isArchived &&
      l.images.some((image) => image.storageFileId === asset.storageFileId)
  )
  const makes = store.taxonomies.makes.filter(
    (make) => make.kind === "named" && make.logoUrl === asset.url
  )
  return [
    ...listings.map((l) => ({ type: "listing" as const, id: l.id, label: l.title })),
    ...makes.map((make) => ({
      type: "make" as const,
      id: make.id,
      label: make.kind === "named" ? make.name.en : make.id,
    })),
  ]
}

export const mockProvider: DataProvider = {
  async getBusinessSpace(businessSpaceId) {
    const store = getMemoryStore()
    const space = store.businessSpaces.find((s) => s.id === businessSpaceId)
    if (!space) return null
    return { ...space, seatsUsed: countSeatsUsed(store, space.id) }
  },

  async updateGeneralSettings(businessSpaceId, { name, ...settings }) {
    const space = getMemoryStore().businessSpaces.find((s) => s.id === businessSpaceId)
    if (!space) throw new ApiError(404, "Business Space not found")
    space.name = name
    space.settings = { ...space.settings, ...settings }
  },

  async setEnquiryInbox(businessSpaceId, enquiryEmail) {
    const space = getMemoryStore().businessSpaces.find((s) => s.id === businessSpaceId)
    if (!space) throw new ApiError(404, "Business Space not found")
    space.settings = { ...space.settings, enquiryEmail }
  },

  async getEmailSettings() {
    return {
      configured: true,
      missing: [],
      host: "smtp.example.com",
      port: 587,
      secure: false,
      method: "LOGIN",
      user: "demo",
      passwordSet: true,
      sender: "Demo Motors <noreply@example.com>",
    }
  },

  async sendTestEmail() {
    throw new ApiError(409, "Demo mode does not send email. Connect to Nhost to test it.")
  },

  async getMcpKeys(businessSpaceId) {
    return listMockMcpKeys(businessSpaceId)
  },

  async getSiteKeys(businessSpaceId) {
    return listMockSiteKeys(businessSpaceId)
  },

  async getAiKeyStatus(businessSpaceId) {
    return mockAiKeyStatus(businessSpaceId)
  },

  async getScanStatus(businessSpaceId) {
    return mockScanStatus(businessSpaceId)
  },

  async scanDocument(businessSpaceId) {
    return scanMockDocument(businessSpaceId)
  },

  async getBackendInfo() {
    return null
  },

  async getUsers(businessSpaceId) {
    const store = getMemoryStore()
    return store.users.filter((u) => u.businessSpaceId === businessSpaceId)
  },

  async getUser(businessSpaceId, userId) {
    return getMockUser(businessSpaceId, userId)
  },

  async getClients(businessSpaceId, filters = {}) {
    const store = getMemoryStore()
    let results = store.clients.filter(
      (c) =>
        c.businessSpaceId === businessSpaceId &&
        (filters.includeArchived || !c.isArchived)
    )

    if (filters.search) {
      const search = filters.search.trim()
      results = results.filter(
        (c) =>
          matchesSearch(c.fullName, search) ||
          matchesSearch(c.email, search) ||
          matchesSearch(c.phone, search)
      )
    }

    return results.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  },

  async getClient(businessSpaceId, clientId) {
    const store = getMemoryStore()
    return (
      store.clients.find(
        (c) => c.businessSpaceId === businessSpaceId && c.id === clientId
      ) ?? null
    )
  },

  async createClient(businessSpaceId, userId, input) {
    const store = getMemoryStore()
    const now = new Date().toISOString()
    const client: Client = {
      id: generateId("client"),
      businessSpaceId,
      fullName: input.fullName,
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      notes: input.notes || null,
      isArchived: false,
      createdById: userId,
      createdAt: now,
      updatedAt: now,
    }
    store.clients.unshift(client)
    addActivity(
      store,
      businessSpaceId,
      "CLIENT_CREATED",
      `New client ${client.fullName} added`
    )
    return client
  },

  async updateClient(businessSpaceId, clientId, input, expectedUpdatedAt) {
    const store = getMemoryStore()
    const index = store.clients.findIndex(
      (c) => c.businessSpaceId === businessSpaceId && c.id === clientId
    )
    if (index === -1) return null

    const existing = store.clients[index]
    assertUnchanged(existing, expectedUpdatedAt, "client")
    const updated: Client = {
      ...existing,
      fullName: input.fullName ?? existing.fullName,
      email: input.email !== undefined ? input.email || null : existing.email,
      phone: input.phone !== undefined ? input.phone || null : existing.phone,
      address:
        input.address !== undefined ? input.address || null : existing.address,
      notes: input.notes !== undefined ? input.notes || null : existing.notes,
      updatedAt: new Date().toISOString(),
    }
    store.clients[index] = updated
    return updated
  },

  async archiveClient(businessSpaceId, clientId) {
    const store = getMemoryStore()
    const client = store.clients.find(
      (c) => c.businessSpaceId === businessSpaceId && c.id === clientId
    )
    if (!client) return false
    client.isArchived = true
    client.updatedAt = new Date().toISOString()
    return true
  },

  async getListings(businessSpaceId, filters = {}) {
    const store = getMemoryStore()
    let results = store.listings.filter(
      (l) =>
        l.businessSpaceId === businessSpaceId &&
        (filters.includeArchived || !l.isArchived)
    )

    if (filters.status) {
      results = results.filter((l) => l.status === filters.status)
    }

    if (filters.search) {
      const search = filters.search.trim()
      results = results.filter(
        (l) =>
          matchesSearch(l.title, search) ||
          matchesSearch(l.make, search) ||
          matchesSearch(l.model, search)
      )
    }

    return results.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  },

  async getListing(businessSpaceId, listingId) {
    const store = getMemoryStore()
    return (
      store.listings.find(
        (l) => l.businessSpaceId === businessSpaceId && l.id === listingId
      ) ?? null
    )
  },

  async createListing(businessSpaceId, userId, input) {
    const store = getMemoryStore()
    const now = new Date().toISOString()
    const listing: Listing = {
      id: generateId("listing"),
      businessSpaceId,
      slug: slugify(input.title) || generateId("listing"),
      title: input.title,
      make: input.make,
      model: input.model,
      variant: input.variant || null,
      year: input.year,
      bodyType: input.bodyType || null,
      transmission: input.transmission || null,
      fuelType: input.fuelType || null,
      exteriorColor: input.exteriorColor || null,
      interiorColor: input.interiorColor || null,
      price:
        input.price != null
          ? { amount: input.price, currency: input.currency ?? instance.money.currency }
          : null,
      mileage:
        input.mileage != null
          ? { value: input.mileage, unit: instance.money.distanceUnit }
          : null,
      engineCc: input.engineCc ?? null,
      engineSize: input.engineSize || null,
      seats: input.seats ?? null,
      doors: input.doors ?? null,
      features: input.features ?? [],
      images: input.images ?? [],
      description: input.description || null,
      status: input.status ?? "AVAILABLE",
      vin: input.vin || null,
      clientId: null,
      isArchived: false,
      createdById: userId,
      createdAt: now,
      updatedAt: now,
    }
    store.listings.unshift(listing)
    addActivity(
      store,
      businessSpaceId,
      "LISTING_CREATED",
      `${listing.title} listing created`
    )
    return listing
  },

  async updateListing(businessSpaceId, listingId, input, expectedUpdatedAt) {
    const store = getMemoryStore()
    const index = store.listings.findIndex(
      (l) => l.businessSpaceId === businessSpaceId && l.id === listingId
    )
    if (index === -1) return null

    const existing = store.listings[index]
    assertUnchanged(existing, expectedUpdatedAt, "listing")
    const newStatus = input.status ?? existing.status
    const updated: Listing = {
      ...existing,
      title: input.title ?? existing.title,
      slug: input.title ? slugify(input.title) : existing.slug,
      make: input.make ?? existing.make,
      model: input.model ?? existing.model,
      variant:
        input.variant !== undefined ? input.variant || null : existing.variant,
      year: input.year ?? existing.year,
      bodyType:
        input.bodyType !== undefined
          ? input.bodyType || null
          : existing.bodyType,
      transmission:
        input.transmission !== undefined
          ? input.transmission || null
          : existing.transmission,
      fuelType:
        input.fuelType !== undefined
          ? input.fuelType || null
          : existing.fuelType,
      exteriorColor:
        input.exteriorColor !== undefined
          ? input.exteriorColor || null
          : existing.exteriorColor,
      interiorColor:
        input.interiorColor !== undefined
          ? input.interiorColor || null
          : existing.interiorColor,
      price:
        input.price !== undefined
          ? input.price != null
            ? {
                amount: input.price,
                currency:
                  input.currency ?? existing.price?.currency ?? instance.money.currency,
              }
            : null
          : existing.price,
      mileage:
        input.mileage !== undefined
          ? input.mileage != null
            ? { value: input.mileage, unit: existing.mileage?.unit ?? instance.money.distanceUnit }
            : null
          : existing.mileage,
      engineCc: input.engineCc !== undefined ? input.engineCc ?? null : existing.engineCc,
      engineSize:
        input.engineSize !== undefined ? input.engineSize || null : existing.engineSize,
      seats: input.seats !== undefined ? input.seats ?? null : existing.seats,
      doors: input.doors !== undefined ? input.doors ?? null : existing.doors,
      features: input.features ?? existing.features,
      images: input.images ?? existing.images,
      vin: input.vin !== undefined ? input.vin || null : existing.vin,
      status: newStatus,
      description:
        input.description !== undefined
          ? input.description || null
          : existing.description,
      updatedAt: new Date().toISOString(),
    }

    if (newStatus !== existing.status) {
      addActivity(
        store,
        businessSpaceId,
        "LISTING_STATUS_CHANGED",
        `${updated.title} marked as ${newStatus}`
      )
    }

    store.listings[index] = updated
    return updated
  },

  async patchListing(businessSpaceId, listingId, patch) {
    const store = getMemoryStore()
    const listing = store.listings.find(
      (item) => item.businessSpaceId === businessSpaceId && item.id === listingId
    )
    if (!listing) return null

    if (patch.images !== undefined) listing.images = patch.images
    if (patch.price !== undefined) listing.price = patch.price
    if (patch.year !== undefined) listing.year = patch.year
    if (patch.mileage !== undefined) {
      listing.mileage =
        patch.mileage == null
          ? null
          : { value: patch.mileage, unit: listing.mileage?.unit ?? instance.money.distanceUnit }
    }
    if (patch.transmission !== undefined) listing.transmission = patch.transmission
    if (patch.make !== undefined) listing.make = patch.make
    if (patch.bodyType !== undefined) listing.bodyType = patch.bodyType
    if (patch.fuelType !== undefined) listing.fuelType = patch.fuelType
    if (patch.engineCc !== undefined) listing.engineCc = patch.engineCc
    if (patch.engineSize !== undefined) listing.engineSize = patch.engineSize
    if (patch.exteriorColor !== undefined) listing.exteriorColor = patch.exteriorColor
    if (patch.interiorColor !== undefined) listing.interiorColor = patch.interiorColor
    if (patch.seats !== undefined) listing.seats = patch.seats
    if (patch.doors !== undefined) listing.doors = patch.doors
    if (patch.features !== undefined) listing.features = patch.features
    listing.updatedAt = new Date().toISOString()
    return listing
  },

  async archiveListing(businessSpaceId, listingId) {
    const store = getMemoryStore()
    const listing = store.listings.find(
      (l) => l.businessSpaceId === businessSpaceId && l.id === listingId
    )
    if (!listing) return false
    listing.isArchived = true
    listing.updatedAt = new Date().toISOString()
    return true
  },

  async restoreListing(businessSpaceId, listingId) {
    const listing = getMemoryStore().listings.find(
      (l) => l.businessSpaceId === businessSpaceId && l.id === listingId
    )
    if (!listing) return false
    listing.isArchived = false
    listing.updatedAt = new Date().toISOString()
    return true
  },

  async deleteListing(businessSpaceId, listingId) {
    const { listings } = getMemoryStore()
    const index = listings.findIndex(
      (l) => l.businessSpaceId === businessSpaceId && l.id === listingId && l.isArchived
    )
    if (index === -1) return false
    listings.splice(index, 1)
    return true
  },

  async getMedia(businessSpaceId, { search = "", limit = 40, offset = 0 } = {}) {
    const query = search.trim()
    const items = getMemoryStore().mediaAssets.filter(
      (asset) =>
        asset.businessSpaceId === businessSpaceId &&
        (!query || [asset.title, asset.altText, asset.path].some((v) => matchesSearch(v, query)))
    )
    return { items: items.slice(offset, offset + limit), total: items.length }
  },

  async getMediaUsage(businessSpaceId, assetId) {
    const store = getMemoryStore()
    return mediaUsage(store, findMedia(store, businessSpaceId, assetId))
  },

  async uploadMedia(businessSpaceId, userId, upload) {
    const store = getMemoryStore()
    const extension = MEDIA_TYPES[upload.mimeType]
    if (!extension) throw new ApiError(400, "Upload a JPEG, PNG, WebP, GIF or AVIF image")
    const space = store.businessSpaces.find((s) => s.id === businessSpaceId)
    const now = new Date()
    const name = upload.fileName.replace(/\.[^./\\]+$/, "")
    const base = slugify(name) || "image"
    const folder = `${slugify(space?.name ?? "") || businessSpaceId}/images/${now.toISOString().slice(0, 7).replace("-", "/")}`
    let path = `${folder}/${base}.${extension}`
    for (let n = 1; store.mediaAssets.some((asset) => asset.path === path); n++) {
      path = `${folder}/${base}-${n}.${extension}`
    }

    const storageFileId = randomUUID()
    store.mediaFiles.set(storageFileId, { bytes: upload.bytes, mimeType: upload.mimeType })
    const asset: MediaAsset = {
      id: randomUUID(),
      businessSpaceId,
      storageFileId,
      url: `/api/mock-media/${storageFileId}`,
      path,
      title: name.trim() || base,
      altText: null,
      mimeType: upload.mimeType,
      sizeBytes: upload.bytes.length,
      width: upload.width,
      height: upload.height,
      createdById: userId,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
    store.mediaAssets.unshift(asset)
    return asset
  },

  async updateMedia(businessSpaceId, assetId, patch) {
    const asset = findMedia(getMemoryStore(), businessSpaceId, assetId)
    if (patch.title !== undefined) {
      if (!patch.title.trim()) throw new ApiError(400, "Title is required")
      asset.title = patch.title.trim()
    }
    if (patch.altText !== undefined) asset.altText = patch.altText.trim() || null
    asset.updatedAt = new Date().toISOString()
    return asset
  },

  async deleteMedia(businessSpaceId, assetId) {
    const store = getMemoryStore()
    const asset = findMedia(store, businessSpaceId, assetId)
    const [first, ...rest] = mediaUsage(store, asset)
    if (first) {
      const more = rest.length ? ` and ${rest.length} more` : ""
      throw new ApiError(409, `This image is in use by ${first.label}${more}. Remove it there first.`)
    }
    store.mediaAssets = store.mediaAssets.filter((item) => item !== asset)
    store.mediaFiles.delete(asset.storageFileId)
  },

  async getActivityEvents(businessSpaceId, limit = 10) {
    const store = getMemoryStore()
    return store.activityEvents
      .filter((e) => e.businessSpaceId === businessSpaceId)
      .slice(0, limit)
  },

  async getDashboardStats(businessSpaceId) {
    const store = getMemoryStore()
    const space =
      store.businessSpaces.find((s) => s.id === businessSpaceId) ?? null
    if (!space) {
      throw new Error("Business space not found")
    }

    const clients = store.clients.filter(
      (c) => c.businessSpaceId === businessSpaceId && !c.isArchived
    )
    const listings = store.listings.filter(
      (l) => l.businessSpaceId === businessSpaceId && !l.isArchived
    )

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
    const newClientsLast30Days = clients.filter(
      (c) => new Date(c.createdAt).getTime() >= thirtyDaysAgo
    ).length

    const listingsByStatus: Record<StockStatus, number> = {
      AVAILABLE: 0,
      RESERVED: 0,
      SOLD: 0,
      RENTED: 0,
    }
    let draftListings = 0
    for (const { status } of listings) {
      if (status === "DRAFT") draftListings++
      else listingsByStatus[status]++
    }

    const stats: DashboardStats = {
      totalClients: clients.length,
      newClientsLast30Days,
      totalListings: listings.length - draftListings,
      draftListings,
      listingsByStatus,
      seatLimit: space.seatLimit,
      seatsUsed: countSeatsUsed(store, space.id),
    }

    if (space.nature === "SECOND_HAND_DEALER") {
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)
      stats.soldThisMonth = listings.filter(
        (l) =>
          l.status === "SOLD" &&
          new Date(l.updatedAt).getTime() >= startOfMonth.getTime()
      ).length
      stats.reservedCount = listingsByStatus.RESERVED
    }

    if (space.nature === "LUXURY_CAR_RENTAL") {
      stats.currentlyRented = listingsByStatus.RENTED
      stats.availableFleet = listingsByStatus.AVAILABLE
      stats.revenueMtd = listings
        .filter((l) => l.status === "RENTED" && l.price)
        .reduce((sum, l) => sum + (l.price?.amount ?? 0) * 15, 0)
    }

    return stats
  },
}
