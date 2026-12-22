import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { databaseConnection } from './database.config';

config();

export default new DataSource({
  ...databaseConnection(),
  entities: ['dist/**/*.entity{.ts,.js}'],
  migrations: ['dist/migrations/*{.ts,.js}'],
});
