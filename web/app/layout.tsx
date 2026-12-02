import type React from "react"
import type { Metadata } from "next"
import "@fontsource-variable/dm-sans"
import "@fontsource/dm-mono/400.css"
import "@fontsource/dm-mono/500.css"
import { Analytics } from "@vercel/analytics/next"
import { QueryProvider } from "@/providers/query-provider"
import { Suspense } from "react"
import "./globals.css"
import { Toaster } from "sonner"

export const metadata: Metadata = {
  title: { default: "Nexpay", template: "%s · Nexpay" },
  description: "Une seule API pour Wave et Orange Money. Tableau de bord Nexpay.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className="dark">
            <head>
        <script src="/config.js" />
      </head>
      <body className="font-sans">
        <Suspense fallback={null}>
          <QueryProvider>{children}</QueryProvider>
          <Toaster position="top-right" theme="dark" />
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
