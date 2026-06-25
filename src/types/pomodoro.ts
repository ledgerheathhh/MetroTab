export type PomodoroPhase = 'idle' | 'focus' | 'shortBreak' | 'longBreak'

export interface PomodoroWidgetData {
  phase: PomodoroPhase
  secondsLeft: number
  currentRound: number
  totalRounds: number
  paused: boolean
  lastTickAt: number  // Date.now() timestamp, used by catchUp to compute elapsed time
}

export const POMODORO_CONSTANTS = {
  FOCUS: 25 * 60,
  SHORT_BREAK: 5 * 60,
  LONG_BREAK: 15 * 60,
  ROUNDS_BEFORE_LONG: 4,
} as const
