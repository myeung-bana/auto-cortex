import { LogOut } from "lucide-react"
import { redirect } from "next/navigation"
import { Button } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"
import { signOutMaster } from "@/lib/actions/auth"
import { getMasterSession, getSessionUser, sidebarCollapsed } from "@/lib/session"
import { AppShell } from "@/components/layout/app-shell"
import { MasterSidebar } from "@/components/master/master-sidebar"
import { ThemeSwitch } from "@/components/theme/theme-switch"

export const dynamic = "force-dynamic"

export default async function MasterConsoleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const admin = await getMasterSession()
  if (!admin) {
    // Tenant accounts belong in the Business Space dashboard.
    if (await getSessionUser()) redirect(ROUTES.dashboard)
    redirect(ROUTES.masterLogin)
  }

  return (
    <AppShell
      defaultCollapsed={await sidebarCollapsed()}
      sidebar={<MasterSidebar />}
      header={
        <>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Master Console</p>
            <p className="text-muted-foreground truncate text-xs">{admin.displayName}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeSwitch />
            <form action={signOutMaster}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </form>
          </div>
        </>
      }
    >
      {children}
    </AppShell>
  )
}
