<script setup lang="ts">
import BaseTile from './BaseTile.vue'
import type { TileItem, WeatherContent } from '@/types/tile'

const props = defineProps<{
  tile: TileItem
  editing: boolean
}>()

const emit = defineEmits<{
  remove: [id: string]
  resize: [id: string]
  shift: [id: string, dx: number, dy: number]
}>()
</script>

<template>
  <BaseTile
    :tile="props.tile"
    :editing="props.editing"
    @remove="emit('remove', $event)"
    @resize="emit('resize', $event)"
    @shift="(id, dx, dy) => emit('shift', id, dx, dy)"
  >
    <div class="tile-body">
      <span class="text-xs uppercase text-white/80">{{ (props.tile.content as WeatherContent).title }}</span>
      <div class="mt-auto">
        <p class="text-4xl font-semibold leading-none text-white">
          {{ (props.tile.content as WeatherContent).temperature || '--' }}
        </p>
        <p class="mt-2 text-sm text-white/80">
          {{ (props.tile.content as WeatherContent).weatherText || 'Weather unavailable' }}
        </p>
      </div>
    </div>
  </BaseTile>
</template>
