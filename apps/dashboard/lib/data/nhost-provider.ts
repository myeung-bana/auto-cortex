import "server-only"
import { ApiError } from "../api/errors"
import { workspaceApi } from "../api/workspace"
import type { DataProvider } from "./types"

/**
 * The business space always comes from the caller's access token on the
 * server, so the `businessSpaceId` arguments are never sent.
 */
export const nhostProvider: DataProvider = {
  async getBusinessSpace() {
    return (await workspaceApi.space.get()).space
  },
  async updateGeneralSettings(_space, input) {
    await workspaceApi.space.update(input)
  },
  async setEnquiryInbox(_space, enquiryEmail) {
    await workspaceApi.space.setEnquiryInbox(enquiryEmail)
  },
  getEmailSettings: () => workspaceApi.email.get(),
  getMcpKeys: () => workspaceApi.mcp.list(),
  getSiteKeys: () => workspaceApi.siteKeys.list(),
  getAiKeyStatus: () => workspaceApi.ai.status(),
  getScanStatus: () => workspaceApi.documents.status(),
  scanDocument: (_space, image) => workspaceApi.documents.scan(image),
  getBackendInfo: () => workspaceApi.about.get(),
  async sendTestEmail(to) {
    await workspaceApi.email.sendTest(to)
  },
  getUsers: () => workspaceApi.users.list(),
  async getUser(_space, userId) {
    try {
      return await workspaceApi.users.get(userId)
    } catch (error) {
      // 400: the address holds something that is not an id.
      if (error instanceof ApiError && error.status === 400) return null
      throw error
    }
  },

  getClients: (_space, filters) => workspaceApi.clients.list(filters),
  getClient: (_space, clientId) => workspaceApi.clients.get(clientId),
  createClient: (_space, _userId, input) => workspaceApi.clients.create(input),
  updateClient: (_space, clientId, input, expected) =>
    workspaceApi.clients.update(clientId, input, expected),
  archiveClient: (_space, clientId) => workspaceApi.clients.archive(clientId),

  getListings: (_space, filters) => workspaceApi.listings.list(filters),
  getListing: (_space, listingId) => workspaceApi.listings.get(listingId),
  createListing: (_space, _userId, input) => workspaceApi.listings.create(input),
  updateListing: (_space, listingId, input, expected) =>
    workspaceApi.listings.update(listingId, input, expected),
  patchListing: (_space, listingId, patch) => workspaceApi.listings.patch(listingId, patch),
  archiveListing: (_space, listingId) => workspaceApi.listings.archive(listingId),
  restoreListing: (_space, listingId) => workspaceApi.listings.restore(listingId),
  deleteListing: (_space, listingId) => workspaceApi.listings.remove(listingId),

  getMedia: (_space, filters) => workspaceApi.media.list(filters),
  getMediaUsage: (_space, assetId) => workspaceApi.media.usage(assetId),
  uploadMedia: (_space, _userId, upload) => workspaceApi.media.upload(upload),
  updateMedia: (_space, assetId, patch) => workspaceApi.media.update(assetId, patch),
  async deleteMedia(_space, assetId) {
    await workspaceApi.media.remove(assetId)
  },

  getActivityEvents: (_space, limit) => workspaceApi.dashboard.activity(limit),
  getDashboardStats: () => workspaceApi.dashboard.stats(),
}
