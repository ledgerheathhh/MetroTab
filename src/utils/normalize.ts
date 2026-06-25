import type {
  ClockContent,
  ShortcutContent,
  TileItem,
  TodoContent,
  TodoItem,
  WeatherContent
} from '@/types/tile'
import type { AppConfig, SearchEngine, ThemeMode } from '@/types/config'
import {
  clampTileX,
  clampTileY,
  getAllowedSizes,
  isTileSize,
  isTileType,
  resolveSize,
  resolveSizeFromSpan
} from '@/utils/tiles'

const SEARCH_ENGINES: SearchEngine[] = ['bing', 'google', 'baidu', 'duckduckgo', 'github']
const THEMES: ThemeMode[] = ['light', 'dark']
const WALLPAPER_MODES: AppConfig['wallpaper']['mode'][] = ['gradient', 'image', 'solid']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

function colorValue(value: unknown, fallback: string): string {
  const source = stringValue(value, fallback)
  return /^#[0-9a-f]{6}$/i.test(source) ? source : fallback
}

function numberValue(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function normalizeTodoItems(value: unknown): TodoItem[] {
  if (!Array.isArray(value)) return []

  return value
    .filter(isRecord)
    .map((item, index) => ({
      id: stringValue(item.id, `todo-${Date.now()}-${index}`),
      text: stringValue(item.text, 'Untitled task'),
      done: Boolean(item.done)
    }))
    .filter((item) => item.text.trim())
}

function normalizeContent(tile: Record<string, unknown>, id: string): TileItem['content'] {
  const content = isRecord(tile.content) ? tile.content : {}
  const type = tile.type

  if (type === 'todo') {
    return {
      title: stringValue(content.title, 'Tasks'),
      bgColor: colorValue(content.bgColor, '#1d4ed8'),
      items: normalizeTodoItems(content.items)
    } satisfies TodoContent
  }

  if (type === 'clock') {
    return {
      title: stringValue(content.title, 'Clock'),
      timezone: optionalString(content.timezone),
      bgColor: colorValue(content.bgColor, '#0f766e')
    } satisfies ClockContent
  }

  if (type === 'weather') {
    return {
      title: stringValue(content.title, 'Weather'),
      temperature: optionalString(content.temperature),
      weatherText: optionalString(content.weatherText),
      bgColor: colorValue(content.bgColor, '#0f766e')
    } satisfies WeatherContent
  }

  return {
    title: stringValue(content.title, 'Shortcut'),
    url: stringValue(content.url, 'https://example.com'),
    icon: stringValue(content.icon, id.slice(0, 2).toUpperCase()),
    description: optionalString(content.description),
    bgColor: colorValue(content.bgColor, '#334155')
  } satisfies ShortcutContent
}

export function normalizeTile(value: unknown, index: number): TileItem | null {
  if (!isRecord(value) || !isTileType(value.type)) return null

  const allowedSizes = getAllowedSizes(value.type)
  const fallbackSize = allowedSizes[0]
  const importedSize = isTileSize(value.size) ? value.size : fallbackSize
  const size = allowedSizes.includes(importedSize)
    ? importedSize
    : resolveSizeFromSpan(
        value.type,
        numberValue(value.w, resolveSize(fallbackSize).w),
        numberValue(value.h, resolveSize(fallbackSize).h),
        fallbackSize
      )
  const span = resolveSize(size)
  const id = stringValue(value.id, `${value.type}-${Date.now()}-${index}`)

  return {
    id,
    type: value.type,
    size,
    x: clampTileX(numberValue(value.x, 0), span.w),
    y: clampTileY(numberValue(value.y, index * span.h)),
    w: span.w,
    h: span.h,
    content: normalizeContent(value, id)
  }
}

export function normalizeTiles(value: unknown): TileItem[] {
  if (!Array.isArray(value)) return []

  return value
    .map((tile, index) => normalizeTile(tile, index))
    .filter((tile): tile is TileItem => Boolean(tile))
}

export function normalizeConfig(value: unknown, fallback: AppConfig): AppConfig {
  if (!isRecord(value)) return JSON.parse(JSON.stringify(fallback)) as AppConfig

  const wallpaper = isRecord(value.wallpaper) ? value.wallpaper : {}
  const wallpaperMode = wallpaper.mode as AppConfig['wallpaper']['mode']
  const mode = WALLPAPER_MODES.includes(wallpaperMode)
    ? (wallpaper.mode as AppConfig['wallpaper']['mode'])
    : fallback.wallpaper.mode

  return {
    theme: THEMES.includes(value.theme as ThemeMode) ? (value.theme as ThemeMode) : fallback.theme,
    searchEngine: SEARCH_ENGINES.includes(value.searchEngine as SearchEngine)
      ? (value.searchEngine as SearchEngine)
      : fallback.searchEngine,
    showSeconds: typeof value.showSeconds === 'boolean' ? value.showSeconds : fallback.showSeconds,
    wallpaper: {
      mode,
      imageUrl: stringValue(wallpaper.imageUrl, fallback.wallpaper.imageUrl),
      solidColor: colorValue(wallpaper.solidColor, fallback.wallpaper.solidColor)
    }
  }
}
