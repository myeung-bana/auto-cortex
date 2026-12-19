# Add-ons

Bespoke features for one client install live here and in `app/(workspace)/addons/`, never in core files. Core ships both folders empty.

## Add a module

1. Register it in `addons/index.ts`:

   ```ts
   export const ADDON_MODULES: WorkspaceModule[] = [
     { id: "trade-in", label: "Trade-ins", href: "/addons/trade-in", icon: "Repeat", order: 25 },
   ]
   ```

   - `id` must be unique; `href` must start with `/addons/`.
   - `order` places it in the sidebar (core uses 0, 10, 20 … 100).
   - `icon` is a name from `MODULE_ICONS` in `components/layout/app-sidebar.tsx`; unknown names show a puzzle piece.
   - `ownerOnly: true` limits it to Business Owners.

2. Add its pages under `app/(workspace)/addons/<id>/` (for example `page.tsx`). They get the workspace layout, session and route guard automatically.

3. Keep its code in `addons/<id>/` (components, server actions). Import core from `@/lib/...` and `@autocore/ui`; never edit core files.

4. Store extra data either in `customFields` on clients and listings (small, per-record values) or in the add-on's own backend tables and Functions (see the backend repo's `ADDONS.md`).

## Switching modules off

- For the whole install: `modules.disabled` in `instance.config.ts`.
- For one Business Space: `settings.disabledModules` on the space (Master Console → edit space).

`dashboard` and `settings` cannot be switched off. A disabled module disappears from the sidebar and its routes return 404.
