# Deployment

> Nothing has been deployed by the author of these files. The configuration below is ready to use but you have to run the deployment yourself, and you should open the deployed URL and test it.

The app is a static single-page application. `npm run build` produces `dist/` (HTML, JS, CSS). Any static host works if it:

1. serves `index.html` for unknown paths (so `/shop/cart` works on refresh or direct visit), and
2. has `VITE_OMDB_KEY` set **at build time** (Vite inlines it while building; changing it later needs a rebuild).

## Before you deploy

```bash
npm ci
npm run lint
npm test
npm run test:coverage
npm run build
npm run preview        # open http://localhost:4173 and try /shop/cart directly
```

## Vercel

Config: `vercel.json` (build command, `dist` output, SPA rewrite, cache headers).

Dashboard route:
1. Push the project to GitHub (make sure `.env` is **not** committed; it is in `.gitignore`).
2. Vercel -> Add New -> Project -> import the repository. Framework: Vite (detected).
3. Build command `npm run build`, output directory `dist` (already in `vercel.json`).
4. Settings -> Environment Variables: add `VITE_OMDB_KEY` for Production (and Preview if wanted).
5. Deploy. Then open `https://<your-app>.vercel.app/shop/cart` directly to confirm the rewrite works.

CLI route: `npm i -g vercel`, `vercel`, then `vercel --prod`.

## Netlify

Config: `netlify.toml` (build, publish `dist`, `/* -> /index.html` 200, cache headers). `public/_redirects` holds the same rule as a fallback.

1. Push to GitHub (without `.env`).
2. Netlify -> Add new site -> Import from Git. Build command `npm run build`, publish directory `dist`.
3. Site configuration -> Environment variables: add `VITE_OMDB_KEY`.
4. Deploy, then open `/dashboard` and `/shop/cart` directly.

Drag-and-drop route: run `npm run build` locally and drop the `dist` folder on https://app.netlify.com/drop (the key is whatever was in your local `.env` at build time).

## Environment variables

| Name | Needed | Notes |
| --- | --- | --- |
| `VITE_OMDB_KEY` | for Movies | public in the final bundle |
| `VITE_OMDB_API_URL` | no | default OMDb address |
| `VITE_PRODUCTS_API_URL` | no | default DummyJSON |

`.env.development` / `.env.production` hold only public addresses (no key). Put your key in `.env` or `.env.local` locally (git-ignored) and in the host's dashboard for deployments.

## After deploying: checklist

- [ ] Home page loads, no console errors
- [ ] `/shop/cart`, `/register/login`, `/dashboard` open directly and after refresh
- [ ] Movies search works (key was set before the build)
- [ ] An unknown address such as `/abc` shows the in-window 404, not a host error
- [ ] Works on a phone-width screen and on a throttled network (DevTools)

## Troubleshooting

- **Blank page / 404 on refresh**: the rewrite is missing; check `vercel.json` / `netlify.toml` was deployed from the repo root.
- **Movies says "One-time setup" on the live site**: `VITE_OMDB_KEY` was missing during the build. Add it and redeploy.
- **Old version after redeploy**: hard refresh; `index.html` is not cached long-term, assets are hashed.
- **Chunk load error after a new deploy while a tab was open**: the old tab asks for files that no longer exist. The app retries and then offers a reload.

## Limitations of a static deployment

There is no backend. The login is the localStorage demo (see README Security) and must not be used for real accounts. The OMDb key is visible to visitors.
