import { ROUTES } from "../constants/routes"
import { TAXONOMY_CONFIGS } from "../taxonomies/registry"
import type { WorkspaceModule } from "./types"

/** The modules every install ships with. Order leaves gaps so add-ons can slot in between. */
export const CORE_MODULES: WorkspaceModule[] = [
  { id: "dashboard", label: "Dashboard", href: ROUTES.dashboard, icon: "LayoutDashboard", order: 0 },
  { id: "clients", label: "Clients", href: ROUTES.clients, icon: "Users", order: 10 },
  { id: "listings", label: "Listings", href: ROUTES.listings, icon: "Car", order: 20 },
  { id: "media", label: "Media Library", href: ROUTES.media, icon: "Images", order: 25 },
  {
    id: "user-management",
    label: "User Management",
    href: ROUTES.userManagement,
    icon: "UserCog",
    ownerOnly: true,
    order: 30,
  },
  {
    id: "taxonomies",
    label: "Taxonomies",
    href: "/taxonomies",
    icon: "Tags",
    order: 40,
    children: TAXONOMY_CONFIGS.map((item) => ({
      label: item.label,
      href: `/taxonomies/${item.key}`,
    })),
  },
  { id: "mcp", label: "MCP", href: ROUTES.mcp, icon: "Plug", ownerOnly: true, order: 50 },
  {
    id: "settings",
    label: "Settings",
    href: ROUTES.settings,
    icon: "Settings",
    placement: "footer",
    order: 100,
  },
  {
    id: "help",
    label: "Help",
    href: ROUTES.help,
    icon: "CircleHelp",
    placement: "footer",
    // Always the last entry, also after add-ons.
    order: Number.MAX_SAFE_INTEGER,
  },
]
