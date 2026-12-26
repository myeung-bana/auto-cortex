import "server-only"
import type { InviteUserInput, User } from "@autocore/utils"
import { ApiError } from "../api/errors"
import { countSeatsUsed, generateId, getMemoryStore } from "../data/memory-store"

/** Demo invitations: no email; the person appears under the demo accounts on the login page. */
export function inviteMockUser(businessSpaceId: string, input: InviteUserInput) {
  const store = getMemoryStore()
  const email = input.email.trim().toLowerCase()
  const space = store.businessSpaces.find((item) => item.id === businessSpaceId)
  if (space && countSeatsUsed(store, businessSpaceId) >= space.seatLimit) {
    throw new ApiError(409, "Every seat in this Business Space is in use")
  }
  if (store.users.some((user) => user.email.toLowerCase() === email)) {
    throw new ApiError(409, "A user with this email already exists")
  }
  store.users.push({
    id: generateId("user"),
    businessSpaceId,
    role: input.role,
    displayName: input.displayName.trim(),
    email,
    inviteStatus: "INVITED",
    isActive: true,
    createdAt: new Date().toISOString(),
  })
}

export function activateMockUser(user: User) {
  const stored = getMemoryStore().users.find((item) => item.id === user.id)
  if (stored) stored.inviteStatus = "ACTIVE"
}
