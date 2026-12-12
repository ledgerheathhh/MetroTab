<script setup lang="ts">
import { useI18n } from '@/i18n'
import { computed, onMounted } from 'vue'
import { usePomodoroStore } from '@/stores/pomodoro'
import type { MetroTile } from '@/types/tile'
import MetroIcon from '../MetroIcon.vue'

const props = defineProps<{ title: string; tile: MetroTile; editing: boolean }>()
const store = usePomodoroStore()
onMounted(() => store.initTimer(props.tile.id))
const timer = computed(() => store.timers[props.tile.id])
const active = computed(() => timer.value && timer.value.phase !== 'idle' && !timer.value.paused)
const time = computed(() => {
  const seconds = timer.value?.secondsLeft ?? 1500
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
})
const { t } = useI18n()
function toggle() {
  const id = props.tile.id
  if (timer.value.phase === 'idle') {
    store.startTimer(id)
    store.requestNotificationPermission()
  } else if (active.value) store.pauseTimer(id)
  else store.resumeTimer(id)
}
</script>

<template>
  <button class="tile-face focus-tile" :disabled="editing" :aria-label="(active ? t.pause : t.start + ' ') + title" @click="toggle">
    <span class="focus-readout">
      <span class="digits">{{ time }}</span>
      <small v-if="timer">{{ timer.paused ? t.paused : t.phase[timer.phase] }} · {{ timer.currentRound + 1 }}/{{ timer.totalRounds }}</small>
    </span>
    <MetroIcon class="round-icon" :name="active ? 'pause' : 'play'" />
    <span class="tile-label">{{ title }}</span>
  </button>
  <button v-if="!editing && timer && timer.phase !== 'idle'" class="timer-reset" :aria-label="t.resetTimer" @click="store.resetTimer(tile.id)">
    <MetroIcon name="reset" />
  </button>
</template>
