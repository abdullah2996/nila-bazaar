import { createDataSource } from './data-source';
import { databaseOptions } from './database.config';
import { explainConnectionError } from './explain-error';
import { seedDatabase } from './seed-data';

// npm run db:seed  ->  adds demo users, products and reviews
async function main() {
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
    if (await dataSource.showMigrations()) {
      console.error('[FAILED] The tables do not exist yet. Run  npm run db:migrate  first.');
      process.exit(1);
    }
    await seedDatabase(dataSource);
    console.log('\n[DONE] Demo data is ready. Start the server:  npm run start:dev');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err) => {
  console.error('[FAILED]', err.message ?? err);
  process.exit(1);
});
