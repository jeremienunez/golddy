<template>
  <div class="bg-gradient-to-br from-gray-900/50 to-gray-900/30 backdrop-blur-xl border border-gray-800/50 rounded-xl p-6">
    <h2 class="text-lg text-white font-semibold">Hashtags</h2>
    <p class="text-sm text-gray-400 mb-4">Employés au moins deux fois, par taux d'engagement moyen</p>
    <p v-if="hashtags.length === 0" class="text-sm text-gray-400">
      Aucun hashtag n'est encore employé deux fois.
    </p>
    <ul v-else class="space-y-2">
      <li
        v-for="hashtag in hashtags"
        :key="hashtag.tag"
        class="flex items-center justify-between gap-3 p-2 rounded bg-gray-800/30"
      >
        <div class="min-w-0">
          <div class="text-sm text-white truncate">#{{ hashtag.tag }}</div>
          <div class="text-xs text-gray-400">{{ hashtag.posts }} publications</div>
        </div>
        <span class="text-sm text-white">{{ formatRate(hashtag.engagementRate) }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { HashtagInsight } from '../../types/entities'

defineProps<{
  hashtags: HashtagInsight[]
}>()

const formatRate = (rate: number) => `${rate.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`
</script>
