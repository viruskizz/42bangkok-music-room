import { defineConfig } from 'vitest/config';

process.env.DB_DIALECT = 'better-sqlite3';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
