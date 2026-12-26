import type { Metadata, Viewport } from "next"
import { DM_Sans } from "next/font/google"
import { Toaster } from "sonner"
import { ServiceWorker } from "@/components/pwa/service-worker"
import { ThemeColor } from "@/components/pwa/theme-color"
import { ThemeProvider } from "@/components/theme/theme-provider"
import "@autocore/ui/globals.css"
import { appIcon, brandCss, instance } from "@/lib/instance"

/** Default typeface; Tailwind's font-sans reads --font-sans (packages/ui tailwind.preset). */
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" })

export const metadata: Metadata = {
  title: instance.product.name,
  description: instance.product.description,
  icons: { icon: appIcon("icon-192.png"), apple: appIcon("apple-touch-icon.png") },
  appleWebApp: { capable: true, title: instance.product.shortName ?? instance.product.name },
}

/** cover: lets the shell pad itself around notches and the home bar. */
export const viewport: Viewport = { viewportFit: "cover" }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`light ${sans.variable}`} suppressHydrationWarning>
      {brandCss() && (
        <head>
          <style>{brandCss()}</style>
        </head>
      )}
      <body className="font-sans">
        <ThemeProvider>
          {children}
          <ThemeColor />
          <ServiceWorker />
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
