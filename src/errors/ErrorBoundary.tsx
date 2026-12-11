import { Component } from 'react';
import type { ReactNode } from 'react';
import { isReloading } from './loadErrors';

type ErrorBoundaryProps = {
  /** What to show instead of `children` once something in them throws while rendering. */
  fallback: (error: unknown) => ReactNode;
  /** Shown instead of the fallback while the page reloads itself to pick up a deploy's new files; nothing by default. */
  reloading?: ReactNode;
  /** When this changes (the path, say), the boundary tries `children` again. */
  resetKey?: unknown;
  children: ReactNode;
};

type ErrorBoundaryState = { failed: boolean; error: unknown; resetKey: unknown };

/**
 * Keeps an error from taking the whole page down: a file that didn't download or a bug while rendering shows
 * `fallback` in place of `children`, and the rest of the page stays. React logs the error to the console.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false, error: undefined, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
    return { failed: true, error };
  }

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: ErrorBoundaryState) {
    if (Object.is(props.resetKey, state.resetKey)) return null;
    return { failed: false, error: undefined, resetKey: props.resetKey };
  }

  render() {
    const { fallback, reloading = null, children } = this.props;
    if (!this.state.failed) return children;
    // The page is about to come back with the new files: no need to say anything went wrong
    if (isReloading()) return reloading;
    return fallback(this.state.error);
  }
}
