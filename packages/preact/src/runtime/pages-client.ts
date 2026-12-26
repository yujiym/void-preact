<<<<<<< void-preact
import { Component, Fragment, h, hydrate, render, type ComponentChildren, type ComponentType } from 'preact';
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
=======
import React, {
  Suspense,
  startTransition,
  use,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
>>>>>>> new upstream
  useState,
} from 'preact/hooks';
<<<<<<< void-preact
import { memo } from 'preact/compat';
=======
import type { ComponentType, Dispatch, SetStateAction } from 'preact/hooks';
import { createRoot, hydrateRoot } from 'react-dom/client';
>>>>>>> new upstream
import {
  createRouterFacade,
  createVoidRouter,
  deferredPropError,
  idleNavigationState,
  pageBoundarySlots,
  showTerminalPageError,
} from 'void/pages-client';
import type {
  NavigationState,
  PagesClientConfig,
  PageUpdateOptions,
  VoidRouter,
} from 'void/pages-client';
import type { PageObject } from 'void/pages-protocol';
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

// oxlint-disable-next-line no-explicit-any -- component props are narrowed by generated route types
type ComponentModule = { default: ComponentType<any> };
type PreactPageData = PageObject;
type PreactComponent = ComponentModule['default'];

export type PreactPagesConfig = Readonly<{
  boundaryManifest?: BoundaryManifest;
  dev?: boolean;
  hotPageModule?: (id: string) => ComponentModule | undefined;
  components: Record<string, () => Promise<ComponentModule>>;
  layoutTree: Record<string, Array<string>>;
  routeMeta: Record<string, { island?: boolean; prerender?: boolean; clientProps?: boolean }>;
  /** Page id for a decoded pathname. */
  matchRoute(path: string): string | null;
  /** Loads the prefetch context modules whose factories build each page's `prefetch` context. */
  prefetchContext?: () => Promise<ReadonlyArray<{ default?: unknown }>>;
  routingRules?: ReadonlyArray<ClientRoutingRule>;
  staticPageData: boolean;
  staticPageDataFastPath: boolean;
  viewTransitions: boolean;
  prefetchHoverDelay: number;
  prefetchDefaultCacheFor: CacheForResult;
  prefetchDefaultStrategy?: LinkPrefetchValue;
  cacheVisitedPageData?: boolean;
  scrollRestoration?: boolean;
  /** Show this fallback for client visits whose destination remains pending at the next paint. */
  navigationFallback?: ComponentType<{ initialPageData: PageObject }>;
}>;
=======
import { ErrorsContext, ParamsContext, RouterContext, SharedContext } from './context.ts';
import { DEFERRED_SHELL_DIGEST } from './deferred-shell.ts';
import { PageErrorBoundary } from './PageErrorBoundary.tsx';
import { RouterNavigationProvider } from './use-navigation.ts';

// oxlint-disable-next-line no-explicit-any -- component props are narrowed by generated route types
type ReactComponent = ComponentType<any>;

export type ReactPagesConfig = PagesClientConfig<ReactComponent> &
  Readonly<{
    /** Show this fallback for client visits whose destination remains pending at the next paint. */
    navigationFallback?: ComponentType<{ initialPageData: PageObject }> | undefined;
  }>;
>>>>>>> new upstream

export type PreactPagesClient = Readonly<{
  router: VoidRouter;
}>;

/** A page the router asked React to render. */
type RenderedReactPage = Readonly<{
  pageData: PageObject;
  component: ReactComponent;
  layouts: ReadonlyArray<ReactComponent>;
  /** Keys the page element; a new key mounts a new instance. */
  key: string;
  /** Resets the page's error boundaries on each update. */
  generation: number;
  discardPageData(this: void): void;
  /** The page prefetch it was rendered from, which its router facade reports. */
  prefetchSignal: AbortSignal | undefined;
}>;

/** What the app shows: a page, the URL it renders at, and a visit React suspends on. */
type ReactPagesView = Readonly<{
  page: RenderedReactPage;
  url: string;
  pending: Promise<void> | null;
}>;

