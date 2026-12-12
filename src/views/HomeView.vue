<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from '@/i18n'
import { useEventListener, useNow } from '@vueuse/core'
import MetroSearch from '@/components/MetroSearch.vue'
import MetroTile from '@/components/MetroTile.vue'
import MetroIcon from '@/components/MetroIcon.vue'
import SettingsPanel from '@/components/SettingsPanel.vue'
import TileEditor from '@/components/TileEditor.vue'
import { useBoardStore } from '@/stores/board'
import { useConfigStore } from '@/stores/config'
import { usePomodoroStore } from '@/stores/pomodoro'
import type { MetroTile as Tile } from '@/types/tile'
import { buildSearchUrl, isLikelyUrl, normalizeUrl } from '@/utils/search'

const { t, locale, groupName } = useI18n()
watch(locale, value => { document.documentElement.lang = value }, { immediate: true })
const board = useBoardStore()
const settings = useConfigStore()
const pomodoro = usePomodoroStore()
const config = computed(() => settings.config)
const now = useNow({ interval: 1000 })
watch(now, pomodoro.catchUpAll, { immediate: true })
useEventListener(document, 'visibilitychange', () => {
  if (!document.hidden) pomodoro.catchUpAll()
})

const panel = ref<'settings' | 'editor' | 'search' | null>(null)
const dialog = ref<HTMLDialogElement>()
const scroller = ref<HTMLElement>()
const searchField = ref<InstanceType<typeof MetroSearch>>()
const query = ref('')
const allApps = ref(false)
const editingTile = ref<Tile | null>(null)
const selectedId = ref('')
const selected = computed(() => board.tiles.find(tile => tile.id === selectedId.value))
const dragging = ref('')
const over = ref('')
const apps = computed(() => [...board.tiles].sort((a, b) => board.tileTitle(a).localeCompare(board.tileTitle(b), locale.value)))
const matches = computed(() => apps.value.filter(tile =>
  [board.tileTitle(tile), tile.subtitle, tile.url].some(text => text?.toLowerCase().includes(query.value.trim().toLowerCase()))
))
const shellStyle = computed(() => ({
  '--accent': config.value.accentColor,
  backgroundSize: config.value.wallpaperUrl ? 'cover' : undefined,
  backgroundImage: config.value.wallpaperUrl
    ? `linear-gradient(var(--veil), var(--veil)), url("${config.value.wallpaperUrl}")`
    : undefined
}))

watch(panel, async value => {
  if (value) {
    await nextTick()
    dialog.value?.showModal()
    if (value === 'search') searchField.value?.focus()
  } else dialog.value?.close()
})

function showSearch(initial = '') {
  query.value = initial
  panel.value = 'search'
}

function search() {
  const value = query.value.trim()
  if (!value) return
  window.location.href = isLikelyUrl(value) ? normalizeUrl(value) : buildSearchUrl(config.value.searchEngine, value)
}

function edit(tile: Tile | null) {
  editingTile.value = tile
  panel.value = 'editor'
}

