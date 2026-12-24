import 'reflect-metadata';
import 'dotenv/config'; // loads .env (database, JWT secrets, demo passwords)
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app); // CORS + global ValidationPipe

  // stop early with a clear message if the tables were not created yet
  const dataSource = app.get(DataSource);
  if (await dataSource.showMigrations()) {
    await app.close();
    throw new Error('The database tables are missing or out of date. Run:  npm run db:migrate  and  npm run db:seed');
  }
  const [{ count }] = await dataSource.query('SELECT COUNT(*)::int AS count FROM users');
  if (count === 0) {
    new Logger('Database').warn('The tables are empty. Run  npm run db:seed  to add the demo data.');
  }

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Nila Bazaar API running on http://localhost:${port}`);
}
bootstrap();
