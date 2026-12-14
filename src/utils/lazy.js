import { lazy } from "react";

// LAZY LOADING + RETRY.
// React.lazy(() => import("./Page.jsx")) downloads a page only when it is first
// rendered. On a bad connection that download can fail, so we retry a couple of
// times before giving up. If it still fails, the ErrorBoundary around the
// component shows a friendly "could not load" screen.
//
// The returned component also has .preload(): call it on hover / focus so the
// code is already downloaded when the user clicks.
export function importWithRetry(importer, retries = 2, delayMs = 400) {
  return importer().catch((error) => {
    if (retries <= 0) throw error;
    return new Promise((resolve) => setTimeout(resolve, delayMs)).then(() =>
      importWithRetry(importer, retries - 1, delayMs * 2)
    );
  });
}

export function lazyWithRetry(importer) {
  const Component = lazy(() => importWithRetry(importer));
  Component.preload = () => importer().catch(() => {}); // a failed preload is harmless
  return Component;
}

// true when the error means "the JavaScript file for this screen did not download"
export function isChunkLoadError(error) {
  const text = String((error && (error.name + " " + error.message)) || "");
  return /ChunkLoadError|dynamically imported module|Failed to fetch dynamically|Loading chunk|Importing a module script failed/i.test(
    text
  );
}
