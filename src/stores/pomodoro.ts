import { useI18n } from '@/i18n'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import type { PomodoroWidgetData } from '@/types/pomodoro'
import { POMODORO_CONSTANTS } from '@/types/pomodoro'

let audioCtx: AudioContext | null = null

function createDefaultTimer(): PomodoroWidgetData {
  return {
    phase: 'idle',
    secondsLeft: POMODORO_CONSTANTS.FOCUS,
    currentRound: 0,
    totalRounds: POMODORO_CONSTANTS.ROUNDS_BEFORE_LONG,
    paused: false,
    lastTickAt: Date.now(),
  }
}

export const usePomodoroStore = defineStore('pomodoro', () => {
  const { t } = useI18n()
  const timers = useLocalStorage<Record<string, PomodoroWidgetData>>(
    'metrotab.pomodoro.v1',
    {} as Record<string, PomodoroWidgetData>
  )

  function initTimer(tileId: string) {
    if (!timers.value[tileId]) {
      timers.value[tileId] = createDefaultTimer()
    }
  }

  function startTimer(tileId: string) {
    const t = timers.value[tileId]
    if (!t) return
    t.phase = 'focus'
    t.secondsLeft = POMODORO_CONSTANTS.FOCUS
    t.paused = false
    t.lastTickAt = Date.now()
  }

  function pauseTimer(tileId: string) {
    const t = timers.value[tileId]
    if (!t) return
    t.paused = true
  }

  function resumeTimer(tileId: string) {
    const t = timers.value[tileId]
    if (!t) return
    t.paused = false
    t.lastTickAt = Date.now()
  }

  function resetTimer(tileId: string) {
    timers.value[tileId] = createDefaultTimer()
  }

  function completePhase(tileId: string) {
    const t = timers.value[tileId]
    if (!t) return

    const wasFocus = t.phase === 'focus'

    if (wasFocus) {
      t.currentRound++
      if (t.currentRound >= t.totalRounds) {
        t.phase = 'longBreak'
        t.secondsLeft = POMODORO_CONSTANTS.LONG_BREAK
        t.currentRound = 0
      } else {
        t.phase = 'shortBreak'
        t.secondsLeft = POMODORO_CONSTANTS.SHORT_BREAK
      }
    } else {
      t.phase = 'focus'
      t.secondsLeft = POMODORO_CONSTANTS.FOCUS
    }
    t.paused = false
  }

  function notifyComplete(focusJustEnded: boolean) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(t.value.kinds.pomodoro, {
        body: focusJustEnded ? t.value.focusEnd : t.value.breakEnd,
      })
    }
    playSound()
  }

  function playSound() {
    try {
      if (!audioCtx) {
        audioCtx = new AudioContext()
      }
      const osc = audioCtx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = 880
      osc.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.3)
    } catch {
      // Audio not available — silently skip
    }
  }

  function catchUp(tileId: string) {
    const t = timers.value[tileId]
    if (!t || t.phase === 'idle' || t.paused) return
    const now = Date.now()
    const elapsed = Math.floor((now - t.lastTickAt) / 1000)
    if (elapsed < 1) return
    t.lastTickAt += elapsed * 1000
    t.secondsLeft -= elapsed
    if (t.secondsLeft > 0) return
    while (t.secondsLeft <= 0) {
      const overrun = -t.secondsLeft
      completePhase(tileId)
      t.secondsLeft -= overrun
    }
    notifyComplete(t.phase !== 'focus')
  }

  function catchUpAll() {
    for (const id of Object.keys(timers.value)) {
      catchUp(id)
    }
  }

  function removeTimer(tileId: string) {
    delete timers.value[tileId]
  }

  function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  return {
    timers,
    initTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    catchUp,
    catchUpAll,
    removeTimer,
    requestNotificationPermission,
  }
})
