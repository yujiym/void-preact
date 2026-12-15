/**
 * Every recorded difference from upstream `packages/react`. `pnpm check:port` (CI) rejects any drift
 * between this file, `upstream/` and the generated files; `pnpm port generate` rewrites them.
 */
export interface PortConfig {
  repo: string;
  /** Paths copied verbatim into `upstream/` at the pinned tag. `upstream/` is never edited by hand. */
  snapshot: string[];
  /** Renames applied in order to every generated file. */
  rewrites: [string | RegExp, string][];
  /** Upstream path prefix -> generated path prefix. Generated output is never edited by hand; `check` compares it byte for byte. */
  generate: [string, string][];
  /** Hand-owned paths inside generated roots. Neither generation nor stale-file cleanup writes there; git-ignored files are also kept. */
  preserved: string[];
  /** Applied to `mechanical` source before comparing it with upstream. */
  sourceRewrites: [string | RegExp, string][];
  /** Source files that must equal upstream after `sourceRewrites`. `check` fails on drift. */
  mechanical: string[];
  /** Hand-written source files. `sync` three-way merges upstream changes; a conflict makes the sync PR a draft. */
  ported: string[];
  /** React-only upstream source with no Preact counterpart. `check` fails if upstream removes the file. */
  unported: { file: string; reason: string }[];
  /** Generated paths this repo replaces from `tools/port/overlay` or removes. `check` fails if one exists. */
  dropped: string[];
  /** Edits to a generated file that keep an upstream assertion meaningful under Preact. Generation fails if `from` is gone upstream. */
  testRewrites: { file: string; from: string; to: string; reason: string }[];
  /** Upstream tests this adapter skips. Generation fails if the exact `title` is gone upstream. */
  divergences: { file: string; title: string; reason: string }[];
}

