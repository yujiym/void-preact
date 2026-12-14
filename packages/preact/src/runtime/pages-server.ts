import { Fragment, h, type ComponentType, type VNode } from 'preact';
import { Suspense } from 'preact/compat';
import { renderToReadableStream } from 'preact-render-to-string/stream';
import { createSsrRouter, idleNavigationState } from 'void/pages-client';
import { renderBodyAttrs, renderHeadToString, renderHtmlAttrs } from 'void/pages-head';
import type { PageObject } from 'void/pages-protocol';
import { serializePageData } from 'void/pages-server';
import {
  ErrorsContext,
  NavigationContext,
  ParamsContext,
  RouterContext,
  SharedContext,
} from './context.ts';
import { DEFERRED_SHELL_END_ID, readDeferredShell } from './deferred-shell-end.ts';
import { concatStreams } from './page-streams.ts';

// oxlint-disable-next-line no-explicit-any -- component props are narrowed by generated route types
type ComponentModule = { default: ComponentType<any> };

export type PreactPagesServerConfig = Readonly<{
  pageObj: PageObject;
  assetTags: { css: string; preloads: string; body: string; nonce?: string };
  components: Record<string, () => Promise<ComponentModule>>;
  layoutTree: Record<string, Array<string>>;
  requestUrl?: string;
  preambleScript?: string;
  /** React's `progressiveChunkSize`. Defaults to keeping every finished boundary inline. */
  progressiveChunkSize?: number;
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
  preambleScript = '',
<<<<<<< void-preact
}: PreactPagesServerConfig): Promise<ReadableStream<Uint8Array>> {
=======
  progressiveChunkSize = Number.POSITIVE_INFINITY,
}: ReactPagesServerConfig): Promise<ReadableStream<Uint8Array>> {
>>>>>>> new upstream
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

<<<<<<< void-preact
  const renderElement = pageObj.deferredKeys
    ? h(Fragment, null, element, h('template', { id: DEFERRED_SHELL_END_ID }))
    : element;

  const renderStream = renderToReadableStream(renderElement);
  // The first read reports a render error. allReady rejects with the same error.
  renderStream.allReady.catch(() => {});
  const appStream = await readShell(renderStream);
  const renderedAppStream = pageObj.deferredKeys ? readDeferredShell(appStream) : appStream;
=======
  // React calls onError inside its work loop, so it must not throw. The outer
  // Suspense turns page errors into a client-render fallback; fail the render
  // instead when they happen before the shell, so the caller serves its error page.
  let shellError: { error: unknown } | undefined;
  let shellSent = false;
  const deferredAbort = pageObj.deferredKeys ? new AbortController() : undefined;
  const appStream = await renderToReadableStream(element, {
    // React outlines finished boundaries once the flushed HTML passes this size and reveals
    // them with $RC after a paint plus ~300ms. By default keep them inline, so only boundaries
    // that are still pending when the shell flushes stream later.
    progressiveChunkSize,
    nonce: assetTags.nonce,
    signal: deferredAbort?.signal,
    onError(error) {
      if (error === DEFERRED_SHELL_CANCEL_REASON) {
        return DEFERRED_SHELL_DIGEST;
      }
      if (shellSent) {
        console.error(error);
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
  // Void streams deferred values separately. Let React finish its fallback
  // boundaries with an identifiable digest instead of truncating its stream.
  deferredAbort?.abort(DEFERRED_SHELL_CANCEL_REASON);
>>>>>>> new upstream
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
}
