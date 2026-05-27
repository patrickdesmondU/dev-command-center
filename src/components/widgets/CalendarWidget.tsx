'use client'

import { useState, useEffect } from 'react'
import { Calendar, RefreshCw, Video, MapPin, Clock } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { useCachedFetch } from '@/hooks/useCachedFetch'
import { useSettings } from '@/context/SettingsContext'
import { fetchCalendarEvents, formatEventTime } from '@/lib/api/calendar'
import { STORAGE_KEYS } from '@/lib/constants'
import type { CalendarData, CalendarEvent } from '@/lib/api/calendar'

const EVENT_COLORS: Record<string, string> = {
  '1': '#7986cb', '2': '#33b679', '3': '#8e24aa', '4': '#e67c73',
  '5': '#f6c026', '6': '#f5511d', '7': '#039be5', '8': '#616161',
  '9': '#3f51b5', '10': '#0b8043', '11': '#d60000',
}

function getEventColor(colorId: string | null): string {
  return colorId ? (EVENT_COLORS[colorId] ?? 'var(--accent)') : 'var(--accent)'
}

function EventRow({ event }: { event: CalendarEvent }) {
  const color = getEventColor(event.colorId)
  const timeStr = formatEventTime(event.startTime, event.endTime)
  const isNow =
    !event.isAllDay &&
    event.startTime &&
    event.endTime &&
    new Date(event.startTime) <= new Date() &&
    new Date(event.endTime) >= new Date()

  return (
    <div
      className="flex gap-2.5 py-2 px-2 rounded-md hover:bg-[var(--bg)]
        transition-colors -mx-2 group"
      style={isNow ? { background: 'var(--accent-muted)' } : undefined}
    >
      <div
        className="w-0.5 rounded-full flex-shrink-0 self-stretch"
        style={{ backgroundColor: color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-1">
          <p className="text-xs text-[var(--text)] leading-snug truncate font-medium">
            {event.title}
          </p>
          {isNow && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full flex-shrink-0"
              style={{ background: 'var(--accent)', color: 'white' }}>
              NOW
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-[var(--text-muted)] flex items-center gap-1">
            <Clock size={9} />
            {timeStr}
          </span>
          {event.meetLink && (
            <a
              href={event.meetLink}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] flex items-center gap-0.5 hover:text-[var(--accent)]
                transition-colors text-[var(--text-muted)]"
              onClick={(e) => e.stopPropagation()}
            >
              <Video size={9} /> Join
            </a>
          )}
          {event.location && !event.meetLink && (
            <span className="text-[10px] text-[var(--text-muted)] flex items-center gap-0.5 truncate">
              <MapPin size={9} />
              <span className="truncate max-w-[80px]">{event.location}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function ConnectPrompt({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
      <Calendar size={24} className="text-[var(--text-muted)]" />
      <p className="text-xs text-[var(--text-muted)] text-center">
        Connect Google Calendar to see today&apos;s schedule
      </p>
      <button
        onClick={onConnect}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md
          bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
      >
        Connect Calendar
      </button>
    </div>
  )
}

function TodayHeader() {
  const [dateStr, setDateStr] = useState<{ day: string; date: string } | null>(null)

  useEffect(() => {
    const today = new Date()
    setDateStr({
      day: today.toLocaleDateString([], { weekday: 'long' }),
      date: today.toLocaleDateString([], { month: 'long', day: 'numeric' }),
    })
  }, [])

  if (!dateStr) return null

  return (
    <div className="mb-3">
      <p className="text-sm font-semibold text-[var(--text)]">{dateStr.day}</p>
      <p className="text-xs text-[var(--text-muted)]">{dateStr.date}</p>
    </div>
  )
}

export function CalendarWidget() {
  const { settings, updateCalendar } = useSettings()
  const { googleCalendar } = settings
  const isConnected =
    Boolean(googleCalendar.accessToken) &&
    googleCalendar.tokenExpiry > Date.now()

  const { data, loading, refreshing, error, lastUpdated, refresh } =
    useCachedFetch<CalendarData>(
      STORAGE_KEYS.CACHE_CALENDAR,
      () => fetchCalendarEvents(googleCalendar.accessToken, googleCalendar.calendarIds),
      isConnected
    )

  const handleConnect = () => {
    if (typeof chrome !== 'undefined' && chrome.identity) {
      chrome.identity.getAuthToken({ interactive: true }, (result) => {
        const err = chrome.runtime.lastError
        if (err || !result) {
          console.error('[DCC] Calendar OAuth failed:', err?.message ?? 'No token returned')
          return
        }
        // result.token is the access token string
        const token = typeof result === 'string' ? result : (result as { token: string }).token
        updateCalendar({
          accessToken: token,
          tokenExpiry: Date.now() + 3600 * 1000,
        })
      })
    } else {
      alert('Google Calendar OAuth requires the extension environment.')
    }
  }

  const handleDisconnect = () => {
    updateCalendar({ accessToken: '', tokenExpiry: 0 })
  }

  return (
    <WidgetCard
      title="Calendar"
      icon={<Calendar size={12} />}
      actions={
        isConnected ? (
          <button
            onClick={refresh}
            disabled={refreshing}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} />
          </button>
        ) : undefined
      }
    >
      {!isConnected && <ConnectPrompt onConnect={handleConnect} />}

      {isConnected && loading && (
        <div className="flex flex-col gap-2 animate-pulse">
          <div className="h-4 w-32 rounded bg-[var(--border)]" />
          {[1, 2, 3].map(i => (
            <div key={i} className="h-12 rounded bg-[var(--border)]" />
          ))}
        </div>
      )}

      {isConnected && error && !data && (
        <div className="flex flex-col items-center justify-center h-full gap-2">
          <p className="text-xs text-[var(--status-error)] text-center">{error}</p>
          <button
            onClick={handleDisconnect}
            className="text-xs text-[var(--accent)] hover:underline"
          >
            Reconnect
          </button>
        </div>
      )}

      {isConnected && data && (
        <div className="flex flex-col h-full overflow-hidden">
          <TodayHeader />
          <div className="flex-1 overflow-y-auto">
            {data.events.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <span className="text-2xl">✨</span>
                <p className="text-xs text-[var(--text-muted)]">No events today</p>
              </div>
            ) : (
              data.events.map(event => (
                <EventRow key={event.id} event={event} />
              ))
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