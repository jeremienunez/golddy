import type { DashboardData } from '../types/entities'

/** Chiffres d'exemple de l'aperçu de la page d'accueil, jamais ceux d'un compte. */
export function getMockDashboardData(): DashboardData {
  return {
    user: {
      id: 1,
      username: '@johndoe',
      fullName: 'John Doe',
      profilePicture: 'https://i.pravatar.cc/150?img=8',
      followersCount: 25600,
      postsCount: 342,
      bio: 'Digital Marketing Expert | Content Creator',
      industry: 'Marketing Digital'
    },
    audienceQuality: {
      engagementRate: 4.8,
      authenticity: 92,
      botPercentage: 3.2,
      activeFollowers: 23200
    },
    growthPrediction: {
      percentage: 15,
      timeframe: '30 jours',
      confidenceScore: 85
    },
    followersHistory: [
      { date: '2024-01-01', count: 20000 },
      { date: '2024-01-15', count: 22000 },
      { date: '2024-02-01', count: 23500 },
      { date: '2024-02-15', count: 24800 },
      { date: '2024-03-01', count: 25600 }
    ],
    demographics: {
      ageRanges: [
        { range: '18-24 ans', percentage: 35 },
        { range: '25-34 ans', percentage: 45 },
        { range: '35-44 ans', percentage: 15 },
        { range: '45+ ans', percentage: 5 }
      ],
      genderDistribution: [
        { gender: 'Femmes', percentage: 65 },
        { gender: 'Hommes', percentage: 35 }
      ],
      topLocations: [
        { location: 'Paris', percentage: 40 },
        { location: 'Lyon', percentage: 25 },
        { location: 'Marseille', percentage: 20 },
        { location: 'Bordeaux', percentage: 15 }
      ]
    },
    kpis: {
      revenue: {
        sponsoredPosts: 12500,
        affiliateMarketing: 8300,
        productSales: 15600,
        coaching: 9800
      },
      currentPeriod: 'Mars 2024'
    },
    mlInsights: {
      visibility: {
        increase: 35,
        confidence: 85
      },
      content: {
        tips: [
          'Utilisez plus de Reels pour augmenter l\'engagement',
          'Publiez entre 18h et 21h pour maximiser la portée'
        ]
      },
      growth: {
        engagement: 40,
        confidence: 90
      }
    },
    benchmarks: {
      industryMetrics: [
        { name: 'Taux d\'engagement', value: 4.2, trend: 0.6 },
        { name: 'Croissance mensuelle', value: 3.8, trend: -0.2 },
        { name: 'Qualité du contenu', value: 8.5, trend: 1.2 }
      ],
      competitors: [
        { username: '@competitor1', followers: 28.5, engagement: 5.2, avatar: 'https://i.pravatar.cc/150?img=1' },
        { username: '@competitor2', followers: 22, engagement: 4.1, avatar: 'https://i.pravatar.cc/150?img=2' }
      ],
      bestPractices: [
        { id: 1, text: '4-5 posts par semaine' },
        { id: 2, text: '15-20 stories par semaine' },
        { id: 3, text: '2-3 Reels par semaine' }
      ]
    },
    interactions: { likes: 6500, comments: 2000, saves: 500, shares: 1000 },
    recentPosts: [
      {
        id: 1,
        thumbnail: 'https://picsum.photos/200',
        caption: 'Comment optimiser votre stratégie marketing sur Instagram #marketing',
        permalink: '#',
        likes: 245,
        comments: 18,
        postedAt: '2024-03-01'
      },
      {
        id: 2,
        thumbnail: 'https://picsum.photos/201',
        caption: 'Les tendances à suivre pour augmenter votre engagement #trends',
        permalink: '#',
        likes: 189,
        comments: 12,
        postedAt: '2024-02-26'
      }
    ],
    hashtags: {
      top: [
        { name: 'marketing', engagement: 5.2, posts: 12.5 },
        { name: 'digital', engagement: 4.8, posts: 8.3 },
        { name: 'business', engagement: 4.5, posts: 7.2 }
      ],
      trending: [
        { name: 'socialmediatips', growth: 25, description: 'En hausse cette semaine' },
        { name: 'contentcreator', growth: 18, description: 'Tendance émergente' }
      ]
    }
  }
}
