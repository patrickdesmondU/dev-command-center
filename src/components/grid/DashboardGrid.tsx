'use client'

import { useState, useEffect, useCallback } from 'react'
import { Responsive, WidthProvider } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useSettings } from '@/context/SettingsContext'
import { STORAGE_KEYS } from '@/lib/constants'
import { PomodoroWidget } from '@/components/widgets/PomodoroWidget'
import { ScratchpadWidget } from '@/components/widgets/ScratchpadWidget'
import { WeatherWidget } from '@/components/widgets/WeatherWidget'
import { GitHubWidget } from '@/components/widgets/GitHubWidget'
import { CalendarWidget } from '@/components/widgets/CalendarWidget'
import { PlaceholderWidget } from '@/components/widgets/PlaceholderWidget'
import type { GridLayout } from '@/types/settings'

const ResponsiveGrid = WidthProvider(Responsive)

export const DEFAULT_LAYOUT: GridLayout = [
  { i: 'pomodoro',   x: 0, y: 0, w: 3, h: 6, minW: 2, minH: 5 },
  { i: 'scratchpad', x: 3, y: 0, w: 5, h: 9, minW: 3, minH: 4 },
  { i: 'weather',    x: 8, y: 0, w: 4, h: 4, minW: 2, minH: 3 },
  { i: 'calendar',   x: 8, y: 4, w: 4, h: 7, minW: 2, minH: 4 },
  { i: 'github',     x: 0, y: 6, w: 3, h: 5, minW: 2, minH: 4 },
  { i: 'tasks',      x: 3, y: 9, w: 5, h: 4, minW: 3, minH: 3 },
]

const BREAKPOINTS = { lg: 1200, md: 996, sm: 768 }
const COLS = { lg: 12, md: 8, sm: 4 }

export function DashboardGrid() {
  const { settings } = useSettings()
  const { widgetVisibility } = settings

  const [savedLayout, setSavedLayout] = useLocalStorage<GridLayout>(
    STORAGE_KEYS.GRID_LAYOUT,
    DEFAULT_LAYOUT
  )

  const [rowHeight, setRowHeight] = useState(80)

  useEffect(() => {
    const calc = () => {
      const available = window.innerHeight - 48 - 16
      const rows = 13
      setRowHeight(Math.max(60, Math.floor((available - rows * 8) / rows)))
    }
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [])

  // Only update x/y/w/h for visible widgets.
  // Hidden widgets are kept in savedLayout untouched so they
  // restore to their last position when re-enabled.
  const handleLayoutChange = useCallback(
    (layout: GridLayout) => {
      setSavedLayout((prev) => {
        return prev.map((savedItem) => {
          const newPos = layout.find((l) => l.i === savedItem.i)
          if (!newPos) return savedItem // hidden — preserve last position
          return {
            ...savedItem,
            x: newPos.x,
            y: newPos.y,
            w: newPos.w,
            h: newPos.h,
          }
        })
      })
    },
    [setSavedLayout]
  )

  // Build the visible layout by merging saved positions with defaults.
  // Falls back to DEFAULT_LAYOUT entry if a widget was somehow lost from storage.
  const visibleLayout = DEFAULT_LAYOUT.map((defaultItem) => {
    const saved = savedLayout.find((s) => s.i === defaultItem.i)
    return saved ?? defaultItem
  }).filter(
    (item) => widgetVisibility[item.i as keyof typeof widgetVisibility] !== false
  )

  const layouts = { lg: visibleLayout, md: visibleLayout, sm: visibleLayout }

  return (
    <div className="absolute inset-0 top-12 px-2 pb-2 overflow-auto">
      <ResponsiveGrid
        layouts={layouts}
        breakpoints={BREAKPOINTS}
        cols={COLS}
        rowHeight={rowHeight}
        margin={[8, 8]}
        containerPadding={[0, 0]}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".widget-drag-handle"
        resizeHandles={['se']}
        useCSSTransforms
      >
        {visibleLayout.map((item) => (
          <div key={item.i} className="relative">
            <div className="widget-drag-handle absolute top-0 left-0 right-8 h-10 z-10 cursor-grab active:cursor-grabbing" />
            {renderWidget(item.i)}
          </div>
        ))}
      </ResponsiveGrid>
    </div>
  )
}

function renderWidget(id: string) {
  switch (id) {
    case 'pomodoro':   return <PomodoroWidget />
    case 'scratchpad': return <ScratchpadWidget />
    case 'weather':    return <WeatherWidget />
    case 'calendar':   return <CalendarWidget />
    case 'github':     return <GitHubWidget />
    case 'tasks':      return <PlaceholderWidget type="tasks" />
    default:           return null
  }
}