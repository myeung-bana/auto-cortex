import instanceConfig from "../../instance.config"
import type { InstanceConfig } from "./types"

export type { InstanceConfig } from "./types"

function validate(config: InstanceConfig): InstanceConfig {
  const problems: string[] = []
  if (!config.product.name.trim()) problems.push("product.name is empty")
  if (!/^[A-Z]{3}$/.test(config.money.currency)) problems.push("money.currency must be a 3-letter ISO code")
  if (!/^[a-z0-9-]+$/.test(config.cookiePrefix)) problems.push("cookiePrefix must be lower-case letters, digits or dashes")
  if (config.verticals.length === 0) problems.push("verticals must list at least one business nature")
  const hue = config.theme.primaryHue
  if (hue != null && (hue < 0 || hue > 360)) problems.push("theme.primaryHue must be 0–360 or null")
  if (problems.length > 0) {
    throw new Error(`instance.config.ts is invalid: ${problems.join("; ")}`)
  }
  return config
}

/** The validated configuration of this install. Safe in server, client and middleware code. */
export const instance: InstanceConfig = validate(instanceConfig)

/** Session cookie name for this install, e.g. cookieName("access-token") → "autocore-access-token". */
export function cookieName(suffix: string): string {
  return `${instance.cookiePrefix}-${suffix}`
}

/** URL of an app icon, from the instance's own folder when it has one. */
export function appIcon(file: string): string {
  return `${(instance.product.appIconsPath ?? "/icons").replace(/\/+$/, "")}/${file}`
}

/**
 * CSS that overrides the brand hue from packages/ui/src/globals.css.
 * Unlayered, so it wins over the @layer base defaults. null when the default hue is kept.
 */
export function brandCss(): string | null {
  const hue = instance.theme.primaryHue
  if (hue == null) return null
  // Same shape as the default lime: a light, vivid fill with near-black text on
  // it, and a darker shade for text and icons on a white page.
  const fill = `oklch(0.8 0.17 ${hue})`
  const onFill = "oklch(0.145 0 0)"
  const textOnLight = `oklch(0.52 0.15 ${hue})`
  const shared = [
    ["--primary", fill],
    ["--ring", fill],
    ["--chart-1", fill],
    ["--sidebar-primary", fill],
    ["--primary-foreground", onFill],
    ["--sidebar-primary-foreground", onFill],
  ]
  // html:root / html.dark outrank the defaults in globals.css wherever the stylesheet loads.
  const css = (pairs: string[][]) => pairs.map(([name, value]) => `${name}: ${value};`).join(" ")
  return (
    `html:root { ${css([...shared, ["--primary-text", textOnLight]])} } ` +
    `html.dark { ${css([...shared, ["--primary-text", fill]])} }`
  )
}

/** "Mileage (km)" style label for the configured distance unit. */
export function mileageLabel(): string {
  return `Mileage (${instance.money.distanceUnit})`
}
