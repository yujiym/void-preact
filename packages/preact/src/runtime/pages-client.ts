import { Component, Fragment, h, hydrate, render, type ComponentChildren, type ComponentType } from 'preact';
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'preact/hooks';
import { memo } from 'preact/compat';
import {
  createRouterFacade,
  createHrefCache,
  createRouterPageReader,
  currentRouterUrl,
  createPageNavigationEngine,
  idleNavigationState,
  isAbortError,
  isCallSiteActionError,
  matchRouterPage,
  refreshPage,
  pageBoundarySlots,
  showTerminalPageError,
  toUrlString,
} from 'void/pages-client';
import type {
  BoundaryManifest,
  ClientRoutingRule,
  PageNavigationEngine,
  PageNavigationResource,
  PageNavigationResult,
  NavigationState,
  VisitOptions,
  VoidRouter,
} from 'void/pages-client';
import type { CacheForResult, LinkPrefetchValue } from 'void/pages-prefetch';
import type { PageObject } from 'void/pages-protocol';
import type { RouteUrlInput } from 'void/routes';
import { setActionRouter } from './action.ts';
<<<<<<< void-preact
import {
  ErrorsContext,
  NavigationContext,
  RouterNavigationContext,
  ParamsContext,
  RouterContext,
  SharedContext,
} from './context.ts';
import { DEFERRED_SHELL_END_ID } from './deferred-shell-end.ts';
import { PageErrorBoundary } from './PageErrorBoundary.tsx';
import { SettledSuspense } from './settled-suspense.ts';
=======
import { ErrorsContext, ParamsContext, RouterContext, SharedContext } from './context.ts';
import { DEFERRED_SHELL_DIGEST } from './deferred-shell.ts';
import { PageErrorBoundary } from './PageErrorBoundary.tsx';
import { RouterNavigationProvider } from './use-navigation.ts';
>>>>>>> new upstream

// oxlint-disable-next-line no-explicit-any -- component props are narrowed by generated route types
type ComponentModule = { default: ComponentType<any> };
type PreactPageData = PageObject;
type PreactComponent = ComponentModule['default'];

