<template>
  <div v-if="loading" class="min-h-screen bg-[#0f172a] flex items-center justify-center">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4 mx-auto"></div>
      <div class="text-white text-lg">Chargement du tableau de bord...</div>
    </div>
  </div>

  <div v-else class="min-h-screen bg-[#0f172a] pt-[80px] pb-8 px-4">
    <div class="max-w-[1536px] mx-auto space-y-4">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl text-white font-semibold">Tableau de bord</h1>
          <p v-if="data?.user.instagramUsername" class="text-sm text-gray-400">
            @{{ data.user.instagramUsername }}
          </p>
        </div>
        <label
          class="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium cursor-pointer focus-within:ring-2 focus-within:ring-white"
        >
          {{ importing ? 'Import en cours...' : 'Importer un fichier' }}
          <input
            type="file"
            accept="application/json,.json"
            class="sr-only"
            :disabled="importing"
            @change="importFile"
          >
        </label>
      </header>

      <p v-if="errorMessage" role="alert" class="text-sm text-red-400">{{ errorMessage }}</p>
      <p v-else-if="notice" role="status" class="text-sm text-green-400">{{ notice }}</p>

      <section v-if="data && !data.user.instagramUsername" :class="panel">
        <h2 class="text-lg text-white font-semibold mb-2">Aucune donnée pour l'instant</h2>
        <p class="text-sm text-gray-400 max-w-2xl">
          Importez un fichier JSON contenant les réponses de l'API officielle d'Instagram pour votre
          compte professionnel. Son format est décrit dans le README du projet.
        </p>
      </section>

      <template v-else-if="data">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="figure in figures" :key="figure.label" :class="panel">
            <div class="text-2xl font-bold text-white">{{ figure.value }}</div>
            <div class="text-sm text-gray-400">{{ figure.label }}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section :class="[panel, 'lg:col-span-2']">
            <h2 class="text-lg text-white font-semibold">Abonnés</h2>
            <p class="text-sm text-gray-400 mb-4">{{ growthSentence }}</p>
            <div class="h-[300px]">
              <GrowthSection :history="data.followersHistory" />
            </div>
          </section>
          <EngagementChart v-if="data.engagement" :interactions="data.engagement" />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="lg:col-span-2 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <HashtagAnalytics :hashtags="data.hashtags" />
              <PublishingHours :slots="data.timing" />
            </div>
            <RecentPosts v-if="data.recentPosts.length" :posts="data.recentPosts" />
          </div>
          <div v-if="demographics" class="space-y-4">
            <section :class="panel">
              <h3 class="text-sm font-medium text-gray-400 mb-4">Répartition par âge</h3>
              <DemographicsSection :demographics="demographics" type="age" />
            </section>
            <section :class="panel">
              <h3 class="text-sm font-medium text-gray-400 mb-4">Répartition par genre</h3>
              <DemographicsSection :demographics="demographics" type="gender" />
            </section>
            <section :class="panel">
              <h3 class="text-sm font-medium text-gray-400 mb-4">Principales villes</h3>
              <DemographicsSection :demographics="demographics" type="locations" />
            </section>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Demographics } from '../types/entities'
import { fetchDashboard, importInstagramFile, type AccountDashboard } from '../services/dashboard.service'
import { apiErrorMessage } from '../store/auth'

// Composants
import GrowthSection from '../components/dashboard/GrowthSection.vue'
import DemographicsSection from '../components/dashboard/DemographicsSection.vue'
import EngagementChart from '../components/dashboard/EngagementChart.vue'
import RecentPosts from '../components/dashboard/RecentPosts.vue'
import HashtagAnalytics from '../components/dashboard/HashtagAnalytics.vue'
import PublishingHours from '../components/dashboard/PublishingHours.vue'

const panel =
  'bg-gradient-to-br from-gray-900/50 to-gray-900/30 backdrop-blur-xl border border-gray-800/50 rounded-xl p-6'

const loading = ref(true)
const importing = ref(false)
const errorMessage = ref('')
const notice = ref('')
const data = ref<AccountDashboard | null>(null)

const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString('fr-FR', { maximumFractionDigits: digits })

const figures = computed(() => {
  if (!data.value) return []
  const { user, engagement } = data.value
  return [
    { label: 'Abonnés', value: formatNumber(user.followersCount) },
    { label: 'Publications importées', value: formatNumber(user.postsCount) },
    { label: "Taux d'engagement moyen", value: engagement ? `${formatNumber(engagement.averageRate, 2)} %` : '–' },
    { label: 'Enregistrements', value: engagement ? formatNumber(engagement.saves) : '–' }
  ]
})

const growthSentence = computed(() => {
  const prediction = data.value?.growthPrediction
  if (!prediction) {
    return "Un relevé par jour d'import. La projection demande au moins 7 jours d'écart."
  }
  const sign = prediction.percentage > 0 ? '+' : ''
  return `${formatNumber(prediction.predictedFollowers)} abonnés dans 30 jours (${sign}${formatNumber(prediction.percentage, 1)} %) si la tendance des ${prediction.basedOnDays} derniers jours continue.`
})

const demographics = computed<Demographics | null>(() => {
  const source = data.value?.demographics
  if (!source) return null
  const { female, male, other } = source.genderDistribution
  return {
    // PostgreSQL ne conserve pas l'ordre des clés d'un jsonb
    ageRanges: Object.entries(source.ageDistribution)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .map(([range, percentage]) => ({ range: `${range} ans`, percentage })),
    genderDistribution: [
      { gender: 'Femmes', percentage: female },
      { gender: 'Hommes', percentage: male },
      { gender: 'Non précisé', percentage: other }
    ],
    topLocations: source.topCities.map(({ city, percentage }) => ({ location: city, percentage }))
  }
})

const load = async () => {
  try {
    data.value = await fetchDashboard()
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  }
}

const importFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  importing.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const { created, updated } = await importInstagramFile(file)
    notice.value = `Import terminé : ${created} publications ajoutées, ${updated} mises à jour.`
    await load()
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  } finally {
    importing.value = false
    input.value = ''
  }
}

onMounted(async () => {
  await load()
  loading.value = false
})
</script>
