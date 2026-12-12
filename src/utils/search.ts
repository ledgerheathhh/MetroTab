import type { SearchEngine } from '@/types/config'

export const SEARCH_ENGINES: Array<{ id: SearchEngine; label: string }> = [
  { id: 'bing', label: 'Bing' },
  { id: 'google', label: 'Google' },
  { id: 'baidu', label: 'Baidu' },
  { id: 'duckduckgo', label: 'DuckDuckGo' },
  { id: 'github', label: 'GitHub' }
]

const SEARCH_MAP: Record<SearchEngine, string> = {
  bing: 'https://www.bing.com/search?q=',
  google: 'https://www.google.com/search?q=',
  baidu: 'https://www.baidu.com/s?wd=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  github: 'https://github.com/search?q='
}

export function buildSearchUrl(engine: SearchEngine, query: string): string {
  return `${SEARCH_MAP[engine]}${encodeURIComponent(query)}`
}

export function normalizeUrl(raw: string): string {
  const input = raw.trim()

  if (/^https?:\/\//i.test(raw)) {
    return input
  }

  return `https://${input}`
}

export function isLikelyUrl(input: string): boolean {
  const source = input.trim()
  if (!source) return false

  if (/^https?:\/\//i.test(source)) return true

  return source.includes('.') && !source.includes(' ')
}
