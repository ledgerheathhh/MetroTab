<script setup lang="ts">
import { useI18n } from '@/i18n'
import MetroIcon from './MetroIcon.vue'
import type { Locale, SearchEngine } from '@/types/config'
import { SEARCH_ENGINES } from '@/utils/search'

const { t } = useI18n()
const locale = defineModel<Locale>('locale', { required: true })
defineProps<{
  theme: 'light' | 'dark'
  engine: SearchEngine
  showClockSeconds: boolean
  accentColor: string
  wallpaperUrl: string
}>()

const emit = defineEmits<{
  close: []
  'update:theme': [theme: 'light' | 'dark']
  'update:engine': [engine: SearchEngine]
  'update:seconds': [value: boolean]
  'update:accent': [value: string]
  'update:wallpaper': [value: string]
  export: []
  import: [file: File]
  reset: []
}>()

function importFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) emit('import', file)
}
</script>

<template>
  <aside class="settings-panel">
    <header class="mb-6 flex items-center justify-between">
      <div>
        <h2>{{ t.settings }}</h2>
      </div>
      <button class="icon-button" type="button" :aria-label="t.close" @click="emit('close')">
        <MetroIcon name="close" class="size-4" />
      </button>
    </header>

    <section class="settings-section">
      <h3>{{ t.language }}</h3>
      <div class="segmented">
        <button type="button" lang="zh-CN" :class="{ active: locale === 'zh-CN' }" :aria-pressed="locale === 'zh-CN'" @click="locale = 'zh-CN'">简体中文</button>
        <button type="button" lang="en" :class="{ active: locale === 'en' }" :aria-pressed="locale === 'en'" @click="locale = 'en'">English</button>
      </div>
    </section>

    <section class="settings-section">
      <h3>{{ t.theme }}</h3>
      <div class="segmented">
        <button :class="{ active: theme === 'light' }" type="button" @click="emit('update:theme', 'light')">
          {{ t.light }}
        </button>
        <button :class="{ active: theme === 'dark' }" type="button" @click="emit('update:theme', 'dark')">
          {{ t.dark }}
        </button>
      </div>
    </section>

    <section class="settings-section">
      <h3>{{ t.search }}</h3>
      <label class="field">
        <span>{{ t.defaultEngine }}</span>
        <select :value="engine" @change="emit('update:engine', ($event.target as HTMLSelectElement).value as SearchEngine)">
          <option v-for="item in SEARCH_ENGINES" :key="item.id" :value="item.id">{{ item.label }}</option>
        </select>
      </label>
    </section>

    <section class="settings-section">
      <h3>{{ t.appearance }}</h3>
      <label class="field">
        <span>{{ t.accent }}</span>
        <input :value="accentColor" class="h-11" type="color" @input="emit('update:accent', ($event.target as HTMLInputElement).value)" />
      </label>
      <label class="field">
        <span>{{ t.wallpaper }}</span>
        <input :value="wallpaperUrl" :placeholder="t.wallpaperHint" @input="emit('update:wallpaper', ($event.target as HTMLInputElement).value)" />
      </label>
      <label class="check-row">
        <input
          :checked="showClockSeconds"
          type="checkbox"
          @change="emit('update:seconds', ($event.target as HTMLInputElement).checked)"
        />
        {{ t.seconds }}
      </label>
    </section>

    <section class="settings-section">
      <h3>{{ t.data }}</h3>
      <div class="flex flex-wrap gap-2">
        <button class="ghost-button inline-flex items-center gap-2" type="button" @click="emit('export')">
          <MetroIcon name="download" class="size-4" />
          {{ t.export }}
        </button>
        <label class="ghost-button inline-flex cursor-pointer items-center gap-2">
          <MetroIcon name="upload" class="size-4" />
          {{ t.import }}
          <input class="hidden" type="file" accept="application/json" @change="importFile" />
        </label>
      </div>
    </section>

    <button class="danger-button mt-4 w-full" type="button" @click="emit('reset')">
      {{ t.reset }}
    </button>
  </aside>
</template>
