"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { InviteUserInput, UpdateUserInput, User } from "@autocore/utils"
import { workspaceApi, type InviteResponse } from "../api/workspace"
import { ApiError, errorMessage } from "../api/errors"
import { isMockMode } from "../config"
import { ROUTES } from "../constants/routes"
import {
  inviteMockUser,
  removeMockUser,
  setMockUserActive,
  updateMockUser,
} from "../mock/users"
import { getSessionUser } from "../session"
import { flashToast } from "../toast/flash"

export interface InviteResult {
  /** Nothing was saved. */
  error?: string
  /** The person was added, but the email did not go out. */
  warning?: string
}

/** Runs as the signed-in owner and refreshes every page that shows people or seats. */
async function asOwner<T>(run: (owner: User) => Promise<T> | T): Promise<{ value: T } | { error: string }> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can manage users" }
  }
  try {
    const value = await run(user)
    revalidatePath(ROUTES.userManagement, "layout")
    revalidatePath(ROUTES.dashboard)
    return { value }
  } catch (error) {
    return { error: errorMessage(error, "The change could not be saved") }
  }
}

async function send(run: (owner: User) => Promise<InviteResponse> | void): Promise<InviteResult> {
  const result = await asOwner<InviteResponse | void>(run)
  if ("error" in result) return result
  if (!result.value || result.value.inviteSent) return {}
  return { warning: result.value.reason ?? "The email could not be sent." }
}

export async function inviteUserAction(input: InviteUserInput): Promise<InviteResult> {
  return send((owner) =>
    isMockMode() ? inviteMockUser(owner.businessSpaceId, input) : workspaceApi.users.invite(input)
  )
}

export async function resendInviteAction(userId: string): Promise<InviteResult> {
  return send(() => {
    if (isMockMode()) throw new ApiError(409, "Demo mode does not send email.")
    return workspaceApi.users.resendInvite(userId)
  })
}

export async function updateUserAction(
  userId: string,
  input: UpdateUserInput
): Promise<{ error?: string }> {
  const result = await asOwner<unknown>((owner) =>
    isMockMode() ? updateMockUser(owner, userId, input) : workspaceApi.users.update(userId, input)
  )
  return "error" in result ? result : {}
}

export async function setUserActiveAction(
  userId: string,
  isActive: boolean
): Promise<{ error?: string }> {
  const result = await asOwner<unknown>((owner) =>
    isMockMode()
      ? setMockUserActive(owner, userId, isActive)
      : workspaceApi.users.setActive(userId, isActive)
  )
  return "error" in result ? result : {}
}

export async function removeUserAction(userId: string): Promise<{ error?: string }> {
  const result = await asOwner<unknown>((owner) =>
    isMockMode() ? removeMockUser(owner, userId) : workspaceApi.users.remove(userId)
  )
  if ("error" in result) return result
  await flashToast({ type: "success", message: "User removed" })
  redirect(ROUTES.userManagement)
}
