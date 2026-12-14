# Nebula OS (Phase 3)

A browser-based desktop operating system built with **React 18, Vite, React Router 7, Zustand 5, the Context API and plain (Vanilla) CSS**. JavaScript only (no TypeScript), no UI framework.

Phase 3 turns the Phase 2 project into a tested, optimized, deployable capstone: Jest test suite, lazy-loaded pages, error boundaries, accessibility work, environment config, deployment configs and a redesigned desktop (Start menu, themes, wallpapers, live clock, system tray, real dashboard).

> **Security notice.** The login/registration is a **frontend demo**. Accounts and passwords are kept in plain text in the browser's `localStorage`, which is **not secure** and is **not production authentication**. Do not type a real password. See [Security](#security).

## Quick start

```bash
npm install
cp .env.example .env     # then put your free OMDb key in VITE_OMDB_KEY (Movies app only)
npm run dev              # http://localhost:5173
```

Get a free OMDb key at https://www.omdbapi.com/apikey.aspx. Everything except the Movies app works without it (Movies shows setup steps instead).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | development server |
| `npm run build` | production build into `dist/` |
| `npm run preview` | serve the production build locally (port 4173) |
| `npm run lint` | ESLint over the whole project |
| `npm test` | run all Jest tests once |
| `npm run test:watch` | Jest in watch mode |
| `npm run test:coverage` | tests + coverage report (`coverage/`, thresholds enforced) |

## Apps

| App | Description |
| --- | --- |
| Notes | add / edit / delete notes, saved in `localStorage`, `Ctrl+S` saves |
| Settings | theme (Dark / Light / System), wallpaper presets + custom colour, clear activity history |
| Terminal | `help`, `date`, `whoami`, `echo`, `open <app>`, `clear` |
| Calculator | basic arithmetic |
| Help | how to use Nebula OS |
| Shop | products from a REST API: search, category, sort, server-side pagination, cart, checkout (demo) |
| Movies | OMDb search with infinite scroll / load more, details, watchlist |
| Register | registration + login forms with validation (demo auth) |
| Dashboard | protected: real usage/shopping/watchlist stats, recent activity, product CRUD, profile |

## Desktop features

- Windows: drag (mouse or arrow keys), minimize (state is kept), maximize/restore, close animation, no duplicate windows, taskbar buttons
- Start menu: app search, recent apps, quick links (cart, settings), user profile, log in / log out
- Taskbar tray: online status, cart badge, theme toggle, live clock and date
- Themes (dark default, light, system) and wallpaper customization, remembered across visits
- Offline banner, toast messages, skeleton loaders, error and empty states with Retry

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl + Space` | open / close the Start menu |
| `Alt + Tab` or ``Alt + ` `` | switch windows (add `Shift` to go backwards). Many operating systems keep `Alt+Tab` for themselves, so ``Alt+` `` is the reliable one |
| `Escape` | close the Start menu / dialogs / dropdowns |
| `Ctrl + S` | save the note (only while in Notes) |
| Arrow keys | move a focused window (`Shift` = bigger steps) |

No shortcut is a plain letter, and none fire while you type in an input.

## Routes

| Address | Page |
| --- | --- |
| `/shop`, `/shop/cart` | Shop, Cart |
| `/movies` | Movies |
| `/register`, `/register/login` | Register, Login |
| `/dashboard` | Dashboard (protected) |
| anything else | 404 shown inside the window |

The address bar follows the focused window, and opening an address (link, back button, typed URL) opens the window that owns it. Direct visits to nested routes work on the hosts below because of the SPA rewrite rules.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_OMDB_KEY` | (empty) | your OMDb key |
| `VITE_OMDB_API_URL` | `https://www.omdbapi.com/` | movie API address |
| `VITE_PRODUCTS_API_URL` | `https://dummyjson.com` | product API address |

All access goes through `src/config/env.js`. **Every `VITE_` variable is copied into the public JavaScript bundle**, so anyone can read it in the browser (the OMDb key also shows in the network tab, because OMDb only accepts it as a URL parameter). That is acceptable for a free public key, but **never put a private secret in a `VITE_` variable**. `.env` is git-ignored; if you ever committed one, rotate the key.

## Security

- Demo auth: plain-text passwords in `localStorage`, no server, no hashing, no sessions, no tokens. A real system needs a backend that hashes passwords, issues secure `HttpOnly` cookies or tokens and enforces authorization on every request. `ProtectedRoute` only hides a page in the UI.
- Image URLs from APIs are only used if they are `http(s)` (`src/utils/safeUrl.js`).
- Values read back from `localStorage` (theme, wallpaper) are validated, not trusted.
- Error details are shown only in development; production users see a friendly message.
- Unhandled promise rejections are caught globally and shown as a toast.

## Project structure

```
src/
  App.jsx  AppRoutes.jsx  main.jsx
  apps/        Notes, Settings, Terminal, Calculator, Help
  pages/       Shop, Cart, Movies, Register, Login, Dashboard
  components/  Window, AppWindow, Desktop, Taskbar, StartMenu, ErrorBoundary, ProductManager ...
    ui/        Modal, Dropdown, Tabs, Pagination, Skeleton, StatusMessage, OfflineBanner ...
  hooks/       window manager, shortcuts, form, clock, debounce, online status ...
  store/       Zustand: cart, products, watchlist, activity
  context/     Theme, Toast, Auth
  utils/       pure logic (cart, validators, windows reducer, api, dashboard ...)
  config/      env, app registry, lazy pages, wallpapers
  __tests__/   components, pages, apps, hooks, stores, utils + App integration test
```

## More documentation

- [TESTING.md](TESTING.md): how to run tests, structure, results
- [ARCHITECTURE.md](ARCHITECTURE.md): state, windows, routing, performance and error handling
- [DEPLOYMENT.md](DEPLOYMENT.md): Vercel and Netlify instructions
- [CHANGELOG.md](CHANGELOG.md): Phase 2 to Phase 3

## Status of verification

Lint, the Jest suite (404 tests), coverage and the production build were executed locally and pass. The app has **not** been deployed by me, and it has not been click-tested in a real browser (only through Jest/jsdom and by requesting the preview server with curl). See [TESTING.md](TESTING.md#limitations).
