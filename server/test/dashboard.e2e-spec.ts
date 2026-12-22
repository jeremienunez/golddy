import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import * as fixture from './fixtures/instagram-export.json';

jest.setTimeout(20000);

describe('Import and dashboard (e2e)', () => {
  let app: INestApplication;
  const suffix = Date.now().toString(36);
  const tokens: Record<string, string> = {};
  const userIds: number[] = [];

  // Identifiants propres à cette exécution : `external_id` est unique en base
  const instagramExport = (
    changes: { followers?: number; id?: string } = {},
  ) => ({
    ...fixture,
    profile: {
      ...fixture.profile,
      id: changes.id ?? `profile_${suffix}`,
      followers_count: changes.followers ?? 2000,
    },
    media: {
      data: fixture.media.data.map((item) => ({
        ...item,
        id: `${item.id}_${suffix}`,
      })),
    },
  });

  const call = (name: string, method: 'get' | 'post', path: string) =>
    request(app.getHttpServer())
      [method](path)
      .set('Authorization', `Bearer ${tokens[name]}`);
  const importFile = (name: string, body: object) =>
    call(name, 'post', '/dashboard/import').send(body);

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = configureApp(module.createNestApplication());
    await app.init();

    for (const name of ['alice', 'bob']) {
      const email = `${name}_import_${suffix}@example.com`;
      const password = 'correct horse battery';
      const { body: user } = await request(app.getHttpServer())
        .post('/users')
        .send({
          username: `${name}_import_${suffix}`,
          email,
          password,
          socialNetwork: 'instagram',
        });
      const { body } = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password });
      userIds.push(user.id);
      tokens[name] = body.access_token;
    }
  });

  afterAll(async () => {
    const dataSource = app.get(DataSource);
    await dataSource.query(
      'DELETE FROM post_hashtags WHERE "postId" IN (SELECT id FROM posts WHERE user_id = ANY($1))',
      [userIds],
    );
    for (const table of ['posts', 'followers_history']) {
      await dataSource.query(`DELETE FROM ${table} WHERE user_id = ANY($1)`, [
        userIds,
      ]);
    }
    await dataSource.query('DELETE FROM users WHERE id = ANY($1)', [userIds]);
    await app.close();
  });

  it('shows empty sections, not samples, before the first import', async () => {
    const { body } = await call('alice', 'get', '/dashboard').expect(200);
    expect(body).toMatchObject({
      engagement: null,
      followersHistory: [],
      growthPrediction: null,
      demographics: null,
      recentPosts: [],
    });
  });

  it('imports a file and shows its figures', async () => {
    await importFile('alice', instagramExport())
      .expect(200)
      .expect({ created: 6, updated: 0 });

    const { body } = await call('alice', 'get', '/dashboard').expect(200);
    expect(body.user).toMatchObject({
      instagramUsername: 'compte_exemple',
      followersCount: 2000,
      postsCount: 6,
    });
    // 1034 interactions sur 6 publications et 2000 abonnés
    expect(body.engagement).toMatchObject({
      likes: 880,
      comments: 154,
      saves: 194,
      shares: 95,
    });
    expect(body.engagement.averageRate).toBeCloseTo((1034 / 6 / 2000) * 100);
    expect(body.demographics.genderDistribution).toEqual({
      female: 60,
      male: 35,
      other: 5,
    });
    expect(body.demographics.ageDistribution['55+']).toBe(5);
    expect(body.demographics.topCities[0]).toMatchObject({
      city: 'Lyon',
      percentage: 70,
    });
    expect(body.recentPosts).toHaveLength(5);
    expect(body.recentPosts[0].caption).toBe('Bilan du mois #lyon');
  });

  it('updates the same posts and the reading of the day on a new import', async () => {
    await importFile('alice', instagramExport({ followers: 2500 }))
      .expect(200)
      .expect({ created: 0, updated: 6 });

    const { body } = await call('alice', 'get', '/dashboard');
    expect(body.user.postsCount).toBe(6);
    expect(body.followersHistory.map(({ count }) => count)).toEqual([2500]);
  });

  it('refuses invalid files, another profile and posts of someone else', async () => {
    await importFile('alice', { profile: {} }).expect(400);
    await importFile('alice', instagramExport({ id: 'other' })).expect(409);
    await importFile('bob', instagramExport()).expect(409);

    // Le refus n'a rien laissé derrière lui
    const { body } = await call('bob', 'get', '/dashboard');
    expect(body.user.instagramUsername).toBeNull();
    expect(body.user.postsCount).toBe(0);
  });

  it('requires an account', async () => {
    await request(app.getHttpServer()).get('/dashboard').expect(401);
  });
});
