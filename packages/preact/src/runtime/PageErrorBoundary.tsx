<<<<<<< void-preact
import { Component, type ComponentChildren, type ComponentType } from 'preact';
import { Suspense, lazy } from 'preact/compat';
import { clientPageError, type ClientPageBoundary, type ErrorPageProps } from 'void/pages-client';
=======
import React, { Component, Suspense, lazy } from 'preact/hooks';
import type { ReactNode } from 'preact/hooks';
import { reportPageError } from 'void/pages-client';
import type { ClientPageBoundary, ErrorPageProps, PageError } from 'void/pages-client';
>>>>>>> new upstream

type PreactPageBoundary = ClientPageBoundary<ComponentType<ErrorPageProps>>;

type Props = {
  boundary: PreactPageBoundary;
  generation: number;
  dev?: boolean;
  children?: ComponentChildren;
  onFailure(): void;
};

<<<<<<< void-preact
type State = { generation: number; error: unknown; failed: boolean };
=======
type BoundaryState = {
  generation: number;
  failed: boolean;
  /** Set once the failure is reported, in the commit that caught it. */
  pageError: PageError | null;
};
>>>>>>> new upstream

const fallbacks = new Map<string, ComponentType<ErrorPageProps>>();
function fallbackFor(boundary: PreactPageBoundary) {
  let fallback = fallbacks.get(boundary.id);
  if (!fallback) {
    fallback = lazy(boundary.load);
    fallbacks.set(boundary.id, fallback);
  }
  return fallback;
}

/** Native boundaries recover only descendants, so fallback failures reach the parent. */
export class PageErrorBoundary extends Component<Props, State> {
  state: State = {
    generation: this.props.generation,
    failed: false,
    pageError: null,
  };
  static getDerivedStateFromProps(props: Props, state: State): State | null {
    return props.generation !== state.generation
      ? { generation: props.generation, failed: false, pageError: null }
      : null;
  }
<<<<<<< void-preact
  // Preact would catch the fallback's own failure here too. Rethrowing passes it to the parent,
  // as React does.
  componentDidCatch(error: unknown): void {
    if (this.state.failed) {
      throw error;
    }
    this.setState({ error, failed: true });
=======
  static getDerivedStateFromError(): Partial<BoundaryState> {
    return { failed: true };
  }
  componentDidCatch(error: unknown): void {
    // The root's onCaughtError skips this boundary, so this is the one report.
    this.setState({ pageError: reportPageError(error, this.props.dev) });
>>>>>>> new upstream
    this.props.onFailure();
  }
  render(): ComponentChildren {
    if (this.state.failed) {
      const Fallback = fallbackFor(this.props.boundary);
      const { pageError } = this.state;
      return pageError ? (
        <Suspense fallback={null}>
          <Fallback error={pageError} />
        </Suspense>
      ) : null;
    }
    return this.props.children;
  }
}
