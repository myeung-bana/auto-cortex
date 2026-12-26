import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { BUSINESS_NATURE_LABELS } from "@autocore/utils"
import { getDataProvider } from "@/lib/data"
import { ROUTES } from "@/lib/constants/routes"
import { canOpenPath, modulesFor } from "@/lib/modules"
import { getMasterSession, getSessionClaims, getSessionUser, sidebarCollapsed } from "@/lib/session"
import { spaceTimeZone } from "@/lib/settings/time-zones"
import { AppShell } from "@/components/layout/app-shell"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { UserMenu } from "@/components/layout/user-menu"
import { TimeZoneProvider } from "@/components/settings/space-time"
import { ThemeSwitch } from "@/components/theme/theme-switch"

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  if (!user) {
    // Superadmins belong in the Master Console, not a Business Space.
    if ((await getSessionClaims())?.role === "superadmin" || (await getMasterSession())) {
      redirect(ROUTES.masterConsole)
    }
    redirect(ROUTES.login)
  }

  const provider = getDataProvider()
  const businessSpace = await provider.getBusinessSpace(user.businessSpaceId)
  if (!businessSpace) redirect(ROUTES.login)

  // Modules switched off for this install or space, or owner-only for staff, return 404.
  const pathname = (await headers()).get("x-pathname")
  if (pathname && !canOpenPath(pathname, user, businessSpace)) notFound()
  const modules = modulesFor(user, businessSpace)

  return (
    <AppShell
      defaultCollapsed={await sidebarCollapsed()}
      sidebar={<AppSidebar modules={modules} />}
      header={
        <>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{businessSpace.name}</p>
            <p className="text-muted-foreground truncate text-xs">
              {BUSINESS_NATURE_LABELS[businessSpace.nature]}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeSwitch />
            <UserMenu user={user} businessSpace={businessSpace} />
          </div>
        </>
      }
    >
      <TimeZoneProvider timeZone={spaceTimeZone(businessSpace)}>{children}</TimeZoneProvider>
    </AppShell>
  )
}