<<<<<<< void-preact
export type PreactPagesConfig = Readonly<{
  boundaryManifest?: BoundaryManifest;
  dev?: boolean;
  hotPageModule?: (id: string) => ComponentModule | undefined;
=======
export type ReactPagesConfig = Readonly<{
  boundaryManifest?: BoundaryManifest | undefined;
  dev?: boolean | undefined;
  hotPageModule?: ((id: string) => ComponentModule | undefined) | undefined;
>>>>>>> new upstream
  components: Record<string, () => Promise<ComponentModule>>;
  layoutTree: Record<string, Array<string>>;
  routeMeta: Record<
    string,
    {
      island?: boolean | undefined;
      prerender?: boolean | undefined;
      clientProps?: boolean | undefined;
    }
  >;
  /** Page id for a decoded pathname. */
  matchRoute(path: string): string | null;
  /** Loads the prefetch context modules whose factories build each page's `prefetch` context. */
  prefetchContext?: (() => Promise<ReadonlyArray<{ default?: unknown }>>) | undefined;
  routingRules?: ReadonlyArray<ClientRoutingRule> | undefined;
  staticPageData: boolean;
  staticPageDataFastPath: boolean;
  viewTransitions: boolean;
  prefetchHoverDelay: number;
  prefetchDefaultCacheFor: CacheForResult;
  prefetchDefaultStrategy?: LinkPrefetchValue | undefined;
  cacheVisitedPageData?: boolean | undefined;
  scrollRestoration?: boolean | undefined;
  /** Show this fallback for client visits whose destination remains pending at the next paint. */
  navigationFallback?: ComponentType<{ initialPageData: PageObject }> | undefined;
}>;

export type PreactPagesClient = Readonly<{
  router: VoidRouter;
}>;

type DeferredResource = Promise<unknown>;

type DeferredResourceState =
  | {
      status: 'pending';
      resolve(value: unknown): void;
      reject(error: unknown): void;
    }
  | { status: 'resolved' | 'rejected' };

/**
 * Preact has no transitions, so a page is revealed only once its shell settled. `result` is set
 * when it does. Only NavigationFallback reveals earlier, and then the route suspends on `shell`.
 */
type PreactPageResource = PageNavigationResource<PreactComponent> & {
  result?: PreactNavigationResult;
};
type PreactNavigationResult = PageNavigationResult<PreactComponent>;

type VisitSettler = {
  resolve(pageData: PreactPageData | undefined): void;
  reject(error: unknown): void;
};

type AppState = {
  resource: PreactPageResource;
  rollbackResource: PreactPageResource | null;
  navigation: NavigationState;
  routeUrl: string;
  pendingId: number | null;
};

type AppAction =
  | {
      type: 'begin';
      resource: PreactPageResource;
      navigation: NavigationState;
    }
<<<<<<< void-preact
  | { type: 'reveal'; resource: PreactPageResource }
  | { type: 'finish'; resource: PreactPageResource; location: string }
  | { type: 'fail'; resource: PreactPageResource; location: string }
  | { type: 'abandon'; resource: PreactPageResource; location: string };
=======
  | { type: 'reveal'; resource: ReactPageResource }
  | { type: 'finish'; resource: ReactPageResource; location: string }
  | { type: 'fail'; resource: ReactPageResource; location: string }
  | { type: 'abandon'; resource: ReactPageResource; location: string }
  | { type: 'url'; location: string };
>>>>>>> new upstream

const deferredState = new WeakMap<object, DeferredResourceState>();
const viewTransitionWaiters = new Map<number, () => void>();
const pendingVisitSettlers = new Map<number, VisitSettler>();
const committedResources = new Set<number>();
const EMPTY_PARAMS: Record<string, string> = {};
/** Root router has no page yet; a page-level facade supplies the rendered page's query. */
const EMPTY_QUERY: Record<string, unknown> = {};

let terminalResource: PreactPageResource | null = null;
let activePendingNavigationId: number | null = null;
// The URL the prerendered HTML was rendered with, while it differs from the browser URL. The
// hydration commit clears it before effects run, so effects and later renders read the browser URL.
let prerenderedUrl: string | null = null;
let scheduleVisit:
  | ((url: string, options?: VisitOptions) => Promise<PreactPageData | undefined>)
  | null = null;

// oxlint-disable-next-line quality/no-unknown-returns -- Route-specific deferred payloads travel through the engine without a shared value type.
function createDeferredResource(): DeferredResource {
  let resolve!: (value: unknown) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<unknown>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  promise.catch(() => {});
  deferredState.set(promise, { status: 'pending', resolve, reject });
  return promise;
}

function resolveDeferredResource<T>(ref: T, value: unknown): T {
  if (typeof ref !== 'object' || ref === null) {
    return ref;
  }
  const state = deferredState.get(ref);
  if (state?.status === 'pending') {
    state.resolve(value);
    deferredState.set(ref, { status: 'resolved' });
  }
  return ref;
}

function rejectDeferredResource<T>(ref: T, error: string): T {
  if (typeof ref !== 'object' || ref === null) {
    return ref;
  }
  const state = deferredState.get(ref);
  if (state?.status === 'pending') {
    state.reject(new Error(error));
    deferredState.set(ref, { status: 'rejected' });
  }
  return ref;
}

function isDeferredResourceLoading(ref: unknown): boolean {
  return typeof ref === 'object' && ref !== null && deferredState.get(ref)?.status === 'pending';
}

function currentUrl(): string {
  return window.location.pathname + window.location.search + window.location.hash;
}

function normalizeUrl(value: RouteUrlInput): string {
  const urlString = toUrlString(value);
  if (urlString.startsWith('#')) {
    return urlString;
  }
  // Relative URLs such as `?page=2` resolve against the current page, as in an anchor.
  const url = new URL(urlString, window.location.href);
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : url.href;
}

/** Page data holds a decoded path. Compare it with browser URLs in their encoded form. */
function encodedPageUrl(url: string): string {
  if (!url) {
    return url;
  }
  const parsed = new URL(url, window.location.origin);
  return parsed.pathname + parsed.search;
}

/** Static hosts serve one page at `/a`, `/a/`, `/a.html` and `/a/index.html`. */
function staticPagePath(pathname: string): string {
  let path = pathname;
  if (path.endsWith('/index.html')) {
    path = path.slice(0, -'index.html'.length);
  } else if (path.endsWith('.html')) {
    path = path.slice(0, -'.html'.length);
  }
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

/**
 * Static page data serves every query of a path, so its url has no query. Returns the query of
 * fetchUrl when the page data is such data for its path, or null.
 */
function staticVisitQuery(pageUrl: string, fetchUrl: string): string | null {
  if (!pageUrl || pageUrl.includes('?')) {
    return null;
  }
  const queryStart = fetchUrl.indexOf('?');
  const fetchPath = queryStart === -1 ? fetchUrl : fetchUrl.slice(0, queryStart);
  if (staticPagePath(fetchPath) !== staticPagePath(pageUrl)) {
    return null;
  }
  return queryStart === -1 ? '' : fetchUrl.slice(queryStart);
}

/**
 * The URL prerendered HTML was rendered with, when it lacks the visitor's query, or null.
 */
function prerenderedRouteUrl(pageData: PreactPageData): string | null {
  const pageUrl = encodedPageUrl(pageData.url);
  const query = staticVisitQuery(pageUrl, window.location.pathname + window.location.search);
  return query ? pageUrl + window.location.hash : null;
}

function navigationForResource(resource: PageNavigationResource): NavigationState {
  const method = resource.method.toUpperCase();
  const isSubmitting = method !== 'GET';
  const location = new URL(resource.fetchUrl + resource.hash, window.location.origin);
  return {
    state: isSubmitting ? 'submitting' : 'loading',
    location,
    page: matchRouterPage(location, window.location.origin),
    method:
      method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE'
        ? method
        : 'GET',
  };
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'begin':
      return {
        resource: state.resource,
        rollbackResource: state.rollbackResource || state.resource,
        pendingId: action.resource.id,
        routeUrl: state.routeUrl,
        navigation: action.navigation,
      };
    case 'reveal':
      if (state.pendingId !== action.resource.id) {
        return state;
      }
      return {
        ...state,
        resource: action.resource,
      };
    case 'finish':
      if (state.pendingId !== action.resource.id) {
        return state;
      }
      return {
        resource: action.resource.immediate ? state.resource : action.resource,
        rollbackResource: null,
        pendingId: null,
        routeUrl: action.location,
        navigation: idleNavigationState(),
      };
    case 'fail':
      if (state.pendingId !== action.resource.id) {
        return state;
      }
      return {
        ...state,
        resource: state.rollbackResource || state.resource,
        rollbackResource: null,
        pendingId: null,
        routeUrl: action.location,
        navigation: idleNavigationState(),
      };
    case 'abandon':
      if (state.pendingId !== action.resource.id) {
        return state;
      }
      return {
        resource: state.rollbackResource || state.resource,
        rollbackResource: null,
        pendingId: null,
        routeUrl: action.location,
        navigation: idleNavigationState(),
      };
    case 'url':
      return { ...state, routeUrl: action.location };
  }
}

function createRouter(engine: PageNavigationEngine<PreactComponent>): VoidRouter {
  const readPage = createRouterPageReader();
  const resolveHref = createHrefCache();
  const router: VoidRouter = {
    prefetchScope: engine.prefetchScope,
    _hoverDelay: engine._hoverDelay,
    _prefetchDefaultStrategy: engine._prefetchDefaultStrategy,
    get url() {
      return new URL(currentUrl(), window.location.origin);
    },
    _currentHref() {
      return resolveHref(currentUrl(), window.location.origin);
    },
    get path() {
      return this.url.pathname;
    },
    get query() {
      return this.url.searchParams;
    },
    get params() {
      return {};
    },
    get page() {
      return readPage(this.url);
    },
    get _pageQuery() {
      return EMPTY_QUERY;
    },
    visit(url, options = {}) {
      if (!scheduleVisit) {
        return Promise.reject(new Error('router.visit() called before router initialized'));
      }
      return scheduleVisit(normalizeUrl(url), options);
    },
    refresh(options = {}) {
      return refreshPage(router, options);
    },
    prefetch(url, options = {}) {
      return engine.prefetch(normalizeUrl(url), options);
    },
    flush(url, method = 'GET') {
      engine.flush(normalizeUrl(url), method);
    },
    flushAll() {
      engine.flushAll();
    },
    isPrefetched(href) {
      return engine.isPrefetched(href);
    },
  };
  return router;
}

// Memoized so a navigation state update re-renders only the components that read it.
const RouteResource = memo(function RouteResource({
  resource,
  onCommit,
  config,
  onFailure,
}: {
  resource: PreactPageResource;
  onCommit(resource: PreactPageResource, result: PreactNavigationResult): void;
  config: PreactPagesConfig;
  onFailure(url: string): void;
}): ComponentChildren {
  const { result } = resource;
  // Suspending, not returning, keeps the mounted layouts while a fallback shows.
  if (!result) {
    throw resource.shell;
  }
  const outerRouter = useContext(RouterContext);
  useLayoutEffect(() => {
    return SettledSuspense.whenSettled(() => onCommit(resource, result));
  }, [onCommit, resource, result]);

  const pageData = result.pageData;
  const pageDataUrl = pageData.url ?? '';
  const routeParams = pageData.params ?? EMPTY_PARAMS;
  const routeQuery = pageData.query ?? EMPTY_QUERY;
  const routeRouter = useMemo(() => {
    if (!outerRouter) {
      throw new Error('pages: Missing router context for the page outlet.');
    }
    const pageUrl = encodedPageUrl(pageDataUrl);
    const pagePath = pageUrl.split('?')[0];
    return createRouterFacade(
      outerRouter,
      () => {
        const outerUrl = currentRouterUrl(outerRouter);
        const outerPath = outerUrl.pathname + outerUrl.search;
        if (outerPath === pageUrl) {
          return outerPath + outerUrl.hash;
        }
        // The bar belongs to this page once its commit has run, since a shallow visit or a
        // failed action moves the query without new page data. A revealing resource has not
        // committed yet, so it keeps reporting the URL its data came from.
        if (
          committedResources.has(resource.id) &&
          staticPagePath(outerUrl.pathname) === staticPagePath(pagePath)
        ) {
          // Keep the page's own path, which static hosts may spell with .html or a slash.
          return pagePath + outerUrl.search + outerUrl.hash;
        }
        // Keep the query of a visit that loaded static page data. The outer URL keeps the hash
        // current after a same-page hash visit; during a reveal it still names the old page.
        const query = staticVisitQuery(pageUrl, resource.fetchUrl);
        if (query !== null) {
          return (
            pageUrl + query + (outerPath === resource.fetchUrl ? outerUrl.hash : resource.hash)
          );
        }
        return pageUrl + resource.hash;
      },
      () => routeParams,
      () => routeQuery,
      () => result?.prefetchSignal,
    );
  }, [
    outerRouter,
    pageDataUrl,
    resource.id,
    resource.fetchUrl,
    resource.hash,
    routeParams,
    routeQuery,
    result,
  ]);

  const PageComponent = result.component;
  const boundaries = pageBoundarySlots(
    config.boundaryManifest,
    pageData.component,
    config.components,
  );
  const wrap = (element: ComponentChildren, depth: number) =>
    boundaries
      .filter((b) => b.depth === depth)
      .reduce<ComponentChildren>(
        (child, boundary) =>
          h(
            PageErrorBoundary,
            {
              boundary,
              key: boundary.key,
              generation: resource.id,
              dev: config.dev,
              onFailure: () => {
                onFailure(resource.fetchUrl);
                if (resource.resolvedUrl) {
                  onFailure(resource.resolvedUrl);
                }
              },
            },
            child,
          ),
        element,
      );
  let element: ComponentChildren = h(PageComponent, pageData.props);
  for (let i = result.layouts.length - 1; i >= 0; i--) {
    const Layout = result.layouts[i];
    element = h(Layout, null, wrap(element, i + 1));
  }
  element = wrap(element, 0);

  return h(
    RouterContext.Provider,
    { value: routeRouter },
    h(
      ParamsContext.Provider,
      { value: routeParams },
      h(
        SharedContext.Provider,
        { value: pageData.shared ?? {} },
        h(ErrorsContext.Provider, { value: pageData.errors ?? {} }, element),
      ),
    ),
  );
});

function startViewTransition(
  resource: PreactPageResource,
  reveal: () => void,
  enabled: boolean,
): void {
  if (!enabled || typeof document.startViewTransition !== 'function') {
    reveal();
    return;
  }

  let resolveViewTransition!: () => void;
  const readyForCapture = new Promise<void>((resolve) => {
    resolveViewTransition = resolve;
  });
  viewTransitionWaiters.set(resource.id, resolveViewTransition);
  document.startViewTransition(() => {
    reveal();
    return readyForCapture;
  });
}

function App({
  config,
  engine,
  router,
  viewTransitions,
  navigationFallback: NavigationFallback,
}: {
  config: PreactPagesConfig;
  engine: PageNavigationEngine<PreactComponent>;
  router: VoidRouter;
  viewTransitions: boolean;
  navigationFallback?: ComponentType<{ initialPageData: PageObject }>;
}): ComponentChildren {
  const initialPageData = engine.initialPageData;
  const [hydrated, setHydrated] = useState(prerenderedUrl === null);
  const initialResource = useMemo<PreactPageResource>(() => {
    const result: PreactNavigationResult = {
      pageData: initialPageData,
      component: engine.initialComponent,
      layouts: engine.initialLayouts,
    };
    return {
      id: 0,
      url: initialPageData.url || currentUrl(),
      fetchUrl: window.location.pathname + window.location.search,
      hash: window.location.hash,
      method: 'GET',
      options: {},
      immediate: false,
      shell: Promise.resolve(result),
      result,
      abort() {},
      async commit() {
        engine.commitInitialRender();
        const appEl = document.getElementById('app');
        if (!appEl) {
          throw new Error('pages: Missing #app element for Void Preact pages hydration.');
        }
        appEl.setAttribute('data-hydrated', 'true');
        if (prerenderedUrl !== null) {
          prerenderedUrl = null;
          setHydrated(true);
        }
        return true;
      },
      dispose() {},
    };
  }, [engine, initialPageData]);
  const [state, dispatch] = useReducer(appReducer, {
    resource: initialResource,
    rollbackResource: null,
    pendingId: null,
    routeUrl: currentUrl(),
    navigation: idleNavigationState(),
  });
  const boundary = useRef<SettledSuspense | null>(null);
  const boundaryIdentity = useRef({ resource: initialResource, generation: 0 });
  if (boundaryIdentity.current.resource !== state.resource) {
    boundaryIdentity.current.resource = state.resource;
    // Preact parks a suspended boundary's children until its old promise settles.
    // Replace only that boundary so navigation can reveal a different resource.
    if (boundary.current?.isPending) {
      boundaryIdentity.current.generation++;
    }
  }

  const finishNavigation = useCallback(
    (resource: PreactPageResource, result: PreactNavigationResult) => {
      if (committedResources.has(resource.id)) {
        return;
      }
      committedResources.add(resource.id);
      resource
        .commit()
        .then((committed) => {
          const resolveViewTransition = viewTransitionWaiters.get(resource.id);
          if (resolveViewTransition) {
            viewTransitionWaiters.delete(resource.id);
            resolveViewTransition();
          }
          const visitSettler = pendingVisitSettlers.get(resource.id);
          if (visitSettler) {
            pendingVisitSettlers.delete(resource.id);
            if (committed) {
              visitSettler.resolve(result.pageData);
            } else if (resource.method.toUpperCase() === 'GET') {
              // A newer visit committed first. Settle like any abandoned visit.
              visitSettler.resolve(undefined);
            } else {
              visitSettler.reject(new DOMException('Navigation aborted', 'AbortError'));
            }
          }
          if (!committed) {
            return;
          }
          if (activePendingNavigationId === resource.id) {
            activePendingNavigationId = null;
          }
          dispatch({ type: 'finish', resource, location: currentUrl() });
        })
        .catch((error: unknown) => {
          // The history write failed, so the address bar still shows the committed page.
          // End this visit and show that page again; a newer visit keeps its own state.
          const resolveViewTransition = viewTransitionWaiters.get(resource.id);
          if (resolveViewTransition) {
            viewTransitionWaiters.delete(resource.id);
            resolveViewTransition();
          }
          const visitSettler = pendingVisitSettlers.get(resource.id);
          if (visitSettler) {
            pendingVisitSettlers.delete(resource.id);
            visitSettler.reject(error);
          } else {
            // A data-ready visit has already settled with its result.
            reportError(error);
          }
          if (activePendingNavigationId === resource.id) {
            activePendingNavigationId = null;
          }
          dispatch({ type: 'fail', resource, location: currentUrl() });
        });
    },
    [],
  );

  const schedule = useCallback(
    (url: string, options: VisitOptions = {}) => {
      const prepared = engine.prepareVisit(url, options);
      const resolveOnData =
        prepared.options.resolveOn === 'data' || prepared.options._resolveOnShell;
      if (prepared.immediate) {
<<<<<<< void-preact
        const navigation = navigationForResource(prepared);

        activePendingNavigationId = prepared.id;
        dispatch({ type: 'begin', resource: prepared, navigation });

=======
        // A hash or shallow visit renders nothing, so it must not take the pending slot from a
        // visit that is still loading. The URL follows a write that succeeded, and the
        // navigation state stays with whatever visit is actually loading.
        if (prepared.clientOnlyUrl) {
          dispatch({ type: 'url', location: prepared.clientOnlyUrl });
        }
>>>>>>> new upstream
        return prepared.shell.then(
          (result) => result?.pageData,
          (error: unknown) => {
            throw error;
          },
        );
      }

      let resolveVisit!: (pageData: PreactPageData | undefined) => void;
      let rejectVisit!: (error: unknown) => void;
      const pagePromise = new Promise<PreactPageData | undefined>((resolve, reject) => {
        resolveVisit = resolve;
        rejectVisit = reject;
      });

      function abandon() {
        if (terminalResource === next) {
          terminalResource = null;
        }
        dispatch({ type: 'abandon', resource: prepared, location: currentUrl() });
      }

      const next: PreactPageResource = {
        ...prepared,
        get resolvedUrl() {
          return prepared.resolvedUrl;
        },
        shell: prepared.shell.then(
          (result) => {
            next.result = result;
            if (!result) {
              const resolveViewTransition = viewTransitionWaiters.get(prepared.id);
              if (resolveViewTransition) {
                viewTransitionWaiters.delete(prepared.id);
                resolveViewTransition();
              }
              pendingVisitSettlers.delete(prepared.id);
              if (activePendingNavigationId === prepared.id) {
                activePendingNavigationId = null;
              }
              abandon();
              resolveVisit(undefined);
            } else if (resolveOnData) {
              pendingVisitSettlers.delete(prepared.id);
              resolveVisit(result.pageData);
            }
            return result;
          },
          (error: unknown) => {
            const resolveViewTransition = viewTransitionWaiters.get(prepared.id);
            if (resolveViewTransition) {
              viewTransitionWaiters.delete(prepared.id);
              resolveViewTransition();
            }
            pendingVisitSettlers.delete(prepared.id);
            // Public data completion keeps the usual cancellation behavior for GETs.
            const abortingGetVisit =
              prepared.method.toUpperCase() === 'GET' &&
              !prepared.options._resolveOnShell &&
              isAbortError(error);
            if (abortingGetVisit) {
              resolveVisit(undefined);
            } else {
              rejectVisit(error);
            }
            if (activePendingNavigationId === prepared.id) {
              activePendingNavigationId = null;
            }
            if (
              NavigationFallback ||
              resolveOnData ||
              isAbortError(error) ||
              isCallSiteActionError(error)
            ) {
              abandon();
              return undefined;
            }
            dispatch({ type: 'fail', resource: prepared, location: currentUrl() });
            throw error;
          },
        ),
      };
      const navigation = navigationForResource(next);

      terminalResource = next;
      pendingVisitSettlers.set(next.id, { resolve: resolveVisit, reject: rejectVisit });
      activePendingNavigationId = next.id;
      dispatch({ type: 'begin', resource: next, navigation });

      const reveal = () => {
        if (activePendingNavigationId === next.id) {
          dispatch({ type: 'reveal', resource: next });
        }
      };

      if (NavigationFallback) {
        next.shell.then((result) => {
          if (result) {
            reveal();
          }
        });
        // A cached shell settles before the next paint. Avoid committing the fallback
        // for that visit, while still revealing it promptly for a network-bound shell.
        requestAnimationFrame(() => {
          if (!next.result) {
            reveal();
          }
        });
        return pagePromise;
      }

      next.shell.then(
        (result) => {
          if (result && activePendingNavigationId === next.id) {
            startViewTransition(next, reveal, options.viewTransition ?? viewTransitions);
          }
        },
        () => {},
      );
      return pagePromise;
    },
    [engine, NavigationFallback, viewTransitions],
  );

  // Effects run children first, so a page that visits from its own effect needs this set in render.
  scheduleVisit = schedule;
  useLayoutEffect(
    () => () => {
      if (scheduleVisit === schedule) {
        scheduleVisit = null;
      }
    },
    [schedule],
  );

  useEffect(() => {
    engine.setPopStateHandler((url, options) => {
      void router.visit(url, options);
    });
  }, [engine, router]);

  const onRouteFailure = useCallback((url: string) => engine.flush(url), [engine]);

  const routerValue = useMemo(
    () =>
      createRouterFacade(router, () =>
        hydrated ? state.routeUrl : (prerenderedUrl ?? state.routeUrl),
      ),
    [router, state.routeUrl, hydrated],
  );

  return h(
    RouterContext.Provider,
    { value: routerValue },
<<<<<<< void-preact
    h(
      NavigationContext.Provider,
      { value: state.navigation },
      h(
        RouterNavigationContext.Provider,
        { value: state.navigation },
        h<SettledSuspense['props']>(
          SettledSuspense,
          {
            key: boundaryIdentity.current.generation,
            ref: boundary,
            fallback:
              NavigationFallback && state.pendingId !== null
                ? h(NavigationFallback, { initialPageData })
                : null,
          },
          h(RouteResource, {
            resource: state.resource,
            onCommit: finishNavigation,
            config,
            onFailure: onRouteFailure,
          }),
        ),
=======
    React.createElement(
      RouterNavigationProvider,
      { value: navigationValue },
      React.createElement(
        Suspense,
        {
          fallback:
            NavigationFallback && state.pendingId !== null
              ? React.createElement(NavigationFallback, { initialPageData })
              : null,
        },
        React.createElement(RouteResource, {
          resource: state.resource,
          onCommit: finishNavigation,
          config,
          onFailure: onRouteFailure,
        }),
>>>>>>> new upstream
      ),
    ),
  );
}

/**
 * Preact has no root `onUncaughtError`. This boundary receives what no page boundary handled
 * and then renders nothing, as a React root does after an uncaught error.
 */
class UncaughtErrorBoundary extends Component<
  { onError(error: unknown): void; children?: ComponentChildren },
  { failed: boolean }
> {
  state = { failed: false };
  componentDidCatch(error: unknown): void {
    this.setState({ failed: true });
    this.props.onError(error);
  }
  render(): ComponentChildren {
    return this.state.failed ? null : this.props.children;
  }
}

export async function startPreactPages(config: PreactPagesConfig): Promise<PreactPagesClient> {
  terminalResource = null;
  viewTransitionWaiters.clear();
  pendingVisitSettlers.clear();
  committedResources.clear();
  activePendingNavigationId = null;
  prerenderedUrl = null;

  const engine = await createPageNavigationEngine({
    adapter: {
      createDeferred: createDeferredResource,
      resolveDeferred: resolveDeferredResource,
      rejectDeferred: rejectDeferredResource,
      isLoading: isDeferredResourceLoading,
    },
    components: config.components,
    layoutTree: config.layoutTree,
    routeMeta: config.routeMeta,
    matchRoute: config.matchRoute,
    prefetchContext: config.prefetchContext,
    routingRules: config.routingRules,
    staticPageData: config.staticPageData,
    staticPageDataFastPath: config.staticPageDataFastPath,
    viewTransitions: config.viewTransitions,
    prefetchHoverDelay: config.prefetchHoverDelay,
    prefetchDefaultCacheFor: config.prefetchDefaultCacheFor,
    prefetchDefaultStrategy: config.prefetchDefaultStrategy,
    cacheVisitedPageData: config.cacheVisitedPageData,
    scrollRestoration: config.scrollRestoration,
    boundaryManifest: config.boundaryManifest,
    dev: config.dev,
    hotPageModule: config.hotPageModule,
  }).catch((error: unknown) => {
    showTerminalPageError(undefined, { error, dev: config.dev });
    throw error;
  });
  const router = createRouter(engine);
  setActionRouter(router);

  const appEl = document.getElementById('app');
  if (!appEl) {
    throw new Error('pages: Missing #app element for Void Preact pages hydration.');
  }

  const isSsr = appEl.getAttribute('data-void-ssr') !== 'false';
  if (isSsr) {
    prerenderedUrl = prerenderedRouteUrl(engine.initialPageData);
  }
  const app = h(App, {
    config,
    engine,
    router,
    viewTransitions: config.viewTransitions,
    navigationFallback: config.navigationFallback,
  });
<<<<<<< void-preact
  const appRoot =
    config.boundaryManifest && Object.keys(config.boundaryManifest.plans).length
      ? h(
          UncaughtErrorBoundary,
          {
            onError: (error: unknown) => {
              const resource = terminalResource;
              if (resource) {
                resource.dispose();
                engine.flush(resource.fetchUrl);
                engine.flush(resource.resolvedUrl ?? resource.fetchUrl);
              }
              for (const settler of pendingVisitSettlers.values()) {
                settler.reject(error);
              }
              pendingVisitSettlers.clear();
              for (const resolve of viewTransitionWaiters.values()) {
                resolve();
              }
              viewTransitionWaiters.clear();
              activePendingNavigationId = null;
              showTerminalPageError(
                resource
                  ? (resource.resolvedUrl ?? resource.fetchUrl + resource.hash)
                  : currentUrl(),
                { error, dev: config.dev },
              );
            },
          },
          app,
        )
      : app;
  const hasDeferred = Boolean(engine.initialPageData.deferredKeys);
  // Preact renders synchronously, so the engine must be listening before the first commit.
=======
  startTransition(() => {
    // Without these, a render failure no boundary catches leaves the page blank, with or
    // without _error files.
    const rootOptions = {
      onRecoverableError,
      // Void's boundaries report what they catch through reportError(). React would
      // log it a second time.
      onCaughtError: (error: unknown, info: { errorBoundary?: unknown }) => {
        if (!(info.errorBoundary instanceof PageErrorBoundary)) {
          console.error(error);
        }
      },
      onUncaughtError: (error: unknown) => {
        const resource = terminalResource;
        if (resource) {
          resource.dispose();
          engine.flush(resource.fetchUrl);
          engine.flush(resource.resolvedUrl ?? resource.fetchUrl);
        }
        for (const settler of pendingVisitSettlers.values()) {
          settler.reject(error);
        }
        pendingVisitSettlers.clear();
        for (const resolve of viewTransitionWaiters.values()) {
          resolve();
        }
        viewTransitionWaiters.clear();
        activePendingNavigationId = null;
        showTerminalPageError(
          resource ? (resource.resolvedUrl ?? resource.fetchUrl + resource.hash) : currentUrl(),
          { error, dev: config.dev },
        );
      },
    };
    if (!isSsr) {
      createRoot(appEl, rootOptions).render(appRoot);
    } else {
      hydrateRoot(appEl, appRoot, rootOptions);
    }
  });
>>>>>>> new upstream
  engine.start();
  if (!isSsr) {
    render(appRoot, appEl);
  } else if (hasDeferred) {
    SettledSuspense.discardsServerFallback = true;
    hydrate(h(Fragment, null, appRoot, h('template', { id: DEFERRED_SHELL_END_ID })), appEl);
  } else {
    hydrate(appRoot, appEl);
  }

  return { router };
}
