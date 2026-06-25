<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import type { MetroTile } from '@/types/tile'
import PomodoroTile from '@/components/tiles/PomodoroTile.vue'

const props = defineProps<{
  tile: MetroTile
  editing: boolean
  clockText?: string
  isDragging?: boolean
  isDropTarget?: boolean
}>()

const emit = defineEmits<{
  open: [id: string]
  resize: [id: string]
  move: [id: string, direction: -1 | 1]
  edit: [tile: MetroTile]
  remove: [id: string]
  dragStart: [id: string]
  dragOver: [id: string]
  dropTile: [id: string]
  dragEnd: []
}>()

const tileClass = computed(() => ({
  'metro-tile-small': props.tile.size === 'small',
  'metro-tile-medium': props.tile.size === 'medium',
  'metro-tile-wide': props.tile.size === 'wide',
  'metro-tile-large': props.tile.size === 'large',
  'is-editing': props.editing,
  'is-dragging': props.isDragging,
  'is-drop-target': props.isDropTarget
}))

function open() {
  if (props.editing) return
  emit('open', props.tile.id)
}

function startDrag(event: DragEvent) {
  if (!props.editing) return

  event.dataTransfer?.setData('text/plain', props.tile.id)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
  emit('dragStart', props.tile.id)
}

function dragOver(event: DragEvent) {
  if (!props.editing) return

  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
  emit('dragOver', props.tile.id)
}

function drop(event: DragEvent) {
  if (!props.editing) return

  event.preventDefault()
  emit('dropTile', props.tile.id)
}
</script>

<template>
  <article
    class="metro-tile group"
    :class="tileClass"
    :style="{ backgroundColor: tile.color }"
    :draggable="editing"
    @dragstart="startDrag"
    @dragover="dragOver"
    @drop="drop"
    @dragend="emit('dragEnd')"
  >
    <button class="tile-hit-area" type="button" @click="open">
      <span class="tile-glint"></span>

      <template v-if="tile.kind === 'clock'">
        <span class="tile-label">{{ tile.title }}</span>
        <strong class="mt-auto text-3xl font-semibold leading-none text-white sm:text-4xl">
          {{ clockText }}
        </strong>
        <span class="mt-1 text-xs text-white/75">{{ tile.subtitle }}</span>
      </template>

      <template v-else-if="tile.kind === 'weather'">
        <Icon :icon="tile.icon" class="size-9 text-white/95" />
        <div class="mt-auto">
          <strong class="block text-3xl font-semibold leading-none text-white">{{ tile.temperature || '--' }}</strong>
          <span class="text-xs text-white/80">{{ tile.title }} · {{ tile.weatherText || 'weather' }}</span>
        </div>
      </template>

      <template v-else-if="tile.kind === 'note'">
        <Icon :icon="tile.icon" class="size-8 text-white/95" />
        <div class="mt-auto">
          <h3 class="tile-title">{{ tile.title }}</h3>
          <p class="mt-1 line-clamp-3 text-xs leading-5 text-white/85">{{ tile.note }}</p>
        </div>
      </template>

      <template v-else-if="tile.kind === 'pomodoro'">
        <PomodoroTile :tile="tile" :editing="editing" />
      </template>

      <template v-else>
        <Icon :icon="tile.icon" class="size-8 text-white/95" />
        <div class="mt-auto">
          <h3 class="tile-title">{{ tile.title }}</h3>
          <p class="tile-subtitle">{{ tile.subtitle || tile.url }}</p>
        </div>
      </template>
    </button>

    <div v-if="editing" class="tile-tools">
      <button class="tile-tool" type="button" title="Move left" @click="emit('move', tile.id, -1)">
        <Icon icon="lucide:arrow-left" class="size-3.5" />
      </button>
      <button class="tile-tool" type="button" title="Move right" @click="emit('move', tile.id, 1)">
        <Icon icon="lucide:arrow-right" class="size-3.5" />
      </button>
      <button class="tile-tool" type="button" title="Resize" @click="emit('resize', tile.id)">
        <Icon icon="lucide:maximize-2" class="size-3.5" />
      </button>
      <button class="tile-tool" type="button" title="Edit" @click="emit('edit', tile)">
        <Icon icon="lucide:pencil" class="size-3.5" />
      </button>
      <button class="tile-tool-danger" type="button" title="Remove" @click="emit('remove', tile.id)">
        <Icon icon="lucide:trash-2" class="size-3.5" />
      </button>
    </div>
  </article>
</template>
