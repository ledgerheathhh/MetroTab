<script setup lang="ts">
import { reactive, watch } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: { title: string; url: string; icon?: string; description?: string; bgColor?: string }]
}>()

const form = reactive({
  title: '',
  url: '',
  icon: '',
  description: '',
  bgColor: '#334155'
})

watch(
  () => props.open,
  (open) => {
    if (!open) return

    form.title = ''
    form.url = ''
    form.icon = ''
    form.description = ''
    form.bgColor = '#334155'
  }
)

function submit() {
  const title = form.title.trim()
  const url = form.url.trim()
  if (!title || !url) return

  emit('submit', {
    title,
    url,
    icon: form.icon.trim() || undefined,
    description: form.description.trim() || undefined,
    bgColor: form.bgColor
  })
}
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 px-4" @click.self="emit('close')">
    <form
      class="w-full max-w-md rounded-lg border border-white/15 bg-white p-5 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100"
      @submit.prevent="submit"
    >
      <header class="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold">Add shortcut</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">Create a new Metro tile.</p>
        </div>
        <button class="metro-icon-btn" type="button" aria-label="Close dialog" @click="emit('close')">
          <Icon icon="lucide:x" class="size-4" />
        </button>
      </header>

      <div class="space-y-4">
        <label class="block space-y-1">
          <span class="text-sm font-medium">Title</span>
          <input v-model="form.title" class="metro-input" required maxlength="32" placeholder="GitHub" />
        </label>

        <label class="block space-y-1">
          <span class="text-sm font-medium">URL</span>
          <input v-model="form.url" class="metro-input" required type="text" placeholder="https://github.com" />
        </label>

        <div class="grid grid-cols-[1fr_5rem] gap-3">
          <label class="block space-y-1">
            <span class="text-sm font-medium">Description</span>
            <input v-model="form.description" class="metro-input" maxlength="80" placeholder="Optional" />
          </label>

          <label class="block space-y-1">
            <span class="text-sm font-medium">Icon</span>
            <input v-model="form.icon" class="metro-input uppercase" maxlength="3" placeholder="GH" />
          </label>
        </div>

        <label class="block space-y-1">
          <span class="text-sm font-medium">Color</span>
          <input v-model="form.bgColor" class="metro-input h-11" type="color" />
        </label>
      </div>

      <footer class="mt-6 flex justify-end gap-2">
        <button class="metro-btn text-slate-700 dark:text-white" type="button" @click="emit('close')">Cancel</button>
        <button class="metro-btn-primary" type="submit">Add tile</button>
      </footer>
    </form>
  </div>
</template>
