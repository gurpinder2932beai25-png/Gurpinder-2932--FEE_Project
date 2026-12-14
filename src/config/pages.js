import { lazyWithRetry } from "../utils/lazy.js";

// CODE SPLITTING: every page is its own JavaScript file (chunk). Vite sees the
// dynamic import() and creates a separate file, which the browser only
// downloads the first time the page is shown.
export const ShopPage = lazyWithRetry(() => import("../pages/ShopPage.jsx"));
export const CartPage = lazyWithRetry(() => import("../pages/CartPage.jsx"));
export const MoviesPage = lazyWithRetry(() => import("../pages/MoviesPage.jsx"));
export const RegisterPage = lazyWithRetry(() => import("../pages/RegisterPage.jsx"));
export const LoginPage = lazyWithRetry(() => import("../pages/LoginPage.jsx"));
export const DashboardPage = lazyWithRetry(() => import("../pages/DashboardPage.jsx"));
