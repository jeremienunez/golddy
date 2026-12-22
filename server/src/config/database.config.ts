import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

type Env = Record<string, string | undefined>;

/**
 * Options de connexion partagées par l'application et la CLI TypeORM.
 * Le TLS est désactivé par défaut (PostgreSQL local) ; `DB_SSL=true` l'active
 * et le certificat est vérifié, sauf si `DB_SSL_REJECT_UNAUTHORIZED=false`.
 */
export function databaseConnection(env: Env = process.env) {
  return {
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: parseInt(env.DB_PORT ?? '5432', 10),
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,
    synchronize: false,
    ssl:
      env.DB_SSL === 'true'
        ? { rejectUnauthorized: env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
        : false,
  } satisfies PostgresConnectionOptions;
}
