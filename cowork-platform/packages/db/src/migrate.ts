import { resolve } from 'node:path';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Database } from './client';

// Funciona a partir de src/ e de dist/, pois a pasta migrations fica ao lado de ambos
export async function runMigrations(db: Database) {
  await migrate(db, { migrationsFolder: resolve(__dirname, '../migrations') });
}