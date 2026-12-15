import { voidPreact } from 'void-preact/plugin';
import { defineConfig } from 'vite-plus';
import { voidPlugin } from 'void';

// Stands in for a data integration that provides its client to page prefetches.
const playgroundData = {
  name: 'playground-data',
  api: { voidPrefetchContext: './src/data-context.ts' },
};

export default defineConfig({
  plugins: [
    voidPlugin(),
    voidPreact({ prefetch: { context: './src/prefetch-context.ts' } }),
    playgroundData,
  ],
  optimizeDeps: { include: ['valibot'] },
});
