import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional custom fallback. When omitted, a default error card renders. */
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Top-level safety net. Catches render-phase exceptions in the descendant
 * tree and shows a recoverable error card instead of unmounting the whole
 * app to a white screen. Note: error boundaries do NOT catch async errors,
 * event-handler errors, or errors thrown in effects — those still need
 * try/catch or query error states at the call site.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="min-h-screen flex items-center justify-center bg-surface px-6">
        <div className="max-w-md text-center">
          <span className="material-symbols-outlined text-6xl text-primary mb-4 block">
            error
          </span>
          <h1 className="text-3xl font-black text-on-surface mb-3">
            Something went wrong
          </h1>
          <p className="text-secondary mb-6">
            An unexpected error occurred. You can try reloading the page or going back home.
          </p>
          {import.meta.env.DEV && this.state.error && (
            <pre className="mb-6 text-left text-xs bg-black/5 rounded-lg p-3 overflow-auto max-h-48">
              {this.state.error.message}
            </pre>
          )}
          <div className="flex gap-3 justify-center">
            <button
              onClick={this.handleReset}
              className="bg-primary text-on-primary font-bold py-2.5 px-5 rounded-lg hover:opacity-90 transition"
            >
              Try again
            </button>
            <a
              href="/"
              className="border border-primary text-primary font-bold py-2.5 px-5 rounded-lg hover:bg-primary/5 transition"
            >
              Go home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
