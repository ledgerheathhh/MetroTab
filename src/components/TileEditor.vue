<script setup lang="ts">
import { ref, watch } from 'vue'
import { useBoardStore } from '@/stores/board'
import { useI18n } from '@/i18n'
import type { MetroTile, TileKind } from '@/types/tile'
import MetroIcon from './MetroIcon.vue'
import { normalizeUrl } from '@/utils/search'

const props = defineProps<{ tile: MetroTile | null; groups: string[] }>()
const emit = defineEmits<{ close: []; save: [tile: MetroTile] }>()
const icons: Record<TileKind, string> = {
  shortcut: 'web', clock: 'clock', note: 'note', search: 'browser',
  weather: 'weather', pomodoro: 'timer', calendar: 'calendar'
}
const { t, groupName } = useI18n()
const board = useBoardStore()
const originalTitle = props.tile ? board.tileTitle(props.tile) : ''
const form = ref<MetroTile>(props.tile ? { ...props.tile, title: originalTitle } : {
  id: '', kind: 'shortcut', title: '', icon: 'web', color: '#0078ce',
  size: 'medium', order: 0, group: props.groups[0] || '常用应用'
})
form.value.group = groupName(form.value.group || '常用应用')
if (form.value.kind === 'weather' && (!form.value.city || form.value.city === '上海')) {
  form.value.city = t.value.weather.shanghai
}
watch(() => form.value.kind, kind => {
  form.value.title = kind === 'shortcut' ? '' : t.value.kinds[kind]
  form.value.icon = icons[kind]
  form.value.size = ['clock', 'pomodoro', 'weather'].includes(kind) ? 'wide' : 'medium'
  form.value.url = kind === 'calendar' ? 'https://calendar.google.com' : ''
  if (kind === 'weather') form.value.city = t.value.weather.shanghai
})

const urlField = ref<HTMLInputElement>()
function save() {
  const tile = form.value
  if (!tile.title.trim() || !tile.group?.trim()) return
  if (urlField.value && tile.url && !URL.canParse(normalizeUrl(tile.url))) {
    urlField.value.setCustomValidity(t.value.invalidUrl)
    urlField.value.reportValidity()
    return
  }
  // Keep the stored name when only editing another field in a different language.
  const title = props.tile && tile.title === originalTitle ? props.tile.title : tile.title.trim()
  const group = props.groups.find(name => groupName(name) === tile.group) ?? tile.group.trim()
  const city = tile.city === t.value.weather.shanghai ? '上海' : tile.city
  emit('save', { ...tile, title, group, city, icon: tile.icon.trim() || 'web' })
}
</script>

<template>
  <form class="editor-panel" @submit.prevent="save">
    <header>
      <h2>{{ tile ? t.editTile : t.add }}</h2>
      <button class="icon-button" type="button" :aria-label="t.close" @click="emit('close')"><MetroIcon name="close" /></button>
    </header>
    <label v-if="!tile" class="field">{{ t.type }}
      <select v-model="form.kind"><option v-for="(label, kind) in t.kinds" :key="kind" :value="kind">{{ label }}</option></select>
    </label>
    <label class="field">{{ t.name }}
      <input v-model.trim="form.title" required maxlength="36" :placeholder="t.nameHint" />
    </label>
    <label v-if="form.kind === 'shortcut' || form.kind === 'calendar'" class="field">{{ t.url }}
      <input ref="urlField" v-model.trim="form.url" required @input="urlField?.setCustomValidity('')" placeholder="https://example.com" />
    </label>
    <label v-if="form.kind === 'weather'" class="field">{{ t.city }}
      <input v-model.trim="form.city" required :placeholder="t.weather.shanghai" />
      <small>{{ t.cityHint }}</small>
    </label>
    <label v-if="form.kind === 'note'" class="field">{{ t.content }}
      <textarea v-model.trim="form.note" rows="5" maxlength="500" :placeholder="t.noteHint"></textarea>
    </label>
    <label v-if="form.kind === 'shortcut'" class="field">{{ t.description }}
      <input v-model.trim="form.subtitle" maxlength="60" :placeholder="t.descriptionHint" />
    </label>
    <label v-if="form.kind === 'shortcut'" class="field">{{ t.icon }}
      <input v-model="form.icon" :placeholder="t.iconHint" />
    </label>
    <label class="field">{{ t.group }}
      <input v-model.trim="form.group" list="groups" required maxlength="18" :placeholder="t.groupHint" />
      <datalist id="groups"><option v-for="name in groups" :key="name">{{ groupName(name) }}</option></datalist>
    </label>
    <div class="grid grid-cols-2 gap-4">
      <label class="field">{{ t.size }}
        <select v-model="form.size"><option v-for="(label, size) in t.sizes" :key="size" :value="size">{{ label }}</option></select>
      </label>
      <label class="field">{{ t.color }}<input v-model="form.color" type="color" /></label>
    </div>
    <footer>
      <button type="button" class="ghost-button" @click="emit('close')">{{ t.cancel }}</button>
      <button type="submit" class="primary-button">{{ t.save }}</button>
    </footer>
  </form>
</template>
