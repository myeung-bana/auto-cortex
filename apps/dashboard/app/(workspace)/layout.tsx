import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { BUSINESS_NATURE_LABELS } from "@autocore/utils"
import { getDataProvider } from "@/lib/data"
import { ROUTES } from "@/lib/constants/routes"
import { canOpenPath, modulesFor } from "@/lib/modules"
import { getMasterSession, getSessionClaims, getSessionUser } from "@/lib/session"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { UserMenu } from "@/components/layout/user-menu"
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
    <div className="bg-background flex min-h-screen gap-4 p-4">
      <AppSidebar modules={modules} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-card flex items-center justify-between gap-4 rounded-xl border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">{businessSpace.name}</p>
            <p className="text-muted-foreground text-xs">
              {BUSINESS_NATURE_LABELS[businessSpace.nature]}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <UserMenu user={user} businessSpace={businessSpace} />
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-7xl p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
