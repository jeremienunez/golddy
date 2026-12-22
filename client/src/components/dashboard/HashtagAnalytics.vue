<template>
  <div class="bg-white/5 backdrop-blur-sm rounded-xl border border-gray-800 p-6">
    <h3 class="text-lg font-semibold text-white mb-6">Analyse des Hashtags</h3>
    
    <div class="space-y-6">
      <!-- Hashtag Cloud -->
      <div>
        <h4 class="text-gray-400 mb-4">Nuage de Hashtags</h4>
        <div class="p-4 rounded-lg bg-white/5 min-h-[200px] flex flex-wrap gap-3 items-center justify-center">
          <span 
            v-for="hashtag in hashtags.top" 
            :key="hashtag.name"
            :style="{ fontSize: getFontSize(hashtag.engagement) }"
            class="text-blue-400 hover:text-blue-300 transition-colors"
          >
            #{{ hashtag.name }}
          </span>
        </div>
      </div>

      <!-- Top Performing Hashtags -->
      <div>
        <h4 class="text-gray-400 mb-4">Top Hashtags</h4>
        <div class="space-y-4">
          <div v-for="hashtag in hashtags.top" :key="hashtag.name" class="flex items-center gap-3 p-2 rounded bg-gray-800/30">
            <div class="shrink-0 w-8 h-8 rounded bg-gray-800/50 flex items-center justify-center">
              <span class="text-sm text-gray-400">#</span>
            </div>
            <div class="flex-grow">
              <div class="flex items-center justify-between">
                <span class="text-sm text-white">{{ hashtag.name }}</span>
                <span class="text-xs text-gray-400">{{ hashtag.engagement }}% eng.</span>
              </div>
              <div class="text-xs text-gray-400">{{ hashtag.posts }}k posts</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Trending Hashtags -->
      <div>
        <h4 class="text-gray-400 mb-4">Hashtags Tendance</h4>
        <div class="space-y-4">
          <div v-for="hashtag in hashtags.trending" :key="hashtag.name" class="flex items-center gap-3 p-2 rounded bg-gray-800/30">
            <div class="shrink-0 w-8 h-8 rounded bg-gray-800/50 flex items-center justify-center">
              <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div class="flex-grow">
              <div class="flex items-center justify-between">
                <span class="text-sm text-white">{{ hashtag.name }}</span>
                <span class="text-xs text-green-400">+{{ hashtag.growth }}%</span>
              </div>
              <div class="text-xs text-gray-400">{{ hashtag.description }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Hashtags } from '../../types/entities'

const props = defineProps<{
  hashtags: Hashtags
}>()

// Calcule la taille de la police en fonction de l'engagement
const getFontSize = (engagement: number): string => {
  const engagements = props.hashtags.top.map(h => h.engagement)
  const min = Math.min(...engagements)
  const max = Math.max(...engagements)
  const normalized = max > min ? (engagement - min) / (max - min) : 0
  const baseSize = 14 // taille minimum en pixels
  const maxSize = 28 // taille maximum en pixels
  return `${baseSize + normalized * (maxSize - baseSize)}px`
}
</script>

<style scoped>
/* Personnalisation de la scrollbar */
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style> 