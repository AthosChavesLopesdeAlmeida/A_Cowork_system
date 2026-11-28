import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// O drizzle-kit não lê o .env sozinho. O cwd é packages/db quando roda via workspace.
config({ path: '../../.env' });

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './migrations',
  dbCredentials: { url: process.env.DATABASE_URL! },
});