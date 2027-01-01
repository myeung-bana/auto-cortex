"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { generalSettingsSchema, type GeneralSettingsInput } from "@autocore/utils"
import { errorMessage } from "../api/errors"
import { ROUTES } from "../constants/routes"
import { getDataProvider } from "../data"
import { getSessionUser } from "../session"

export async function saveGeneralSettingsAction(
  input: GeneralSettingsInput
): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) return { error: "Your session has ended. Sign in again to save." }
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can change these settings" }
  }
  const parsed = generalSettingsSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  try {
    await getDataProvider().updateGeneralSettings(user.businessSpaceId, parsed.data)
  } catch (error) {
    return { error: errorMessage(error, "The settings could not be saved") }
  }
  // The header shows the name and every page shows dates in the timezone.
  revalidatePath("/", "layout")
  return {}
}

/** An empty address stops the website's forms from sending. */
export async function saveEnquiryInboxAction(enquiryEmail: string): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) return { error: "Your session has ended. Sign in again to save." }
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can change the enquiries inbox" }
  }
  const parsed = z.union([z.literal(""), z.string().email()]).safeParse(enquiryEmail.trim())
  if (!parsed.success) return { error: "Enter a valid email address" }

  try {
    await getDataProvider().setEnquiryInbox(user.businessSpaceId, parsed.data)
  } catch (error) {
    return { error: errorMessage(error, "The inbox could not be saved") }
  }
  revalidatePath(ROUTES.settingsWebsite)
  return {}
}

export async function sendTestEmailAction(to: string): Promise<{ error?: string }> {
  const user = await getSessionUser()
  if (!user) return { error: "Your session has ended. Sign in again to send a test." }
  if (user.role !== "BUSINESS_OWNER") {
    return { error: "Only the business owner can send a test email" }
  }
  const parsed = z.string().trim().email().safeParse(to)
  if (!parsed.success) return { error: "Enter a valid email address" }

  try {
    await getDataProvider().sendTestEmail(parsed.data)
    return {}
  } catch (error) {
    return { error: errorMessage(error, "The test email could not be sent") }
  }
}
