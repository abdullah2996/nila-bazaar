import 'dotenv/config';
import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { allEntities } from '../entities';

// Cloud hosts such as Neon give a connection string that ends with  ?sslmode=require&channel_binding=require
// The pg library would treat those options as "check the certificate strictly" and ignore our SSL setting,
// so we take them out of the URL and decide about SSL ourselves (the string can be pasted exactly as given).
function readDatabaseUrl(raw: string) {
  const url = new URL(raw);
  const sslMode = url.searchParams.get('sslmode');
  url.searchParams.delete('sslmode');
  url.searchParams.delete('channel_binding');
  return {
    url: url.toString(),
    wantsSsl: !!sslMode && sslMode !== 'disable',
  };
}

// One place for the PostgreSQL connection. The values come from .env.
// The app, db:check, db:migrate and db:seed all use this same function.
export function databaseOptions(): DataSourceOptions {
  // Cloud hosts give ONE connection string. If DATABASE_URL is set it is used,
  // otherwise the separate DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME values are used.
  const fromUrl = process.env.DATABASE_URL ? readDatabaseUrl(process.env.DATABASE_URL) : null;
  const connection = fromUrl
    ? { url: fromUrl.url }
    : {
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_NAME ?? 'nila_bazaar',
      };

  // SSL is needed when the database is on the internet (cloud databases require it).
  // It is switched on by DB_SSL=true or by sslmode=require in the DATABASE_URL.
  const useSsl = process.env.DB_SSL === 'true' || !!fromUrl?.wantsSsl;

  return {
    type: 'postgres',
    ...connection,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    entities: allEntities,
    migrations: [join(__dirname, 'migrations', '*.js')],
    synchronize: false, // tables are created by migrations (npm run db:migrate), not automatically
  };
}
