import 'dotenv/config';
import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { allEntities } from '../entities';

// One place for the PostgreSQL connection. The values come from .env.
// The app, db:check, db:migrate and db:seed all use this same function.
export function databaseOptions(): DataSourceOptions {
  // Cloud hosts (Render, Neon...) give ONE connection string. If DATABASE_URL is set it is used,
  // otherwise the separate DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME values are used.
  const connection = process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_NAME ?? 'nila_bazaar',
      };

  return {
    type: 'postgres',
    ...connection,
    // DB_SSL=true is needed when the database is on the internet (cloud databases require SSL)
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    entities: allEntities,
    migrations: [join(__dirname, 'migrations', '*.js')],
    synchronize: false, // tables are created by migrations (npm run db:migrate), not automatically
  };
}
