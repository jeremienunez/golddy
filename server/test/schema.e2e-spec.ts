import { join } from 'path';
import { DataSource } from 'typeorm';
import { databaseConnection } from '../src/config/database.config';

/**
 * Les migrations doivent suffire à créer, sur une base vide, le schéma exact
 * attendu par les entités : `synchronize` est désactivé dans l'application.
 * Le contrôle se fait dans une base jetable, créée puis supprimée ici.
 */
describe('Migrations (e2e)', () => {
  const connection = databaseConnection();
  const database = `${connection.database}_migrations_check`;
  const server = new DataSource(connection);
  const checked = new DataSource({
    ...connection,
    database,
    entities: [join(__dirname, '../src/**/*.entity.ts')],
    migrations: [join(__dirname, '../src/migrations/*.ts')],
  });

  beforeAll(async () => {
    await server.initialize();
    await server.query(`DROP DATABASE IF EXISTS "${database}"`);
    await server.query(`CREATE DATABASE "${database}"`);
    await checked.initialize();
  });

  afterAll(async () => {
    await checked.destroy();
    await server.query(`DROP DATABASE IF EXISTS "${database}"`);
    await server.destroy();
  });

  it('build the schema the entities expect, then undo it', async () => {
    await checked.runMigrations();

    const drift = await checked.driver.createSchemaBuilder().log();
    expect(drift.upQueries.map(({ query }) => query)).toEqual([]);

    for (let i = 0; i < checked.migrations.length; i++) {
      await checked.undoLastMigration();
    }
    const [{ count }] = await checked.query(
      `SELECT count(*)::int AS count FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name <> 'migrations'`,
    );
    expect(count).toBe(0);
  });
});