type DeferredResource = Promise<unknown>;

type DeferredResourceState =
  | {
      status: 'pending';
      resolve(value: unknown): void;
      reject(error: unknown): void;
    }
  | { status: 'resolved' | 'rejected' };

<<<<<<< void-preact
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
  | { type: 'reveal'; resource: PreactPageResource }
  | { type: 'finish'; resource: PreactPageResource; location: string }
  | { type: 'fail'; resource: PreactPageResource; location: string }
  | { type: 'abandon'; resource: PreactPageResource; location: string };

=======
>>>>>>> new upstream
const deferredState = new WeakMap<object, DeferredResourceState>();
const EMPTY_PARAMS: Record<string, string> = {};
const EMPTY_QUERY: Record<string, unknown> = {};

<<<<<<< void-preact
let terminalResource: PreactPageResource | null = null;
let activePendingNavigationId: number | null = null;
// The URL the prerendered HTML was rendered with, while it differs from the browser URL. The
// hydration commit clears it before effects run, so effects and later renders read the browser URL.
let prerenderedUrl: string | null = null;
let scheduleVisit:
  | ((url: string, options?: VisitOptions) => Promise<PreactPageData | undefined>)
  | null = null;

=======
>>>>>>> new upstream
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

function rejectDeferredResource<T>(ref: T, error: string, status?: number): T {
  if (typeof ref !== 'object' || ref === null) {
    return ref;
  }
  const state = deferredState.get(ref);
  if (state?.status === 'pending') {
    state.reject(deferredPropError(error, status));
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

/**
 * The navigation state hooks read. Action transitions can delay React updates made inside
 * them, including a visit's start and end; keep the latest destination available
 * synchronously throughout those renders.
 */
<<<<<<< void-preact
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
  }
}

