import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme/theme-provider"
import "@autocore/ui/globals.css"
import { brandCss, instance } from "@/lib/instance"

const inter = Inter({ subsets: ["latin"] })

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
    <html lang="en" className="light" suppressHydrationWarning>
      {brandCss() && (
        <head>
          <style>{brandCss()}</style>
        </head>
      )}
      <body className={inter.className}>
        <ThemeProvider>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
