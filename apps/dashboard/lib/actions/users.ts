"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { InviteUserInput } from "@autocore/utils"
import { workspaceApi, type InviteResponse } from "../api/workspace"
import { ApiError, errorMessage } from "../api/errors"
import { isMockMode } from "../config"
import { ROUTES } from "../constants/routes"
import { inviteMockUser } from "../mock/invites"
import { getSessionUser } from "../session"

export interface InviteResult {
  /** Nothing was saved. */
  error?: string
  /** The person was added, but the email did not go out. */
  warning?: string
}

async function send(
  run: (businessSpaceId: string) => Promise<InviteResponse | void>
): Promise<InviteResult> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can invite users" }
  }
  try {
    const response = await run(user.businessSpaceId)
    revalidatePath(ROUTES.userManagement)
    revalidatePath(ROUTES.settings)
    if (!response || response.inviteSent) return {}
    return { warning: response.reason ?? "The email could not be sent." }
  } catch (error) {
    return { error: errorMessage(error, "The invitation could not be sent") }
  }
}

export async function inviteUserAction(input: InviteUserInput): Promise<InviteResult> {
  return send(async (businessSpaceId) =>
    isMockMode() ? inviteMockUser(businessSpaceId, input) : workspaceApi.users.invite(input)
  )
}

export async function resendInviteAction(userId: string): Promise<InviteResult> {
  return send(async () => {
    if (isMockMode()) throw new ApiError(409, "Demo mode does not send email.")
    return workspaceApi.users.resendInvite(userId)
  })
}
