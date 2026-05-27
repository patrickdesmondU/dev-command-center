'use client'

import { Github, Calendar, Cloud, CheckSquare } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { useSettings } from '@/context/SettingsContext'

type PlaceholderType = 'github' | 'calendar' | 'weather' | 'tasks'

const CONFIG: Record<
  PlaceholderType,
  { title: string; icon: React.ReactNode; hint: string; phase: string }
> = {
  github: {
    title: 'GitHub',
    icon: <Github size={12} />,
    hint: 'PRs to review & CI statuses',
    phase: 'Phase 3',
  },
  calendar: {
    title: 'Calendar',
    icon: <Calendar size={12} />,
    hint: "Today's schedule from Google Calendar",
    phase: 'Phase 3',
  },
  weather: {
    title: 'Weather',
    icon: <Cloud size={12} />,
    hint: 'Current conditions & forecast',
    phase: 'Phase 3',
  },
  tasks: {
    title: 'Tasks',
    icon: <CheckSquare size={12} />,
    hint: 'Your personal task list',
    phase: 'Phase 3',
  },
}

export function PlaceholderWidget({ type }: { type: PlaceholderType }) {
  const { openSettings } = useSettings()
  const cfg = CONFIG[type]

  return (
    <WidgetCard title={cfg.title} icon={cfg.icon}>
      <div className="flex flex-col items-center justify-center h-full gap-3 py-4">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{
            backgroundColor: 'var(--accent-muted)',
            border: '1px dashed var(--accent)',
          }}
        >
          <span style={{ color: 'var(--accent)' }}>{cfg.icon}</span>
        </div>
        <div className="text-center">
          <p className="text-xs font-medium text-[var(--text)]">
            Coming in {cfg.phase}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1 max-w-[140px]">
            {cfg.hint}
          </p>
        </div>
        <button
          onClick={openSettings}
          className="text-[11px] px-3 py-1.5 rounded-md border border-[var(--border)]
            text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]
            transition-colors"
        >
          Pre-configure →
        </button>
      </div>
    </WidgetCard>
  )
}