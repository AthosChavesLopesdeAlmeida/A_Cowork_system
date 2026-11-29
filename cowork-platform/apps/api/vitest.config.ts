import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/**/*.module.ts', 'src/**/*.spec.ts'],
      reportsDirectory: './coverage',
    },
  },
  resolve: {
    alias: {
      // Testa contra o código-fonte do pacote, sem precisar rebuildar o dist
      '@cowork/db': path.resolve(__dirname, '../../packages/db/src/index.ts'),
    },
  },
});