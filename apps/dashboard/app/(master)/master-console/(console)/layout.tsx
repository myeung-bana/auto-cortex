import { LogOut } from "lucide-react"
import { redirect } from "next/navigation"
import { Button } from "@autocore/ui"
import { ROUTES } from "@/lib/constants/routes"
import { signOutMaster } from "@/lib/actions/auth"
import { getMasterSession, getSessionUser } from "@/lib/session"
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
    <div className="bg-background flex min-h-screen gap-4 p-4">
      <MasterSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-card flex items-center justify-between gap-4 rounded-xl border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Master Console</p>
            <p className="text-muted-foreground text-xs">{admin.displayName}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <form action={signOutMaster}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </form>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-7xl p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
