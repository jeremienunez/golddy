import * as fixture from '../../test/fixtures/instagram-export.json';
import {
  demographicCounts,
  describeMedia,
  extractHashtags,
  projectGrowth,
  toShares,
} from './metrics';
import { InstagramExport } from './types/graph-api.types';

const { media, demographics } = fixture as unknown as InstagramExport;
const day = (n: number) => new Date(Date.UTC(2026, 0, 1 + n));

describe('describeMedia', () => {
  it('computes the rates of a post from the followers count', () => {
    expect(describeMedia(media.data[0], 2000)).toEqual({
      type: 'image',
      likes: 80,
      comments: 20,
      saves: 10,
      shares: 5,
      reach: 900,
      engagementRate: 5,
      reachRate: 45,
      captionLength: 37,
      emojiCount: 1,
      mentionCount: 0,
      hashtagCount: 2,
      hashtags: ['café', 'lyon'],
    });
  });

  it('recognises reels, carousels and mentions', () => {
    const reel = describeMedia(media.data[1], 2000);
    expect(reel.type).toBe('reel');
    expect(reel.mentionCount).toBe(1);
    expect(describeMedia(media.data[2], 2000).type).toBe('carousel');
  });

  it('copes with missing counters, caption and followers', () => {
    const bare = {
      ...media.data[3],
      like_count: undefined,
      insights: undefined,
    };
    expect(describeMedia(bare, 0)).toMatchObject({
      likes: 0,
      reach: 0,
      engagementRate: 0,
      reachRate: 0,
      hashtags: [],
    });
  });
});

describe('extractHashtags', () => {
  it('keeps accents and drops duplicates', () => {
    expect(extractHashtags('#Été #été #le_midi2 mail#x #')).toEqual([
      'été',
      'le_midi2',
      'x',
    ]);
  });
});

describe('demographics', () => {
  it('turns head counts into shares, largest first', () => {
    const shares = toShares(demographicCounts(demographics, 'gender'));
    expect(shares).toEqual([
      { key: 'F', count: 600, percentage: 60 },
      { key: 'M', count: 350, percentage: 35 },
      { key: 'U', count: 50, percentage: 5 },
    ]);
  });

  it('ignores missing dimensions', () => {
    expect(toShares(demographicCounts([], 'age'))).toEqual([]);
  });
});

describe('projectGrowth', () => {
  it('extends the trend over 30 days, whatever the order of the points', () => {
    const history = [
      { timestamp: day(20), count: 1100 },
      { timestamp: day(0), count: 1000 },
    ];
    // +5 abonnés par jour, donc +150 en 30 jours
    expect(projectGrowth(history)).toEqual({
      predictedFollowers: 1250,
      percentage: (150 / 1100) * 100,
      basedOnDays: 20,
    });
  });

  it('only looks at the last 90 days', () => {
    const history = [
      { timestamp: day(0), count: 1 },
      { timestamp: day(100), count: 1000 },
      { timestamp: day(110), count: 1000 },
    ];
    expect(projectGrowth(history)).toMatchObject({
      predictedFollowers: 1000,
      percentage: 0,
      basedOnDays: 10,
    });
  });

  it('predicts nothing from less than a week of data', () => {
    expect(projectGrowth([])).toBeNull();
    expect(projectGrowth([{ timestamp: day(0), count: 10 }])).toBeNull();
    expect(
      projectGrowth([
        { timestamp: day(0), count: 10 },
        { timestamp: day(6), count: 20 },
      ]),
    ).toBeNull();
  });
});
