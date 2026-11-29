import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/integration/**/*.int-spec.ts'],
    testTimeout: 120_000, // a primeira execução baixa a imagem do Postgres
    hookTimeout: 120_000,
    fileParallelism: false, // um arquivo por vez, para não subir vários containers ao mesmo tempo
  },
  resolve: {
    alias: {
      '@cowork/db': path.resolve(__dirname, '../../packages/db/src/index.ts'),
    },
  },
});