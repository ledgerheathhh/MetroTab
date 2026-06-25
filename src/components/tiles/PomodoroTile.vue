<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import type { MetroTile } from '@/types/tile'
import { usePomodoroStore } from '@/stores/pomodoro'
import type { PomodoroPhase } from '@/types/pomodoro'

const props = defineProps<{
  tile: MetroTile
  editing: boolean
}>()

const store = usePomodoroStore()

onMounted(() => {
  store.initTimer(props.tile.id)
  store.requestNotificationPermission()
})

const timer = computed(() => store.timers[props.tile.id])

const displayTime = computed(() => {
  if (!timer.value) return '25:00'
  const total = timer.value.secondsLeft
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const phaseColors: Record<PomodoroPhase, string> = {
  idle: '#881798',
  focus: '#107c10',
  shortBreak: '#0078d7',
  longBreak: '#881798',
}

const phaseLabels: Record<PomodoroPhase, string> = {
  idle: '🍅 POMODORO',
  focus: '🍅 FOCUS',
  shortBreak: '☕ BREAK',
  longBreak: '☕ LONG BREAK',
}

const tileColor = computed(() => {
  if (!timer.value) return props.tile.color
  return phaseColors[timer.value.phase] || props.tile.color
})

const phaseLabel = computed(() => {
  if (!timer.value) return ''
  return phaseLabels[timer.value.phase]
})

const roundInfo = computed(() => {
  if (!timer.value || timer.value.phase === 'idle') return ''
  return `${timer.value.currentRound}/${timer.value.totalRounds}`
})

function handleAction() {
  if (props.editing) return
  if (!timer.value) return
  if (timer.value.phase === 'idle') {
    store.startTimer(props.tile.id)
  } else if (timer.value.paused) {
    store.resumeTimer(props.tile.id)
  } else {
    store.pauseTimer(props.tile.id)
  }
}

function handleReset() {
  if (props.editing) return
  store.resetTimer(props.tile.id)
}
</script>

<template>
  <button
    class="tile-hit-area pomodoro-tile"
    :style="{ backgroundColor: tileColor }"
    type="button"
    :disabled="editing"
    @click="handleAction"
  >
    <div class="pomodoro-header">
      <span class="pomodoro-phase-label">{{ phaseLabel }}</span>
      <span class="pomodoro-round" v-if="roundInfo">{{ roundInfo }}</span>
    </div>

    <strong class="pomodoro-timer">{{ displayTime }}</strong>

    <div class="pomodoro-controls" @click.stop>
      <button
        class="pomodoro-btn"
        type="button"
        :disabled="editing"
        @click="handleAction"
      >
        <Icon
          v-if="!timer || timer.value.phase === 'idle' || timer.value.paused"
          icon="lucide:play"
          class="size-5"
        />
        <Icon v-else icon="lucide:pause" class="size-5" />
      </button>
      <button
        class="pomodoro-btn"
        type="button"
        :disabled="editing"
        @click="handleReset"
      >
        <Icon icon="lucide:refresh-ccw" class="size-5" />
      </button>
    </div>
  </button>
</template>

<style scoped>
.pomodoro-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 100%;
  padding: 12px;
  color: white;
  border: none;
  cursor: pointer;
  transition: background-color 0.3s;
}

.pomodoro-header {
  display: flex;
  justify-content: space-between;
  width: 100%;
  font-size: 11px;
  opacity: 0.8;
}

.pomodoro-timer {
  font-size: 32px;
  font-weight: 600;
  letter-spacing: 2px;
  line-height: 1;
}

.pomodoro-controls {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.pomodoro-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: background-color 0.2s;
}

.pomodoro-btn:hover {
  background: rgba(255, 255, 255, 0.35);
}

.pomodoro-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
