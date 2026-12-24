import { createDataSource } from './data-source';
import { databaseOptions } from './database.config';
import { explainConnectionError, TABLES_WITHOUT_RECORD_HELP } from './explain-error';

// npm run db:migrate  -> creates / updates the tables
// npm run db:revert   -> undoes the last migration (drops the tables of the first migration)
async function main() {
  const revert = process.argv[2] === 'revert';
  const options: any = databaseOptions();
  const dataSource = createDataSource();

  try {
    await dataSource.initialize();
  } catch (err) {
    console.error(
      '[FAILED] ' +
        explainConnectionError(err, { host: (options.host ?? 'DATABASE_URL'), port: (options.port ?? ''), user: (options.username ?? ''), name: (options.database ?? 'DATABASE_URL') }),
    );
    process.exit(1);
  }

  try {
    if (revert) {
      await dataSource.undoLastMigration({ transaction: 'each' });
      console.log('[OK] Last migration reverted.');
      return;
    }
    const ran = await dataSource.runMigrations({ transaction: 'each' });
    if (ran.length === 0) {
      console.log('[OK] Nothing to do. The tables are already up to date.');
    } else {
      ran.forEach((m) => console.log(`[OK] Ran migration: ${m.name}`));
      console.log('\n[NEXT] Add the demo data:  npm run db:seed');
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err) => {
  // 42P07 = "relation already exists"
  if (err?.code === '42P07' || /already exists/.test(String(err?.message))) {
    console.error('[FAILED] ' + err.message + '\n\n' + TABLES_WITHOUT_RECORD_HELP);
  } else {
    console.error('[FAILED]', err.message ?? err);
  }
  process.exit(1);
});
