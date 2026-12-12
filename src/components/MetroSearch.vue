<script setup lang="ts">
import { ref } from 'vue'
import type { SearchEngine } from '@/types/config'
import { SEARCH_ENGINES } from '@/utils/search'
import { useI18n } from '@/i18n'
import MetroIcon from './MetroIcon.vue'

const { t } = useI18n()
defineProps<{ engine: SearchEngine; query: string }>()
defineEmits<{ close: []; search: []; 'update:query': [value: string]; 'update:engine': [engine: SearchEngine] }>()
const field = ref<HTMLInputElement>()
defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <form class="metro-search" @submit.prevent="$emit('search')">
    <select :aria-label="t.engine" :value="engine" @change="$emit('update:engine', ($event.target as HTMLSelectElement).value as SearchEngine)">
      <option v-for="item in SEARCH_ENGINES" :key="item.id" :value="item.id">{{ item.label }}</option>
    </select>
    <input ref="field" type="search" :aria-label="t.search" :placeholder="t.searchHint" autocomplete="off" @keydown.esc.prevent="$emit('close')"
      :value="query" @input="$emit('update:query', ($event.target as HTMLInputElement).value)" />
    <button :aria-label="t.searchWeb"><MetroIcon name="search" /></button>
  </form>
</template>
