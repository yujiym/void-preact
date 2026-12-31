<<<<<<< void-preact
import { Fragment, h, type ComponentType, type VNode } from 'preact';
import { Suspense } from 'preact/compat';
import { renderToReadableStream } from 'preact-render-to-string/stream';
import { createSsrRouter, idleNavigationState } from 'void/pages-client';
import { renderBodyAttrs, renderHeadToString, renderHtmlAttrs } from 'void/pages-head';
=======
import React from 'preact/hooks';
import type { ComponentType, ReactElement } from 'preact/hooks';
import { renderToReadableStream, version as reactDomVersion } from 'react-dom/server';
import {
  createSsrRouter,
  createStaticNavigationStore,
  idleNavigationState,
} from 'void/pages-client';
>>>>>>> new upstream
import type { PageObject } from 'void/pages-protocol';
import { logPageError, renderPageDocumentShell } from 'void/pages-server';
import {
  ErrorsContext,
  NavigationContext,
  NavigationStoreContext,
  ParamsContext,
  RouterContext,
  SharedContext,
} from './context.ts';
import { DEFERRED_SHELL_END_ID, readDeferredShell } from './deferred-shell-end.ts';
import { concatStreams } from './page-streams.ts';

const [reactDomMajor = 0, reactDomMinor = 0] = reactDomVersion.split('.').map(Number);
// React 19.2 added the `{ script, style }` nonce. 19.0 and 19.1 write an object as
// `nonce="[object Object]"`, which the policy blocks, so their streamed Suspense reveals never
// run. They take the string, which covers scripts only: hoisted `<style precedence>` tags
// ship without a nonce there.
const reactTakesStyleNonce = reactDomMajor > 19 || (reactDomMajor === 19 && reactDomMinor >= 2);

/**
 * The `nonce` render option for the installed React. From 19.2 React also stamps the nonce on
 * the `<style precedence>` tags it hoists, and keeps a component's style only when its nonce
 * matches, which useNonce() returns.
 */
function reactNonceOption(
  nonce: string | undefined,
): string | { script: string; style: string } | undefined {
  if (!nonce) {
    return undefined;
  }
  return reactTakesStyleNonce ? { script: nonce, style: nonce } : nonce;
}

// oxlint-disable-next-line no-explicit-any -- component props are narrowed by generated route types
type ComponentModule = { default: ComponentType<any> };

export type PreactPagesServerConfig = Readonly<{
  pageObj: PageObject;
  assetTags: {
    css: string;
    preloads: string;
    body: string;
    nonce?: string | undefined;
    renderedCss?: ((stopped?: Promise<unknown>) => Promise<string>) | undefined;
  };
  components: Record<string, () => Promise<ComponentModule>>;
  layoutTree: Record<string, Array<string>>;
<<<<<<< void-preact
  requestUrl?: string;
  preambleScript?: string;
=======
  requestUrl?: string | undefined;
  /** The request being rendered, for the id in error logs. */
  request: Request;
  preambleScript?: string | undefined;
  /** React's `progressiveChunkSize`. Defaults to keeping every finished boundary inline. */
  progressiveChunkSize?: number | undefined;
>>>>>>> new upstream
}>;

function createPendingDeferred(): Promise<never> {
  return new Promise(() => {});
}

function propsForRender(pageObj: PageObject): Record<string, unknown> {
  if (!pageObj.deferredKeys) {
    return pageObj.props;
  }
  const props = { ...pageObj.props };
  for (const key of Object.keys(pageObj.deferredKeys)) {
    props[key] = createPendingDeferred();
  }
  return props;
}

function textStream(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
}

/**
 * The renderer writes the whole shell as its first chunk, or errors the stream. Await it so a
 * render error rejects here and the caller can serve its error page.
 */
async function readShell(stream: ReadableStream<Uint8Array>): Promise<ReadableStream<Uint8Array>> {
  const reader = stream.getReader();
  const first = await reader.read();
  return new ReadableStream<Uint8Array>(
    {
      start(controller) {
        if (first.done) {
          controller.close();
        } else {
          controller.enqueue(first.value);
        }
      },
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(value);
        }
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    },
    { highWaterMark: 0 },
  );
}

