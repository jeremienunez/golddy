import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, MoreThanOrEqual, Not } from 'typeorm';
import { Demographics } from '../../demographics/demographics.entity';
import { FollowersHistory } from '../../followers_history/followers_history.entity';
import { PostHashtag } from '../../post_hashtags/post_hashtag.entity';
import { Post } from '../../posts/post.entity';
import { User } from '../../user/user.entity';
import { demographicCounts, describeMedia, toShares } from '../metrics';
import { InstagramExport } from '../types/graph-api.types';

/** `growth_rate` est un decimal(5,2). */
const MAX_GROWTH_RATE = 999.99;

@Injectable()
export class InstagramImportService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /** Tout ou rien : un fichier refusé en cours de route ne laisse aucune trace. */
  importExport(
    userId: number,
    instagramExport: InstagramExport,
  ): Promise<{ created: number; updated: number }> {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager.findOneByOrFail(User, { id: userId });
      const { profile, media, demographics } = instagramExport;

      if (user.instagramId && user.instagramId !== profile.id) {
        throw new ConflictException(
          `This account already tracks @${user.instagramUsername}`,
        );
      }

      user.instagramId = profile.id;
      user.instagramUsername = profile.username;
      user.bio = profile.biography ?? user.bio;
      user.followersCount = profile.followers_count;
      await manager.save(user);

      const counts = await this.savePosts(manager, user, media.data);
      await this.saveFollowers(manager, user);
      await this.saveDemographics(manager, user, demographics ?? []);
      return counts;
    });
  }

  private async savePosts(
    manager: EntityManager,
    user: User,
    media: InstagramExport['media']['data'],
  ) {
    // L'API peut répéter un média d'une page à l'autre : la dernière version compte
    const unique = [...new Map(media.map((item) => [item.id, item])).values()];
    const externalIds = unique.map(({ id }) => id);
    if (externalIds.length === 0) return { created: 0, updated: 0 };

    const taken = await manager.exists(Post, {
      where: { externalId: In(externalIds), userId: Not(user.id) },
      withDeleted: true,
    });
    if (taken) {
      throw new ConflictException('These posts belong to another account');
    }

    const existing = new Map(
      (await manager.findBy(Post, { externalId: In(externalIds) })).map(
        (post) => [post.externalId, post],
      ),
    );
    const posts = await manager.save(
      unique.map((item) => {
        const metrics = describeMedia(item, user.followersCount);
        return manager.create(Post, {
          ...existing.get(item.id),
          ...metrics,
          userId: user.id,
          externalId: item.id,
          instagramId: item.id,
          caption: item.caption ?? null,
          mediaType: item.media_type,
          mediaUrl: item.media_url ?? '',
          thumbnailUrl: item.thumbnail_url ?? null,
          permalink: item.permalink,
          likeCount: metrics.likes,
          commentsCount: metrics.comments,
          insights: { reach: metrics.reach },
          createdAt: new Date(item.timestamp),
        });
      }),
      { chunk: 200 },
    );

    await manager.delete(PostHashtag, {
      post: { id: In(posts.map(({ id }) => id)) },
    });
    await manager.save(
      posts.flatMap((post) =>
        post.hashtags.map((tag) => manager.create(PostHashtag, { post, tag })),
      ),
      { chunk: 200 },
    );
    return {
      created: unique.length - existing.size,
      updated: existing.size,
    };
  }

  /** Un relevé par jour : un second import le même jour remplace le premier. */
  private async saveFollowers(manager: EntityManager, user: User) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [latest, ofToday] = await Promise.all([
      this.latestSnapshot(manager, user.id, today),
      manager.findOneBy(FollowersHistory, {
        userId: user.id,
        timestamp: MoreThanOrEqual(today),
      }),
    ]);

    const change = latest ? user.followersCount - latest.count : 0;
    const rate = latest?.count ? (change / latest.count) * 100 : 0;
    await manager.save(
      manager.create(FollowersHistory, {
        ...ofToday,
        userId: user.id,
        count: user.followersCount,
        gainedCount: Math.max(0, change),
        lostCount: Math.max(0, -change),
        growthRate: Math.min(rate, MAX_GROWTH_RATE),
        timestamp: new Date(),
      }),
    );
  }

  private latestSnapshot(manager: EntityManager, userId: number, before: Date) {
    return manager
      .createQueryBuilder(FollowersHistory, 'history')
      .where('history.userId = :userId', { userId })
      .andWhere('history.timestamp < :before', { before })
      .orderBy('history.timestamp', 'DESC')
      .getOne();
  }

  private async saveDemographics(
    manager: EntityManager,
    user: User,
    responses: InstagramExport['demographics'],
  ) {
    const ages = toShares(demographicCounts(responses, 'age'));
    const genders = toShares(demographicCounts(responses, 'gender'));
    const countries = toShares(demographicCounts(responses, 'country'));
    const cities = toShares(demographicCounts(responses, 'city'));
    if (![ages, genders, countries, cities].some((part) => part.length)) return;

    const share = (part: typeof ages, ...keys: string[]) =>
      part
        .filter(({ key }) => keys.includes(key))
        .reduce((sum, { percentage }) => sum + percentage, 0);
    const average = await manager.average(Post, 'engagementRate', {
      userId: user.id,
    });

    await manager.save(
      manager.create(Demographics, {
        user,
        ageDistribution: {
          '13-17': share(ages, '13-17'),
          '18-24': share(ages, '18-24'),
          '25-34': share(ages, '25-34'),
          '35-44': share(ages, '35-44'),
          '45-54': share(ages, '45-54'),
          '55+': share(ages, '55-64', '65+'),
        },
        genderDistribution: {
          male: share(genders, 'M'),
          female: share(genders, 'F'),
          other: share(genders, 'U'),
        },
        topCountries: countries.map(({ key, ...rest }) => ({
          country: key,
          ...rest,
        })),
        topCities: cities.map(({ key, ...rest }) => ({
          city: key.split(',')[0],
          country: '',
          ...rest,
        })),
        locationDistribution: Object.fromEntries(
          countries.map(({ key, percentage }) => [key, percentage]),
        ),
        totalFollowers: user.followersCount,
        engagementRate: average ?? 0,
      }),
    );
  }
}
