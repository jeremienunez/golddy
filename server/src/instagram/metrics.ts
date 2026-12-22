import { ContentType } from './types/content.types';
import { GraphDemographics, GraphMedia } from './types/graph-api.types';

const DAY = 24 * 60 * 60 * 1000;

const percentage = (part: number, whole: number) =>
  whole > 0 ? (part / whole) * 100 : 0;

/** Champs d'un `Post` calculés à partir d'un média de l'API Graph. */
export function describeMedia(media: GraphMedia, followers: number) {
  const insight = (name: string) => {
    const value = media.insights?.data?.find((metric) => metric.name === name)
      ?.values?.[0]?.value;
    return Number.isInteger(value) && value > 0 ? value : 0;
  };
  const caption = media.caption ?? '';
  const hashtags = extractHashtags(caption);
  const likes = media.like_count ?? 0;
  const comments = media.comments_count ?? 0;
  const reach = insight('reach');

  return {
    type: contentType(media),
    likes,
    comments,
    saves: insight('saved'),
    shares: insight('shares'),
    reach,
    // Formule du README : (likes + commentaires) / abonnés * 100
    engagementRate: percentage(likes + comments, followers),
    reachRate: percentage(reach, followers),
    captionLength: caption.length,
    emojiCount: (caption.match(/\p{Extended_Pictographic}/gu) ?? []).length,
    mentionCount: (caption.match(/(?<![\w.])@[\w.]+/g) ?? []).length,
    hashtagCount: hashtags.length,
    hashtags,
  };
}

/** Hashtags distincts, en minuscules, accents compris (#Été, #café). */
export function extractHashtags(text: string): string[] {
  const tags = text.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  return [...new Set(tags.map((tag) => tag.slice(1).toLowerCase()))];
}

function contentType(media: GraphMedia): ContentType {
  if (media.media_product_type === 'REELS') return ContentType.REEL;
  if (media.media_type === 'VIDEO') return ContentType.VIDEO;
  if (media.media_type === 'CAROUSEL_ALBUM') return ContentType.CAROUSEL;
  return ContentType.IMAGE;
}

/** Effectifs d'une dimension de `follower_demographics` (age, gender, city, country). */
export function demographicCounts(
  responses: { data: GraphDemographics[] }[],
  dimension: string,
): { key: string; count: number }[] {
  return responses
    .flatMap((response) => response?.data ?? [])
    .filter((metric) => metric.name === 'follower_demographics')
    .flatMap((metric) => metric.total_value?.breakdowns ?? [])
    .filter((breakdown) => breakdown.dimension_keys?.[0] === dimension)
    .flatMap((breakdown) => breakdown.results ?? [])
    .map(({ dimension_values, value }) => ({
      key: String(dimension_values?.[0]),
      count: Number(value) || 0,
    }))
    .sort((a, b) => b.count - a.count);
}

/** Part de chaque effectif dans le total, en pourcentage. */
export function toShares(counts: { key: string; count: number }[]) {
  const total = counts.reduce((sum, { count }) => sum + count, 0);
  return counts.map(({ key, count }) => ({
    key,
    count,
    percentage: percentage(count, total),
  }));
}

export interface FollowersPoint {
  timestamp: Date;
  count: number;
}

/**
 * Prolonge sur 30 jours la tendance linéaire des 90 derniers jours. Rend `null`
 * tant que les relevés couvrent moins de 7 jours : rien ne permet de prédire.
 */
export function projectGrowth(history: FollowersPoint[]) {
  const points = [...history].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
  );
  const last = points[points.length - 1];
  const first = points.find(
    (point) => last.timestamp.getTime() - point.timestamp.getTime() <= 90 * DAY,
  );
  if (!last || !first || first.count === 0 || last.count === 0) return null;

  const days = (last.timestamp.getTime() - first.timestamp.getTime()) / DAY;
  if (days < 7) return null;

  const perDay = (last.count - first.count) / days;
  const predictedFollowers = Math.max(0, Math.round(last.count + perDay * 30));
  return {
    predictedFollowers,
    percentage: percentage(predictedFollowers - last.count, last.count),
    basedOnDays: Math.round(days),
  };
}
