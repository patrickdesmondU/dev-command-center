'use client'

import { useState } from 'react'
import { X, Cloud, Loader2, Check } from 'lucide-react'
import { useSync } from '@/context/SyncContext'

export function AuthModal() {
  const { isAuthOpen, closeAuth, signIn, signUp, user, signOut } = useSync()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  if (!isAuthOpen) return null

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    setError(null)

    const err = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(email, password)

    setLoading(false)
    if (err) {
      setError(err)
    } else {
      setSuccess(true)
      setTimeout(closeAuth, 1200)
    }
  }

  // Signed in — show account info instead
  if (user) {
    return (
      <>
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={closeAuth} />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[var(--surface)] rounded-xl border border-[var(--border)]
            shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-[var(--text)]">Cloud Sync</h2>
              <button onClick={closeAuth} className="text-[var(--text-muted)] hover:text-[var(--text)]">
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-muted)] flex items-center
                justify-center border border-[var(--accent)]">
                <Check size={16} style={{ color: 'var(--accent)' }} />
              </div>
              <p className="text-sm font-medium text-[var(--text)]">Sync Active</p>
              <p className="text-xs text-[var(--text-muted)]">{user.email}</p>
              <p className="text-[11px] text-[var(--text-muted)] text-center mt-1">
                Your scratchpad, layout, and settings sync automatically across all your devices.
              </p>
            </div>

            <button
              onClick={async () => { await signOut(); closeAuth() }}
              className="w-full mt-2 py-2 text-sm rounded-md border border-[var(--border)]
                text-[var(--text-muted)] hover:border-[var(--status-error)]
                hover:text-[var(--status-error)] transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={closeAuth} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[var(--surface)] rounded-xl border border-[var(--border)]
          shadow-2xl p-6">

          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Cloud size={15} style={{ color: 'var(--accent)' }} />
              <h2 className="text-sm font-semibold text-[var(--text)]">Enable Cloud Sync</h2>
            </div>
            <button onClick={closeAuth} className="text-[var(--text-muted)] hover:text-[var(--text)]">
              <X size={16} />
            </button>
          </div>

          <p className="text-xs text-[var(--text-muted)] mb-5 leading-relaxed">
            Sign in to sync your scratchpad, grid layout, and settings across all your machines.
          </p>

          {/* Mode toggle */}
          <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg)] mb-4">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null) }}
                className="flex-1 py-1.5 text-xs font-medium rounded-md transition-all"
                style={mode === m
                  ? { background: 'var(--accent)', color: 'white' }
                  : { color: 'var(--text-muted)' }
                }
              >
                {m === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border)]
                bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-muted)]
                focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Password"
              className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border)]
                bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-muted)]
                focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          {error && (
            <p className="text-xs mt-2" style={{ color: 'var(--status-error)' }}>{error}</p>
          )}

          {success && (
            <p className="text-xs mt-2" style={{ color: 'var(--status-success)' }}>
              {mode === 'signup' ? 'Account created! Signing in...' : 'Signed in!'}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-4 py-2 text-sm rounded-md font-medium
              flex items-center justify-center gap-2 transition-colors"
            style={{ background: 'var(--accent)', color: 'white' }}
          >
            {loading
              ? <><Loader2 size={13} className="animate-spin" /> Connecting...</>
              : mode === 'signin' ? 'Sign In & Sync' : 'Create Account & Sync'
            }
          </button>
        </div>
      </div>
    </>
  )
}