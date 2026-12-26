"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getDataProvider } from "../data"
import { ROUTES } from "../constants/routes"
import { saveError, type SaveResult } from "../save-result"
import { getSessionUser } from "../session"
import { flashToast } from "../toast/flash"
import type { Client, CreateClientInput } from "@autocore/utils"

export async function createClientAction(input: CreateClientInput): Promise<SaveResult> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  let client: Client
  try {
    client = await getDataProvider().createClient(user.businessSpaceId, user.id, input)
  } catch (error) {
    return saveError(error, "The client could not be saved")
  }

  revalidatePath(ROUTES.clients)
  revalidatePath(ROUTES.dashboard)
  await flashToast({ type: "success", message: "Client saved" })
  redirect(ROUTES.clientDetail(client.id))
}

/** With `expectedUpdatedAt`, refuses when the client changed after the caller read it. */
export async function updateClientAction(
  clientId: string,
  input: Partial<CreateClientInput>,
  expectedUpdatedAt?: string
): Promise<SaveResult> {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  let result: SaveResult = {}
  try {
    const client = await getDataProvider().updateClient(
      user.businessSpaceId,
      clientId,
      input,
      expectedUpdatedAt
    )
    if (!client) return { error: "This client no longer exists" }
  } catch (error) {
    result = saveError(error, "The client could not be saved")
    if (!result.changed) return result
  }

  revalidatePath(ROUTES.clients)
  revalidatePath(ROUTES.clientDetail(clientId), "layout")
  if (result.changed) return result
  await flashToast({ type: "success", message: "Client saved" })
  redirect(ROUTES.clientDetail(clientId))
}

export async function archiveClientAction(clientId: string) {
  const user = await getSessionUser()
  if (!user) redirect(ROUTES.login)

  const provider = getDataProvider()
  await provider.archiveClient(user.businessSpaceId, clientId)

  revalidatePath(ROUTES.clients)
  revalidatePath(ROUTES.dashboard)
  redirect(ROUTES.clients)
}
