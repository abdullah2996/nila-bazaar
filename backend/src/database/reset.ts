import * as readline from 'node:readline/promises';
import { createDataSource } from './data-source';
import { databaseOptions } from './database.config';
import { explainConnectionError } from './explain-error';
import { seedDatabase } from './seed-data';

// npm run db:reset   -> deletes ALL tables and data in the database, then runs
//                       the migrations and adds the demo data again (a fresh start)
// npm run db:reset -- --yes   -> same, without asking
async function main() {
  const options: any = databaseOptions();
  const dbName = (options.database ?? 'DATABASE_URL');
  const dataSource = createDataSource();

  try {
    await dataSource.initialize();
  } catch (err) {
    console.error(
      '[FAILED] ' +
        explainConnectionError(err, { host: (options.host ?? 'DATABASE_URL'), port: (options.port ?? ''), user: (options.username ?? ''), name: dbName }),
    );
    process.exit(1);
  }

  try {
    if (!process.argv.includes('--yes')) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      const answer = await rl.question(
        `\nThis will DELETE ALL tables and data in the database "${dbName}" and build it again.\nType YES to continue: `,
      );
      rl.close();
      if (answer.trim() !== 'YES') {
        console.log('Cancelled. Nothing was changed.');
        return;
      }
    }

    await dataSource.dropDatabase(); // drops every table (including the migrations table)
    console.log('[OK] Old tables deleted');

    const ran = await dataSource.runMigrations({ transaction: 'each' });
    ran.forEach((m) => console.log(`[OK] Ran migration: ${m.name}`));

    await seedDatabase(dataSource);
    console.log('\n[DONE] The database is fresh. Start the server:  npm run start:dev');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err) => {
  console.error('[FAILED]', err.message ?? err);
  process.exit(1);
});
