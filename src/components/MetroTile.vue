<script setup lang="ts">
import { useI18n } from '@/i18n'
import { computed } from 'vue'
import type { MetroTile } from '@/types/tile'
import PomodoroTile from './tiles/PomodoroTile.vue'
import WeatherTile from './tiles/WeatherTile.vue'
import MetroIcon from './MetroIcon.vue'

const props = defineProps<{
  title: string
  tile: MetroTile
  now: Date
  seconds: boolean
  editing: boolean
  selected: boolean
}>()
defineEmits<{ open: []; select: [] }>()
const time = computed(() => props.now.toTimeString().slice(0, props.seconds ? 8 : 5))
const { t, locale } = useI18n()
const weekday = computed(() => props.now.toLocaleDateString(locale.value, { weekday: 'long' }))
const date = computed(() => props.now.toLocaleDateString(locale.value, {
  weekday: locale.value === 'en' ? 'short' : 'long', month: 'short', day: 'numeric'
}))
</script>

<template>
  <article class="tile" :class="[tile.size, tile.image, tile.kind, { selected }]"
    :style="{ backgroundColor: tile.color }" :draggable="editing" :title="tile.subtitle || title"
    @contextmenu.prevent="$emit('select')">
    <PomodoroTile :title="title" v-if="tile.kind === 'pomodoro'" :tile="tile" :editing="editing" />
    <button v-else class="tile-face" :disabled="editing" :aria-label="title" @click="$emit('open')">
      <template v-if="tile.kind === 'calendar' && tile.size !== 'small'">
        <span class="date-view"><span class="digits">{{ now.getDate() }}</span>{{ weekday }}</span>
      </template>
      <template v-else-if="tile.kind === 'clock' && tile.size !== 'small'">
        <span class="clock-view" :class="{ seconds }">
          <span class="digits">{{ time }}</span>
          <span>{{ date }}</span>
        </span>
        <span class="dial" aria-hidden="true">
          <i :style="{ transform: 'rotate(' + (now.getHours() * 30 + now.getMinutes() / 2) + 'deg)' }" />
          <i :style="{ transform: 'rotate(' + now.getMinutes() * 6 + 'deg)' }" />
        </span>
      </template>
      <WeatherTile v-else-if="tile.kind === 'weather' && tile.size !== 'small'" :title="title" :city="tile.city || '上海'" />
      <span v-else-if="tile.kind === 'note' && tile.note && tile.size !== 'small'" class="note-text">{{ tile.note }}</span>
      <MetroIcon v-else-if="!tile.image" class="tile-icon" :name="tile.icon" />
      <span v-if="tile.kind !== 'weather'" class="tile-label">
        <MetroIcon v-if="tile.image" :name="tile.icon" />{{ title }}
      </span>
    </button>
    <button v-if="editing" class="selection" :aria-label="t.select + title" :aria-pressed="selected" @click="$emit('select')">
      <MetroIcon v-if="selected" name="check" />
    </button>
  </article>
</template>
