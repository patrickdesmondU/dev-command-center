'use client'

import { useState, useEffect } from 'react'
import { Settings } from 'lucide-react'
import { useSettings } from '@/context/SettingsContext'
import { DashboardGrid } from '@/components/grid/DashboardGrid'
import { SyncStatus } from '@/components/SyncStatus'

function Clock() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setTime(fmt())
    const id = setInterval(() => setTime(fmt()), 10000)
    return () => clearInterval(id)
  }, [])

  if (!time) return null

  return (
    <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
      {time}
    </span>
  )
}

export default function DashboardPage() {
  const { openSettings } = useSettings()

  return (
    <main className="dashboard-bg w-screen h-screen overflow-hidden relative">

      {/* Top Bar */}
      <header className="absolute top-0 left-0 right-0 z-20 h-12
        flex items-center justify-between px-4
        border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-sm">

        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 rounded bg-[var(--accent)] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-[10px] font-bold">D</span>
          </div>
          <span className="text-xs font-semibold text-[var(--text-muted)] tracking-widest uppercase">
            Dev Command Center
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Clock />
          <SyncStatus />
          <button
            onClick={openSettings}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs
              text-[var(--text-muted)] border border-[var(--border)]
              hover:text-[var(--text)] hover:border-[var(--accent)]
              hover:bg-[var(--accent-muted)] transition-all duration-150 font-medium"
          >
            <Settings size={12} />
            Settings
          </button>
        </div>
      </header>

      {/* Widget Grid */}
      <DashboardGrid />

    </main>
  )
}