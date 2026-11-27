// Configuração do Prisma 7.
// Diz onde está o schema (na pasta database/ da raiz do repositório),
// onde ficam as migrações e qual é o endereço do banco (DATABASE_URL do .env).
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: '../database/schema.prisma',
  migrations: {
    path: '../database/migrations',
    seed: 'tsx scripts/seed.ts',
  },
  datasource: {
    // ?? '' deixa o "npm install" funcionar mesmo antes de criar o .env
    url: process.env.DATABASE_URL ?? '',
  },
});
