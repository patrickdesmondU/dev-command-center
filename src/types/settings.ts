// ============================================================
// SETTINGS TYPES
// All configuration stored in localStorage under 'dcc:settings'
// ============================================================

export type Theme = 'light' | 'dark' | 'system'

export interface GitHubSettings {
  // v1: Personal Access Token (PAT) — avoids chrome.identity OAuth quirks
  personalAccessToken: string
  // Target repos to watch for PRs and CI, format: "owner/repo"
  watchedRepositories: string[]
  // GitHub username for filtering PRs assigned to you
  username: string
}

export interface WeatherSettings {
  apiKey: string
  // City name or lat,lon string e.g. "Lagos" or "6.5244,3.3792"
  location: string
  // 'metric' = Celsius, 'imperial' = Fahrenheit
  units: 'metric' | 'imperial'
}

export interface GoogleCalendarSettings {
  // OAuth access token — managed via chrome.identity
  accessToken: string
  // Unix ms timestamp when the token expires
  tokenExpiry: number
  // Calendar IDs to fetch. 'primary' is the default.
  calendarIds: string[]
}

export interface PomodoroSettings {
  workDurationMinutes: number    // Default: 25
  shortBreakMinutes: number      // Default: 5
  longBreakMinutes: number       // Default: 15
  longBreakInterval: number      // Default: 4 (after 4 pomodoros)
  autoStartBreaks: boolean
  autoStartPomodoros: boolean
  soundEnabled: boolean
}

export interface WidgetVisibility {
  pomodoro: boolean
  scratchpad: boolean
  github: boolean
  calendar: boolean
  weather: boolean
  tasks: boolean
}

export interface AppSettings {
  theme: Theme
  github: GitHubSettings
  weather: WeatherSettings
  googleCalendar: GoogleCalendarSettings
  pomodoro: PomodoroSettings
  widgetVisibility: WidgetVisibility
  // ISO timestamp of last settings update — used for Supabase conflict resolution
  updatedAt: string
}

// ============================================================
// SUPABASE SYNC TYPES
// ============================================================

export interface SyncPayload<T> {
  data: T
  updatedAt: string  // ISO 8601 — Last-Write-Wins comparison key
}

// ============================================================
// WIDGET / GRID TYPES
// ============================================================

export type WidgetId =
  | 'pomodoro'
  | 'scratchpad'
  | 'github'
  | 'calendar'
  | 'weather'
  | 'tasks'

export interface GridLayoutItem {
  i: WidgetId
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  maxW?: number
  maxH?: number
}

export type GridLayout = GridLayoutItem[]

// ============================================================
// SETTINGS CONTEXT TYPE
// ============================================================

export interface SettingsContextValue {
  settings: AppSettings
  updateSettings: (patch: DeepPartial<AppSettings>) => void
  updateGitHub: (patch: Partial<GitHubSettings>) => void
  updateWeather: (patch: Partial<WeatherSettings>) => void
  updateCalendar: (patch: Partial<GoogleCalendarSettings>) => void
  updatePomodoro: (patch: Partial<PomodoroSettings>) => void
  toggleWidget: (widgetId: WidgetId) => void
  setTheme: (theme: Theme) => void
  resetSettings: () => void
  isSettingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
}

// Utility type for deep partial updates
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}
