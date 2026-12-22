import api from './api'
import type { FollowersHistory, HashtagInsight, Interactions, RecentPost, TimeSlotInsight } from '../types/entities'

interface Share {
  percentage: number
}

/** Réponse de GET /dashboard ; une section sans donnée vaut `null` ou une liste vide. */
export interface AccountDashboard {
  user: {
    username: string
    instagramUsername: string | null
    bio: string | null
    followersCount: number
    postsCount: number
  }
  engagement: (Interactions & { averageRate: number }) | null
  followersHistory: FollowersHistory[]
  growthPrediction: {
    predictedFollowers: number
    percentage: number
    basedOnDays: number
  } | null
  demographics: {
    ageDistribution: Record<string, number>
    genderDistribution: { female: number; male: number; other: number }
    topCities: (Share & { city: string })[]
    topCountries: (Share & { country: string })[]
  } | null
  hashtags: HashtagInsight[]
  timing: TimeSlotInsight[]
  recentPosts: RecentPost[]
}

export async function fetchDashboard(): Promise<AccountDashboard> {
  const { data } = await api.get<AccountDashboard>('/dashboard', {
    params: { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
  })
  return data
}

export async function importInstagramFile(file: File): Promise<{ created: number; updated: number }> {
  let content: unknown
  try {
    content = JSON.parse(await file.text())
  } catch {
    throw new Error("Ce fichier n'est pas un JSON valide.")
  }
  const { data } = await api.post('/dashboard/import', content)
  return data
}
