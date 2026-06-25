export type TileSize = 'small' | 'medium' | 'wide' | 'large'

export type TileKind = 'shortcut' | 'search' | 'clock' | 'note' | 'weather' | 'pomodoro'

export interface MetroTile {
  id: string
  kind: TileKind
  title: string
  subtitle?: string
  icon: string
  color: string
  size: TileSize
  order: number
  url?: string
  note?: string
  temperature?: string
  weatherText?: string
}

export interface BoardExportData {
  version: 1
  exportedAt: string
  tiles: MetroTile[]
}
