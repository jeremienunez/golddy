<template>
  <div class="bg-gradient-to-br from-gray-900/50 to-gray-900/30 backdrop-blur-xl border border-gray-800/50 rounded-xl p-6">
    <h2 class="text-lg text-white font-semibold">Heures de publication</h2>
    <p class="text-sm text-gray-400 mb-4">Taux d'engagement moyen par créneau, à votre heure locale</p>
    <p v-if="slots.length === 0" class="text-sm text-gray-400">
      Aucun créneau n'a encore deux publications.
    </p>
    <ul v-else class="space-y-3">
      <li v-for="slot in slots" :key="slot.startHour" class="space-y-1">
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">
            {{ slot.startHour }} h – {{ slot.startHour + 3 }} h ({{ slot.posts }} publications)
          </span>
          <span class="text-white">{{ formatRate(slot.engagementRate) }}</span>
        </div>
        <div class="h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div
            class="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
            :style="{ width: `${barWidth(slot)}%` }"
          ></div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { TimeSlotInsight } from '../../types/entities'

const props = defineProps<{
  /** Du meilleur créneau au moins bon. */
  slots: TimeSlotInsight[]
}>()

const formatRate = (rate: number) => `${rate.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`

const barWidth = (slot: TimeSlotInsight) => {
  const best = props.slots[0].engagementRate
  return best > 0 ? (slot.engagementRate / best) * 100 : 0
}
</script>
