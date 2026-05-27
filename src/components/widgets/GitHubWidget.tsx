'use client'

import { Github, RefreshCw, Settings2, GitPullRequest, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { useCachedFetch } from '@/hooks/useCachedFetch'
import { useSettings } from '@/context/SettingsContext'
import { fetchGitHubData } from '@/lib/api/github'
import { STORAGE_KEYS } from '@/lib/constants'
import type { GitHubData, CIStatus, PullRequest } from '@/lib/api/github'

// ── Status helpers ───────────────────────────────────────────

const CI_CONFIG: Record<CIStatus, { icon: React.ReactNode; color: string; label: string }> = {
  success: {
    icon: <CheckCircle size={11} />,
    color: 'var(--status-success)',
    label: 'Passing',
  },
  failure: {
    icon: <XCircle size={11} />,
    color: 'var(--status-error)',
    label: 'Failed',
  },
  pending: {
    icon: <Clock size={11} />,
    color: 'var(--status-warning)',
    label: 'Running',
  },
  unknown: {
    icon: <AlertCircle size={11} />,
    color: 'var(--text-muted)',
    label: 'Unknown',
  },
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// ── Sub-components ───────────────────────────────────────────

function PRRow({ pr }: { pr: PullRequest }) {
  const shortRepo = pr.repo.split('/')[1] ?? pr.repo
  return (
    <a
      href={pr.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-start gap-2 py-2 px-2 rounded-md hover:bg-[var(--bg)]
        transition-colors group -mx-2"
    >
      <GitPullRequest
        size={12}
        className="flex-shrink-0 mt-0.5"
        style={{ color: pr.isDraft ? 'var(--text-muted)' : 'var(--accent)' }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-[var(--text)] truncate leading-snug group-hover:text-[var(--accent)]">
          {pr.title}
        </p>
        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
          <span className="font-mono">{shortRepo}</span>
          {' · '}#{pr.number}
          {' · '}{timeAgo(pr.createdAt)}
          {pr.isDraft && (
            <span className="ml-1 px-1 py-0.5 rounded text-[9px] bg-[var(--border)] text-[var(--text-muted)]">
              draft
            </span>
          )}
          {pr.reviewState === 'review_requested' && (
            <span className="ml-1 px-1 py-0.5 rounded text-[9px]"
              style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
              review
            </span>
          )}
        </p>
      </div>
    </a>
  )
}

import type { RepoCI } from '@/lib/api/github'
//
function CIRow({ ci }: { ci: RepoCI }) {
  const cfg = CI_CONFIG[ci.status]
  return (
    <a
      href={ci.runUrl}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-[var(--bg)]
        transition-colors -mx-2"
    >
      <span style={{ color: cfg.color }}>{cfg.icon}</span>
      <span className="text-xs font-mono text-[var(--text)] flex-1 truncate">
        {ci.repo.split('/')[1]}
      </span>
      <span className="text-[10px]" style={{ color: cfg.color }}>
        {cfg.label}
      </span>
    </a>
  )
}

function NotConfigured({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
      <Github size={24} className="text-[var(--text-muted)]" />
      <p className="text-xs text-[var(--text-muted)] text-center">
        Add your GitHub token and username in Settings
      </p>
      <button
        onClick={onOpen}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md
          border border-[var(--border)] text-[var(--text-muted)]
          hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
      >
        <Settings2 size={11} /> Configure
      </button>
    </div>
  )
}

// ── Main Widget ──────────────────────────────────────────────

export function GitHubWidget() {
  const { settings, openSettings } = useSettings()
  const { github } = settings
  const isConfigured = Boolean(github.personalAccessToken && github.username)

  const { data, loading, refreshing, error, lastUpdated, refresh } =
    useCachedFetch<GitHubData>(
      STORAGE_KEYS.CACHE_GITHUB,
      () => fetchGitHubData(github.personalAccessToken, github.username, github.watchedRepositories),
      isConfigured
    )

  return (
    <WidgetCard
      title="GitHub"
      icon={<Github size={12} />}
      actions={
        <>
          {data && (
            <span className="text-[9px] font-mono text-[var(--text-muted)]">
              {data.rateLimit.remaining}/{data.rateLimit.limit}
            </span>
          )}
          <button
            onClick={refresh}
            disabled={refreshing || loading}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </>
      }
    >
      {!isConfigured && <NotConfigured onOpen={openSettings} />}

      {isConfigured && loading && (
        <div className="flex flex-col gap-2 animate-pulse">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-8 rounded bg-[var(--border)]" />
          ))}
        </div>
      )}

      {isConfigured && error && !data && (
        <div className="flex flex-col items-center justify-center h-full gap-2">
          <XCircle size={20} className="text-[var(--status-error)]" />
          <p className="text-xs text-[var(--status-error)] text-center">{error}</p>
        </div>
      )}

      {isConfigured && data && (
        <div className="flex flex-col h-full overflow-hidden">

          {/* CI Statuses */}
          {data.ciStatuses.length > 0 && (
            <div className="mb-3">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase
                tracking-widest mb-1">
                CI Status
              </p>
              {data.ciStatuses.map(ci => (
                <CIRow key={ci.repo} ci={ci} />
              ))}
            </div>
          )}

          {/* Pull Requests */}
          <div className="flex-1 overflow-y-auto">
            <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase
              tracking-widest mb-1">
              Pull Requests
              {data.pullRequests.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px]"
                  style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
                  {data.pullRequests.length}
                </span>
              )}
            </p>
            {data.pullRequests.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                No open PRs 🎉
              </p>
            ) : (
              data.pullRequests.map(pr => <PRRow key={pr.id} pr={pr} />)
            )}
          </div>

          <p className="text-[10px] text-[var(--text-muted)] mt-2 pt-2 border-t border-[var(--border)]">
            Updated {lastUpdated}
          </p>
        </div>
      )}
    </WidgetCard>
  )
}