<<<<<<< void-preact
import preact from '@preact/preset-vite';
import type { Plugin, PluginOption } from 'vite';
import { resolvePagesDir } from 'void/pages';
=======
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { createLazyRenderPlugin, resolvePagesDir } from 'void/pages';
>>>>>>> new upstream
import { islandsPlugin } from './plugin-islands.ts';
import { pagesPlugin } from './plugin-pages.ts';
import type { PrefetchConfig } from './plugin-pages.ts';

<<<<<<< void-preact
export type VoidPreactOptions = Readonly<{
  preact?: Parameters<typeof preact>[0];
  viewTransitions?: boolean;
  prefetch?: PrefetchConfig;
  scrollRestoration?: boolean;
  deployRecovery?: boolean;
=======
export type VoidReactOptions = Readonly<{
  react?: Parameters<typeof react>[0];
  viewTransitions?: boolean | undefined;
  prefetch?: PrefetchConfig | undefined;
  scrollRestoration?: boolean | undefined;
  deployRecovery?: boolean | undefined;
  /**
   * React's `progressiveChunkSize`: once the page passes this many bytes, finished
   * `<Suspense>` boundaries over 500 bytes stream after the shell instead of inline.
   * Defaults to `Infinity`, so only boundaries still waiting on data stream later.
   */
  progressiveChunkSize?: number | undefined;
>>>>>>> new upstream
}>;

/**
 * Void core and @void/md pick their adapter code from a fixed list of plugin names, and neither
 * lists Preact. Answering to the React name selects code that imports react and @void/react, and
 * both of those resolve to Preact here.
 */
function reactAdapterMarker(): Plugin {
  return {
    name: 'void-react:pages',
    config() {
      return { resolve: { alias: [{ find: /^@void\/react$/, replacement: 'void-preact' }] } };
    },
  };
}

export function voidPreact(options?: VoidPreactOptions): Array<PluginOption | Plugin> {
  const root = process.cwd();
  const pagesDir = resolvePagesDir(root);
  return [
    preact(options?.preact),
    // Spread so adapter options the pages plugin owns reach it without per-option glue.
    pagesPlugin(pagesDir, { ...options, root }),
    ...islandsPlugin(pagesDir, { root }),
<<<<<<< void-preact
    reactAdapterMarker(),
=======
    createLazyRenderPlugin({
      name: 'void:react:lazy-render',
      pagesDir,
      source: 'react',
      recordFrom: 'void-preact/pages-render',
    }),
    streamingServerRendererPlugin(),
>>>>>>> new upstream
  ];
}
