/** Champs d'une publication utiles à l'analyse des hashtags et des horaires. */
export interface AnalysedPost {
  createdAt: Date;
  engagementRate: number;
  reachRate: number;
  hashtags: string[] | null;
}

export interface HashtagInsight {
  tag: string;
  posts: number;
  engagementRate: number;
  reachRate: number;
}

export interface TimeSlotInsight {
  /** Créneau de trois heures : 18 désigne 18 h – 21 h. */
  startHour: number;
  posts: number;
  engagementRate: number;
  reachRate: number;
}

export const DEFAULT_TIME_ZONE = 'Europe/Paris';

const SLOT_HOURS = 3;
/** En dessous, une moyenne ne décrit qu'une publication, pas une habitude. */
const MIN_POSTS = 2;
/** Score neutre, quand il n'y a rien à comparer. */
const NEUTRAL = 0.5;

const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

function groupBy<K>(posts: AnalysedPost[], keys: (post: AnalysedPost) => K[]) {
  const groups = new Map<K, AnalysedPost[]>();
  for (const post of posts) {
    for (const key of keys(post)) {
      groups.set(key, [...(groups.get(key) ?? []), post]);
    }
  }
  return [...groups]
    .filter(([, group]) => group.length >= MIN_POSTS)
    .map(([key, group]) => ({
      key,
      posts: group.length,
      engagementRate: average(group.map((post) => post.engagementRate)),
      reachRate: average(group.map((post) => post.reachRate)),
    }))
    .sort((a, b) => b.engagementRate - a.engagementRate);
}

/** Hashtags employés au moins deux fois, du plus engageant au moins engageant. */
export function analyseHashtags(posts: AnalysedPost[]): HashtagInsight[] {
  return groupBy(posts, (post) => post.hashtags ?? []).map(
    ({ key, ...insight }) => ({ tag: key, ...insight }),
  );
}

/** Créneaux de publication employés au moins deux fois, du meilleur au moins bon. */
export function analyseTiming(
  posts: AnalysedPost[],
  timeZone = DEFAULT_TIME_ZONE,
): TimeSlotInsight[] {
  return groupBy(posts, (post) => [slotOf(post, timeZone)]).map(
    ({ key, ...insight }) => ({ startHour: key, ...insight }),
  );
}

/**
 * Effet des hashtags entre 0 et 1 : engagement moyen des publications qui en
 * portent, rapporté à la somme avec celles qui n'en portent pas. 0,5 : aucun effet.
 */
export function hashtagScore(posts: AnalysedPost[]): number {
  const tagged = posts.filter((post) => post.hashtags?.length);
  const untagged = posts.filter((post) => !post.hashtags?.length);
  if (tagged.length < MIN_POSTS || untagged.length < MIN_POSTS) return NEUTRAL;

  const withTags = average(tagged.map((post) => post.engagementRate));
  const without = average(untagged.map((post) => post.engagementRate));
  return withTags + without > 0 ? withTags / (withTags + without) : NEUTRAL;
}

/**
 * Qualité des horaires entre 0 et 1 : engagement moyen des créneaux employés,
 * pondéré par leur usage, rapporté à celui du meilleur créneau. 1 : toutes les
 * publications partent au meilleur moment.
 */
export function timingScore(
  posts: AnalysedPost[],
  timeZone = DEFAULT_TIME_ZONE,
): number {
  const slots = analyseTiming(posts, timeZone);
  if (slots.length < 2 || slots[0].engagementRate === 0) return NEUTRAL;

  const published = slots.reduce((sum, slot) => sum + slot.posts, 0);
  const achieved =
    slots.reduce((sum, slot) => sum + slot.engagementRate * slot.posts, 0) /
    published;
  return achieved / slots[0].engagementRate;
}

function slotOf(post: AnalysedPost, timeZone: string): number {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      hourCycle: 'h23',
      timeZone,
    }).format(post.createdAt),
  );
  return Math.floor(hour / SLOT_HOURS) * SLOT_HOURS;
}
