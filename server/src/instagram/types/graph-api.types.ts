/**
 * Fichier d'import : les réponses de l'API Graph officielle d'Instagram, telles
 * quelles, pour un compte professionnel dont on est titulaire.
 * https://developers.facebook.com/docs/instagram-platform
 */
export interface InstagramExport {
  /** GET /me?fields=id,username,name,biography,profile_picture_url,followers_count */
  profile: GraphProfile;
  /** GET /me/media?fields=…,insights.metric(reach,saved,shares) */
  media: { data: GraphMedia[] };
  /** GET /me/insights?metric=follower_demographics, une réponse par `breakdown` */
  demographics?: { data: GraphDemographics[] }[];
}

export interface GraphProfile {
  id: string;
  username: string;
  name?: string;
  biography?: string;
  profile_picture_url?: string;
  followers_count: number;
}

export interface GraphMedia {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_product_type?: 'AD' | 'FEED' | 'STORY' | 'REELS';
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
  insights?: { data: { name: string; values: { value: number }[] }[] };
}

export interface GraphDemographics {
  name: string;
  total_value?: {
    breakdowns?: {
      dimension_keys: string[];
      results: { dimension_values: string[]; value: number }[];
    }[];
  };
}
