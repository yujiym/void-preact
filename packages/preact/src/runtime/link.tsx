import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, HTMLAttributes, VNode } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useRef } from 'preact/hooks';
<<<<<<< void-preact
=======
import type { JSX, ReactNode } from 'preact/hooks';
import type {
  MouseEvent,
  MouseEventHandler,
  HTMLAttributes,
  FocusEventHandler,
  TouchEventHandler,
  TouchEvent,
  FocusEvent,
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
} from 'preact/hooks';
>>>>>>> new upstream
import {
  handleLinkClick,
  linkStatusAttributes,
  matchResolvedLink,
  linkPrefetchStrategies,
  observeLinkVisible,
  prefetchLink,
  resolveLink,
} from 'void/pages-client';
import type {
  BaseLinkProps,
  LinkStatus,
  LinkStatusMatch,
  LinkStatusOptions,
} from 'void/pages-client';
import { RouterContext } from './context.ts';
import { useNavigation } from './use-navigation.ts';

type CommonProps = BaseLinkProps & {
  children?: ReactNode | ((status: LinkStatus) => ReactNode);
};

export type LinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps>;

type LinkEventHandlers = Pick<
  HTMLAttributes<HTMLElement>,
  'onClick' | 'onFocus' | 'onMouseDown' | 'onMouseEnter' | 'onMouseLeave' | 'onTouchStart'
>;

export function useLinkStatus(
  href: BaseLinkProps['href'],
  { method, data, activeMatch }: LinkStatusOptions = {},
): LinkStatus {
  const router = useContext(RouterContext);
  const status = useMemo(
    () => matchResolvedLink(router, resolveLink({ href, method, data }), activeMatch),
    [activeMatch, data, href, method, router],
  );
  return useMatchedLinkStatus(status);
}

/** Keeps one object per status value so memoized children and effects skip unchanged updates. */
function useMatchedLinkStatus(match: LinkStatusMatch): LinkStatus {
  const { current, active } = match;
  const pending = match.pending(useNavigation());
  return useMemo(() => ({ current, active, pending }), [active, current, pending]);
}

function LinkContent({
  match,
  render,
}: {
  match: LinkStatusMatch;
  render: (status: LinkStatus) => JSX.Element;
}): JSX.Element {
  const status = useMatchedLinkStatus(match);
  return useMemo(() => render(status), [render, status]);
}

