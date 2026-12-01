import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma needs a datasource URL while generating/building the client, but those
// steps do not connect to the database. Never let a missing build secret prevent
// compilation; the API itself rejects a missing DATABASE_URL at startup.
const datasourceUrl = process.env.DATABASE_URL
  ?? 'postgresql://build:build@db-not-configured.invalid:5432/build?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: datasourceUrl },
});