export async function renderPreactPage({
  pageObj,
  assetTags,
  components,
  layoutTree,
  requestUrl,
  request,
  preambleScript = '',
}: PreactPagesServerConfig): Promise<ReadableStream<Uint8Array>> {
  const PageComponent = (await components[pageObj.component]()).default;
  const layoutIds = layoutTree[pageObj.component] || [];
  const layoutComponents = await Promise.all(
    layoutIds.map(async (id) => (await components[id]()).default),
  );
  const renderProps = propsForRender(pageObj);

  let element: VNode<any> = h(PageComponent, renderProps);
  for (let i = layoutComponents.length - 1; i >= 0; i--) {
    element = h(layoutComponents[i], null, element);
  }

  element = h(
    RouterContext.Provider,
    {
      value: createSsrRouter(pageObj.url || '/', pageObj.params ?? {}, requestUrl, pageObj.query),
    },
    h(
      NavigationContext.Provider,
      { value: idleNavigationState() },
<<<<<<< void-preact
      h(
        Suspense,
        { fallback: null },
        h(
          SharedContext.Provider,
          { value: pageObj.shared || {} },
          h(
            ParamsContext.Provider,
            { value: pageObj.params ?? {} },
            h(ErrorsContext.Provider, { value: pageObj.errors || {} }, element),
          ),
        ),
      ),
    ),
  );

  const renderElement = pageObj.deferredKeys
    ? h(Fragment, null, element, h('template', { id: DEFERRED_SHELL_END_ID }))
    : element;

  const renderStream = renderToReadableStream(renderElement, { nonce: assetTags.nonce });
  // The first read reports a render error. allReady rejects with the same error.
  renderStream.allReady.catch(() => {});
  const appStream = await readShell(renderStream);
  const renderedAppStream = pageObj.deferredKeys ? readDeferredShell(appStream) : appStream;
  const pageData = serializePageData(pageObj);
  const headHtml = pageObj.head ? renderHeadToString(pageObj.head, assetTags.nonce) : '';
  const htmlAttrs = pageObj.head ? renderHtmlAttrs(pageObj.head) : '';
  const bodyAttrs = pageObj.head ? renderBodyAttrs(pageObj.head) : '';

  return concatStreams([
    textStream(`<!doctype html>
<html${htmlAttrs}>
<head>${headHtml}${preambleScript}${assetTags.css}${assetTags.preloads}</head>
<body${bodyAttrs}>
  ${pageObj.documentOnly ? '' : `<script id="__VOID_PAGE_DATA__" type="application/json">${pageData}</script>`}
  <div id="app">`),
    renderedAppStream,
    textStream(`</div>
  ${assetTags.body}
</body>
</html>`),
  ]);
=======
      React.createElement(
        NavigationStoreContext.Provider,
        // Links follow the router's store on the client, so the server renders them from it too.
        { value: createStaticNavigationStore(idleNavigationState()) },
        React.createElement(
          React.Suspense,
          { fallback: null },
          React.createElement(
            SharedContext.Provider,
            { value: pageObj.shared || {} },
            React.createElement(
              ParamsContext.Provider,
              { value: pageObj.params ?? {} },
              React.createElement(ErrorsContext.Provider, { value: pageObj.errors || {} }, element),
            ),
          ),
        ),
      ),
    ),
  );

  // React calls onError inside its work loop, so it must not throw. The outer
  // Suspense turns page errors into a client-render fallback; fail the render
  // instead when they happen before the shell, so the caller serves its error page.
  let shellError: { error: unknown } | undefined;
  let shellSent = false;
  const deferredAbort = pageObj.deferredKeys ? new AbortController() : undefined;
  // A lazy component in a boundary that fails never renders, so the head stops waiting for it.
  let failRender: (() => void) | undefined;
  const renderFailed = new Promise<void>((resolve) => {
    failRender = resolve;
  });
  const appStream = await renderToReadableStream(element, {
    // React outlines finished boundaries once the flushed HTML passes this size and reveals
    // them with $RC after a paint plus ~300ms. By default keep them inline, so only boundaries
    // that are still pending when the shell flushes stream later.
    progressiveChunkSize,
    nonce: reactNonceOption(assetTags.nonce),
    signal: deferredAbort?.signal,
    onError(error) {
      failRender?.();
      if (error === DEFERRED_SHELL_CANCEL_REASON) {
        return DEFERRED_SHELL_DIGEST;
      }
      if (shellSent) {
        logPageError(request, 500, error, 'streamed render failed');
        return;
      }
      shellError ??= { error };
    },
  });
  if (shellError) {
    await appStream.cancel(shellError.error);
    throw shellError.error;
  }
  shellSent = true;
  // Lazy components the shell reached finish loading and render before the head is sent, along
  // with the lazy components they render in turn. Their markup then goes out with the shell and
  // their CSS goes in the head. This comes before the abort below, which would end their
  // boundaries too. React drops a fallback once its content is ready, and a lazy component in it
  // then never renders, so the wait also ends when React has finished the page.
  const renderedCss =
    (await assetTags.renderedCss?.(Promise.race([renderFailed, appStream.allReady]))) ?? '';
  // Void streams deferred values separately. Let React finish its fallback
  // boundaries with an identifiable digest instead of truncating its stream.
  deferredAbort?.abort(DEFERRED_SHELL_CANCEL_REASON);
  const shell = renderPageDocumentShell({
    page: pageObj,
    assetTags,
    renderedCss,
    head: preambleScript,
  });
  return concatStreams([textStream(shell.start), appStream, textStream(shell.end)]);
}

// In dev, React shows this as the boundary's reason for switching to client rendering.
const ISLAND_SHELL_DONE =
  "Island pages send a pending Suspense boundary's fallback and render it in the browser.";

/**
 * @internal The generated island renderer's HTML for a page. It renders like `renderToString`,
 * which ignores `nonce` and so would ship hoisted `<style precedence>` tags without it: a
 * boundary still pending once the shell is ready sends its fallback, and its island renders
 * in the browser. Aborting there keeps slow or browser-only work from holding the response.
 */
export async function renderReactIslandHtml(
  element: ReactElement,
  nonce: string | undefined,
): Promise<string> {
  const shellDone = new AbortController();
  const stream = await renderToReadableStream(element, {
    nonce: reactNonceOption(nonce),
    signal: shellDone.signal,
    onError(error) {
      if (error !== ISLAND_SHELL_DONE) {
        console.error(error);
      }
    },
  });
  // Unlike renderToString's `<!--$!-->` marker, an aborted boundary ships React's inline `$RT`
  // and `$RX` scripts on 19.2 and later. They carry the nonce, but an app whose own policy has
  // no nonce gets reports for them. The DOM ends up the same. `prerender` would avoid the
  // scripts, but it takes neither a shell-ready point to abort at nor a nonce.
  shellDone.abort(ISLAND_SHELL_DONE);
  return new Response(stream).text();
>>>>>>> new upstream
}