export function Link({
  href,
  method = 'GET',
  data,
  preserveScroll = false,
  preserveState = false,
  replace = false,
  reloadDocument = false,
  viewTransition,
  prefetch,
  cacheFor,
  activeMatch,
  onNavigate,
  children,
  style,
  onClick: onClickProp,
  onMouseEnter: onMouseEnterProp,
  onMouseLeave: onMouseLeaveProp,
  onFocus: onFocusProp,
  onMouseDown: onMouseDownProp,
  onTouchStart: onTouchStartProp,
  ...rest
}: LinkProps): VNode {
  const router = useContext(RouterContext);
  const elementRef = useRef<HTMLElement | null>(null);
  const setElementRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element;
  }, []);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const link = useMemo(
    () => resolveLink({ href, method, data, prefetch, reloadDocument }),
    [data, href, method, prefetch, reloadDocument],
  );
  const { isGet } = link;
  const defaultStrategy = router?._prefetchDefaultStrategy;
  const strategies = useMemo(
    () => linkPrefetchStrategies({ prefetch, reloadDocument }, { isGet }, defaultStrategy),
    [defaultStrategy, isGet, prefetch, reloadDocument],
  );
  const statusMatch = useMemo(
    () => matchResolvedLink(router, link, activeMatch),
    [activeMatch, link, router],
  );
  const hoverDelay = router?._hoverDelay ?? 75;

  const doPrefetch = useCallback(
    () => prefetchLink(router, link.href, cacheFor),
    [cacheFor, link.href, router],
  );

  const onClick = useCallback(
    (event: MouseEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onClickProp?.(event as any);
      handleLinkClick(event, router, link, {
        data,
        preserveScroll,
        preserveState,
        replace,
        reloadDocument,
        viewTransition,
        onNavigate,
      });
    },
    [
      data,
      link,
      onClickProp,
      onNavigate,
      preserveScroll,
      preserveState,
      reloadDocument,
      replace,
      router,
      viewTransition,
    ],
  );

  const onMouseEnter = useCallback(
    (event: MouseEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onMouseEnterProp?.(event as any);
      if (event.defaultPrevented) {
        return;
      }
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
      hoverTimerRef.current = setTimeout(doPrefetch, hoverDelay);
    },
    [doPrefetch, hoverDelay, onMouseEnterProp],
  );

  const onMouseLeave = useCallback(
    (event: MouseEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onMouseLeaveProp?.(event as any);
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
    },
    [onMouseLeaveProp],
  );

  const onFocus = useCallback(
    (event: FocusEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onFocusProp?.(event as any);
      if (!event.defaultPrevented) {
        doPrefetch();
      }
    },
    [doPrefetch, onFocusProp],
  );

  const onMouseDown = useCallback(
    (event: MouseEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onMouseDownProp?.(event as any);
      if (!event.defaultPrevented) {
        doPrefetch();
      }
    },
    [doPrefetch, onMouseDownProp],
  );

  const onTouchStart = useCallback(
    (event: TouchEvent) => {
      // oxlint-disable-next-line no-explicit-any -- anchor and button handler types do not merge
      onTouchStartProp?.(event as any);
      if (!event.defaultPrevented) {
        doPrefetch();
      }
    },
    [doPrefetch, onTouchStartProp],
  );

  useEffect(() => {
    if (strategies.length === 0) {
      return;
    }

    if (strategies.includes('mount')) {
      doPrefetch();
    }

    const stopObserving =
      strategies.includes('visible') && elementRef.current
        ? observeLinkVisible(elementRef.current, doPrefetch)
        : null;

    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      stopObserving?.();
    };
  }, [doPrefetch, strategies]);

  const eventHandlers = useMemo(() => {
    const handlers: LinkEventHandlers = {
      onClick,
      onFocus: onFocusProp,
      onMouseDown: onMouseDownProp,
      onMouseEnter: onMouseEnterProp,
      onMouseLeave: onMouseLeaveProp,
      onTouchStart: onTouchStartProp,
    };

    if (strategies.includes('hover')) {
      handlers.onMouseEnter = onMouseEnter;
      handlers.onMouseLeave = onMouseLeave;
      handlers.onFocus = onFocus;
      handlers.onTouchStart = onTouchStart;
    }

    if (strategies.includes('click')) {
      handlers.onMouseDown = onMouseDown;
      handlers.onTouchStart = onTouchStart;
    }

    return handlers;
  }, [
    onClick,
    onFocus,
    onFocusProp,
    onMouseDown,
    onMouseDownProp,
    onMouseEnter,
    onMouseEnterProp,
    onMouseLeave,
    onMouseLeaveProp,
    onTouchStart,
    onTouchStartProp,
    strategies,
  ]);

  const resolvedStyle = useMemo(
    () => ({
      touchAction: 'manipulation',
      ...(style as CSSProperties | undefined),
    }),
    [style],
  );

<<<<<<< void-preact
  if (link.isGet) {
    return (
      <a
        ref={setElementRef}
        href={link.href}
        style={resolvedStyle}
        {...activeAttributes}
        {...pendingAttributes}
        {...(rest as Record<string, unknown>)}
        {...eventHandlers}
      >
        {children}
      </a>
    );
  }

=======
>>>>>>> new upstream
  return (
    <LinkContent
      match={statusMatch}
      render={(status) => {
        const attributes = linkStatusAttributes(status);
        const content = typeof children === 'function' ? children(status) : children;
        if (link.isGet) {
          return (
            <a
              ref={setElementRef}
              href={link.href}
              style={resolvedStyle}
              {...attributes}
              {...rest}
              {...eventHandlers}
            >
              {content}
            </a>
          );
        }

        return (
          <button
            ref={setElementRef}
            type="button"
            style={resolvedStyle}
            {...attributes}
            {...rest}
            {...eventHandlers}
          >
            {content}
          </button>
        );
      }}
    />
  );
}
