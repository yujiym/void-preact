import { join } from 'node:path';
import react from '@preact/preset-vite';
import { definePagesCspContract } from '../../../../test/pages-csp-contract.ts';
import { pagesPlugin } from '../../src/plugin-pages.ts';

definePagesCspContract({
  packageDir: join(import.meta.dirname, '../..'),
  extension: 'tsx',
  pagesPlugin,
  vitePlugins: () => [react()],
  page: `import { Suspense, use } from 'react';
function Later({ later }: { later: Promise<string> }) {
  return <p>{use(later)}</p>;
}
export default function Home({ title, later }: { title: string; later: Promise<string> }) {
  return (
    <main>
      <h1>{title}</h1>
      <Suspense fallback={<p>Loading</p>}>
        <Later later={later} />
      </Suspense>
    </main>
  );
}
`,
});
