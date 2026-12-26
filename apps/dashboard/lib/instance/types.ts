import type { BusinessNature } from "@autocore/utils"

/**
 * Everything that differs between one client install and another.
 * Core ships a default in `apps/dashboard/instance.config.ts`; a client
 * instance replaces that one file and never edits core code.
 */
export interface InstanceConfig {
  /** Short id for this install, e.g. "core" or "vins-motors". */
  id: string
  product: {
    /** Shown in the browser title, login card and sidebar. */
    name: string
    /** Name under the installed app's icon, 12 characters or fewer. Defaults to name. */
    shortName?: string
    /** Meta description and login subtitle context. */
    description: string
    /** Optional logo (path under /public or absolute URL). Falls back to an icon. */
    logoUrl?: string | null
    /**
     * Folder under /public with this install's app icons, e.g. "/brand/icons".
     * It must hold icon-192.png, icon-512.png, maskable-512.png (artwork inside
     * the middle 80%) and apple-touch-icon.png (180 px, no transparency).
     * Defaults to the core icons in "/icons".
     */
    appIconsPath?: string
    /** Second line under "Master Console" in the platform sidebar. */
    platformLabel: string
  }
  theme: {
    /**
     * OKLCH hue for the brand colour (buttons, focus rings, active sidebar item,
     * links). null keeps the default Citrus lime in packages/ui/src/globals.css.
     * Examples: 36 orange, 130 lime, 250 blue, 300 purple.
     */
    primaryHue: number | null
  }
  locale: {
    /** BCP 47 locale for dates and numbers, e.g. "en-HK". */
    format: string
    /** IANA timezone for a space that has not chosen its own in Settings. */
    timeZone: string
    /**
     * Second language for taxonomy names (stored in the name_zh / label_zh columns).
     * null hides those fields.
     */
    secondaryNames: { label: string } | null
  }
  money: {
    /** Default ISO 4217 currency for new prices, e.g. "HKD". */
    currency: string
    /** Unit shown and stored for mileage. */
    distanceUnit: "km" | "mi"
  }
  /** Business natures this install offers when creating a Business Space. */
  verticals: BusinessNature[]
  modules: {
    /** Module ids switched off for the whole install, e.g. ["taxonomies"]. */
    disabled: string[]
  }
  /** Prefix for session cookies, so two installs on one domain never clash. */
  cookiePrefix: string
  support: {
    email: string | null
  }
}
