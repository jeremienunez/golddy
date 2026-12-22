import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { GetUser } from '@/auth/get-user.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { AuthenticatedUser } from '@/auth/guards/jwt.strategy';
import { OwnAccountGuard } from '@/auth/guards/own-account.guard';
import { PostsService } from '@/posts/posts.service';
import { Post as PostEntity } from '@/posts/post.entity';
import { PostAnalytics, PostInsights } from '@/posts/types/post.types';

@Controller('posts')
@UseGuards(JwtAuthGuard, OwnAccountGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  async getPosts(
    @Query('userId') userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number
  ): Promise<{ data: PostEntity[]; total: number }> {
    return this.postsService.findByUserId(parseInt(userId, 10), { page, limit });
  }

  @Get('user/:userId')
  async getUserPosts(
    @Param('userId') userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number
  ): Promise<{ data: PostEntity[]; total: number }> {
    return this.postsService.findByUserId(parseInt(userId, 10), { page, limit });
  }

  @Get('analytics/:id')
  async getPostAnalytics(@Param('id') id: string, @GetUser() user: AuthenticatedUser): Promise<PostAnalytics> {
    return this.postsService.getAnalytics(parseInt(id, 10), user.id);
  }

  @Get('insights/:userId')
  async getPostInsights(@Param('userId') userId: string): Promise<PostInsights> {
    return this.postsService.getInsights(parseInt(userId, 10));
  }

  @Get(':id')
  async getPost(@Param('id') id: string, @GetUser() user: AuthenticatedUser): Promise<PostEntity> {
    return this.postsService.findOne(parseInt(id, 10), user.id);
  }
} 