function createRouter(engine: PageNavigationEngine<PreactComponent>): VoidRouter {
  const readPage = createRouterPageReader();
  const router: VoidRouter = {
    prefetchScope: engine.prefetchScope,
    _hoverDelay: engine._hoverDelay,
    _prefetchDefaultStrategy: engine._prefetchDefaultStrategy,
    get url() {
      return new URL(currentUrl(), window.location.origin);
    },
    get path() {
      return this.url.pathname;
    },
    get query() {
      return this.url.searchParams;
    },
    get params() {
      return {};
=======
function createLatestNavigationStore() {
  let snapshot = idleNavigationState();
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
>>>>>>> new upstream
    },
    set: (navigation: NavigationState) => {
      snapshot = navigation;
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

// A prerendered page hydrates with the URL its HTML was built for. Its hydration commit moves it
// to the browser URL in a transition, which renders after the page's mount effects run. Until the
// next route change, the router that page reads reports the browser URL, so those effects see the
// visitor's query.
let hydratedRoute: { page: RenderedReactPage; url: string } | null = null;

function renderedRouteUrl(page: RenderedReactPage, url: string): string {
  return hydratedRoute?.page === page ? hydratedRoute.url : url;
}

// Memoized so a navigation state update re-renders only the components that read it.
<<<<<<< void-preact
const RouteResource = memo(function RouteResource({
  resource,
  onCommit,
=======
const RouteView = React.memo(function RouteView({
  view,
  getShownPage,
  onRendered,
  onHydrated,
>>>>>>> new upstream
  config,
}: {
<<<<<<< void-preact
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
=======
  view: ReactPagesView;
  getShownPage: () => { url: string; query: Record<string, unknown> };
  onRendered: (view: ReactPagesView) => void;
  onHydrated: () => void;
  config: ReactPagesConfig;
}): React.ReactNode {
  // A visit still loading at the next paint suspends here, so the navigation fallback shows
  // while the page on screen stays mounted.
  if (view.pending) {
    use(view.pending);
  }
  const { page, url } = view;
  const outerRouter = React.useContext(RouterContext);
  // Record the commit before a child's layout effect can start another visit.
  useInsertionEffect(() => {
    onRendered(view);
  }, [onRendered, view]);
  useLayoutEffect(onHydrated, [onHydrated]);

  const { pageData } = page;
>>>>>>> new upstream
  const routeParams = pageData.params ?? EMPTY_PARAMS;
  const routeQuery = pageData.query ?? EMPTY_QUERY;
  const routeRouter = useMemo(() => {
    if (!outerRouter) {
      throw new Error('pages: Missing router context for the page outlet.');
    }
    // Each page reads the URL it rendered with, so the page leaving during a transition keeps
    // its own until the next one commits.
    return createRouterFacade(
      outerRouter,
      () => renderedRouteUrl(page, url),
      () => routeParams,
      () => routeQuery,
      () => page.prefetchSignal,
      getShownPage,
    );
<<<<<<< void-preact
  }, [outerRouter, pageDataUrl, resource.fetchUrl, resource.hash, routeParams, routeQuery, result]);

  const PageComponent = result.component;
=======
  }, [outerRouter, page, url, routeParams, routeQuery, getShownPage]);

>>>>>>> new upstream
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
              generation: page.generation,
              dev: config.dev,
              onFailure: page.discardPageData,
            },
            child,
          ),
        element,
      );
<<<<<<< void-preact
  let element: ComponentChildren = h(PageComponent, pageData.props);
  for (let i = result.layouts.length - 1; i >= 0; i--) {
    const Layout = result.layouts[i];
    element = h(Layout, null, wrap(element, i + 1));
=======
  let element: React.ReactNode = React.createElement(page.component, {
    ...pageData.props,
    key: page.key,
  });
  for (let i = page.layouts.length - 1; i >= 0; i--) {
    const Layout = page.layouts[i];
    element = React.createElement(Layout, null, wrap(element, i + 1));
>>>>>>> new upstream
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

<<<<<<< void-preact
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
        const navigation = navigationForResource(prepared);

        activePendingNavigationId = prepared.id;
        dispatch({ type: 'begin', resource: prepared, navigation });

        return prepared.shell.then(
          (result) => {
            if (activePendingNavigationId === prepared.id) {
              activePendingNavigationId = null;
            }
            dispatch({ type: 'finish', resource: prepared, location: currentUrl() });
            return result?.pageData;
          },
          (error: unknown) => {
            if (activePendingNavigationId === prepared.id) {
              activePendingNavigationId = null;
            }
            dispatch({ type: 'fail', resource: prepared, location: currentUrl() });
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
      ),
    ),
  );
}
=======
/** How the router reaches React state, registered once the app has mounted. */
type ReactPagesBridge = {
  setView: Dispatch<SetStateAction<ReactPagesView>>;
  setNavigation: Dispatch<SetStateAction<NavigationState>>;
  /** Starts a transition that `useNavigation()` reports as loading. */
  startRevealTransition: (reveal: () => void) => void;
};
>>>>>>> new upstream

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

<<<<<<< void-preact
export async function startPreactPages(config: PreactPagesConfig): Promise<PreactPagesClient> {
  terminalResource = null;
  viewTransitionWaiters.clear();
  pendingVisitSettlers.clear();
  committedResources.clear();
  activePendingNavigationId = null;
  prerenderedUrl = null;

  const engine = await createPageNavigationEngine({
=======
export async function startPreactPages(config: ReactPagesConfig): Promise<ReactPagesClient> {
  const { navigationFallback, ...routerConfig } = config;
  let bridge: ReactPagesBridge | null = null;
  // Router updates before the app mounts change the view it starts with.
  let initialView: ReactPagesView | null = null;
  let initialNavigation = idleNavigationState();
  const latestNavigation = createLatestNavigationStore();
  let pageGeneration = 0;
  // The page whose render the router waits for before committing its visit.
  let pendingRender: {
    page: RenderedReactPage;
    url: string;
    resolve(this: void, rendered: boolean): void;
    reject(error: unknown): void;
  } | null = null;
  // The ready promise of a visit whose fallback is showing.
  let shownPending: Promise<void> | null = null;

  const updateView = (change: (view: ReactPagesView) => ReactPagesView, transition = false) => {
    if (!bridge) {
      if (initialView) {
        initialView = change(initialView);
      }
      return;
    }
    const { setView, startRevealTransition } = bridge;
    if (transition) {
      startRevealTransition(() => setView(change));
    } else {
      setView(change);
    }
  };

  const {
    router,
    initialPageData,
    initialComponent,
    initialLayouts,
    initialPageKey,
    initialRouteUrl,
    start,
    commitInitialRender,
    failNavigation,
  } = await createVoidRouter<ReactComponent>({
    ...routerConfig,
>>>>>>> new upstream
    adapter: {
      createDeferred: createDeferredResource,
      resolveDeferred: resolveDeferredResource,
      rejectDeferred: rejectDeferredResource,
      isLoading: isDeferredResourceLoading,
      applyUpdate(pageData, component, layouts, options: PageUpdateOptions) {
        // A newer page replaces one whose transition has not committed; React may never render it.
        pendingRender?.resolve(false);
        const page: RenderedReactPage = {
          pageData,
          component,
          layouts,
          key: options.pageKey,
          generation: ++pageGeneration,
          discardPageData: options.discardPageData,
          prefetchSignal: options.prefetchSignal,
        };
        // Over a fallback the page replaces it at once; otherwise the current page stays until
        // the next one is ready.
        const transition = shownPending === null;
        shownPending = null;
        return new Promise<boolean>((resolve, reject) => {
          pendingRender = { page, url: options.url, resolve, reject };
          // A newer visit replaces this one while the page on screen stays, even one that renders
          // nothing (an action answered with errors). Put that page back, so the pending
          // transition never reveals this one: the view queue now ends with it.
          options.superseded.addEventListener(
            'abort',
            () => {
              if (pendingRender?.page !== page) {
                return;
              }
              pendingRender = null;
              shownPending = null;
              updateView(() => ({ ...viewOnScreen, pending: null }));
              resolve(false);
            },
            { once: true },
          );
          updateView(() => ({ page, url: options.url, pending: null }), transition);
        });
      },
      ...(navigationFallback && {
        showPending(ready: Promise<void>) {
          shownPending = ready;
          updateView((view) => ({ ...view, pending: ready }));
          void ready.then(() => {
            if (shownPending === ready) {
              shownPending = null;
            }
            updateView((view) => (view.pending === ready ? { ...view, pending: null } : view));
          });
        },
      }),
    },
    onRouteChange(url) {
      hydratedRoute = committingHydration ? { page: initialPage, url } : null;
      // React can replay this update over a suspended transition to another page.
      const { page } = viewOnScreen;
      viewOnScreen = { ...viewOnScreen, url };
      updateView((view) => (view.page !== page || view.url === url ? view : { ...view, url }));
    },
    onNavigationChange(navigation) {
      if (navigation.state !== 'idle') {
        latestNavigation.set(navigation);
      }
      if (bridge) {
        bridge.setNavigation(navigation);
      } else {
        initialNavigation = navigation;
      }
    },
  }).catch((error: unknown) => {
    showTerminalPageError(undefined, { error, dev: config.dev });
    throw error;
  });
  setActionRouter(router);

  const initialPage: RenderedReactPage = {
    pageData: initialPageData,
    component: initialComponent,
    layouts: initialLayouts,
    key: initialPageKey,
    generation: 0,
    discardPageData() {},
    prefetchSignal: undefined,
  };
  initialView = { page: initialPage, url: initialRouteUrl, pending: null };
  // The view React last committed, at the URL the router last reported for it.
  let viewOnScreen = initialView;

  const appEl = document.getElementById('app');
  if (!appEl) {
    throw new Error('pages: Missing #app element for Void Preact pages hydration.');
  }

<<<<<<< void-preact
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
  engine.start();
  if (!isSsr) {
    render(appRoot, appEl);
  } else if (hasDeferred) {
    SettledSuspense.discardsServerFallback = true;
    hydrate(h(Fragment, null, appRoot, h('template', { id: DEFERRED_SHELL_END_ID })), appEl);
  } else {
    hydrate(appRoot, appEl);
  }
=======
  let initialRenderCommitted = false;
  let committingHydration = false;
  const getShownPage = () => ({
    url: renderedRouteUrl(viewOnScreen.page, viewOnScreen.url),
    query: viewOnScreen.page.pageData.query ?? EMPTY_QUERY,
  });
  const onRendered = (view: ReactPagesView) => {
    viewOnScreen = view;
    const { page } = view;
    if (pendingRender?.page === page) {
      const { resolve } = pendingRender;
      pendingRender = null;
      resolve(true);
    }
  };
  const onHydrated = () => {
    if (viewOnScreen.page === initialPage && !initialRenderCommitted) {
      initialRenderCommitted = true;
      appEl.setAttribute('data-hydrated', 'true');
      // A transition waits for Suspense boundaries that are still dehydrated, where an urgent
      // update would replace their server HTML with the fallback. Those boundaries hydrate
      // with the browser URL, so one that renders the query falls back to a client render.
      committingHydration = true;
      startTransition(commitInitialRender);
      committingHydration = false;
    }
  };

  const NavigationFallback = navigationFallback;

  function App(): React.ReactNode {
    const [view, setView] = useState(
      () => initialView ?? { page: initialPage, url: initialRouteUrl, pending: null },
    );
    const [navigation, setNavigation] = useState(initialNavigation);
    const [isTransitionPending, startRevealTransition] = useTransition();
    const lastNavigation = useSyncExternalStore(
      latestNavigation.subscribe,
      latestNavigation.getSnapshot,
      latestNavigation.getSnapshot,
    );

    useInsertionEffect(() => {
      bridge = { setView, setNavigation, startRevealTransition };
      return () => {
        bridge = null;
      };
    }, [startRevealTransition]);

    const navigationValue = useMemo<NavigationState>(() => {
      if (navigation.state !== 'idle' || !isTransitionPending) {
        return navigation;
      }
      return { ...lastNavigation, state: 'loading' };
    }, [isTransitionPending, lastNavigation, navigation]);

    const routerValue = useMemo(
      () =>
        createRouterFacade(
          router,
          () => renderedRouteUrl(view.page, view.url),
          undefined,
          undefined,
          undefined,
          getShownPage,
        ),
      [view.page, view.url],
    );

    return React.createElement(
      RouterContext.Provider,
      { value: routerValue },
      React.createElement(
        RouterNavigationProvider,
        { value: navigationValue },
        React.createElement(
          Suspense,
          {
            fallback:
              NavigationFallback && navigation.state !== 'idle'
                ? React.createElement(NavigationFallback, { initialPageData })
                : null,
          },
          React.createElement(RouteView, { view, getShownPage, onRendered, onHydrated, config }),
        ),
      ),
    );
  }

  const isSsr = appEl.getAttribute('data-void-ssr') !== 'false';
  const appRoot = React.createElement(App);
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
        failNavigation(error);
        const failed = pendingRender;
        pendingRender = null;
        let url = currentUrl();
        if (failed) {
          // The router drops the visit's page data and rejects the visit.
          failed.reject(error);
          url = failed.url;
        } else if (viewOnScreen.page !== initialPage) {
          viewOnScreen.page.discardPageData();
          url = viewOnScreen.url;
        }
        showTerminalPageError(url, { error, dev: config.dev });
      },
    };
    if (!isSsr) {
      createRoot(appEl, rootOptions).render(appRoot);
    } else {
      hydrateRoot(appEl, appRoot, rootOptions);
    }
  });
  start();
>>>>>>> new upstream

  return { router };
}
