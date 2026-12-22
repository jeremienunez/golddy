import {
  AnalysedPost,
  analyseHashtags,
  analyseTiming,
  hashtagScore,
  timingScore,
} from './content-insights';

const post = (
  time: string,
  engagementRate: number,
  hashtags: string[] = [],
): AnalysedPost => ({
  createdAt: new Date(`2026-11-0${time}:00Z`),
  engagementRate,
  reachRate: engagementRate * 10,
  hashtags,
});

describe('analyseHashtags', () => {
  it('ranks the hashtags used at least twice by engagement', () => {
    const posts = [
      post('1T10:00', 2, ['lyon', 'café']),
      post('2T10:00', 4, ['lyon', 'atelier']),
      post('3T10:00', 8, ['atelier', 'unique']),
    ];
    expect(analyseHashtags(posts)).toEqual([
      { tag: 'atelier', posts: 2, engagementRate: 6, reachRate: 60 },
      { tag: 'lyon', posts: 2, engagementRate: 3, reachRate: 30 },
    ]);
  });

  it('accepts posts without hashtags', () => {
    expect(
      analyseHashtags([{ ...post('1T10:00', 2), hashtags: null }]),
    ).toEqual([]);
  });
});

describe('analyseTiming', () => {
  const posts = [
    post('1T17:30', 9), // 18 h 30 à Paris
    post('2T19:00', 7), // 20 h
    post('3T07:00', 2), // 8 h
    post('4T06:00', 4), // 7 h
    post('5T23:30', 50), // seul dans son créneau
  ];

  it('averages three-hour slots in the time zone of the account', () => {
    expect(analyseTiming(posts, 'Europe/Paris')).toEqual([
      { startHour: 18, posts: 2, engagementRate: 8, reachRate: 80 },
      { startHour: 6, posts: 2, engagementRate: 3, reachRate: 30 },
    ]);
  });

  it('puts midnight in the first slot', () => {
    const midnight = [post('1T23:10', 1), post('2T23:20', 1)];
    expect(analyseTiming(midnight, 'Europe/Paris')[0].startHour).toBe(0);
  });
});

describe('hashtagScore', () => {
  it('compares posts with and without hashtags', () => {
    const tagged = [post('1T10:00', 6, ['a']), post('2T10:00', 6, ['b'])];
    const untagged = [post('3T10:00', 2), post('4T10:00', 2)];
    expect(hashtagScore([...tagged, ...untagged])).toBe(0.75);
  });

  it('stays neutral without a point of comparison', () => {
    expect(hashtagScore([])).toBe(0.5);
    expect(hashtagScore([post('1T10:00', 6, ['a'])])).toBe(0.5);
    const idle = [1, 2].map((d) => post(`${d}T10:00`, 0, ['a']));
    expect(
      hashtagScore([...idle, post('3T10:00', 0), post('4T10:00', 0)]),
    ).toBe(0.5);
  });
});

describe('timingScore', () => {
  it('measures how close the habits are to the best slot', () => {
    const evening = [post('1T18:00', 8), post('2T18:00', 8)];
    const morning = [post('3T07:00', 4), post('4T07:00', 4)];
    // (8 × 2 + 4 × 2) / 4 = 6, rapporté à 8
    expect(timingScore([...evening, ...morning])).toBe(0.75);
  });

  it('stays neutral with a single slot', () => {
    expect(timingScore([])).toBe(0.5);
    expect(timingScore([post('1T18:00', 8), post('2T18:00', 8)])).toBe(0.5);
  });
});
