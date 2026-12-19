/**
 * A section of the Business Space app: a sidebar entry plus every route under `href`.
 * Core modules and client add-ons both use this shape.
 */
export interface WorkspaceModule {
  /** Unique id, used in instance.config.ts `modules.disabled` and space settings `disabledModules`. */
  id: string
  label: string
  /** Root route. Every path under it belongs to this module ("/" matches only the home page). */
  href: string
  /** Lucide icon name from MODULE_ICONS in components/layout/app-sidebar.tsx. */
  icon: string
  /** "main" (default) lists it with the other sections; "footer" pins it to the bottom. */
  placement?: "main" | "footer"
  /** Only Business Owners see and open it. */
  ownerOnly?: boolean
  /** Sub-entries shown in a collapsible group. */
  children?: { label: string; href: string }[]
  /** Sort order in the sidebar; core uses 0–100 in steps of 10. */
  order: number
  /** Set by the registry: true for core modules, false for add-ons. */
  core?: boolean
}
