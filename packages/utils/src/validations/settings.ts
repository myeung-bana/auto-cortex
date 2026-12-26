import { z } from "zod"

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const generalSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the business space name")
    .max(200, "Use 200 characters or fewer"),
  siteTitle: z.string().trim().max(100, "Use 100 characters or fewer"),
  tagline: z.string().trim().max(200, "Use 200 characters or fewer"),
  timezone: z.string().refine(isTimeZone, "Choose a timezone"),
})

export type GeneralSettingsInput = z.infer<typeof generalSettingsSchema>
