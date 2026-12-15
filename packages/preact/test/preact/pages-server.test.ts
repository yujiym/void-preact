import { h, type VNode } from 'preact';
import { Suspense, use } from 'preact/compat';
import { expect, it } from 'vite-plus/test';
import { renderPreactPage } from '../../src/runtime/pages-server.ts';

it("adds the request's nonce to the streaming script", async () => {
  const later = new Promise<string>((resolve) => setTimeout(resolve, 10, 'ready'));
  function Late(): VNode {
    return h('p', null, use(later));
  }
  function Page(): VNode {
    return h('main', null, h(Suspense, { fallback: h('p', null, 'Loading') }, h(Late, null))) as VNode;
  }
  const stream = await renderPreactPage({
    pageObj: { component: 'page', props: {}, url: '/', params: {}, query: {}, shared: {}, errors: null },
    assetTags: { css: '', preloads: '', body: '', nonce: 'abc123' },
    components: { page: async () => ({ default: Page }) },
    layoutTree: {},
  });
  const html = await new Response(stream).text();
  expect(html).toContain('<p>ready</p>');
  expect(html).toContain('<script nonce="abc123">(function(){');
});
