import "server-only"
import type { InviteUserInput, UpdateUserInput, User, UserDetail } from "@autocore/utils"
import { ApiError } from "../api/errors"
import { countSeatsUsed, generateId, getMemoryStore } from "../data/memory-store"

/** Demo user management, with the Backend's rules (functions/workspace-users.ts). */

/** No email is sent; the person appears under the demo accounts on the login page. */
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

const canSignIn = (user: User) => user.isActive && (user.inviteStatus ?? "ACTIVE") === "ACTIVE"

function findMockUser(businessSpaceId: string, userId: string) {
  return getMemoryStore().users.find(
    (user) => user.id === userId && user.businessSpaceId === businessSpaceId
  )
}

function requireMockUser(actor: User, userId: string) {
  const user = findMockUser(actor.businessSpaceId, userId)
  if (!user) throw new ApiError(404, "User not found")
  return user
}

export function getMockUser(businessSpaceId: string, userId: string): UserDetail | null {
  const user = findMockUser(businessSpaceId, userId)
  if (!user) return null
  const otherOwner = getMemoryStore().users.some(
    (other) =>
      other.id !== userId &&
      other.businessSpaceId === businessSpaceId &&
      other.role === "BUSINESS_OWNER" &&
      canSignIn(other)
  )
  return {
    ...user,
    lastSeenAt: (user.inviteStatus ?? "ACTIVE") === "ACTIVE" ? user.createdAt : null,
    isLastOwner: user.role === "BUSINESS_OWNER" && canSignIn(user) && !otherOwner,
  }
}

// The actor is always an active owner who cannot target themselves, so one owner always remains.

export function updateMockUser(actor: User, userId: string, input: UpdateUserInput) {
  const user = requireMockUser(actor, userId)
  if (input.role !== user.role && userId === actor.id) {
    throw new ApiError(409, "You cannot change your own role")
  }
  user.displayName = input.displayName.trim()
  user.role = input.role
}

export function setMockUserActive(actor: User, userId: string, isActive: boolean) {
  const user = requireMockUser(actor, userId)
  if (userId === actor.id) throw new ApiError(409, "You cannot deactivate your own account")
  const store = getMemoryStore()
  const space = store.businessSpaces.find((item) => item.id === actor.businessSpaceId)
  if (isActive && space && countSeatsUsed(store, space.id) >= space.seatLimit) {
    throw new ApiError(409, "Every seat in this Business Space is in use")
  }
  user.isActive = isActive
}

export function removeMockUser(actor: User, userId: string) {
  const user = requireMockUser(actor, userId)
  if (userId === actor.id) throw new ApiError(409, "You cannot remove your own account")
  const store = getMemoryStore()
  store.users.splice(store.users.indexOf(user), 1)
}
