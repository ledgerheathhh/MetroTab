<script setup lang="ts">
import { useI18n } from '@/i18n'
import { ref, watch } from 'vue'
import MetroIcon from '../MetroIcon.vue'

const props = defineProps<{ city: string; title: string }>()
const { t } = useI18n()
type WeatherText = keyof typeof t.value.weather
const current = ref<{ degrees: number; icon: string; text: WeatherText }>()
const status = ref<WeatherText>('updating')

function condition(code: number): [string, WeatherText] {
  if (code === 0) return ['sunny', 'sunny']
  if (code <= 2) return ['weather', 'cloudy']
  if (code <= 48) return ['cloudy', code === 3 ? 'overcast' : 'fog']
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['snow', 'snow']
  return ['rain', code >= 95 ? 'storm' : code < 60 ? 'drizzle' : 'rain']
}

watch(() => props.city, (city, _, cleanup) => {
  current.value = undefined
  status.value = 'updating'
  const controller = new AbortController()
  const { signal } = controller
  async function update() {
    try {
      let coords = { latitude: 31.23, longitude: 121.47 }
      if (city !== '上海') {
        const geo = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=zh&name=' + encodeURIComponent(city), { signal })
        const result = await geo.json()
        if (!result.results?.length) {
          status.value = 'unknown'
          return
        }
        coords = result.results[0]
      }
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,weather_code&timezone=auto`, { signal })
      const { current: data } = await response.json()
      const [icon, text] = condition(data.weather_code)
      if (!signal.aborted) current.value = { degrees: Math.round(data.temperature_2m), icon, text }
    } catch {
      if (!signal.aborted) {
        current.value = undefined
        status.value = 'unavailable'
      }
    }
  }
  update()
  const interval = setInterval(update, 30 * 60 * 1000)
  cleanup(() => {
    controller.abort()
    clearInterval(interval)
  })
}, { immediate: true })
</script>

<template>
  <span class="weather-view">
    <span class="weather-details">
      <span v-if="current" class="digits">{{ current.degrees }}°</span>
      <span>{{ city === '上海' ? t.weather.shanghai : city }} · {{ t.weather[current?.text || status] }}</span>
    </span>
    <MetroIcon :name="current?.icon || 'weather'" />
  </span>
  <span class="tile-label">{{ title }}</span>
  <small class="attribution">Open-Meteo</small>
</template>
