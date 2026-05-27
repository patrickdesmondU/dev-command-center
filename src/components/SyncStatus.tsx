'use client'

import { Cloud, CloudOff, Loader2, CloudCog } from 'lucide-react'
import { useSync } from '@/context/SyncContext'

export function SyncStatus() {
  const { user, syncStatus, lastSyncedAt, openAuth } = useSync()

  if (syncStatus === 'disabled') return null

  if (!user) {
    return (
      <button
        onClick={openAuth}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs
          text-[var(--text-muted)] border border-[var(--border)]
          hover:border-[var(--accent)] hover:text-[var(--accent)]
          hover:bg-[var(--accent-muted)] transition-all duration-150"
        title="Enable cloud sync"
      >
        <CloudOff size={12} />
        <span className="hidden sm:inline">Sync</span>
      </button>
    )
  }

  return (
    <button
      onClick={openAuth}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs
        transition-all duration-150 border"
      style={{
        borderColor: syncStatus === 'error' ? 'var(--status-error)' : 'var(--border)',
        color: syncStatus === 'synced'
          ? 'var(--status-success)'
          : syncStatus === 'error'
          ? 'var(--status-error)'
          : 'var(--text-muted)',
      }}
      title={lastSyncedAt ? `Last synced at ${lastSyncedAt}` : 'Sync status'}
    >
      {syncStatus === 'syncing' && <Loader2 size={12} className="animate-spin" />}
      {syncStatus === 'synced' && <Cloud size={12} />}
      {syncStatus === 'error' && <CloudOff size={12} />}
      {syncStatus === 'idle' && <Cloud size={12} />}
      <span className="hidden sm:inline">
        {syncStatus === 'syncing' ? 'Syncing...'
          : syncStatus === 'synced' ? 'Synced'
          : syncStatus === 'error' ? 'Sync error'
          : 'Synced'}
      </span>
    </button>
  )
}