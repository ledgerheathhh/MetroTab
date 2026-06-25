<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { TileItem } from '@/types/tile'

const props = defineProps<{
  tile: TileItem
  editing: boolean
}>()

const emit = defineEmits<{
  remove: [id: string]
  resize: [id: string]
  shift: [id: string, dx: number, dy: number]
}>()

function accentColor(): string {
  const content = props.tile.content as { bgColor?: string }
  return content.bgColor || '#1d4ed8'
}
</script>

<template>
  <article
    class="group relative overflow-hidden rounded-lg border border-white/25 bg-slate-900/65 shadow-tile"
    :style="{ background: accentColor() }"
  >
    <div class="absolute inset-0 bg-gradient-to-br from-white/18 via-white/4 to-transparent"></div>

    <div class="relative z-10 h-full">
      <slot></slot>
    </div>

    <div
      v-if="props.editing"
      class="absolute right-2 top-2 z-20 flex gap-1 rounded-lg border border-white/20 bg-slate-900/70 p-1 shadow-lg"
    >
      <span class="tile-drag-handle metro-action select-none" title="Drag tile">
        <Icon icon="lucide:grip" class="size-3.5" />
      </span>
      <button class="metro-action" type="button" title="Move left" @click="emit('shift', props.tile.id, -1, 0)">
        <Icon icon="lucide:arrow-left" class="size-3.5" />
      </button>
      <button class="metro-action" type="button" title="Move right" @click="emit('shift', props.tile.id, 1, 0)">
        <Icon icon="lucide:arrow-right" class="size-3.5" />
      </button>
      <button class="metro-action" type="button" title="Move up" @click="emit('shift', props.tile.id, 0, -1)">
        <Icon icon="lucide:arrow-up" class="size-3.5" />
      </button>
      <button class="metro-action" type="button" title="Move down" @click="emit('shift', props.tile.id, 0, 1)">
        <Icon icon="lucide:arrow-down" class="size-3.5" />
      </button>
      <button class="metro-action" type="button" title="Resize" @click="emit('resize', props.tile.id)">
        <Icon icon="lucide:maximize-2" class="size-3.5" />
      </button>
      <button class="metro-action danger" type="button" title="Remove" @click="emit('remove', props.tile.id)">
        <Icon icon="lucide:trash-2" class="size-3.5" />
      </button>
    </div>
  </article>
</template>

<style scoped>
.tile-drag-handle {
  cursor: grab;
}

.tile-drag-handle:active {
  cursor: grabbing;
}
</style>
