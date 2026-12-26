import type { BusinessSpace } from "@autocore/utils"
import { instance } from "../instance"

export interface TimeZoneGroup {
  region: string
  zones: { value: string; label: string }[]
}

export function spaceTimeZone(space: Pick<BusinessSpace, "settings">): string {
  return space.settings?.timezone || instance.locale.timeZone
}

function offset(timeZone: string, now: Date): string {
  const parts = new Intl.DateTimeFormat("en", { timeZone, timeZoneName: "shortOffset" })
  return parts.formatToParts(now).find((part) => part.type === "timeZoneName")?.value ?? ""
}

/**
 * Every timezone by region, city first ("Hong Kong (GMT+8)") so typing a city finds it.
 * `current` is always included. Build it on the server: browsers' lists differ slightly.
 */
export function timeZoneGroups(current: string): TimeZoneGroup[] {
  const now = new Date()
  const groups = new Map<string, TimeZoneGroup["zones"]>()
  for (const value of new Set([...Intl.supportedValuesOf("timeZone"), current, "UTC"])) {
    const [region, ...city] = value.split("/")
    const name = city.length > 0 ? city.reverse().join(", ").replaceAll("_", " ") : value
    const group = city.length > 0 ? region : "Other"
    const zoneOffset = offset(value, now)
    const label = name === zoneOffset ? name : `${name} (${zoneOffset})`
    groups.set(group, [...(groups.get(group) ?? []), { value, label }])
  }
  return [...groups]
    .map(([region, zones]) => ({
      region,
      zones: zones.sort((a, b) => a.label.localeCompare(b.label)),
    }))
    .sort((a, b) => Number(a.region === "Other") - Number(b.region === "Other") || a.region.localeCompare(b.region))
}
