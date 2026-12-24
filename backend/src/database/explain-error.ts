// Turns a PostgreSQL connection error into a message a student can act on.
export function explainConnectionError(err: any, db: { host: string; port: number; user: string; name: string }) {
  const code = err?.code ?? err?.errors?.[0]?.code;
  const lines: string[] = [];

  if (code === 'ECONNREFUSED') {
    lines.push(`Could not connect to PostgreSQL at ${db.host}:${db.port}.`);
    lines.push('  - Is PostgreSQL running? (Windows: Services -> postgresql-x64-xx -> Start)');
    lines.push('  - Is the port right? pgAdmin 4 shows it under Server -> Properties -> Connection (usually 5432).');
  } else if (code === '28P01') {
    lines.push(`Wrong password for the user "${db.user}".`);
    lines.push('  - Open the file .env and set DB_PASSWORD to the password you use to log in to the server in pgAdmin 4.');
  } else if (code === '3D000') {
    lines.push(`The database "${db.name}" does not exist yet.`);
    lines.push('  - In pgAdmin 4: Servers -> PostgreSQL -> right click "Databases" -> Create -> Database...');
    lines.push(`  - Type the name  ${db.name}  and press Save. Then run this command again.`);
    lines.push('  - Or use another name: change DB_NAME in .env.');
  } else if (code === 'ENOTFOUND') {
    lines.push(`The host "${db.host}" was not found. Check DB_HOST in .env (use localhost).`);
  } else if (code === '28000' || code === '42501') {
    lines.push(`The user "${db.user}" is not allowed to use this database. Check DB_USER in .env.`);
  } else {
    lines.push('Could not connect to the database.');
  }
  lines.push('');
  lines.push(`Details: ${err?.message || err?.errors?.[0]?.message || err}`);
  return lines.join('\n');
}

// Tables are already in the database, but TypeORM has no record that the migration ran.
// db:migrate would try to create them again and fail with "relation already exists".
export const TABLES_WITHOUT_RECORD_HELP = [
  'The tables already exist in this database, but there is no record that the migration was run,',
  'so  npm run db:migrate  cannot create them again.',
  'This happens after an interrupted run or when the "migrations" table was cleared.',
  '',
  'FIX: rebuild the database from scratch (this DELETES all tables and data in it):',
  '       npm run db:reset',
].join('\n');
