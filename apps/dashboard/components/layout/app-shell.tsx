/**
 * Window-height app shell shared by the Business Space and the Master Console.
 *
 * The shell never grows past the window: the sidebar stays in place at full
 * height (its own nav scrolls if it is long), the header stays at the top,
 * and only the page content scrolls.
 */
export function AppShell({
  sidebar,
  header,
  children,
}: {
  sidebar: React.ReactNode
  header: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="bg-background flex h-dvh gap-4 overflow-hidden p-4">
      {sidebar}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <header className="bg-card flex shrink-0 items-center justify-between gap-4 rounded-xl border px-4 py-3">
          {header}
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto rounded-xl">
          <div className="mx-auto max-w-7xl p-2 md:p-4">{children}</div>
        </main>
      </div>
    </div>
  )
}
