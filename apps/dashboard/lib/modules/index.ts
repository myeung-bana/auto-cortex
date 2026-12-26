import type { BusinessSpace, User } from "@autocore/utils"
import { ADDON_MODULES } from "../../addons"
import { instance } from "../instance"
import { CORE_MODULES } from "./core"
import type { WorkspaceModule } from "./types"

export type { WorkspaceModule } from "./types"

/** Modules that must stay on: without them a space cannot be used, configured or supported. */
const REQUIRED = new Set(["dashboard", "settings", "help"])

function buildRegistry(): WorkspaceModule[] {
  const modules = [
    ...CORE_MODULES.map((m) => ({ ...m, core: true })),
    ...ADDON_MODULES.map((m) => ({ ...m, core: false })),
  ]
  const seen = new Set<string>()
  for (const m of modules) {
    if (seen.has(m.id)) throw new Error(`Duplicate workspace module id "${m.id}"`)
    seen.add(m.id)
    if (!m.core && !m.href.startsWith("/addons/")) {
      throw new Error(`Add-on module "${m.id}" must live under /addons/ (got ${m.href})`)
    }
  }
  return modules.sort((a, b) => a.order - b.order)
}

const REGISTRY = buildRegistry()

/** Every module known to this install (core + add-ons), including disabled ones. */
export function allModules(): WorkspaceModule[] {
  return REGISTRY
}

function disabledFor(space?: Pick<BusinessSpace, "settings"> | null): Set<string> {
  const ids = [...instance.modules.disabled, ...(space?.settings?.disabledModules ?? [])]
  return new Set(ids.filter((id) => !REQUIRED.has(id)))
}

/** Modules a platform admin may switch off per space: not required, not already off for the install. */
export function toggleableModules(): { id: string; label: string }[] {
  return REGISTRY.filter((m) => !REQUIRED.has(m.id) && !instance.modules.disabled.includes(m.id)).map(
    (m) => ({ id: m.id, label: m.label })
  )
}

/** Modules this user can see in this space, in sidebar order. */
export function modulesFor(
  user: Pick<User, "role">,
  space?: Pick<BusinessSpace, "settings"> | null
): WorkspaceModule[] {
  const disabled = disabledFor(space)
  return REGISTRY.filter(
    (m) => !disabled.has(m.id) && (!m.ownerOnly || user.role === "BUSINESS_OWNER")
  )
}

/** Whether a module is on for this user in this space, for features that link into it. */
export function hasModule(
  id: string,
  user: Pick<User, "role">,
  space?: Pick<BusinessSpace, "settings"> | null
): boolean {
  return modulesFor(user, space).some((m) => m.id === id)
}

/** The module a path belongs to (longest matching href), or null for paths no module owns. */
export function moduleForPath(pathname: string): WorkspaceModule | null {
  let match: WorkspaceModule | null = null
  for (const m of REGISTRY) {
    const owns =
      m.href === "/" ? pathname === "/" : pathname === m.href || pathname.startsWith(`${m.href}/`)
    if (owns && (!match || m.href.length > match.href.length)) match = m
  }
  return match
}

/** Whether this user may open this path in this space. Paths owned by no module are allowed. */
export function canOpenPath(
  pathname: string,
  user: Pick<User, "role">,
  space?: Pick<BusinessSpace, "settings"> | null
): boolean {
  const owner = moduleForPath(pathname)
  if (!owner) return true
  return hasModule(owner.id, user, space)
}
