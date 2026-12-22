import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Demographics } from '../../demographics/demographics.entity';
import { FollowersHistory } from '../../followers_history/followers_history.entity';
import { Post } from '../../posts/post.entity';
import { User } from '../../user/user.entity';
import { analyseHashtags, analyseTiming } from '../content-insights';
import { projectGrowth } from '../metrics';

const RECENT_POSTS = 5;
const TOP_HASHTAGS = 8;

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    @InjectRepository(FollowersHistory)
    private readonly followersHistoryRepository: Repository<FollowersHistory>,
    @InjectRepository(Demographics)
    private readonly demographicsRepository: Repository<Demographics>,
  ) {}

  /** Une section sans donnée vaut `null` ou une liste vide, jamais un exemple. */
  async getDashboard(userId: number, timeZone?: string) {
    const [user, posts, history, demographics] = await Promise.all([
      this.userRepository.findOneByOrFail({ id: userId }),
      this.postRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
      }),
      this.followersHistoryRepository.find({
        where: { userId },
        order: { timestamp: 'ASC' },
      }),
      this.demographicsRepository.findOne({
        where: { user: { id: userId } },
        order: { recordedAt: 'DESC' },
      }),
    ]);

    return {
      user: {
        username: user.username,
        instagramUsername: user.instagramUsername,
        bio: user.bio,
        followersCount: user.followersCount,
        postsCount: posts.length,
      },
      engagement: this.engagement(posts),
      followersHistory: history.map(({ timestamp, count }) => ({
        date: timestamp.toISOString(),
        count,
      })),
      growthPrediction: projectGrowth(history),
      demographics: demographics && {
        ageDistribution: demographics.ageDistribution,
        genderDistribution: demographics.genderDistribution,
        topCities: demographics.topCities.slice(0, 5),
        topCountries: demographics.topCountries.slice(0, 5),
      },
      hashtags: analyseHashtags(posts).slice(0, TOP_HASHTAGS),
      timing: analyseTiming(posts, timeZone),
      recentPosts: posts.slice(0, RECENT_POSTS).map((post) => ({
        id: post.id,
        type: post.type,
        caption: post.caption,
        thumbnail: post.thumbnailUrl || post.mediaUrl,
        permalink: post.permalink,
        likes: post.likes,
        comments: post.comments,
        engagementRate: post.engagementRate,
        postedAt: post.createdAt,
      })),
    };
  }

  private engagement(posts: Post[]) {
    if (posts.length === 0) return null;

    const total = (field: 'likes' | 'comments' | 'saves' | 'shares') =>
      posts.reduce((sum, post) => sum + post[field], 0);
    return {
      averageRate:
        posts.reduce((sum, post) => sum + post.engagementRate, 0) /
        posts.length,
      likes: total('likes'),
      comments: total('comments'),
      saves: total('saves'),
      shares: total('shares'),
    };
  }
}
