import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import type { BoardExportData, MetroTile, TileSize } from '@/types/tile'
import { usePomodoroStore } from '@/stores/pomodoro'

const DEFAULT_TILES: MetroTile[] = [
  {
    id: 'search-web',
    kind: 'search',
    title: 'web search',
    subtitle: 'Type and go',
    icon: 'lucide:search',
    color: '#0078d7',
    size: 'wide',
    order: 10
  },
  {
    id: 'clock-local',
    kind: 'clock',
    title: 'now',
    subtitle: 'Local time',
    icon: 'lucide:clock-3',
    color: '#107c10',
    size: 'medium',
    order: 20
  },
  {
    id: 'github',
    kind: 'shortcut',
    title: 'GitHub',
    subtitle: 'Repos',
    icon: 'lucide:github',
    color: '#24292f',
    size: 'medium',
    order: 30,
    url: 'https://github.com'
  },
  {
    id: 'youtube',
    kind: 'shortcut',
    title: 'YouTube',
    subtitle: 'Watch',
    icon: 'lucide:play',
    color: '#c1121f',
    size: 'small',
    order: 40,
    url: 'https://youtube.com'
  },
  {
    id: 'calendar',
    kind: 'shortcut',
    title: 'Calendar',
    subtitle: 'Agenda',
    icon: 'lucide:calendar-days',
    color: '#5c2d91',
    size: 'small',
    order: 50,
    url: 'https://calendar.google.com'
  },
  {
    id: 'note-focus',
    kind: 'note',
    title: 'focus',
    subtitle: 'Today',
    icon: 'lucide:list-checks',
    color: '#ff8c00',
    size: 'wide',
    order: 60,
    note: 'Review work, open tabs, and tomorrow plan.'
  },
  {
    id: 'weather-local',
    kind: 'weather',
    title: 'Shanghai',
    subtitle: 'Weather',
    icon: 'lucide:cloud-sun',
    color: '#008272',
    size: 'medium',
    order: 70,
    temperature: '24 deg',
    weatherText: 'partly cloudy'
  }
]

const SIZE_SEQUENCE: TileSize[] = ['small', 'medium', 'wide', 'large']

function cloneTiles(tiles: MetroTile[]): MetroTile[] {
  return JSON.parse(JSON.stringify(tiles)) as MetroTile[]
}

function createTileId(prefix: string): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now()}`
}

function normalizeTile(value: unknown, index: number): MetroTile | null {
  if (!value || typeof value !== 'object') return null

  const source = value as Partial<MetroTile>
  const kind = source.kind || 'shortcut'
  if (!['shortcut', 'search', 'clock', 'note', 'weather', 'pomodoro'].includes(kind)) return null

  const size = source.size && SIZE_SEQUENCE.includes(source.size) ? source.size : 'medium'

  return {
    id: source.id || createTileId(kind),
    kind,
    title: source.title || 'Untitled',
    subtitle: source.subtitle,
    icon: source.icon || 'lucide:square',
    color: /^#[0-9a-f]{6}$/i.test(source.color || '') ? (source.color as string) : '#0078d7',
    size,
    order: Number.isFinite(source.order) ? Number(source.order) : index * 10,
    url: source.url,
    note: source.note,
    temperature: source.temperature,
    weatherText: source.weatherText
  }
}

function normalizeTiles(value: unknown): MetroTile[] {
  if (!Array.isArray(value)) return []

  return value
    .map((tile, index) => normalizeTile(tile, index))
    .filter((tile): tile is MetroTile => Boolean(tile))
}

export const useBoardStore = defineStore('board', () => {
  const tiles = useLocalStorage<MetroTile[]>('metrotab.metro.tiles.v2', cloneTiles(DEFAULT_TILES), {
    mergeDefaults: true
  })
  const editing = ref(false)

  const sortedTiles = computed(() =>
    [...tiles.value].sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order
      return a.title.localeCompare(b.title)
    })
  )

  function addShortcut(payload: {
    title: string
    url: string
    icon?: string
    description?: string
    color?: string
    size?: TileSize
  }) {
    const maxOrder = tiles.value.reduce((acc, tile) => Math.max(acc, tile.order), 0)

    const tile: MetroTile = {
      id: createTileId('shortcut'),
      kind: 'shortcut',
      title: payload.title,
      subtitle: payload.description,
      icon: payload.icon || 'lucide:external-link',
      color: payload.color || '#0078d7',
      size: payload.size || 'medium',
      order: maxOrder + 10,
      url: payload.url
    }

    tiles.value.push(tile)
  }

  function updateTile(id: string, patch: Partial<MetroTile>) {
    const target = tiles.value.find((tile) => tile.id === id)
    if (!target) return

    Object.assign(target, patch)
  }

  function removeTile(id: string) {
    tiles.value = tiles.value.filter((tile) => tile.id !== id)
    const pomodoroStore = usePomodoroStore()
    pomodoroStore.removeTimer(id)
  }

  function cycleTileSize(id: string) {
    const target = tiles.value.find((tile) => tile.id === id)
    if (!target) return

    const currentIndex = SIZE_SEQUENCE.indexOf(target.size)
    target.size = SIZE_SEQUENCE[(currentIndex + 1) % SIZE_SEQUENCE.length]
  }

  function moveTile(id: string, direction: -1 | 1) {
    const ordered = sortedTiles.value
    const index = ordered.findIndex((tile) => tile.id === id)
    const swapWith = ordered[index + direction]
    const target = ordered[index]
    if (!target || !swapWith) return

    const nextOrder = target.order
    target.order = swapWith.order
    swapWith.order = nextOrder
  }

  function reorderTile(draggedId: string, targetId: string) {
    if (draggedId === targetId) return

    const ordered = sortedTiles.value
    const draggedIndex = ordered.findIndex((tile) => tile.id === draggedId)
    if (draggedIndex < 0) return

    const [dragged] = ordered.splice(draggedIndex, 1)
    const targetIndex = ordered.findIndex((tile) => tile.id === targetId)

    if (targetIndex < 0) {
      ordered.push(dragged)
    } else {
      ordered.splice(targetIndex, 0, dragged)
    }

    ordered.forEach((tile, index) => {
      tile.order = (index + 1) * 10
    })
  }

  function openTile(id: string): string | null {
    const target = tiles.value.find((tile) => tile.id === id)
    if (!target) return null
    return target.url || null
  }

  function resetBoard() {
    tiles.value = cloneTiles(DEFAULT_TILES)
  }

  function exportBoard(): BoardExportData {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      tiles: cloneTiles(tiles.value)
    }
  }

  function importBoard(next: unknown) {
    const normalized = normalizeTiles(next)
    if (!normalized.length) return

    tiles.value = cloneTiles(normalized)
  }

  return {
    tiles,
    editing,
    sortedTiles,
    addShortcut,
    updateTile,
    removeTile,
    moveTile,
    reorderTile,
    cycleTileSize,
    openTile,
    resetBoard,
    exportBoard,
    importBoard
  }
})
