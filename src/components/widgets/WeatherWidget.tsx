'use client'

import { Cloud, RefreshCw, Settings2, Wind, Droplets, Thermometer } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { useCachedFetch } from '@/hooks/useCachedFetch'
import { useSettings } from '@/context/SettingsContext'
import { fetchWeather, weatherEmoji } from '@/lib/api/weather'
import { STORAGE_KEYS } from '@/lib/constants'
import type { WeatherData } from '@/lib/api/weather'

function NotConfigured({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
      <span className="text-3xl">🌡️</span>
      <p className="text-xs text-[var(--text-muted)] text-center">
        Add your OpenWeatherMap API key and location in Settings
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

function WeatherSkeleton() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      <div className="h-12 w-24 rounded bg-[var(--border)]" />
      <div className="h-4 w-32 rounded bg-[var(--border)]" />
      <div className="flex gap-3">
        <div className="h-4 w-16 rounded bg-[var(--border)]" />
        <div className="h-4 w-16 rounded bg-[var(--border)]" />
      </div>
    </div>
  )
}

function WeatherDisplay({ data, lastUpdated, refreshing, onRefresh }: {
  data: WeatherData
  lastUpdated: string
  refreshing: boolean
  onRefresh: () => void
}) {
  const unitSymbol = data.units === 'metric' ? '°C' : '°F'
  const windUnit = data.units === 'metric' ? 'm/s' : 'mph'
  const emoji = weatherEmoji(data.conditionId)

  return (
    <div className="flex flex-col h-full justify-between">
      {/* Main temp */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold font-mono text-[var(--text)] leading-none">
              {data.temp}
            </span>
            <span className="text-lg text-[var(--text-muted)] mb-1">{unitSymbol}</span>
          </div>
          <p className="text-sm text-[var(--text)] capitalize mt-1">{data.condition}</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {data.city}, {data.country}
          </p>
        </div>
        <span className="text-4xl leading-none">{emoji}</span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
          <Thermometer size={11} className="text-[var(--text-muted)] mb-1" />
          <span className="text-xs font-mono font-medium text-[var(--text)]">
            {data.feelsLike}{unitSymbol}
          </span>
          <span className="text-[9px] text-[var(--text-muted)]">feels like</span>
        </div>
        <div className="flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
          <Droplets size={11} className="text-[var(--text-muted)] mb-1" />
          <span className="text-xs font-mono font-medium text-[var(--text)]">
            {data.humidity}%
          </span>
          <span className="text-[9px] text-[var(--text-muted)]">humidity</span>
        </div>
        <div className="flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
          <Wind size={11} className="text-[var(--text-muted)] mb-1" />
          <span className="text-xs font-mono font-medium text-[var(--text)]">
            {data.windSpeed}
          </span>
          <span className="text-[9px] text-[var(--text-muted)]">{windUnit}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] text-[var(--text-muted)]">
          Updated {lastUpdated}
        </span>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        >
          <RefreshCw size={10} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>
    </div>
  )
}

export function WeatherWidget() {
  const { settings, openSettings } = useSettings()
  const { weather } = settings
  const isConfigured = Boolean(weather.apiKey && weather.location)

  const { data, loading, refreshing, error, lastUpdated, refresh } =
    useCachedFetch<WeatherData>(
      STORAGE_KEYS.CACHE_WEATHER,
      () => fetchWeather(weather.location, weather.apiKey, weather.units),
      isConfigured
    )

  return (
    <WidgetCard
      title="Weather"
      icon={<Cloud size={12} />}
      actions={
        isConfigured ? (
          <button
            onClick={openSettings}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)]
              hover:bg-[var(--bg)] transition-colors"
          >
            <Settings2 size={12} />
          </button>
        ) : undefined
      }
    >
      {!isConfigured && <NotConfigured onOpen={openSettings} />}
      {isConfigured && loading && <WeatherSkeleton />}
      {isConfigured && error && !data && (
        <div className="flex flex-col items-center justify-center h-full gap-2">
          <span className="text-2xl">⚠️</span>
          <p className="text-xs text-[var(--status-error)] text-center">{error}</p>
          <button
            onClick={openSettings}
            className="text-xs text-[var(--accent)] hover:underline"
          >
            Check settings
          </button>
        </div>
      )}
      {isConfigured && data && (
        <WeatherDisplay
          data={data}
          lastUpdated={lastUpdated}
          refreshing={refreshing}
          onRefresh={refresh}
        />
      )}
    </WidgetCard>
  )
}