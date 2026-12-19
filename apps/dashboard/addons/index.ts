import type { WorkspaceModule } from "../lib/modules/types"

/**
 * Add-on modules for this install. Core ships this list empty.
 *
 * A client instance registers its bespoke modules here and puts their pages
 * under app/(workspace)/addons/<id>/. See addons/README.md.
 */
export const ADDON_MODULES: WorkspaceModule[] = []
