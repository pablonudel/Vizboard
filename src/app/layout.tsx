import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { LanguageProvider } from "@/contexts/language-context"
import { SessionProviderContext } from "@/components/providers/session-provider"
import { TopNav } from "@/components/top-nav"
import React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { useProjects } from "@/hooks/projects/useProjects"
import ClientTopNavWrapper from "@/components/ClientTopNavWrapper"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "VizBoard",
  description: "Create and manage your data visualizations",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <LanguageProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SessionProviderContext>
              <div className="flex min-h-screen flex-col pt-16">
                <ClientTopNavWrapper />
                <main className="flex-1">
                  {children}
                </main>
              </div>
              <Toaster />
            </SessionProviderContext>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}