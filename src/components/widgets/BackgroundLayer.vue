<script setup lang="ts">
import { computed } from 'vue'
import { useConfigStore } from '@/stores/config'

const configStore = useConfigStore()

const backdropStyle = computed(() => {
  const wallpaper = configStore.config.wallpaper

  if (wallpaper.mode === 'image' && wallpaper.imageUrl) {
    return {
      backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.42), rgba(2, 6, 23, 0.42)), url(${wallpaper.imageUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }
  }

  if (wallpaper.mode === 'solid') {
    return {
      background: wallpaper.solidColor
    }
  }

  return {
    background:
      'linear-gradient(135deg, rgba(2, 132, 199, 0.34), transparent 38%), linear-gradient(225deg, rgba(217, 119, 6, 0.24), transparent 42%), linear-gradient(145deg, #0f172a 0%, #111827 44%, #083344 100%)'
  }
})
</script>

<template>
  <div class="pointer-events-none fixed inset-0">
    <div class="absolute inset-0" :style="backdropStyle"></div>
    <div class="absolute inset-0 backdrop-blur-[2px]"></div>
  </div>
</template>
