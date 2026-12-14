# Architecture

## Layers

```
main.jsx ── ErrorBoundary (last safety net) ── BrowserRouter ── Theme / Toast / Auth providers ── App
App.jsx  ── Desktop (icons) · AppWindow × n · StartMenu · Taskbar · OfflineBanner · aria-live announcer
AppWindow ── Window (frame: drag, controls) ── ErrorBoundary ── Suspense ── app component  |  AppRoutes
```

`App.jsx` only assembles things. The logic is in hooks and pure functions so it can be tested without rendering the whole desktop.

## State: which tool for what

| State | Tool | Why |
| --- | --- | --- |
| Theme, wallpaper, toasts, logged-in user | **Context API** | needed almost everywhere, changes rarely |
| Cart, product list (loading / error / data), watchlist, activity & usage | **Zustand** (persist for cart, watchlist, activity) | shared between windows and the dashboard; selectors re-render only what changed |
| Form values, open/closed dialogs, current page of a list | `useState` / `useForm` | owned by one component |
| Window list | `useReducer` (`utils/windows.js`) | many related transitions (open, focus, minimize ...) written as a pure reducer |

Zustand actions that run outside render use `store.getState()` so callbacks stay stable (see `activityStore` calls in pages).

## Window manager

`utils/windows.js` is a pure reducer: `open`, `focus`, `close`, `minimize`, `toggleMaximize`, `move`. It guarantees **one window per app** (opening again just focuses and restores it) and cascades new windows. `getFocusedId` = the top-most non-minimized window; `getNextWindowId` implements Alt+Tab (most-recently-used order).

`hooks/useWindowManager.js` wraps the reducer with routing:

- address → window: when the URL changes, the app that owns that path opens or comes to front
- window → address: focusing a window navigates to that window's page
- launches are counted only when a window is really created (feeds the dashboard)

A minimized window is only `hidden`, not unmounted, so typed text, terminal history and calculator state survive.

## Routing

Each routed window renders `<AppRoutes path={win.path}/>`, which uses `<Routes location={path}>`. That is how two windows (Shop on `/shop/cart` and Register on `/register`) can show different pages at the same time while the browser has one address. `/dashboard` is wrapped in `ProtectedRoute`.

## Performance

Measured by reasoning and by the build output, not by profiling in a browser. Each use is placed where there is an actual cost.

- **Code splitting / lazy loading**: all six pages and five small apps use `React.lazy` through `lazyWithRetry` (`utils/lazy.js`), inside `<Suspense>` with a loading screen. A failed chunk download is retried twice (with growing delay), then the window's ErrorBoundary shows a friendly message with a Retry. Desktop icons call `.preload()` on hover/focus.
- **Vite chunks**: `vite.config.js` `manualChunks` puts React, the router and Zustand in separate vendor files that stay cached between deployments. The largest file is `vendor-react` (about 143 kB, 46 kB gzipped); the rest of the app is split into small files (`DashboardPage` about 12 kB is the largest page).
- **`React.memo`**: product card, cart row, movie card and product row (a list item re-renders only when its own data changes); `Window` / `AppWindow` / `AppContent` (dragging changes only x/y, so the app inside does not re-render); `Taskbar`, `Desktop`, `Clock`.
- **`useCallback`**: handlers passed to memoized children (add to cart, quick view, edit/delete, window manager functions). Without stable functions `memo` would do nothing.
- **`useMemo`**: totals, filtered + sorted lists, dashboard statistics, context values, the saved-movie id `Set`.
- **Debounce**: Shop and Movies wait 500 ms after typing stops before calling the API; stale answers are ignored (request counter in the product store, `ignore` flag in effects).

Not used on purpose: memoizing cheap values, or `useMemo` just to look optimized.

## Error handling

- `components/ErrorBoundary.jsx`: reusable class component. It shows a fallback with Try again / Reload, resets when `resetKey` changes (e.g. the window navigates), and shows technical details **only in development**. Placement: one around the whole app (`main.jsx`) and **one per window** (`AppWindow.jsx`), so a crashing app does not take down the desktop.
- Error boundaries **do not catch** errors in event handlers, in async code (`fetch`, timers), or in server rendering. For those: API calls use `try/catch` and show `ErrorMessage` with Retry; `useAsyncError` can hand an async error to the nearest boundary; `App.jsx` listens to `unhandledrejection` and shows a toast.
- `utils/api.js`: `fetchJson` (10 s timeout), `fetchWithRetry` (retries network/5xx, not 4xx), `getFriendlyError` turns technical errors into sentences.
- UI states: `Skeleton*`, `LoadingMessage`, `ErrorMessage` (role alert + Retry), `EmptyMessage`, `OfflineBanner`.

## Accessibility

Semantic landmarks (`main`, `nav`), labelled controls, `aria-live` announcer for window open/close, focus-trapped and focus-restoring `Modal`, roving-tabindex `Tabs`, keyboard-operable `Dropdown` (arrow keys, Escape), desktop icons activate with Enter/Space, keyboard window moving, visible `:focus-visible` outlines, `prefers-reduced-motion` respected, form errors linked with `aria-describedby`. No automated accessibility audit (axe/Lighthouse) was run.

## Security

See README. In short: demo-only localStorage auth (not secure), safe image URLs, validated stored values, no secrets in source, dev-only error details, and the reminder that `VITE_` variables are public.

## Design system

One hand-written stylesheet pair (`index.css` for desktop/UI, `pages.css` for pages), CSS custom properties for colour, spacing and radius. Dark navy/indigo/violet by default; `<html data-theme="light|dark">` swaps the variables. Responsive: on narrow screens windows fill the screen and the taskbar compacts; no horizontal overflow was designed for, but this was **not checked on real devices**.
