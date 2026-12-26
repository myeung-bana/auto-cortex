"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { User } from "@autocore/utils"
import { errorMessage } from "../api/errors"
import { workspaceApi } from "../api/workspace"
import { isMockMode } from "../config"
import { ROUTES } from "../constants/routes"
import type { NewMcpKey } from "../data/types"
import { createMockMcpKey, removeMockMcpKey } from "../mock/mcp-keys"
import { getSessionUser } from "../session"

async function requireOwner(): Promise<User | null> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  return user.role === "BUSINESS_OWNER" ? user : null
}

const NOT_OWNER = { error: "Only the business owner can manage keys" }

export async function createMcpKeyAction(
  name: string,
  canEdit: boolean
): Promise<{ created: NewMcpKey } | { error: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  const trimmed = name.trim()
  if (!trimmed) return { error: "Enter a name for this key" }
  try {
    const created = isMockMode()
      ? createMockMcpKey(owner.businessSpaceId, owner.displayName, trimmed, canEdit)
      : await workspaceApi.mcp.create(trimmed, canEdit)
    revalidatePath(ROUTES.mcp)
    return { created }
  } catch (error) {
    return { error: errorMessage(error, "The key could not be created") }
  }
}

export async function removeMcpKeyAction(keyId: string): Promise<{ error?: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  try {
    if (isMockMode()) removeMockMcpKey(owner.businessSpaceId, keyId)
    else await workspaceApi.mcp.remove(keyId)
    revalidatePath(ROUTES.mcp)
    return {}
  } catch (error) {
    return { error: errorMessage(error, "The key could not be removed") }
  }
}
