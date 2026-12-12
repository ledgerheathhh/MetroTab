import { computed } from 'vue'
import { useConfigStore } from '@/stores/config'

export const zh = {
  start: '开始', apps: '应用', allApps: '所有应用', back: '返回开始', add: '添加磁贴',
  editLayout: '编辑布局', finishEditing: '完成编辑', select: '选择',
  earlier: '前移', later: '后移', resize: '大小', edit: '编辑', unpin: '取消固定', done: '完成',
  settings: '设置', language: '语言', theme: '主题', light: '浅色', dark: '深色',
  search: '搜索', engine: '搜索引擎', defaultEngine: '默认搜索引擎',
  searchHint: '搜索磁贴、网页或输入网址', searchWeb: '搜索网页',
  appearance: '外观', accent: '主题色', wallpaper: '背景图片网址', wallpaperHint: '留空使用默认背景',
  seconds: '时钟显示秒数', data: '数据', export: '导出', import: '导入', reset: '恢复默认布局和设置',
  confirmReset: '恢复默认磁贴和设置？当前布局和便笺将被替换。',
  invalidBackup: '无法识别备份', importFailed: '导入失败：', invalidTile: '磁贴格式不正确',
  unsupported: '不支持的磁贴格式，请检查备份版本', invalidField: '磁贴字段格式不正确',
  invalidList: '磁贴列表格式不正确', duplicate: '磁贴 ID 重复',
  editTile: '编辑磁贴', type: '类型', name: '名称', nameHint: '例如 GitHub', url: '网址',
  invalidUrl: '请填写有效的网址', city: '城市', cityHint: '城市名将用于向 Open-Meteo 查询天气',
  content: '内容', noteHint: '记下今天的想法', description: '说明', descriptionHint: '可选，悬停时显示',
  icon: '图标', iconHint: '例如 lucide:globe', group: '分组', groupHint: '选择或输入新分组',
  size: '大小', color: '颜色', cancel: '取消', save: '保存', close: '关闭',
  sizes: { small: '小', medium: '中', wide: '宽', large: '大' },
  kinds: { shortcut: '网站', search: '搜索', calendar: '日历', clock: '时钟', note: '便笺', pomodoro: '番茄钟', weather: '天气' },
  phase: { idle: '专注', focus: '专注', shortBreak: '短休息', longBreak: '长休息' },
  pause: '暂停', paused: '已暂停', resetTimer: '重置番茄钟',
  focusEnd: '专注结束，休息一下', breakEnd: '休息结束，开始专注',
  weather: {
    shanghai: '上海', updating: '正在更新', unknown: '找不到城市', unavailable: '天气暂不可用',
    sunny: '晴', cloudy: '多云', overcast: '阴', fog: '雾', snow: '降雪', storm: '雷雨', drizzle: '小雨', rain: '降雨'
  }
}

const en: typeof zh = {
  start: 'Start', apps: 'Apps', allApps: 'All apps', back: 'Back to Start', add: 'Add tile',
  editLayout: 'Edit layout', finishEditing: 'Finish editing', select: 'Select ',
  earlier: 'Earlier', later: 'Later', resize: 'Resize', edit: 'Edit', unpin: 'Unpin', done: 'Done',
  settings: 'Settings', language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark',
  search: 'Search', engine: 'Search engine', defaultEngine: 'Default search engine',
  searchHint: 'Search tiles or the web', searchWeb: 'Search the web',
  appearance: 'Appearance', accent: 'Accent color', wallpaper: 'Wallpaper URL', wallpaperHint: 'Leave blank for the default background',
  seconds: 'Show seconds on the clock', data: 'Data', export: 'Export', import: 'Import', reset: 'Reset layout and settings',
  confirmReset: 'Reset tiles and settings? This will replace your current layout and notes.',
  invalidBackup: 'Unrecognized backup file.', importFailed: 'Import failed. ', invalidTile: 'Invalid tile format.',
  unsupported: 'Unsupported tile format. Check the backup version.', invalidField: 'Invalid tile field.',
  invalidList: 'Invalid tile list.', duplicate: 'Duplicate tile ID.',
  editTile: 'Edit tile', type: 'Type', name: 'Name', nameHint: 'e.g. GitHub', url: 'URL',
  invalidUrl: 'Enter a valid URL.', city: 'City', cityHint: 'The city name is sent to Open-Meteo for the forecast.',
  content: 'Note', noteHint: 'Write a note', description: 'Description', descriptionHint: 'Optional, shown on hover',
  icon: 'Icon', iconHint: 'e.g. lucide:globe', group: 'Group', groupHint: 'Choose or type a new group',
  size: 'Size', color: 'Color', cancel: 'Cancel', save: 'Save', close: 'Close',
  sizes: { small: 'Small', medium: 'Medium', wide: 'Wide', large: 'Large' },
  kinds: { shortcut: 'Website', search: 'Search', calendar: 'Calendar', clock: 'Clock', note: 'Notes', pomodoro: 'Pomodoro', weather: 'Weather' },
  phase: { idle: 'Focus', focus: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' },
  pause: 'Pause ', paused: 'Paused', resetTimer: 'Reset Pomodoro timer',
  focusEnd: 'Focus session complete. Take a break.', breakEnd: 'Break over. Time to focus.',
  weather: {
    shanghai: 'Shanghai', updating: 'Updating', unknown: 'City not found', unavailable: 'Unavailable',
    sunny: 'Clear', cloudy: 'Partly cloudy', overcast: 'Overcast', fog: 'Fog', snow: 'Snow', storm: 'Thunderstorms', drizzle: 'Drizzle', rain: 'Rain'
  }
}

const groupNames = new Map([['常用应用', 'Essentials'], ['工作效率', 'Productivity'], ['生活娱乐', 'Lifestyle']])
export const englishTitles = new Map([
  ['mail', 'Mail'], ['search-web', 'Web search'], ['photos', 'Photos'], ['calendar', 'Calendar'],
  ['maps', 'Maps'], ['wiki', 'Wikipedia'], ['store', 'Store'], ['translate', 'Translator'], ['drive', 'Google Drive'],
  ['clock-local', 'Clock'], ['focus', 'Pomodoro'], ['note-focus', 'Notes'], ['weather-local', 'Weather'],
  ['music', 'Music'], ['travel', 'Travel'], ['youtube', 'Video']
])

export function useI18n() {
  const settings = useConfigStore()
  const locale = computed(() => settings.config.locale)
  const t = computed(() => locale.value === 'en' ? en : zh)
  const groupName = (name: string) => locale.value === 'en' ? groupNames.get(name) ?? name : name
  return { locale, t, groupName }
}
