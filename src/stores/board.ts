import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import type { BoardExportData, MetroTile, TileSize } from '@/types/tile'
import { englishTitles, useI18n, zh } from '@/i18n'
import { usePomodoroStore } from '@/stores/pomodoro'

const PREVIOUS_DEFAULTS: MetroTile[] = [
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

const defaultGroups: Record<string, Omit<MetroTile, 'order' | 'group'>[]> = {
  常用应用: [
    { id: 'mail', kind: 'shortcut', title: '邮件', icon: 'mail', color: '#0078ce', size: 'wide', url: 'https://outlook.live.com/' },
    { id: 'search-web', kind: 'search', title: '网页搜索', icon: 'browser', color: '#009cce', size: 'medium' },
    { id: 'photos', kind: 'shortcut', title: '照片', icon: 'photos', color: '#137990', size: 'wide', image: 'lake', url: 'https://photos.google.com' },
    { id: 'cloud', kind: 'shortcut', title: 'OneDrive', icon: 'cloud', color: '#1054bb', size: 'medium', url: 'https://onedrive.live.com' },
    { id: 'calendar', kind: 'calendar', title: '日历', icon: 'calendar', color: '#7b25b8', size: 'medium', url: 'https://calendar.google.com' },
    { id: 'maps', kind: 'shortcut', title: '地图', icon: 'map', color: '#ac1859', size: 'small', url: 'https://www.bing.com/maps' },
    { id: 'wiki', kind: 'shortcut', title: '维基百科', icon: 'wiki', color: '#6235a7', size: 'small', url: 'https://zh.wikipedia.org' },
    { id: 'store', kind: 'shortcut', title: '应用商店', icon: 'store', color: '#148500', size: 'medium', url: 'https://apps.microsoft.com' },
    { id: 'translate', kind: 'shortcut', title: '翻译', icon: 'translate', color: '#008b86', size: 'small', url: 'https://translate.google.com' },
    { id: 'drive', kind: 'shortcut', title: 'Google 云端硬盘', icon: 'folder', color: '#e69a00', size: 'small', url: 'https://drive.google.com' },
  ],
  工作效率: [
    { id: 'clock-local', kind: 'clock', title: '时钟', icon: 'clock', color: '#00857f', size: 'wide' },
    { id: 'github', kind: 'shortcut', title: 'GitHub', icon: 'github', color: '#293248', size: 'medium', url: 'https://github.com' },
    { id: 'focus', kind: 'pomodoro', title: '番茄钟', icon: 'timer', color: '#bd1949', size: 'wide' },
    { id: 'note-focus', kind: 'note', title: '便笺', icon: 'note', color: '#de6500', size: 'medium' }
  ],
  生活娱乐: [
    { id: 'weather-local', kind: 'weather', title: '天气', city: '上海', icon: 'weather', color: '#1775b6', size: 'wide' },
    { id: 'music', kind: 'shortcut', title: '音乐', icon: 'music', color: '#d64018', size: 'medium', url: 'https://music.163.com' },
    { id: 'travel', kind: 'shortcut', title: '旅行', icon: 'travel', color: '#00969f', size: 'wide', image: 'balloons', url: 'https://www.trip.com' },
    { id: 'youtube', kind: 'shortcut', title: '视频', icon: 'video', color: '#92239f', size: 'medium', url: 'https://youtube.com' }
  ],
}
const DEFAULT_TILES = Object.entries(defaultGroups)
  .flatMap(([group, items]) => items.map(item => ({ ...item, group })))
  .map((item, index) => ({ ...item, order: (index + 1) * 10 }))

function cloneTiles(tiles: MetroTile[]): MetroTile[] {
  return JSON.parse(JSON.stringify(tiles))
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || String(Date.now())
}

function normalizeTile(value: unknown, index: number, t: typeof zh): MetroTile {
  if (!value || typeof value !== 'object') throw new Error(t.invalidTile)
  const item = value as Partial<MetroTile>
  if (!item.kind || !Object.hasOwn(zh.kinds, item.kind) || typeof item.title !== 'string'
    || !item.title.trim() || (item.kind === 'shortcut' && !item.url)) {
    throw new Error(t.unsupported)
  }
  for (const key of ['id', 'url', 'icon', 'group', 'city', 'note', 'subtitle'] as const) {
    if (item[key] != null && typeof item[key] !== 'string') throw new Error(t.invalidField)
  }
  return {
    id: item.id || createId(), kind: item.kind, title: item.title,
    group: item.group?.trim() || '常用应用', icon: item.icon || 'web',
    size: item.size && Object.hasOwn(zh.sizes, item.size) ? item.size : 'medium',
    order: Number.isFinite(item.order) ? Number(item.order) : index * 10,
    color: /^#[0-9a-f]{6}$/i.test(item.color || '') ? item.color! : '#0078ce',
    subtitle: item.subtitle, url: item.url, note: item.note, city: item.city,
    image: item.image === 'lake' || item.image === 'balloons' ? item.image : undefined
  }
}

export const useBoardStore = defineStore('board', () => {
  const { locale, t } = useI18n()
  const tiles = useLocalStorage<MetroTile[]>('metrotab.metro.tiles.v2', cloneTiles(DEFAULT_TILES))
  if (JSON.stringify(tiles.value) === JSON.stringify(PREVIOUS_DEFAULTS)) tiles.value = cloneTiles(DEFAULT_TILES)
  const editing = ref(false)
  const pomodoro = usePomodoroStore()
  const sortedTiles = computed(() => [...tiles.value].sort((a, b) => a.order - b.order))
  const groups = computed(() => {
    const grouped = new Map<string, MetroTile[]>()
    for (const tile of sortedTiles.value) {
      const name = tile.group || '常用应用'
      if (!grouped.has(name)) grouped.set(name, [])
      grouped.get(name)!.push(tile)
    }
    return grouped
  })

  function tileTitle(tile: MetroTile) {
    if (locale.value === 'en' && DEFAULT_TILES.some(item => item.id === tile.id && item.title === tile.title)) {
      return englishTitles.get(tile.id) ?? tile.title
    }
    return tile.title
  }

  function saveTile(tile: MetroTile) {
    if (tile.id) {
      const target = tiles.value.find(item => item.id === tile.id)
      if (target) Object.assign(target, tile)
      return tile.id
    }
    const id = createId()
    tiles.value.push({ ...tile, id, order: (sortedTiles.value.at(-1)?.order || 0) + 10 })
    return id
  }

  function removeTile(id: string) {
    tiles.value = tiles.value.filter(tile => tile.id !== id)
    pomodoro.removeTimer(id)
  }

  function cycleTileSize(id: string) {
    const tile = tiles.value.find(item => item.id === id)
    const sequence = Object.keys(zh.sizes) as TileSize[]
    if (tile) tile.size = sequence[(sequence.indexOf(tile.size) + 1) % sequence.length]
  }

  function moveTile(id: string, direction: -1 | 1) {
    const tile = tiles.value.find(item => item.id === id)
    if (!tile) return
    const group = groups.value.get(tile.group || '常用应用')!
    const target = group[group.indexOf(tile) + direction]
    if (target) reorderTile(id, target.id)
  }

  function reorderTile(id: string, targetId: string) {
    const ordered = [...sortedTiles.value]
    const from = ordered.findIndex(tile => tile.id === id)
    const to = ordered.findIndex(tile => tile.id === targetId)
    if (from < 0 || to < 0 || from === to) return
    ordered[from].group = ordered[to].group
    const [tile] = ordered.splice(from, 1)
    ordered.splice(to, 0, tile)
    ordered.forEach((item, index) => { item.order = (index + 1) * 10 })
  }

  function replaceBoard(next: MetroTile[]) {
    for (const id of Object.keys(pomodoro.timers)) {
      if (!next.some(tile => tile.id === id && tile.kind === 'pomodoro')) pomodoro.removeTimer(id)
    }
    tiles.value = next
  }

  function exportBoard(): BoardExportData {
    return { version: 2, exportedAt: new Date().toISOString(), tiles: cloneTiles(tiles.value) }
  }

  function importBoard(next: unknown) {
    if (!Array.isArray(next)) throw new Error(t.value.invalidList)
    const normalized = next.map((item, index) => normalizeTile(item, index, t.value))
    if (new Set(normalized.map(tile => tile.id)).size !== normalized.length) throw new Error(t.value.duplicate)
    replaceBoard(normalized)
  }

  return {
    tiles, editing, sortedTiles, groups, tileTitle, saveTile, removeTile, moveTile, reorderTile, cycleTileSize,
    resetBoard: () => replaceBoard(cloneTiles(DEFAULT_TILES)), exportBoard, importBoard
  }
})
