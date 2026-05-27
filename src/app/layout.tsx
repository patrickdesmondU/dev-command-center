import type { Metadata } from 'next'
import './globals.css'
import { SettingsProvider } from '@/context/SettingsContext'
import { SyncProvider } from '@/context/SyncContext'
import { SettingsPanel } from '@/components/SettingsPanel'
import { AuthModal } from '@/components/AuthModal'

export const metadata: Metadata = {
  title: 'Dev Command Center',
  description: 'Your personal developer dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Fira+Code:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[var(--bg)] text-[var(--text)] min-h-screen">
        <SettingsProvider>
          <SyncProvider>
            {children}
            <SettingsPanel />
            <AuthModal />
          </SyncProvider>
        </SettingsProvider>
      </body>
    </html>
  )
}