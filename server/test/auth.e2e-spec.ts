import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { User } from '../src/user/user.entity';

jest.setTimeout(20000);

describe('Accounts (e2e)', () => {
  let app: INestApplication;
  const suffix = Date.now().toString(36);
  const account = (name: string) => ({
    username: `${name}_${suffix}`,
    email: `${name}_${suffix}@example.com`,
    password: 'correct horse battery',
    socialNetwork: 'instagram',
  });
  const alice = account('alice');
  const bob = account('bob');

  const http = () => request(app.getHttpServer());
  const register = (body: object) => http().post('/users').send(body);
  const login = async ({ email, password }: typeof alice) => {
    const { body } = await http()
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return `Bearer ${body.access_token}`;
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = configureApp(module.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(User)
      .delete([{ email: alice.email }, { email: bob.email }] as never);
    await app.close();
  });

  it('registers without ever returning the password hash or 2FA secret', async () => {
    const { body } = await register(alice).expect(201);
    await register(bob).expect(201);

    expect(body.username).toBe(alice.username);
    expect(body).not.toHaveProperty('passwordHash');
    expect(body).not.toHaveProperty('twoFactorSecret');
  });

  it('rejects invalid or already used details', async () => {
    await register({ ...account('carol'), email: 'nope' }).expect(400);
    await register({ ...account('carol'), password: 'short' }).expect(400);
    await register({ ...account('carol'), email: alice.email }).expect(409);
    await register({ ...account('carol'), username: alice.username }).expect(
      409,
    );
  });

  it('signs in with the right password only', async () => {
    await http()
      .post('/auth/login')
      .send({ email: alice.email, password: 'not the password' })
      .expect(401);

    const token = await login(alice);
    const { body } = await http()
      .get('/auth/profile')
      .set('Authorization', token)
      .expect(200);
    expect(body.email).toBe(alice.email);
  });

  it('closes account data to visitors and to other accounts', async () => {
    const token = await login(alice);
    const { body: me } = await http()
      .get('/auth/profile')
      .set('Authorization', token);

    const paths = [
      `/users/${me.id}`,
      `/posts?userId=${me.id}`,
      `/posts/insights/${me.id}`,
      `/instagram/statistics/growth?userId=${me.id}`,
    ];
    const bobToken = await login(bob);
    for (const path of paths) {
      await http().get(path).expect(401);
      await http().get(path).set('Authorization', bobToken).expect(403);
    }
    await http().get(paths[0]).set('Authorization', token).expect(200);
    await http().get(paths[1]).set('Authorization', token).expect(200);
  });
});
