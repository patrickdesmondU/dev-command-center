'use client'

import React, { useState, useEffect } from 'react'
import { useSettings } from '@/context/SettingsContext'
import {
  Github,
  Cloud,
  Calendar,
  Timer,
  Layout,
  Palette,
  X,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
} from 'lucide-react'
import type { WidgetId } from '@/types/settings'

// ============================================================
// Sub-components
// ============================================================

function InputField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  hint?: string
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [localValue, setLocalValue] = useState(value)
  const isSecret = type === 'password'
  const inputType = isSecret ? (showPassword ? 'text' : 'password') : type

  // Sync if the external value changes (e.g. on reset)
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        <input
          type={inputType}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={() => onChange(localValue)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border)]
            bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)]
            focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent
            transition-all duration-150 font-mono"
          autoComplete="off"
          spellCheck={false}
        />
        {isSecret && (
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]
              hover:text-[var(--text)] transition-colors"
          >
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  )
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="text-xs font-semibold text-[var(--accent)] uppercase tracking-widest mb-3">
      {title}
    </h3>
  )
}

function Divider() {
  return <div className="border-t border-[var(--border)] my-5" />
}

// ============================================================
// Tab Panels
// ============================================================

function GitHubTab() {
  const { settings, updateGitHub } = useSettings()
  const { github } = settings
  const [repoInput, setRepoInput] = useState('')

  const addRepo = () => {
    const trimmed = repoInput.trim()
    if (!trimmed || github.watchedRepositories.includes(trimmed)) return
    updateGitHub({ watchedRepositories: [...github.watchedRepositories, trimmed] })
    setRepoInput('')
  }

  const removeRepo = (repo: string) => {
    updateGitHub({
      watchedRepositories: github.watchedRepositories.filter((r) => r !== repo),
    })
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Authentication" />
      <InputField
        label="Personal Access Token"
        value={github.personalAccessToken}
        onChange={(v) => updateGitHub({ personalAccessToken: v })}
        type="password"
        placeholder="ghp_xxxxxxxxxxxx"
        hint="Required scopes: repo, read:user. Settings are stored locally only."
      />
      <InputField
        label="GitHub Username"
        value={github.username}
        onChange={(v) => updateGitHub({ username: v })}
        placeholder="your-username"
        hint="Used to filter PRs assigned to you."
      />

      <Divider />
      <SectionHeader title="Watched Repositories" />

      <div className="flex gap-2">
        <input
          type="text"
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addRepo()}
          placeholder="owner/repository"
          className="flex-1 px-3 py-2 text-sm rounded-md border border-[var(--border)]
            bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)]
            focus:outline-none focus:ring-2 focus:ring-[var(--accent)] font-mono"
        />
        <button
          onClick={addRepo}
          className="px-3 py-2 text-sm rounded-md bg-[var(--accent)] text-white
            hover:bg-[var(--accent-hover)] transition-colors font-medium"
        >
          Add
        </button>
      </div>

      {github.watchedRepositories.length > 0 && (
        <ul className="space-y-1.5 mt-2">
          {github.watchedRepositories.map((repo) => (
            <li
              key={repo}
              className="flex items-center justify-between px-3 py-2 rounded-md
                bg-[var(--bg)] border border-[var(--border)] group"
            >
              <span className="text-sm font-mono text-[var(--text)]">{repo}</span>
              <button
                onClick={() => removeRepo(repo)}
                className="text-[var(--text-muted)] hover:text-[var(--status-error)]
                  transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function WeatherTab() {
  const { settings, updateWeather } = useSettings()
  const { weather } = settings

  return (
    <div className="space-y-4">
      <SectionHeader title="OpenWeatherMap API" />
      <InputField
        label="API Key"
        value={weather.apiKey}
        onChange={(v) => updateWeather({ apiKey: v })}
        type="password"
        placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
        hint='Free tier is sufficient. Get yours at openweathermap.org/api'
      />
      <InputField
        label="Location"
        value={weather.location}
        onChange={(v) => updateWeather({ location: v })}
        placeholder='Lagos or "6.5244,3.3792"'
        hint="City name or lat,lon coordinates."
      />
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          Units
        </label>
        <div className="flex gap-2">
          {(['metric', 'imperial'] as const).map((unit) => (
            <button
              key={unit}
              onClick={() => updateWeather({ units: unit })}
              className={`flex-1 py-2 text-sm rounded-md border transition-all ${
                weather.units === unit
                  ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)] font-medium'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)]'
              }`}
            >
              {unit === 'metric' ? '°C (Metric)' : '°F (Imperial)'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function CalendarTab() {
  const { settings, updateCalendar } = useSettings()
  const { googleCalendar } = settings
  const isConnected =
    googleCalendar.accessToken && googleCalendar.tokenExpiry > Date.now()

  return (
    <div className="space-y-4">
      <SectionHeader title="Google Calendar OAuth" />
      <div
        className={`flex items-center gap-2 px-3 py-2.5 rounded-md border text-sm ${
          isConnected
            ? 'border-[var(--status-success)] bg-[rgba(16,185,129,0.08)] text-[var(--status-success)]'
            : 'border-[var(--border)] text-[var(--text-muted)]'
        }`}
      >
        <div
          className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-[var(--status-success)]' : 'bg-[var(--text-muted)]'
          }`}
        />
        {isConnected ? 'Connected via OAuth' : 'Not connected'}
      </div>
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        Google Calendar integration uses{' '}
        <code className="font-mono bg-[var(--bg)] px-1 rounded">
          chrome.identity
        </code>{' '}
        for OAuth. Click Connect to authorize read-only calendar access.
      </p>
      <button
        className="w-full py-2 text-sm rounded-md border border-[var(--accent)]
          text-[var(--accent)] hover:bg-[var(--accent-muted)] transition-colors font-medium"
        onClick={() => {
          // OAuth flow — implemented in Phase 3
          console.log('[DCC] Google OAuth — Phase 3')
        }}
      >
        {isConnected ? 'Reconnect Google Calendar' : 'Connect Google Calendar'}
      </button>

      {isConnected && (
        <button
          onClick={() =>
            updateCalendar({ accessToken: '', tokenExpiry: 0 })
          }
          className="w-full py-2 text-sm rounded-md border border-[var(--status-error)]
            text-[var(--status-error)] hover:bg-[rgba(239,68,68,0.08)] transition-colors"
        >
          Disconnect
        </button>
      )}
    </div>
  )
}

function PomodoroTab() {
  const { settings, updatePomodoro } = useSettings()
  const { pomodoro } = settings

  const NumberInput = ({
    label,
    field,
    min = 1,
    max = 60,
  }: {
    label: string
    field: keyof typeof pomodoro
    min?: number
    max?: number
  }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[var(--text)]">{label}</span>
      <div className="flex items-center gap-2">
        <button
          onClick={() =>
            updatePomodoro({
              [field]: Math.max(min, (pomodoro[field] as number) - 1),
            })
          }
          className="w-7 h-7 rounded-md border border-[var(--border)] text-[var(--text-muted)]
            hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors flex
            items-center justify-center text-sm"
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-mono font-medium text-[var(--text)]">
          {pomodoro[field] as number}
        </span>
        <button
          onClick={() =>
            updatePomodoro({
              [field]: Math.min(max, (pomodoro[field] as number) + 1),
            })
          }
          className="w-7 h-7 rounded-md border border-[var(--border)] text-[var(--text-muted)]
            hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors flex
            items-center justify-center text-sm"
        >
          +
        </button>
      </div>
    </div>
  )

  const Toggle = ({
    label,
    field,
  }: {
    label: string
    field: keyof typeof pomodoro
  }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[var(--text)]">{label}</span>
      <button
        onClick={() => updatePomodoro({ [field]: !pomodoro[field] })}
        className={`w-10 h-5.5 rounded-full transition-colors relative ${
          pomodoro[field] ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
        }`}
        style={{ height: '22px' }}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
            pomodoro[field] ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className="space-y-3">
      <SectionHeader title="Timer Durations" />
      <NumberInput label="Work Session" field="workDurationMinutes" min={1} max={90} />
      <NumberInput label="Short Break" field="shortBreakMinutes" min={1} max={30} />
      <NumberInput label="Long Break" field="longBreakMinutes" min={1} max={60} />
      <NumberInput label="Sessions Before Long Break" field="longBreakInterval" min={1} max={10} />
      <Divider />
      <SectionHeader title="Automation" />
      <Toggle label="Auto-start Breaks" field="autoStartBreaks" />
      <Toggle label="Auto-start Pomodoros" field="autoStartPomodoros" />
      <Toggle label="Sound Notifications" field="soundEnabled" />
    </div>
  )
}

function WidgetsTab() {
  const { settings, toggleWidget, setTheme } = useSettings()

  const WIDGET_LABELS: Record<string, string> = {
    pomodoro: 'Pomodoro Timer',
    scratchpad: 'Quick Scratchpad',
    github: 'GitHub PRs & CI',
    calendar: 'Google Calendar',
    weather: 'Weather',
    tasks: 'Task List',
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Appearance" />
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          Theme
        </label>
        <div className="flex gap-2">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`flex-1 py-2 text-sm rounded-md border capitalize transition-all ${
                settings.theme === t
                  ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)] font-medium'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <Divider />
      <SectionHeader title="Visible Widgets" />
      <div className="space-y-2">
        {(Object.keys(settings.widgetVisibility) as WidgetId[]).map((id) => (
          <div
            key={id}
            className="flex items-center justify-between px-3 py-2.5 rounded-md
              border border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            onClick={() => toggleWidget(id)}
          >
            <span className="text-sm text-[var(--text)]">{WIDGET_LABELS[id]}</span>
            {settings.widgetVisibility[id] ? (
              <Eye size={15} className="text-[var(--accent)]" />
            ) : (
              <EyeOff size={15} className="text-[var(--text-muted)]" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// Main Settings Panel
// ============================================================

const TABS = [
  { id: 'widgets', label: 'Dashboard', icon: Layout },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'weather', label: 'Weather', icon: Cloud },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
] as const

type TabId = (typeof TABS)[number]['id']

export function SettingsPanel() {
  const { isSettingsOpen, closeSettings, resetSettings } = useSettings()
  const [activeTab, setActiveTab] = useState<TabId>('widgets')

  if (!isSettingsOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={closeSettings}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 z-50 w-[420px] flex flex-col
          bg-[var(--surface)] border-l border-[var(--border)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Command Center Settings
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              All data stored locally in your browser
            </p>
          </div>
          <button
            onClick={closeSettings}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text)]
              hover:bg-[var(--bg)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-0.5 px-3 pt-3 pb-0 border-b border-[var(--border)]">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-2.5 py-2 text-xs rounded-t-md
                transition-all font-medium border-b-2 -mb-px ${
                  activeTab === id
                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-muted)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'widgets' && <WidgetsTab />}
          {activeTab === 'github' && <GitHubTab />}
          {activeTab === 'weather' && <WeatherTab />}
          {activeTab === 'calendar' && <CalendarTab />}
          {activeTab === 'pomodoro' && <PomodoroTab />}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border)] flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Reset all settings to defaults?')) resetSettings()
            }}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]
              hover:text-[var(--status-error)] transition-colors"
          >
            <RotateCcw size={12} />
            Reset to defaults
          </button>
          <button
            onClick={closeSettings}
            className="flex items-center gap-1.5 px-4 py-2 text-sm rounded-md
              bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]
              transition-colors font-medium"
          >
            <Save size={13} />
            Done
          </button>
        </div>
      </div>
    </>
  )
}
