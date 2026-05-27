import type { AppSettings } from '@/types/settings'

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  github: {
    personalAccessToken: '',
    watchedRepositories: [],
    username: '',
  },
  weather: {
    apiKey: '',
    location: '',
    units: 'metric',
  },
  googleCalendar: {
    accessToken: '',
    tokenExpiry: 0,
    calendarIds: ['primary'],
  },
  pomodoro: {
    workDurationMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakInterval: 4,
    autoStartBreaks: false,
    autoStartPomodoros: false,
    soundEnabled: true,
  },
  widgetVisibility: {
    pomodoro: true,
    scratchpad: true,
    github: true,
    calendar: true,
    weather: true,
    tasks: true,
  },
  updatedAt: new Date().toISOString(),
}

// localStorage key constants — all keys namespaced with 'dcc:' prefix
export const STORAGE_KEYS = {
  SETTINGS: 'dcc:settings',
  GRID_LAYOUT: 'dcc:grid_layout',
  SCRATCHPAD: 'dcc:scratchpad',
  POMODORO_STATE: 'dcc:pomodoro_state',
  TASKS: 'dcc:tasks',
  // Cache keys (used in Phase 3)
  CACHE_GITHUB: 'dcc:cache:github',
  CACHE_WEATHER: 'dcc:cache:weather',
  CACHE_CALENDAR: 'dcc:cache:calendar',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
