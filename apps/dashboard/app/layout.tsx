import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme/theme-provider"
import "@autocore/ui/globals.css"
import { brandCss, instance } from "@/lib/instance"

/** Default typeface; Tailwind's font-sans reads --font-sans (packages/ui tailwind.preset). */
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" })

export const metadata: Metadata = {
  title: instance.product.name,
  description: instance.product.description,
}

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
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