async function saveTile(tile: Tile) {
  const id = board.saveTile(tile)
  panel.value = null
  allApps.value = false
  if (board.editing) selectedId.value = id
  await nextTick()
  document.getElementById('tile-' + id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function open(tile: Tile) {
  panel.value = null
  if (tile.kind === 'search') showSearch()
  else if (tile.kind === 'weather') window.open('https://open-meteo.com/', '_blank', 'noopener,noreferrer')
  else if (tile.url) window.open(normalizeUrl(tile.url), '_blank', 'noopener,noreferrer')
  else if (tile.kind === 'pomodoro') {
    allApps.value = false
    nextTick(() => document.getElementById('tile-' + tile.id)?.querySelector('button')?.focus())
  } else if (tile.kind === 'clock') settings.setShowClockSeconds(!config.value.showClockSeconds)
  else edit(tile)
}

function exportData() {
  const data = { board: board.exportBoard(), config: settings.exportConfig() }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'metrotab-start-screen.json'
  anchor.click()
  URL.revokeObjectURL(url)
}

async function importData(file: File) {
  try {
    const data = JSON.parse(await file.text())
    if (!data.board && !data.config?.config) throw new Error(t.value.invalidBackup)
    if (data.board) board.importBoard(data.board.tiles)
    if (data.config?.config) settings.importConfig(data.config.config)
    finishEditing()
    panel.value = null
  } catch (error) {
    window.alert(t.value.importFailed + (error instanceof SyntaxError ? t.value.invalidBackup : (error as Error).message))
  }
}

function resetAll() {
  if (!window.confirm(t.value.confirmReset)) return
  board.resetBoard()
  settings.resetConfig()
  finishEditing()
  panel.value = null
}

function select(id: string) {
  board.editing = true
  selectedId.value = id
}

function finishEditing() {
  board.editing = false
  selectedId.value = ''
  dragging.value = over.value = ''
}

function startDrag(event: DragEvent, id: string) {
  if (!board.editing) return
  event.dataTransfer?.setData('text/plain', id)
  dragging.value = id
  select(id)
}

function drop(id: string) {
  if (dragging.value) board.reorderTile(dragging.value, id)
  dragging.value = over.value = ''
}

function scrollBoard(event: WheelEvent) {
  const el = scroller.value!
  if (event.ctrlKey || event.shiftKey || event.deltaX || el.scrollHeight > el.clientHeight || el.scrollWidth <= el.clientWidth) return
  event.preventDefault()
  el.scrollLeft += event.deltaY
}

useEventListener(window, 'keydown', event => {
  if (panel.value || event.ctrlKey || event.altKey || event.metaKey) return
  if (event.key === 'Escape') {
    finishEditing()
    allApps.value = false
  } else if (!board.editing && (event.key === '/' || /^[a-z0-9]$/i.test(event.key))) {
    event.preventDefault()
    showSearch(event.key === '/' ? '' : event.key)
  }
})
</script>

<template>
  <main class="metro-shell" :class="{ light: config.theme === 'light', editing: board.editing }" :style="shellStyle">
    <header class="start-header">
      <h1>{{ allApps ? t.apps : t.start }}</h1>
      <nav>
        <button class="icon-button" :title="t.add" :aria-label="t.add" @click="edit(null)"><MetroIcon name="add" /></button>
        <button v-if="!allApps" class="icon-button" :title="board.editing ? t.finishEditing : t.editLayout" :aria-pressed="board.editing"
          @click="board.editing ? finishEditing() : select(board.sortedTiles[0]?.id || '')">
          <MetroIcon :name="board.editing ? 'check' : 'edit'" />
        </button>
        <button class="icon-button" :title="t.settings" :aria-label="t.settings" @click="panel = 'settings'"><MetroIcon name="settings" /></button>
        <button class="icon-button" :title="t.search + ' (/)'" :aria-label="t.search" @click="showSearch()"><MetroIcon name="search" /></button>
      </nav>
    </header>

    <div v-if="!allApps" ref="scroller" class="board-scroll" @wheel="scrollBoard">
      <section v-for="[name, tiles] in board.groups" :key="name" class="tile-group">
        <h2>{{ groupName(name) }}</h2>
        <div class="tile-grid">
          <MetroTile v-for="tile in tiles" :id="'tile-' + tile.id" :key="tile.id" :tile="tile" :title="board.tileTitle(tile)"
            :editing="board.editing" :now="now" :seconds="config.showClockSeconds"
            :selected="selectedId === tile.id" :class="{ dragging: dragging === tile.id, over: over === tile.id }"
            @open="open(tile)" @select="select(tile.id)" @dragstart="startDrag($event, tile.id)"
            @dragover.prevent="over = tile.id" @drop.prevent="drop(tile.id)" @dragend="dragging = over = ''" />
        </div>
      </section>
      <button v-if="!board.tiles.length" class="ghost-button" @click="edit(null)">＋ {{ t.add }}</button>
    </div>
    <section v-else class="app-list">
      <button v-for="tile in apps" :key="tile.id" @click="open(tile)">
        <MetroIcon :style="{ background: tile.color }" :name="tile.icon" />{{ board.tileTitle(tile) }}
      </button>
    </section>
    <footer v-if="!board.editing" class="start-footer">
      <button :aria-label="allApps ? t.back : t.allApps" :title="allApps ? t.back : t.allApps" @click="allApps = !allApps">
        <MetroIcon :name="allApps ? 'up' : 'down'" />
      </button>
    </footer>

    <div v-else class="app-bar">
      <template v-if="selected">
        <button @click="board.moveTile(selected.id, -1)"><MetroIcon name="left" />{{ t.earlier }}</button>
        <button @click="board.moveTile(selected.id, 1)"><MetroIcon name="right" />{{ t.later }}</button>
        <button @click="board.cycleTileSize(selected.id)"><MetroIcon name="resize" />{{ t.resize }}</button>
        <button @click="edit(selected)"><MetroIcon name="edit" />{{ t.edit }}</button>
        <button @click="board.removeTile(selected.id)"><MetroIcon name="remove" />{{ t.unpin }}</button>
      </template>
      <button @click="finishEditing"><MetroIcon name="check" />{{ t.done }}</button>
    </div>

    <dialog ref="dialog" @cancel.prevent="panel = null" @click.self="panel = null">
      <SettingsPanel v-if="panel === 'settings'" v-model:locale="config.locale" :theme="config.theme" :engine="config.searchEngine"
        :show-clock-seconds="config.showClockSeconds" :accent-color="config.accentColor" :wallpaper-url="config.wallpaperUrl"
        @close="panel = null" @update:theme="settings.setTheme" @update:engine="settings.setSearchEngine"
        @update:seconds="settings.setShowClockSeconds" @update:accent="settings.setAccentColor"
        @update:wallpaper="settings.setWallpaperUrl" @export="exportData" @import="importData" @reset="resetAll" />
      <TileEditor v-else-if="panel === 'editor'" :tile="editingTile" :groups="[...board.groups.keys()]"
        @close="panel = null" @save="saveTile" />
      <section v-else-if="panel === 'search'" class="search-panel">
        <header><h2>{{ t.search }}</h2><button class="icon-button" :aria-label="t.close" @click="panel = null"><MetroIcon name="close" /></button></header>
        <MetroSearch ref="searchField" v-model:query="query" :engine="config.searchEngine" @close="panel = null" @search="search" @update:engine="settings.setSearchEngine" />
        <div class="app-list">
          <button v-for="tile in matches" :key="tile.id" @click="open(tile)">
            <MetroIcon :style="{ background: tile.color }" :name="tile.icon" />{{ board.tileTitle(tile) }}
          </button>
        </div>
      </section>
    </dialog>
  </main>
</template>
