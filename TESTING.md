# Testing

Framework: **Jest 29** (not Vitest) with `jest-environment-jsdom`, **React Testing Library**, `@testing-library/jest-dom` and `@testing-library/user-event`. JSX is compiled by `babel-jest` using `babel.config.cjs`.

## Commands

```bash
npm test                # run everything once
npm run test:watch      # re-run on save
npm run test:coverage   # tests + coverage report in ./coverage (open coverage/index.html)
npx jest src/__tests__/pages          # one folder
npx jest -t "adds, subtracts"          # tests by name
```

## Layout

```
src/__tests__/
  utils/        pure logic: cart, products, validators, windows reducer, api, safeUrl ...
  stores/       Zustand stores (cart, products, watchlist, activity)
  hooks/        useForm, useDebounce, useLocalStorage, useWindowManager, shortcuts ...
  components/   Modal, Dropdown, Tabs, Pagination, Window, Taskbar, StartMenu, ProductManager ...
  pages/        Shop, Cart, Movies, auth flow, Dashboard
  apps/         Notes, Settings, Calculator, Terminal, Help
  App.test.jsx  the whole desktop together
```

Tests follow Arrange / Act / Assert and have descriptive names. They query by role and accessible name (like a user or a screen reader), not by CSS class where possible.

## Configuration (`jest.config.cjs`)

- CSS and image imports are replaced by empty/fake modules (`src/__mocks__`).
- `import.meta.env` is Vite-only syntax, so everything reads env through `src/config/env.js`, which Jest swaps for `src/__mocks__/env.js` (test key and test URLs, so no test can hit a real API).
- `src/test/setupTests.js`: jest-dom matchers, `TextEncoder` polyfill (React Router 7), `matchMedia` / `IntersectionObserver` / `scrollIntoView` stubs, and `localStorage.clear()` before every test.
- `src/test/renderWithProviders.jsx` renders a component inside the Theme, Toast and Auth providers and a `MemoryRouter`.
- `fetch` is replaced per test with a fake; no test uses the network.

## What is covered

| Required scenario | Where |
| --- | --- |
| Add to cart, remove, totals | `pages/ShopPage`, `pages/CartPage`, `stores/cartStore`, `utils/cart` |
| Register + login | `pages/AuthFlow` |
| Protected dashboard | `pages/AuthFlow`, `pages/DashboardOverview`, `App` |
| Notes persistence | `apps/NotesApp` (unmount and remount keeps notes) |
| Movie search | `pages/MoviesPage` (debounce, errors, load more, details, watchlist) |
| Product CRUD | `components/ProductManager` |
| Form validation | `utils/validators`, `hooks/useForm`, `pages/AuthFlow`, `components/ProductManager` |
| Buttons, modal, dropdown, tabs | `components/Modal`, `Dropdown`, `Tabs` and the pages above |
| Loading / error / empty states | `components/StatusComponents`, Shop, Movies, ProductManager |
| Pagination | `components/Pagination`, `pages/ShopPage` |
| Desktop window controls | `components/Window`, `components/Taskbar`, `App` (minimize keeps state, maximize, close, no duplicates) |
| Start menu, shortcuts | `components/StartMenu`, `hooks/useKeyboardShortcuts`, `App` |
| Error boundary | `components/ErrorBoundary`, `App` (a crashing app only breaks its own window) |
| Error handling | unhandled promise rejection toast, offline banner (`App`) |

## Results (run on 28 Nov 2026, in the build container)

```
Test Suites: 46 passed, 46 total
Tests:       404 passed, 404 total

Statements : 97.41%
Branches   : 91.13%
Functions  : 96.11%
Lines      : 98.11%
```

Coverage thresholds in `jest.config.cjs` (utils 90%, store 90%, hooks 85%, global 80% lines) are enforced: `npm run test:coverage` fails if coverage drops below them. Re-run it yourself to confirm on your machine; do not rely on this table.

`src/config/env.js` reports 0% because Jest replaces it with a mock (it is three lines of config). `src/main.jsx` is excluded from coverage (it only mounts the app).

## Limitations

- jsdom is not a browser: layout, CSS, real drag with a mouse, animations and focus rings are **not** verified by these tests. Test visually in a real browser (desktop, tablet and phone widths) before submitting.
- `Alt+Tab` handling is tested by dispatching key events; a real OS usually intercepts it before the browser.
- Tests of the Movies app and Shop use fake API answers, not the real OMDb/DummyJSON.
- Coverage shows lines that ran, not that the assertions are strong; the tests assert behaviour (what the user sees and what the stores contain), but review them with that in mind.
