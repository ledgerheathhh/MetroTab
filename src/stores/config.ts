import { defineStore } from 'pinia'
import { useDark, useLocalStorage, useToggle } from '@vueuse/core'
import type { AppConfig, ConfigExportData, Locale, SearchEngine, ThemeMode } from '@/types/config'

const DEFAULT_CONFIG: AppConfig = {
  locale: navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en',
  theme: 'dark',
  searchEngine: 'bing',
  showClockSeconds: false,
  accentColor: '#0078d7',
  wallpaperUrl: ''
}

function cloneConfig(config: AppConfig): AppConfig {
  return JSON.parse(JSON.stringify(config)) as AppConfig
}

function normalizeConfig(value: unknown, locale: Locale): AppConfig {
  if (!value || typeof value !== 'object') return cloneConfig(DEFAULT_CONFIG)

  const source = value as Partial<AppConfig>
  const theme = source.theme === 'light' ? 'light' : 'dark'
  const engines: SearchEngine[] = ['bing', 'google', 'baidu', 'duckduckgo', 'github']

  return {
    locale: source.locale === 'en' || source.locale === 'zh-CN' ? source.locale : locale,
    theme,
    searchEngine: source.searchEngine && engines.includes(source.searchEngine) ? source.searchEngine : 'bing',
    showClockSeconds: Boolean(source.showClockSeconds),
    accentColor: /^#[0-9a-f]{6}$/i.test(source.accentColor || '') ? (source.accentColor as string) : '#0078d7',
    wallpaperUrl: typeof source.wallpaperUrl === 'string' ? source.wallpaperUrl : ''
  }
}

export const useConfigStore = defineStore('config', () => {
  const config = useLocalStorage<AppConfig>('metrotab.metro.config.v3', cloneConfig(DEFAULT_CONFIG), {
    mergeDefaults: true
  })

  const isDark = useDark({
    storageKey: 'metrotab.dark',
    valueDark: 'dark',
    valueLight: 'light',
    initialValue: config.value.theme === 'dark' ? 'dark' : 'light'
  })

  const toggleDark = useToggle(isDark)

  function setTheme(theme: ThemeMode) {
    config.value.theme = theme
    isDark.value = theme === 'dark'
  }

  function toggleTheme() {
    toggleDark()
    config.value.theme = isDark.value ? 'dark' : 'light'
  }

  function setSearchEngine(engine: SearchEngine) {
    config.value.searchEngine = engine
  }

  function setShowClockSeconds(value: boolean) {
    config.value.showClockSeconds = value
  }

  function setAccentColor(color: string) {
    config.value.accentColor = color
  }

  function setWallpaperUrl(url: string) {
    config.value.wallpaperUrl = url.trim()
  }

  function resetConfig() {
    config.value = cloneConfig(DEFAULT_CONFIG)
    isDark.value = true
  }

  function exportConfig(): ConfigExportData {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      config: JSON.parse(JSON.stringify(config.value)) as AppConfig
    }
  }

  function importConfig(next: unknown) {
    config.value = normalizeConfig(next, config.value.locale)
    isDark.value = config.value.theme === 'dark'
  }

  return {
    config,
    isDark,
    setTheme,
    toggleTheme,
    setSearchEngine,
    setShowClockSeconds,
    setAccentColor,
    setWallpaperUrl,
    resetConfig,
    exportConfig,
    importConfig
  }
})
