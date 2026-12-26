import { Suspense } from "react"
import { Badge, Card, CardContent, PageHeader } from "@autocore/ui"
import { getDataProvider } from "@/lib/data"
import { instance } from "@/lib/instance"
import { app, RELEASES } from "@/lib/release"
import type { Release } from "@/lib/release/releases"

const RECENT = 3

export default function HelpPage() {
  const { name, description } = instance.product
  return (
    <div className="space-y-6">
      <PageHeader title="Help" description={`About ${name} and the version you are using.`} />

      <div className="max-w-4xl space-y-6">
        <section aria-labelledby="about-heading" className="space-y-3">
          <h2 id="about-heading" className="text-lg font-semibold">
            About
          </h2>
          <Card>
            <CardContent className="p-0">
              <div className="space-y-1 border-b p-6">
                <p className="font-medium">{name}</p>
                <p className="text-muted-foreground text-sm">{description}</p>
              </div>
              <dl className="divide-y">
                <Fact label="App version">v{app.version}</Fact>
                {app.release && <Fact label="Released">{formatDay(app.release.date)}</Fact>}
                {app.build && <Fact label="Build">{app.build}</Fact>}
                <Suspense fallback={<Fact label="Server version">Checking…</Fact>}>
                  <ServerVersion />
                </Suspense>
                {instance.support.email && (
                  <Fact label="Support">
                    <a
                      href={`mailto:${instance.support.email}`}
                      className="text-primary-text underline-offset-4 hover:underline"
                    >
                      {instance.support.email}
                    </a>
                  </Fact>
                )}
              </dl>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="history-heading" className="space-y-3">
          <div>
            <h2 id="history-heading" className="text-lg font-semibold">
              Release history
            </h2>
            <p className="text-muted-foreground text-sm">What changed in each version.</p>
          </div>
          <Card>
            <CardContent className="p-0">
              <ReleaseList releases={RELEASES.slice(0, RECENT)} />
              {RELEASES.length > RECENT && (
                <details className="border-t">
                  <summary className="hover:bg-muted cursor-pointer px-6 py-4 text-sm font-medium">
                    Older versions
                  </summary>
                  <div className="border-t">
                    <ReleaseList releases={RELEASES.slice(RECENT)} />
                  </div>
                </details>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}

/** Its own component, so a slow or missing backend never holds up the page. */
async function ServerVersion() {
  let text: string
  try {
    const backend = await getDataProvider().getBackendInfo()
    text = backend ? `v${backend.version} (API ${backend.api})` : "Demo data, no server connected"
  } catch {
    text = "Not available"
  }
  return <Fact label="Server version">{text}</Fact>
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-6 py-4 text-sm sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words font-medium">{children}</dd>
    </div>
  )
}

function ReleaseList({ releases }: { releases: Release[] }) {
  return (
    <ol className="divide-y">
      {releases.map((release) => (
        <li key={release.version} className="space-y-2 p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="font-medium">
              v{release.version} · {release.title}
            </h3>
            {release.version === app.version && <Badge variant="secondary">Current</Badge>}
          </div>
          <p className="text-muted-foreground text-sm">
            <time dateTime={release.date}>{formatDay(release.date)}</time>
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {release.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/** A calendar day, so no timezone may shift it. */
function formatDay(day: string) {
  return new Intl.DateTimeFormat(instance.locale.format, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(day)
  )
}
