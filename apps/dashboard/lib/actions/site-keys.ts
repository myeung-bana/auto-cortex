"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { User } from "@autocore/utils"
import { errorMessage } from "../api/errors"
import { workspaceApi } from "../api/workspace"
import { isMockMode } from "../config"
import { ROUTES } from "../constants/routes"
import type { NewSiteKey } from "../data/types"
import { createMockSiteKey, removeMockSiteKey } from "../mock/site-keys"
import { getSessionUser } from "../session"

async function requireOwner(): Promise<User | null> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  return user.role === "BUSINESS_OWNER" ? user : null
}

const NOT_OWNER = { error: "Only the business owner can manage website keys" }

export async function createSiteKeyAction(
  name: string
): Promise<{ created: NewSiteKey } | { error: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  const trimmed = name.trim()
  if (!trimmed) return { error: "Enter a name for this key" }
  try {
    const created = isMockMode()
      ? createMockSiteKey(owner.businessSpaceId, owner.displayName, trimmed)
      : await workspaceApi.siteKeys.create(trimmed)
    revalidatePath(ROUTES.settingsWebsite)
    return { created }
  } catch (error) {
    return { error: errorMessage(error, "The key could not be created") }
  }
}

export async function removeSiteKeyAction(keyId: string): Promise<{ error?: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  try {
    if (isMockMode()) removeMockSiteKey(owner.businessSpaceId, keyId)
    else await workspaceApi.siteKeys.remove(keyId)
    revalidatePath(ROUTES.settingsWebsite)
    return {}
  } catch (error) {
    return { error: errorMessage(error, "The key could not be removed") }
  }
}
