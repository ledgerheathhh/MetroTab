<script setup lang="ts">
import { Icon } from '@iconify/vue'
import {
  mdiEmail, mdiCalendar, mdiMicrosoftInternetExplorer, mdiCloud, mdiMapMarker, mdiTranslate,
  mdiWikipedia, mdiFolder, mdiImageMultiple, mdiShopping, mdiClockOutline, mdiGithub, mdiNoteText,
  mdiTimerOutline, mdiWeatherPartlyCloudy, mdiHeadphones, mdiMovieOpen, mdiAirplane, mdiWeb,
  mdiPlus, mdiPencil, mdiCogOutline, mdiMagnify, mdiArrowDown, mdiArrowUp, mdiArrowLeft, mdiArrowRight,
  mdiArrowExpand, mdiPinOff, mdiCheck, mdiClose, mdiPlay, mdiPause, mdiRefresh, mdiWeatherRainy,
  mdiWeatherSunny, mdiWeatherCloudy, mdiWeatherSnowy, mdiDownload, mdiUpload
} from '@mdi/js'

defineProps<{ name: string }>()
const icons: Record<string, string> = {
  mail: mdiEmail, calendar: mdiCalendar, browser: mdiMicrosoftInternetExplorer, cloud: mdiCloud,
  map: mdiMapMarker, translate: mdiTranslate, wiki: mdiWikipedia, folder: mdiFolder,
  photos: mdiImageMultiple, store: mdiShopping, clock: mdiClockOutline, github: mdiGithub,
  note: mdiNoteText, timer: mdiTimerOutline, weather: mdiWeatherPartlyCloudy, music: mdiHeadphones,
  video: mdiMovieOpen, travel: mdiAirplane, web: mdiWeb, add: mdiPlus, edit: mdiPencil,
  settings: mdiCogOutline, search: mdiMagnify, down: mdiArrowDown, up: mdiArrowUp,
  left: mdiArrowLeft, right: mdiArrowRight, resize: mdiArrowExpand, remove: mdiPinOff,
  check: mdiCheck, close: mdiClose, play: mdiPlay, pause: mdiPause, reset: mdiRefresh,
  rain: mdiWeatherRainy, sunny: mdiWeatherSunny, cloudy: mdiWeatherCloudy, snow: mdiWeatherSnowy,
  download: mdiDownload, upload: mdiUpload
}
</script>

<template>
  <Icon v-if="name.includes(':')" :icon="name" aria-hidden="true" />
  <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path :d="icons[name] || icons.web" />
  </svg>
</template>
