# Deployment

SOLARIS is a static Vite SPA and can be hosted on any free static platform.

## Vercel

1. Import the repository.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`

`vercel.json` rewrites all routes to `index.html`.

## Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`

`netlify.toml` includes the SPA redirect.

## Local production check

```bash
npm run build
npm run preview
```
