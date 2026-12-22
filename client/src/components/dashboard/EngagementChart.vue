<template>
  <div class="bg-gradient-to-br from-gray-900/50 to-gray-900/30 backdrop-blur-xl border border-gray-800/50 rounded-xl p-6">
    <h2 class="text-lg text-white font-semibold mb-4">Engagement par type</h2>
    <div class="h-[300px] relative">
      <Pie
        :data="chartData"
        :options="chartOptions"
      />
    </div>
    <div class="mt-4 grid grid-cols-2 gap-4">
      <div v-for="(item, index) in items" :key="index" class="flex items-center gap-2">
        <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: item.color }"></div>
        <span class="text-sm text-gray-400">{{ item.label }}: {{ item.value }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Pie } from 'vue-chartjs'
import type { Interactions } from '../../types/entities'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps<{
  interactions: Interactions
}>()

/** Part de chaque type d'interaction, en pourcentage. */
const items = computed(() => {
  const { likes, comments, shares, saves } = props.interactions
  const total = likes + comments + shares + saves
  const share = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0)
  return [
    { label: 'Likes', value: share(likes), color: '#3B82F6' },
    { label: 'Commentaires', value: share(comments), color: '#10B981' },
    { label: 'Partages', value: share(shares), color: '#8B5CF6' },
    { label: 'Sauvegardes', value: share(saves), color: '#F59E0B' }
  ]
})

const chartData = computed(() => ({
  labels: items.value.map(type => type.label),
  datasets: [{
    data: items.value.map(type => type.value),
    backgroundColor: items.value.map(type => type.color),
    borderWidth: 0
  }]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: 'rgba(17, 24, 39, 0.8)',
      titleColor: '#fff',
      bodyColor: '#fff',
      padding: 12,
      borderColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 1
    }
  }
}
</script> 