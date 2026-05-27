'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { useSettings } from '@/context/SettingsContext'
import { STORAGE_KEYS } from '@/lib/constants'

export type TimerMode = 'work' | 'shortBreak' | 'longBreak'
export type TimerStatus = 'idle' | 'running' | 'paused'

export interface PomodoroState {
  mode: TimerMode
  status: TimerStatus
  secondsLeft: number
  sessionsCompleted: number
  totalSessionsToday: number
}

function playBeep(type: 'start' | 'end') {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = type === 'end' ? 880 : 440
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.8)
  } catch {
    // AudioContext unavailable — fail silently
  }
}

const DEFAULT_STATE: PomodoroState = {
  mode: 'work',
  status: 'idle',
  secondsLeft: 25 * 60,
  sessionsCompleted: 0,
  totalSessionsToday: 0,
}

export function usePomodoroTimer() {
  const { settings } = useSettings()
  const { pomodoro } = settings

  const [state, setState] = useLocalStorage<PomodoroState>(
    STORAGE_KEYS.POMODORO_STATE,
    DEFAULT_STATE
  )

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Duration in seconds for the current mode
  const getDuration = useCallback(
    (mode: TimerMode): number => {
      if (mode === 'work') return pomodoro.workDurationMinutes * 60
      if (mode === 'shortBreak') return pomodoro.shortBreakMinutes * 60
      return pomodoro.longBreakMinutes * 60
    },
    [pomodoro]
  )

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const switchMode = useCallback(
    (newMode: TimerMode) => {
      clearTimer()
      setState({
        ...state,
        mode: newMode,
        status: 'idle',
        secondsLeft: getDuration(newMode),
      })
    },
    [state, setState, clearTimer, getDuration]
  )

  const handleSessionComplete = useCallback(() => {
    clearTimer()
    if (pomodoro.soundEnabled) playBeep('end')

    setState((prev) => {
      const newSessions = prev.sessionsCompleted + 1
      const isLongBreak =
        newSessions % pomodoro.longBreakInterval === 0

      let nextMode: TimerMode
      if (prev.mode === 'work') {
        nextMode = isLongBreak ? 'longBreak' : 'shortBreak'
      } else {
        nextMode = 'work'
      }

      const autoStart =
        nextMode !== 'work'
          ? pomodoro.autoStartBreaks
          : pomodoro.autoStartPomodoros

      return {
        mode: nextMode,
        status: autoStart ? 'running' : 'idle',
        secondsLeft: getDuration(nextMode),
        sessionsCompleted: prev.mode === 'work' ? newSessions : prev.sessionsCompleted,
        totalSessionsToday:
          prev.mode === 'work'
            ? prev.totalSessionsToday + 1
            : prev.totalSessionsToday,
      }
    })
  }, [clearTimer, pomodoro, getDuration, setState])

  // Tick
  useEffect(() => {
    if (state.status !== 'running') {
      clearTimer()
      return
    }

    intervalRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.secondsLeft <= 1) {
          handleSessionComplete()
          return prev
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 }
      })
    }, 1000)

    return clearTimer
  }, [state.status, clearTimer, setState, handleSessionComplete])

  const start = useCallback(() => {
    if (pomodoro.soundEnabled) playBeep('start')
    setState((prev) => ({ ...prev, status: 'running' }))
  }, [pomodoro.soundEnabled, setState])

  const pause = useCallback(() => {
    setState((prev) => ({ ...prev, status: 'paused' }))
  }, [setState])

  const reset = useCallback(() => {
    clearTimer()
    setState((prev) => ({
      ...prev,
      status: 'idle',
      secondsLeft: getDuration(prev.mode),
    }))
  }, [clearTimer, setState, getDuration])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const progress =
    1 - state.secondsLeft / getDuration(state.mode)

  return {
    ...state,
    start,
    pause,
    reset,
    switchMode,
    formatTime,
    progress,
  }
}