import { lazyWithRetry } from "../utils/lazy.js";
import { ShopPage, MoviesPage, RegisterPage, DashboardPage } from "./pages.js";

// THE APP REGISTRY: every app Nebula OS knows about, in ONE place.
//  - apps with a `component` are normal windows (like in Phase 1)
//  - apps with a `route` are React Router pages shown inside a window
// The desktop icons, start menu, taskbar and terminal all read this list.
// Components are lazy: their code is downloaded when the app is first opened.
const NotesApp = lazyWithRetry(() => import("../apps/NotesApp.jsx"));
const SettingsApp = lazyWithRetry(() => import("../apps/SettingsApp.jsx"));
const TerminalApp = lazyWithRetry(() => import("../apps/TerminalApp.jsx"));
const CalculatorApp = lazyWithRetry(() => import("../apps/CalculatorApp.jsx"));
const HelpApp = lazyWithRetry(() => import("../apps/HelpApp.jsx"));

export const appList = [
  { id: "notes", name: "Notes", description: "Write and save notes", width: 440, height: 480, component: NotesApp, preload: NotesApp.preload },
  { id: "settings", name: "Settings", description: "Theme and wallpaper", width: 420, height: 500, component: SettingsApp, preload: SettingsApp.preload },
  { id: "terminal", name: "Terminal", description: "A small command line", width: 520, height: 380, component: TerminalApp, preload: TerminalApp.preload },
  { id: "calculator", name: "Calculator", description: "Basic calculations", width: 290, height: 430, component: CalculatorApp, preload: CalculatorApp.preload },
  { id: "help", name: "Help", description: "How to use Nebula OS", width: 420, height: 470, component: HelpApp, preload: HelpApp.preload },
  { id: "shop", name: "Shop", description: "Browse products and use the cart", width: 720, height: 520, route: "/shop", preload: ShopPage.preload },
  { id: "movies", name: "Movies", description: "Search movies (OMDb)", width: 720, height: 520, route: "/movies", preload: MoviesPage.preload },
  { id: "register", name: "Register", description: "Create an account or log in", width: 480, height: 560, route: "/register", preload: RegisterPage.preload },
  { id: "dashboard", name: "Dashboard", description: "Your stats and products", width: 760, height: 560, route: "/dashboard", preload: DashboardPage.preload },
];

export function findApp(id) {
  return appList.find((app) => app.id === id);
}

// used by the start menu search: matches the name or the description
export function searchApps(apps, text) {
  const query = text.trim().toLowerCase();
  if (query === "") return apps;
  return apps.filter(
    (app) => app.name.toLowerCase().includes(query) || app.description.toLowerCase().includes(query)
  );
}
