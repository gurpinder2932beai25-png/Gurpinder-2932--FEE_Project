import { Component } from "react";
import { env } from "../config/env.js";
import { isChunkLoadError } from "../utils/lazy.js";

// ERROR BOUNDARY: a class component (boundaries still must be classes) that
// catches errors thrown while React RENDERS its children. Instead of a white
// screen, it shows a friendly fallback, and the rest of the desktop keeps working.
//
// What a boundary does NOT catch (React rule):
//   - errors inside event handlers (onClick ...)
//   - errors inside async code (fetch, setTimeout, promises)
//   - errors in the boundary itself
// For those, use try/catch or the useAsyncError() hook (src/hooks/useAsyncError.js).
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // DEVELOPMENT: full details in the console. PRODUCTION: one short line, no stack
    // trace and no component tree, so nothing internal is exposed.
    if (env.isDev) {
      console.error("[Nebula OS] " + (this.props.name || "App") + " crashed:", error, info.componentStack);
    } else {
      console.error("[Nebula OS] " + (this.props.name || "App") + " crashed (" + error.name + ")");
    }
    if (this.props.onError) this.props.onError(error, info);
  }

  componentDidUpdate(prevProps) {
    // if the parent changes resetKey (e.g. user navigates), try rendering again
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset() {
    this.setState({ error: null });
    if (this.props.onReset) this.props.onReset();
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return <ErrorFallback error={error} name={this.props.name} onRetry={this.reset} fullScreen={this.props.fullScreen} />;
  }
}

export function ErrorFallback({ error, name = "This app", onRetry, fullScreen = false }) {
  const chunkProblem = isChunkLoadError(error);

  return (
    <div className={"error-fallback" + (fullScreen ? " error-fallback--full" : "")} role="alert">
      <div className="error-fallback__icon" aria-hidden="true">!</div>
      <h2>{chunkProblem ? name + " could not be loaded" : "Something went wrong in " + name}</h2>
      <p className="hint">
        {chunkProblem
          ? "The files for this app did not download. Check your connection, then try again."
          : "The rest of Nebula OS is still working. You can try again or close this window."}
      </p>

      <div className="row row--center">
        {/* a failed download is cached by React.lazy, so only a page reload can fix it */}
        {chunkProblem ? (
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Reload page</button>
        ) : (
          onRetry && <button type="button" className="btn btn--primary" onClick={onRetry}>Try again</button>
        )}
      </div>

      {/* error details are only shown while developing */}
      {env.isDev && (
        <details className="error-fallback__details">
          <summary>Technical details (development only)</summary>
          <pre>{String(error && (error.stack || error.message || error))}</pre>
        </details>
      )}
    </div>
  );
}
