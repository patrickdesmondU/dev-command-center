'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type {
  AppSettings,
  DeepPartial,
  GitHubSettings,
  GoogleCalendarSettings,
  PomodoroSettings,
  SettingsContextValue,
  Theme,
  WeatherSettings,
  WidgetId,
} from '@/types/settings'
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/lib/constants'
import { storage } from '@/lib/storage'

// ============================================================
// Context
// ============================================================

const SettingsContext = createContext<SettingsContextValue | null>(null)

// ============================================================
// Deep merge utility
// ============================================================

function deepMerge<T extends object>(base: T, patch: DeepPartial<T>): T {
  const result = { ...base }
  for (const key in patch) {
    const patchVal = patch[key as keyof typeof patch]
    const baseVal = base[key as keyof T]
    if (
      patchVal !== undefined &&
      patchVal !== null &&
      typeof patchVal === 'object' &&
      !Array.isArray(patchVal) &&
      typeof baseVal === 'object' &&
      baseVal !== null
    ) {
      result[key as keyof T] = deepMerge(
        baseVal as object,
        patchVal as DeepPartial<object>
      ) as T[keyof T]
    } else if (patchVal !== undefined) {
      result[key as keyof T] = patchVal as T[keyof T]
    }
  }
  return result
}

// ============================================================
// Provider
// ============================================================

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    // Load from localStorage on init, merge with defaults to handle
    // schema additions across app versions gracefully
    const saved = storage.get<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {})
    return deepMerge(DEFAULT_SETTINGS, saved as DeepPartial<AppSettings>)
  })

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // Persist to localStorage whenever settings change
  useEffect(() => {
    storage.set(STORAGE_KEYS.SETTINGS, settings)
  }, [settings])

  // Apply theme to <html> element
  useEffect(() => {
    const root = document.documentElement
    const resolvedTheme =
      settings.theme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : settings.theme

    root.classList.remove('light', 'dark')
    root.classList.add(resolvedTheme)
    root.setAttribute('data-theme', resolvedTheme)
  }, [settings.theme])

  // ---- Update functions ----

  const updateSettings = useCallback((patch: DeepPartial<AppSettings>) => {
    setSettings((prev) =>
      deepMerge(prev, { ...patch, updatedAt: new Date().toISOString() })
    )
  }, [])

  const updateGitHub = useCallback((patch: Partial<GitHubSettings>) => {
    setSettings((prev) => ({
      ...prev,
      github: { ...prev.github, ...patch },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updateWeather = useCallback((patch: Partial<WeatherSettings>) => {
    setSettings((prev) => ({
      ...prev,
      weather: { ...prev.weather, ...patch },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updateCalendar = useCallback(
    (patch: Partial<GoogleCalendarSettings>) => {
      setSettings((prev) => ({
        ...prev,
        googleCalendar: { ...prev.googleCalendar, ...patch },
        updatedAt: new Date().toISOString(),
      }))
    },
    []
  )

  const updatePomodoro = useCallback((patch: Partial<PomodoroSettings>) => {
    setSettings((prev) => ({
      ...prev,
      pomodoro: { ...prev.pomodoro, ...patch },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const toggleWidget = useCallback((widgetId: WidgetId) => {
    setSettings((prev) => ({
      ...prev,
      widgetVisibility: {
        ...prev.widgetVisibility,
        [widgetId]: !prev.widgetVisibility[widgetId],
      },
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const setTheme = useCallback((theme: Theme) => {
    setSettings((prev) => ({
      ...prev,
      theme,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, updatedAt: new Date().toISOString() })
  }, [])

  const openSettings = useCallback(() => setIsSettingsOpen(true), [])
  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      updateSettings,
      updateGitHub,
      updateWeather,
      updateCalendar,
      updatePomodoro,
      toggleWidget,
      setTheme,
      resetSettings,
      isSettingsOpen,
      openSettings,
      closeSettings,
    }),
    [
      settings,
      updateSettings,
      updateGitHub,
      updateWeather,
      updateCalendar,
      updatePomodoro,
      toggleWidget,
      setTheme,
      resetSettings,
      isSettingsOpen,
      openSettings,
      closeSettings,
    ]
  )

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

// ============================================================
// Hook
// ============================================================

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) {
    throw new Error('useSettings must be used within a <SettingsProvider>')
  }
  return ctx
}
