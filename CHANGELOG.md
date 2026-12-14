# Changelog

## 3.0.0 - Phase 3 (production capstone)

### Fixed first
- The Phase 2 folder was in a broken Git merge state: conflict markers in 9 files and a corrupted `main.jsx`. Resolved (kept the Phase 2 side), then verified lint and build before adding features.

Hardening done while rewriting (not claimed as Phase 2 bugs):
- Window drag uses one stable handler pair so listeners are always removed (also on close mid-drag).
- The product store starts in the loading state so the Shop shows a skeleton, not "No products found", on first paint.
- Out-of-date API answers are ignored when the user types quickly.

### Testing (new)
- Jest 29 + jsdom + React Testing Library + jest-dom + user-event, Babel config, CSS/asset/env mocks, setup file.
- 46 suites / 404 tests (unit, integration, UI); coverage about 97% statements / 98% lines; thresholds enforced.
- Scripts: `test`, `test:watch`, `test:coverage`.

### Performance
- `React.lazy` + `Suspense` for Shop, Cart, Movies, Register, Login, Dashboard and the small apps, with retry on failed chunk download and preload on icon hover/focus.
- Vite `manualChunks` for React, router and Zustand.
- `memo`, `useMemo`, `useCallback` where they prevent real re-renders (documented in ARCHITECTURE.md).

### Production architecture
- Reusable `ErrorBoundary` (root + one per window), `useAsyncError`, global unhandled-rejection toast.
- `Skeleton`, `LoadingScreen`, `StatusMessage` (error + Retry, empty), `OfflineBanner`.
- `utils/api.js`: timeout, retry, friendly errors. `.env` support through `src/config/env.js`; `.env.example`.
- Accessibility pass (focus trap, roving tabs, keyboard dropdown, live announcements, focus-visible, reduced motion).
- Security hardening: demo-auth warnings, safe image URLs, validated localStorage values.
- ESLint config (flat) with react, hooks and refresh rules.

### Desktop / UI
- New design: dark navy/indigo/violet, light theme, system theme, wallpaper presets + custom colour.
- Start menu (search, recent apps, quick links, profile, settings, log out), live clock/date, tray (online status, cart, theme).
- Window manager rewritten as a reducer + hook; no duplicate windows; minimize keeps state; keyboard move; close animation.
- Shortcuts: `Ctrl+Space`, `Alt+Tab` / ``Alt+` ``, `Escape`, `Ctrl+S` (Notes). They ignore typing in inputs.
- Dashboard with real data: app usage, cart, orders, watchlist by decade, recent activity, product CRUD, profile.
- New `activityStore`; `ProductManager` with filter, sort, stats.

### Deployment
- `vercel.json`, `netlify.toml`, `public/_redirects`, `.gitignore`, env files.

### Docs
- README rewritten; TESTING, ARCHITECTURE, DEPLOYMENT and this CHANGELOG added.

### Dependencies added (dev only)
`jest`, `jest-environment-jsdom`, `babel-jest`, `@babel/core`, `@babel/preset-env`, `@babel/preset-react` (pinned to major 7), `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`. No new runtime dependencies.

### Known limitations
- Demo authentication is not secure (by design, documented).
- Not deployed and not click-tested in a real browser by the author.
- `Alt+Tab` is often captured by the OS; use ``Alt+` ``.
- The OMDb key is visible in the browser.
