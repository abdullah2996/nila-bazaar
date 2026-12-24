import { createDataSource } from './data-source';
import { databaseOptions } from './database.config';
import { explainConnectionError, TABLES_WITHOUT_RECORD_HELP } from './explain-error';

// npm run db:check  ->  tells you if the database is ready
async function main() {
  const options: any = databaseOptions();
  const db = { host: (options.host ?? 'DATABASE_URL'), port: (options.port ?? ''), user: (options.username ?? ''), name: (options.database ?? 'DATABASE_URL') };

  console.log(`Checking PostgreSQL: ${db.user}@${db.host}:${db.port}/${db.name}`);
  if (!options.password && !options.url) {
    console.log('Note: DB_PASSWORD is empty. Run  npm run setup:env  and then set DB_PASSWORD in .env.');
  }

  const dataSource = createDataSource();
  try {
    await dataSource.initialize();
  } catch (err) {
    console.error('\n[FAILED] ' + explainConnectionError(err, db));
    process.exit(1);
  }

  try {
    const [{ version }] = await dataSource.query('SELECT version()');
    console.log(`[OK] Connected. ${String(version).split(',')[0]}`);

    const tables: { table_name: string }[] = await dataSource.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    );
    const names = tables.map((t) => t.table_name);
    console.log(`[OK] Tables in the database: ${names.length ? names.join(', ') : '(none yet)'}`);

    const pending = await dataSource.showMigrations();
    if (pending) {
      const appTables = names.filter((n) => n !== 'migrations');
      if (appTables.length > 0) {
        console.log('\n[PROBLEM] ' + TABLES_WITHOUT_RECORD_HELP);
      } else {
        console.log('\n[NEXT] The tables are missing. Run:  npm run db:migrate');
      }
      return;
    }
    console.log('[OK] Migrations are up to date.');

    const [{ count }] = await dataSource.query('SELECT COUNT(*)::int AS count FROM users');
    if (count === 0) {
      console.log('\n[NEXT] The tables are empty. Run:  npm run db:seed');
    } else {
      const [{ p }] = await dataSource.query('SELECT COUNT(*)::int AS p FROM products');
      console.log(`[OK] Data found: ${count} users, ${p} products.`);
      console.log('\n[READY] You can start the server:  npm run start:dev');
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