const config: PortConfig = {
  repo: 'https://github.com/voidzero-dev/void.git',

  snapshot: [
    'LICENSE',
    '.node-version',
    'packages/react',
    'packages/void/src/pages/action-key.ts',
    'packages/void/test/fixtures/csp-page-app.ts',
    'playground/react-pages',
    'test/browser-helpers.ts',
    'test/fixture-dir.ts',
    'test/integration-helpers.ts',
    'test/island-css-build.ts',
    'test/island-page-browser.ts',
    'test/islands-plugin-contract.ts',
    'test/pages-browser.ts',
    'test/pages-client-contract.ts',
    'test/pages-csp-contract.ts',
    'test/pages-island-contract.ts',
    'test/pages-plugin-contract.ts',
    'test/pages-router-page-contract.ts',
    'test/private-pages-build.ts',
    'test/server-supervisor.ts',
  ],

  rewrites: [
    ['@void/react', 'void-preact'],
    ['voidReact', 'voidPreact'],
    ['renderReactPage', 'renderPreactPage'],
    ['startReactPages', 'startPreactPages'],
    ['void-react:', 'void-preact:'],
    ['react-pages', 'preact-pages'],
    ['packages/react', 'packages/preact'],
  ],

  generate: [
    ['test/', 'test/'],
    ['packages/react/test/', 'packages/preact/test/'],
    ['packages/void/test/fixtures/', 'packages/preact/test/void/'],
    ['playground/react-pages/', 'playground/preact-pages/'],
  ],

  preserved: ['test/preact/', 'test/comparison/', 'test/fixtures/', 'packages/preact/test/preact/'],

  sourceRewrites: [
    [/from 'react'/g, "from 'preact/hooks'"],
    // preact/hooks has no useSyncExternalStore. Compat's honors getServerSnapshot while hydrating.
    [
      "import { useContext, useSyncExternalStore } from 'preact/hooks';",
      "import { useContext, useSyncExternalStore } from 'preact/compat';",
    ],
  ],
  mechanical: [
    'runtime/action.ts',
    'runtime/deferred-shell.ts',
    'runtime/page-streams.ts',
    'runtime/use-head.ts',
    'runtime/use-island-form.ts',
    'runtime/use-navigation.ts',
    'runtime/use-page-query.ts',
    'runtime/use-params.ts',
    'runtime/use-router.ts',
    'runtime/use-shared.ts',
  ],
  ported: [
    'index.ts',
    'plugin.ts',
    'plugin-islands.ts',
    'plugin-pages.ts',
    'runtime/context.ts',
    'runtime/form.tsx',
    'runtime/index.ts',
    'runtime/link.tsx',
    'runtime/PageErrorBoundary.tsx',
    'runtime/pages-client.ts',
    'runtime/pages-server.ts',
    'runtime/use-form.ts',
  ],
  unported: [
    {
      file: 'plugin-ssr-renderer.ts',
      reason: "Swaps react-dom/server for its streaming edge build in Worker builds. Pages render with preact-render-to-string, which has no legacy renderer to drop.",
    },
  ],

  // Tests React's progressiveChunkSize. preact-render-to-string never moves finished boundaries out of the shell.
  dropped: ['packages/preact/test/integration/progressive-chunk-size.test.ts'],

  testRewrites: [
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "createElement(IslandApp)",
      to: "createElement(IslandApp, null)",
      reason: "Preact types require an explicit props argument for createElement.",
    },
    {
      file: "packages/preact/test/integration/md-layout-frontmatter.test.ts",
      from: "'../../../void/src/pages/serialize.ts'",
      to: "'void/pages-server'",
      reason: "This repo uses the published void package; upstream's monorepo source is outside it.",
    },
    {
      file: "packages/preact/test/integration/preact-pages-client.test.ts",
      from: "'../../../void/src/pages/serialize.ts'",
      to: "'void/pages-server'",
      reason: "This repo uses the published void package; upstream's monorepo source is outside it.",
    },
    {
      file: "packages/preact/test/integration/preact-pages-client.test.ts",
      from: "import { PAGES_PROTOCOL_VERSION } from '../../../edge/src/pages-protocol.ts';",
      to: "const PAGES_PROTOCOL_VERSION = '2';",
      reason: "PAGES_PROTOCOL_VERSION is only exported by the transitive @void/edge. A protocol bump fails these tests, which is the signal to update this value.",
    },
    {
      file: "packages/preact/test/integration/preact-pages-navigation-fallback.test.ts",
      from: "import { PAGES_PROTOCOL_VERSION } from '../../../edge/src/pages-protocol.ts';",
      to: "const PAGES_PROTOCOL_VERSION = '2';",
      reason: "PAGES_PROTOCOL_VERSION is only exported by the transitive @void/edge. A protocol bump fails these tests, which is the signal to update this value.",
    },
    {
      file: "test/pages-client-contract.ts",
      from: "'../packages/void/src/pages/serialize.ts'",
      to: "'../packages/preact/node_modules/void/dist/pages/serialize.mjs'",
      reason: "This repo uses the published void package; upstream's monorepo source is outside it.",
    },
    {
      file: "test/pages-client-contract.ts",
      from: "import { PAGES_PROTOCOL_VERSION } from '../packages/edge/src/pages-protocol.ts';",
      to: "const PAGES_PROTOCOL_VERSION = '2';",
      reason: "PAGES_PROTOCOL_VERSION is only exported by the transitive @void/edge. A protocol bump fails these tests, which is the signal to update this value.",
    },
    {
      file: "packages/preact/test/unit/plugin-pages.test.ts",
      from: "it('serves the workspace-linked void as source instead of pre-bundling it', async () => {\n    // This repository links void from packages/void, so a pre-bundled copy would\n    // outlive the next void build.\n",
      to: "it('pre-bundles void when it is installed from node_modules', async () => {\n",
      reason: "This repo installs void from npm, so the installed branch is the one it can exercise.",
    },
    {
      file: "packages/preact/test/unit/plugin-pages.test.ts",
      from: "expect(config.optimizeDeps.include).not.toContain('void/pages-client');\n    expect(config.optimizeDeps.include).not.toContain('void/pages-prefetch');\n    expect(config.environments.void_worker.optimizeDeps.include).not.toContain('void/live/client');",
      to: "expect(config.optimizeDeps.include).toContain('void/pages-client');\n    expect(config.optimizeDeps.include).toContain('void/pages-prefetch');\n    expect(config.environments.void_worker.optimizeDeps.include).toContain('void/live/client');",
      reason: "This repo installs void from npm, so the installed branch is the one it can exercise.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "createElement(App)",
      to: "createElement(App, null)",
      reason: "Preact types require an explicit props argument for createElement.",
    },
    {
      file: "test/island-page-browser.ts",
      from: "alias?: Record<string, string>",
      to: "alias?: import('vite').AliasOptions",
      reason: "The Preact Markdown fixture resolves both the public runtime and island bootstrap with regex aliases.",
    },
    {
      file: "packages/preact/test/integration/md-layout-frontmatter.test.ts",
      from: "/// <reference path=\"../../../md/src/env.d.ts\" />",
      to: "",
      reason: "The published Markdown plugin provides its declarations; its source is outside this repository.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "        { onCaughtError },\n",
      to: "",
      reason: "Preact has no onCaughtError root callback.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "      const onCaughtError = vi.fn();\n",
      to: "",
      reason: "Preact has no onCaughtError root callback.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "createRoot(container, options)",
      to: "createRoot(container)",
      reason: "Preact createRoot accepts only the container.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: ", options?: RootOptions",
      to: "",
      reason: "Preact has no React root options.",
    },
    {
      file: "packages/preact/test/unit/use-form.test.ts",
      from: "import type { Root, RootOptions } from 'react-dom/client';",
      to: "import type { Root } from 'react-dom/client';",
      reason: "Preact has no React root options; the boundary behavior remains tested.",
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      from: "it.for(['transition', 'form-action', 'action-state', 'plain'] as const)",
      to: "it.for(['form-action', 'plain'] as const)",
      reason: 'Preact transitions have no pending state, and useActionState is unavailable. The overlay covers the remaining cases.',
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      from: "const cases = ['transition', 'form-action', 'action-state', 'plain', 'use-form'] as const;",
      to: "const cases = ['form-action', 'plain', 'use-form'] as const;",
      reason: 'Preact transitions have no pending state, and useActionState is unavailable. The overlay covers the remaining cases.',
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      from: "it.for(['action', 'visit', 'refresh'] as const)(\n      '%s preserves optimistic",
      to: "it.skip.for(['action', 'visit', 'refresh'] as const)(\n      '%s preserves optimistic",
      reason: 'Asserts useOptimistic and a held old page during a transition. Preact has neither.',
    },
    {
      file: 'packages/preact/test/integration/md-layout-frontmatter.test.ts',
      from: "{ name: 'void-preact:pages' }",
      to: "{ name: 'void-react:pages' }",
      reason: 'The test stands in for the adapter plugin. @void/md only recognizes the React name.',
    },
    {
      file: 'packages/preact/test/integration/md-layout-frontmatter.test.ts',
      from: "{ 'void-preact': join(import.meta.dirname, '../../src/runtime/index.ts') }",
      to: "[{ find: /^void-preact\\/islands-client$/, replacement: join(import.meta.dirname, '../../src/runtime/islands-client.ts') }, { find: /^(void-preact|@void\\/react)$/, replacement: join(import.meta.dirname, '../../src/runtime/index.ts') }]",
      reason: 'This test imports adapter source. The island bootstrap must also resolve to source so Markdown and islands share their frontmatter context.',
    },
    {
      file: 'test/island-css-build.ts',
      from: "'../packages/md/dist/plugin.mjs'",
      to: "'./fixtures/md-host/node_modules/@void/md/dist/plugin.mjs'",
      reason: 'This repo uses the published @void/md.',
    },
    {
      file: 'packages/preact/test/integration/md-layout-frontmatter.test.ts',
      from: "'../../../md/src/plugin.ts'",
      to: "'../../../../test/fixtures/md-host/node_modules/@void/md/dist/plugin.mjs'",
      reason: 'This repo uses the published @void/md.',
    },
    {
      file: 'packages/preact/test/unit/use-form.test.ts',
      from: 'expect(onCaughtError).toHaveBeenCalledWith(failure, expect.anything());',
      to: '',
      reason: 'onCaughtError is a React root option. The test still asserts the boundary renders.',
    },
    {
      file: 'packages/preact/test/unit/use-form.test.ts',
      from: '      expect(onCaughtError).not.toHaveBeenCalled();\n',
      to: '',
      reason: 'onCaughtError is a React root option. The test still asserts the form, not the boundary, renders.',
    },
    {
      file: 'packages/preact/test/integration/preact-pages-navigation-fallback.test.ts',
      from: "it.each([\n  { method: 'POST', fallback: true },",
      to: "it.skip.each([\n  { method: 'POST', fallback: true },",
      reason: 'Skips the it.each table that divergences cannot name. It holds navigation loading inside an async React.startTransition; preact/compat runs startTransition synchronously, so Preact has no pending action to wait for.',
    },
    {
      file: 'playground/preact-pages/pages/users/index.tsx',
      from: "from 'react-dom'",
      to: "from 'void-preact'",
      reason: 'preact/compat has no useFormStatus. void-preact provides it.',
    },
    {
      file: 'playground/preact-pages/pages/action-error.tsx',
      from: "from 'react-dom'",
      to: "from 'void-preact'",
      reason: 'preact/compat has no useFormStatus. void-preact provides it.',
    },
    {
      file: 'packages/preact/test/unit/link.test.ts',
      from: 'data-void-active=""',
      to: 'data-void-active',
      reason: 'preact-render-to-string writes an empty attribute as a bare name. The DOM is the same.',
    },
    {
      file: 'packages/preact/test/unit/link.test.ts',
      from: 'data-void-pending=""',
      to: 'data-void-pending',
      reason: 'preact-render-to-string writes an empty attribute as a bare name. The DOM is the same.',
    },
    {
      file: 'packages/preact/test/unit/plugin-pages.test.ts',
      from: 'definePagesPluginTests(pagesPlugin, TMP, { reactRefresh: true });',
      to: 'definePagesPluginTests(pagesPlugin, TMP);',
      reason: 'Prefresh needs no React Refresh preamble in the dev renderer.',
    },
    {
      file: 'packages/preact/test/unit/link.test.ts',
      from: 'createElement(Item),',
      to: 'createElement(Item, null),',
      reason: 'Preact types require an explicit props argument for createElement.',
    },
    {
      file: 'packages/preact/test/unit/link-status.test.ts',
      from: 'createElement(Item)',
      to: 'createElement(Item, null)',
      reason: 'Preact types require an explicit props argument for createElement.',
    },
    {
      file: 'packages/preact/test/unit/link-status.test.ts',
      from: 'createElement(PendingProbe)',
      to: 'createElement(PendingProbe, null)',
      reason: 'Preact types require an explicit props argument for createElement.',
    },
    {
      file: 'packages/preact/test/unit/link-status.test.ts',
      from: '        { onRecoverableError: (error) => recoverableErrors.push(error) },\n',
      to: '',
      reason: "Preact's hydrateRoot takes no options and reports no recoverable errors. The pending attribute and console assertions still apply.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: 'function Page(): ReturnType<typeof createElement> {',
      to: 'function Page(): VNode {',
      reason: "ReturnType of Preact's overloaded createElement is an element-specific VNode that a page component cannot return.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "import { createElement, Suspense, use } from 'react';",
      to: "import type { VNode } from 'preact';\nimport { createElement, Suspense, use } from 'react';",
      reason: 'Imports the VNode type the rewritten page component returns.',
    },
    {
      file: 'test/pages-router-page-contract.ts',
      from: "import { renderVoidConfig } from '../packages/void/src/config-write.ts';\nimport { readConfig } from '../packages/void/src/config.ts';",
      to: "import { readConfig, renderVoidConfig } from '../packages/preact/test/preact/void-config.ts';",
      reason: "The published void package does not export these config helpers.",
    },
    {
      file: 'packages/preact/test/integration/preact-pages-match.test.ts',
      from: "import { renderVoidConfig } from '../../../void/src/config-write.ts';\nimport { readConfig } from '../../../void/src/config.ts';",
      to: "import { readConfig, renderVoidConfig } from '../preact/void-config.ts';",
      reason: "The published void package does not export these config helpers.",
    },
    {
      file: 'packages/preact/test/unit/page-action-result.test.ts',
      from: "'../../../void/src/pages/action-key.ts'",
      to: "'../../../../upstream/packages/void/src/pages/action-key.ts'",
      reason: "The published void package does not export this helper. It has no imports, so the test loads the upstream snapshot.",
    },
    {
      file: 'test/pages-csp-contract.ts',
      from: "'../packages/void/test/fixtures/csp-page-app.ts'",
      to: "'../packages/preact/test/void/csp-page-app.ts'",
      reason: "The fixture is generated into the adapter package, where void and hono resolve.",
    },
    {
      file: 'packages/preact/test/void/csp-page-app.ts',
      from: "import { PAGES_PROTOCOL_VERSION } from '@void/edge';\n",
      to: "",
      reason: "PAGES_PROTOCOL_VERSION is only exported by the transitive @void/edge.",
    },
    {
      file: 'packages/preact/test/void/csp-page-app.ts',
      from: "import { defer } from '../../src/pages/defer.ts';\nimport { defineMiddleware } from '../../src/runtime/handler/index.ts';\nimport { createClientAssetTags } from '../../src/runtime/routing/assets.ts';\nimport { createRoutingRuntime } from '../../src/runtime/routing/index.ts';\nimport type { RoutingRuntime } from '../../src/runtime/routing/index.ts';\nimport { createPageGetHandler } from '../../src/runtime/routing/pages.ts';\nimport type { PageRouteOptions } from '../../src/runtime/routing/pages.ts';\n",
      to: "import { defer, defineMiddleware } from 'void';\nimport { createClientAssetTags, createPageGetHandler, createRoutingRuntime } from '../../node_modules/void/dist/runtime/routing/index.mjs';\n\ntype PageRouteOptions = Parameters<typeof createPageGetHandler>[0];\ntype RoutingRuntime = ReturnType<typeof createRoutingRuntime>;\nconst PAGES_PROTOCOL_VERSION = '2';\n",
      reason: "This repo uses the published void package; upstream's monorepo source is outside it. The routing runtime is not a public entry, so it is imported by path.",
    },
    {
      file: 'packages/preact/test/integration/pages-csp-nonce.test.ts',
      from: "  // The deferred prop suspends, so React streams the boundary's client render script.\n",
      to: "",
      reason: "Preact's deferred shell is cut before its stream script, so no framework script is emitted here. test/preact/pages-server.test.ts covers that script's nonce.",
    },
    {
      file: 'packages/preact/test/integration/pages-csp-nonce.test.ts',
      from: "  frameworkScript: '$RX(',\n",
      to: "",
      reason: "Preact's deferred shell is cut before its stream script, so no framework script is emitted here. test/preact/pages-server.test.ts covers that script's nonce.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "  Page: (props: P) => ReturnType<typeof createElement>,",
      to: "  Page: (props: P) => VNode<any>,",
      reason: "A page component may return a VNode of any element.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "function Late(): ReturnType<typeof createElement> {",
      to: "function Late(): VNode {",
      reason: "ReturnType of Preact's overloaded createElement is an element-specific VNode that a component cannot return.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "createElement(Late),",
      to: "createElement(Late, null),",
      reason: "Preact types require an explicit props argument for createElement.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "<!--$--><p>${content}</p><!--/$-->",
      to: "<main><p>${content}</p>",
      reason: "React writes `$` markers, `<template>` placeholders and `$RC`. preact-render-to-string writes finished boundaries without markers and streams pending ones as `$s` ranges and `<preact-island>`.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "expect(html).not.toContain('$RC');",
      to: "expect(html).not.toContain('<preact-island');",
      reason: "React writes `$` markers, `<template>` placeholders and `$RC`. preact-render-to-string writes finished boundaries without markers and streams pending ones as `$s` ranges and `<preact-island>`.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "expect(html).toContain('<!--$?--><template id=\"B:0\"></template><p>Loading</p>');",
      to: "expect(html).toMatch(/<!--\\$s:\\d+--><p>Loading<\\/p>/);",
      reason: "React writes `$` markers, `<template>` placeholders and `$RC`. preact-render-to-string writes finished boundaries without markers and streams pending ones as `$s` ranges and `<preact-island>`.",
    },
    {
      file: 'packages/preact/test/unit/pages-server.test.ts',
      from: "expect(html).toContain('$RC');",
      to: "expect(html).toContain('<preact-island hidden');",
      reason: "React writes `$` markers, `<template>` placeholders and `$RC`. preact-render-to-string writes finished boundaries without markers and streams pending ones as `$s` ranges and `<preact-island>`.",
    },
    {
      file: 'packages/preact/test/integration/pages-csp-nonce.test.ts',
      from: "import react from '@vitejs/plugin-react';",
      to: "import react from '@preact/preset-vite';",
      reason: "The adapter compiles pages with the Preact preset.",
    },
  ],

  divergences: [
    {
      file: 'packages/preact/test/integration/streaming-ssr-build.test.ts',
      title: 'bundles only the streaming React renderer into a production Worker',
      reason: 'Tests plugin-ssr-renderer.ts, which is unported. preact-render-to-string has no separate legacy renderer to drop.',
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      title: 'still reports real hydration errors on a page with deferred props',
      reason: "Asserts React's hydration mismatch error. Preact hydrate patches mismatched text without reporting it.",
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      title: 'dev: client-only shells retain the React preamble and mount loader props',
      reason: 'Asserts the React Refresh preamble. Prefresh needs none.',
    },
    {
      file: 'packages/preact/test/integration/preact-pages-client.test.ts',
      title: 'keeps React Refresh exports ignored by other integrations',
      reason: 'Asserts a React Refresh global. Prefresh accepts updates to modules with non-component exports without one.',
    },
    {
      file: 'packages/preact/test/unit/plugin-pages.test.ts',
      title: 'pre-optimizes page dependencies in the client and Cloudflare worker environments',
      reason: 'Asserts the React dependency list. test/preact/plugin-pages.test.ts covers the Preact list.',
    },
    {
      file: 'packages/preact/test/unit/plugin-pages.test.ts',
      title: 'includes only the React entry points needed by each environment',
      reason: 'Preact has no client-only renderer entry. test/preact/plugin-pages.test.ts covers the Preact list.',
    },
  ],
};

export default config;
