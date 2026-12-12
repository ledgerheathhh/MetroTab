export type Locale = 'zh-CN' | 'en'

export type ThemeMode = 'light' | 'dark'

export type SearchEngine = 'bing' | 'google' | 'baidu' | 'duckduckgo' | 'github'

export interface AppConfig {
  locale: Locale
  theme: ThemeMode
  searchEngine: SearchEngine
  showClockSeconds: boolean
  accentColor: string
  wallpaperUrl: string
}

export interface ConfigExportData {
  version: 1
  exportedAt: string
  config: AppConfig
}
