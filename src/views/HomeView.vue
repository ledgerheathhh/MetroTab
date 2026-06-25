<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useNow } from '@vueuse/core'
import { Icon } from '@iconify/vue'
import MetroSearch from '@/components/MetroSearch.vue'
import MetroTile from '@/components/MetroTile.vue'
import SettingsPanel from '@/components/SettingsPanel.vue'
import TileEditor from '@/components/TileEditor.vue'
import { useBoardStore } from '@/stores/board'
import { useConfigStore } from '@/stores/config'
import { usePomodoroStore } from '@/stores/pomodoro'
import type { MetroTile as MetroTileType } from '@/types/tile'
import { buildSearchUrl, isLikelyUrl, normalizeUrl } from '@/utils/search'

const boardStore = useBoardStore()
const configStore = useConfigStore()
const pomodoroStore = usePomodoroStore()
let tickInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  pomodoroStore.catchUpAll()
  tickInterval = setInterval(() => pomodoroStore.tickAll(), 1000)
  document.addEventListener('visibilitychange', handleVisibility)
})

onUnmounted(() => {
  if (tickInterval) clearInterval(tickInterval)
  document.removeEventListener('visibilitychange', handleVisibility)
})

function handleVisibility() {
  if (!document.hidden) {
    pomodoroStore.catchUpAll()
  }
}

const now = useNow({ interval: 1000 })

const settingsOpen = ref(false)
const editorOpen = ref(false)
const editingTile = ref<MetroTileType | null>(null)
const draggingTileId = ref<string | null>(null)
const dragOverTileId = ref<string | null>(null)

const shellStyle = computed(() => ({
  '--accent': configStore.config.accentColor,
  backgroundImage: configStore.config.wallpaperUrl
    ? `linear-gradient(90deg, rgba(5, 8, 18, 0.86), rgba(5, 8, 18, 0.58)), url(${configStore.config.wallpaperUrl})`
    : undefined
}))

const clockText = computed(() =>
  new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    ...(configStore.config.showClockSeconds ? { second: '2-digit' } : {})
  }).format(now.value)
)

const dateText = computed(() =>
  new Intl.DateTimeFormat('zh-CN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format(now.value)
)

function search(value: string) {
  const query = value.trim()
  if (!query) return

  const target = isLikelyUrl(query)
    ? normalizeUrl(query)
    : buildSearchUrl(configStore.config.searchEngine, query)

  window.location.href = target
}

function openTile(id: string) {
  const tile = boardStore.sortedTiles.find((item) => item.id === id)
  if (tile?.kind === 'search') {
    document.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
    return
  }

  const url = boardStore.openTile(id)
  if (url) window.open(normalizeUrl(url), '_blank', 'noopener,noreferrer')
}

function addTile() {
  editingTile.value = null
  editorOpen.value = true
}

function editTile(tile: MetroTileType) {
  editingTile.value = { ...tile }
  editorOpen.value = true
}

function saveTile(payload: Partial<MetroTileType> & { title: string }) {
  if (editingTile.value) {
    boardStore.updateTile(editingTile.value.id, payload)
  } else {
    boardStore.addShortcut({
      title: payload.title,
      url: payload.url || 'https://example.com',
      icon: payload.icon,
      description: payload.subtitle,
      color: payload.color,
      size: payload.size
    })
  }

  editorOpen.value = false
  editingTile.value = null
}

function exportData() {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          board: boardStore.exportBoard(),
          config: configStore.exportConfig()
        },
        null,
        2
      )
    ],
    { type: 'application/json' }
  )
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'metrotab-start-screen.json'
  anchor.click()
  URL.revokeObjectURL(url)
}

function importData(file: File) {
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const payload = JSON.parse(String(reader.result || '{}')) as {
        board?: { tiles?: unknown }
        config?: { config?: unknown }
      }
      if (payload.board?.tiles) boardStore.importBoard(payload.board.tiles)
      if (payload.config?.config) configStore.importConfig(payload.config.config)
    } catch (error) {
      window.alert(`Import failed: ${(error as Error).message}`)
    }
  }
  reader.readAsText(file)
}

function resetAll() {
  if (!window.confirm('Reset the whole start screen?')) return

  boardStore.resetBoard()
  configStore.resetConfig()
}

function toggleEditing() {
  boardStore.editing = !boardStore.editing
  draggingTileId.value = null
  dragOverTileId.value = null
}

function startTileDrag(id: string) {
  draggingTileId.value = id
  dragOverTileId.value = null
}

function dragOverTile(id: string) {
  if (!draggingTileId.value || draggingTileId.value === id) return

  dragOverTileId.value = id
}

function dropTile(targetId: string) {
  if (draggingTileId.value) {
    boardStore.reorderTile(draggingTileId.value, targetId)
  }

  draggingTileId.value = null
  dragOverTileId.value = null
}

function endTileDrag() {
  draggingTileId.value = null
  dragOverTileId.value = null
}
</script>

<template>
  <main class="metro-shell" :class="{ light: configStore.config.theme === 'light' }" :style="shellStyle">
    <section class="start-screen">
      <header class="start-header">
        <div>
          <p class="kicker">{{ dateText }}</p>
          <h1>Start</h1>
        </div>

        <div class="header-actions">
          <button class="icon-button" type="button" aria-label="Add tile" @click="addTile">
            <Icon icon="lucide:plus" class="size-5" />
          </button>
          <button
            class="icon-button"
            type="button"
            :aria-label="boardStore.editing ? 'Finish editing' : 'Edit tiles'"
            @click="toggleEditing"
          >
            <Icon :icon="boardStore.editing ? 'lucide:check' : 'lucide:pencil'" class="size-5" />
          </button>
          <button class="icon-button accent" type="button" aria-label="Open settings" @click="settingsOpen = true">
            <Icon icon="lucide:settings" class="size-5" />
          </button>
        </div>
      </header>

      <MetroSearch
        :engine="configStore.config.searchEngine"
        @search="search"
        @update:engine="configStore.setSearchEngine"
      />

      <section class="board-shell" aria-label="Pinned sites">
        <MetroTile
          v-for="tile in boardStore.sortedTiles"
          :key="tile.id"
          :tile="tile"
          :editing="boardStore.editing"
          :clock-text="clockText"
          :is-dragging="draggingTileId === tile.id"
          :is-drop-target="dragOverTileId === tile.id"
          @open="openTile"
          @resize="boardStore.cycleTileSize"
          @move="boardStore.moveTile"
          @edit="editTile"
          @remove="boardStore.removeTile"
          @drag-start="startTileDrag"
          @drag-over="dragOverTile"
          @drop-tile="dropTile"
          @drag-end="endTileDrag"
        />
      </section>
    </section>

    <SettingsPanel
      :open="settingsOpen"
      :theme="configStore.config.theme"
      :engine="configStore.config.searchEngine"
      :show-clock-seconds="configStore.config.showClockSeconds"
      :accent-color="configStore.config.accentColor"
      :wallpaper-url="configStore.config.wallpaperUrl"
      @close="settingsOpen = false"
      @update:theme="configStore.setTheme"
      @update:engine="configStore.setSearchEngine"
      @update:seconds="configStore.setShowClockSeconds"
      @update:accent="configStore.setAccentColor"
      @update:wallpaper="configStore.setWallpaperUrl"
      @export="exportData"
      @import="importData"
      @reset="resetAll"
    />

    <TileEditor
      :open="editorOpen"
      :tile="editingTile"
      @close="editorOpen = false"
      @save="saveTile"
    />
  </main>
</template>
