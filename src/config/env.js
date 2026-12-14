// THE ONLY FILE THAT READS import.meta.env.
// Vite replaces these values at BUILD time. Everything starting with VITE_ is
// copied into the browser bundle, so NEVER put a private secret in a VITE_
// variable. (The OMDb key is a free, rate-limited public key.)
// Keeping this in one file also lets Jest swap it for a plain object.
const raw = import.meta.env;

export const env = {
  omdbKey: raw.VITE_OMDB_KEY || "",
  omdbApiUrl: raw.VITE_OMDB_API_URL || "https://www.omdbapi.com/",
  productsApiUrl: raw.VITE_PRODUCTS_API_URL || "https://dummyjson.com",
  appVersion: raw.VITE_APP_VERSION || "3.0.0",
  isDev: Boolean(raw.DEV),
  isProd: Boolean(raw.PROD),
};
