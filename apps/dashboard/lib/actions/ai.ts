"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { User } from "@autocore/utils"
import { z } from "zod"
import { errorMessage } from "../api/errors"
import { workspaceApi } from "../api/workspace"
import { isMockMode } from "../config"
import { ROUTES } from "../constants/routes"
import { removeMockAiKey, saveMockAiKey } from "../mock/ai-key"
import { getSessionUser } from "../session"

const keySchema = z.string().trim().max(200).regex(/^sk-or-\S{10,}$/)

async function requireOwner(): Promise<User | null> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)
  return user.role === "BUSINESS_OWNER" ? user : null
}

const NOT_OWNER = { error: "Only the business owner can manage the OpenRouter key" }

/** The key passes through to the Backend. It is never returned, logged or kept here. */
export async function saveAiKeyAction(input: string): Promise<{ error?: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  const key = keySchema.safeParse(input)
  if (!key.success) return { error: "Enter an OpenRouter API key. It starts with sk-or-" }
  try {
    if (isMockMode()) saveMockAiKey(owner.businessSpaceId, owner.displayName, key.data)
    else await workspaceApi.ai.save(key.data)
    revalidatePath(ROUTES.settingsAi)
    return {}
  } catch (error) {
    return { error: errorMessage(error, "The key could not be saved") }
  }
}

export async function testAiKeyAction(): Promise<{ ok: boolean; message: string }> {
  const owner = await requireOwner()
  if (!owner) return { ok: false, message: NOT_OWNER.error }
  if (isMockMode()) {
    return { ok: false, message: "Demo mode does not contact OpenRouter. Connect to Nhost to test it." }
  }
  try {
    const { ok, message } = await workspaceApi.ai.test()
    // The test can change the key's state.
    revalidatePath(ROUTES.settingsAi)
    return { ok, message }
  } catch (error) {
    return { ok: false, message: errorMessage(error, "The key could not be tested") }
  }
}

export async function removeAiKeyAction(): Promise<{ error?: string }> {
  const owner = await requireOwner()
  if (!owner) return NOT_OWNER
  try {
    if (isMockMode()) removeMockAiKey(owner.businessSpaceId)
    else await workspaceApi.ai.remove()
    revalidatePath(ROUTES.settingsAi)
    return {}
  } catch (error) {
    return { error: errorMessage(error, "The key could not be removed") }
  }
}
