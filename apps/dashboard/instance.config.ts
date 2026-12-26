import type { InstanceConfig } from "./lib/instance/types"

/**
 * Instance configuration — the one file a client install replaces.
 *
 * Core keeps these defaults. A client instance (for example Vins Motors)
 * overwrites this file with its own values and adds its brand assets under
 * public/brand/. Do not edit core code to change anything listed here.
 */
const instanceConfig: InstanceConfig = {
  id: "core",
  product: {
    name: "AutoCore",
    description: "Automotive CRM/CMS platform for dealers and luxury rentals",
    logoUrl: null,
    platformLabel: "AutoCore platform",
  },
  theme: {
    primaryHue: null,
  },
  locale: {
    format: "en-HK",
    timeZone: "Asia/Hong_Kong",
    secondaryNames: { label: "Traditional Chinese" },
  },
  money: {
    currency: "HKD",
    distanceUnit: "km",
  },
  verticals: ["SECOND_HAND_DEALER", "LUXURY_CAR_RENTAL"],
  modules: {
    disabled: [],
  },
  cookiePrefix: "autocore",
  support: {
    email: null,
  },
}

export default instanceConfig
