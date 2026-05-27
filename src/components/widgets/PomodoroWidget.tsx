'use client'

import { Timer, RotateCcw, Coffee, Zap } from 'lucide-react'
import { WidgetCard } from './WidgetCard'
import { usePomodoroTimer } from '@/hooks/usePomodoroTimer'
import type { TimerMode } from '@/hooks/usePomodoroTimer'
import { cn } from '@/lib/utils'

const MODE_LABELS: Record<TimerMode, string> = {
  work: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
}

const MODE_COLORS: Record<TimerMode, string> = {
  work: 'var(--accent)',
  shortBreak: 'var(--status-success)',
  longBreak: 'var(--status-warning)',
}

export function PomodoroWidget() {
  const {
    mode,
    status,
    secondsLeft,
    sessionsCompleted,
    totalSessionsToday,
    progress,
    start,
    pause,
    reset,
    switchMode,
    formatTime,
  } = usePomodoroTimer()

  const isRunning = status === 'running'
  const circumference = 2 * Math.PI * 52 // radius = 52
  const strokeDashoffset = circumference * (1 - progress)
  const modeColor = MODE_COLORS[mode]

  return (
    <WidgetCard
      title="Pomodoro"
      icon={<Timer size={12} />}
      actions={
        <button
          onClick={reset}
          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)]
            hover:bg-[var(--bg)] transition-colors"
          title="Reset timer"
        >
          <RotateCcw size={12} />
        </button>
      }
    >
      <div className="flex flex-col items-center justify-between h-full gap-3">

        {/* Mode selector tabs */}
        <div className="flex gap-1 w-full">
          {(Object.keys(MODE_LABELS) as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={cn(
                'flex-1 py-1 text-[10px] font-medium rounded transition-all',
                mode === m
                  ? 'text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--bg)]'
              )}
              style={
                mode === m
                  ? { backgroundColor: modeColor }
                  : undefined
              }
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>

        {/* Circular progress timer */}
        <div className="relative flex items-center justify-center">
          <svg width="128" height="128" className="-rotate-90">
            {/* Track */}
            <circle
              cx="64"
              cy="64"
              r="52"
              fill="none"
              stroke="var(--border)"
              strokeWidth="6"
            />
            {/* Progress */}
            <circle
              cx="64"
              cy="64"
              r="52"
              fill="none"
              stroke={modeColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute flex flex-col items-center">
            <span
              className="text-2xl font-bold font-mono tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              {formatTime(secondsLeft)}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-0.5">
              {MODE_LABELS[mode]}
            </span>
          </div>
        </div>

        {/* Start / Pause button */}
        <button
          onClick={isRunning ? pause : start}
          className={cn(
            'w-full py-2 rounded-md text-sm font-semibold transition-all',
            'flex items-center justify-center gap-2'
          )}
          style={{
            backgroundColor: isRunning ? 'var(--bg)' : modeColor,
            color: isRunning ? 'var(--text)' : 'white',
            border: isRunning ? '1px solid var(--border)' : 'none',
          }}
        >
          {isRunning ? (
            <>
              <span className="text-base leading-none">⏸</span> Pause
            </>
          ) : (
            <>
              <Zap size={13} />
              {status === 'paused' ? 'Resume' : 'Start'}
            </>
          )}
        </button>

        {/* Session stats */}
        <div className="flex gap-3 w-full">
          <div className="flex-1 flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
            <span className="text-lg font-bold font-mono" style={{ color: modeColor }}>
              {sessionsCompleted}
            </span>
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wide mt-0.5">
              Sessions
            </span>
          </div>
          <div className="flex-1 flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
            <span className="text-lg font-bold font-mono text-[var(--text)]">
              {totalSessionsToday}
            </span>
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wide mt-0.5">
              Today
            </span>
          </div>
          <div className="flex-1 flex flex-col items-center py-2 rounded-md bg-[var(--bg)]">
            <div className="flex gap-0.5 items-center mt-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <Coffee
                  key={i}
                  size={10}
                  className={
                    i < (sessionsCompleted % 4)
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--border)]'
                  }
                />
              ))}
            </div>
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wide mt-1">
              To break
            </span>
          </div>
        </div>

      </div>
    </WidgetCard>
  )
}