export interface Release {
  version: string
  /** Release day, YYYY-MM-DD. */
  date: string
  title: string
  /** What changed, in words the people using the app will understand. */
  highlights: string[]
}

/**
 * Release history shown on the Help page, newest first.
 * Add an entry in every release commit, together with the version in package.json.
 */
export const RELEASES: Release[] = [
  {
    version: "0.16.0",
    date: "2027-01-01",
    title: "Website enquiries",
    highlights: [
      "Messages from the forms on your website can be emailed to you.",
      "Business Owners choose the inbox under Settings, Website. Leave it blank to switch them off.",
      "Enquiries are not saved here, so the email is the only copy.",
    ],
  },
  {
    version: "0.15.0",
    date: "2027-01-01",
    title: "Website keys",
    highlights: [
      "Business Owners can connect their own website under Settings, Website.",
      "Create a key for the website, and remove it to disconnect the website at once.",
      "The website shows listings that are Available or Reserved, and can't change anything.",
    ],
  },
  {
    version: "0.14.0",
    date: "2026-12-28",
    title: "Document scanning",
    highlights: [
      "Add Listing can fill in the form from a photo or PDF of the Hong Kong Vehicle Registration Document.",
      "Cover or crop the owner's details on your device before anything is sent.",
      "Each field shows what the document said and whether to check it. Confirm the chassis number, then save as a draft.",
      "Business Owners add their own OpenRouter key under Settings, AI scanning. Nobody can see the full key again.",
      "The same page switches scanning on or off and limits how many scans you can do in 24 hours.",
    ],
  },
  {
    version: "0.13.0",
    date: "2026-12-28",
    title: "Easier listings",
    highlights: [
      "Archived listings have their own tab. Restore them, or delete them permanently as a Business Owner.",
      "Search opens over the whole page, suggests your listings as you type and forgives typos.",
      "Listings show 25 per page, with buttons to the first and last page.",
      "The list has a Make column.",
      "Choose the status in its own section, and use Save or Save and publish on a draft.",
    ],
  },
  {
    version: "0.12.0",
    date: "2026-12-27",
    title: "Claude can edit",
    highlights: [
      "Choose Read only or Read and edit when you create a key on the MCP page.",
      "With an edit key, Claude can add, change, publish and archive listings and clients, and add photos.",
      "Listings that Claude adds always start as drafts.",
      "Keys you already have stay read only.",
      "Wuling and MPV are in the lists.",
    ],
  },
  {
    version: "0.11.0",
    date: "2026-12-26",
    title: "Connect Claude",
    highlights: [
      "Business Owners can create keys on the MCP page to connect Claude.",
      "Copy a ready-made setup for Claude Desktop, Claude Code or Claude on the web.",
      "Claude can look up listings and clients, but can't change anything.",
      "Remove a key to disconnect Claude at once.",
      "Drafts are now found with the status filter on Listings.",
    ],
  },
  {
    version: "0.10.0",
    date: "2026-12-26",
    title: "Safe editing and MCP page",
    highlights: [
      "Save a listing as a draft and publish it when it is ready.",
      "A warning when someone else changed a listing or client after you opened it.",
      "Save only the fields you changed and keep the other person's edits.",
      "Listings and clients refresh when you come back to the page.",
      "MCP page with drafts to review. Connecting Claude comes later.",
    ],
  },
  {
    version: "0.9.0",
    date: "2026-12-26",
    title: "Team management and Help",
    highlights: [
      "Invite someone as a User or Business Owner, with a temporary password by email.",
      "New people choose their own password the first time they sign in.",
      "Open a person to edit, deactivate, reactivate or remove them.",
      "Every business space always keeps at least one active Business Owner.",
      "Help page with the app version and release history.",
      "Clear messages when you sign in or save something.",
    ],
  },
  {
    version: "0.8.0",
    date: "2026-12-26",
    title: "Settings, email and installable app",
    highlights: [
      "General settings: business name, site title, tagline and timezone.",
      "Email Servers: see the email setup and send a test email.",
      "Choose a listing's engine size from a list.",
      "Full-height menu, with a drawer on phones.",
      "Install the dashboard as an app on a computer or phone.",
    ],
  },
  {
    version: "0.7.0",
    date: "2026-12-26",
    title: "Sectioned listing form",
    highlights: [
      "Add and edit listings on one page in six sections.",
      "Drag and drop a featured image and gallery, linked to the Media Library.",
      "A warning before unsaved changes are lost.",
    ],
  },
  {
    version: "0.6.1",
    date: "2026-12-26",
    title: "Listing features fix",
    highlights: ["Listings show every feature, including ones without a category."],
  },
  {
    version: "0.6.0",
    date: "2026-12-25",
    title: "Media library",
    highlights: [
      "Upload images once and reuse them across listings.",
      "See where each image is used.",
    ],
  },
  {
    version: "0.5.0",
    date: "2026-12-19",
    title: "Citrus look and app shell",
    highlights: ["A new look in light and dark.", "A sidebar that shrinks to icons."],
  },
  {
    version: "0.4.0",
    date: "2026-12-19",
    title: "Configurable core",
    highlights: ["Name, brand colour, currency and sections can be set for each business."],
  },
  {
    version: "0.3.0",
    date: "2026-12-15",
    title: "Seat packages, owner picker and theme",
    highlights: ["Seat packages of 5, 20 or unlimited users.", "Light and dark theme switch."],
  },
  {
    version: "0.2.0",
    date: "2026-12-15",
    title: "Live backend, two portals and Master Console",
    highlights: [
      "Real accounts and saved data.",
      "Taxonomies and User Management.",
      "Master Console for platform admins.",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-15",
    title: "First prototype",
    highlights: ["Dashboard, clients and listings with sample data."],
  },
]
