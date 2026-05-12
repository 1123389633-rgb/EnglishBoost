# EnglishBoost

EnglishBoost is a Vite + React learning app. It can run locally and can be deployed as a static site to Netlify or Vercel.

## Local Development

Install dependencies:

```cmd
npm.cmd install
```

Start the Vite dev server:

```cmd
npm.cmd run dev
```

Then open:

```text
http://localhost:5173/
```

On Windows, you can also double-click `start-EnglishBoost.bat` to start the dev server and open the browser automatically.

## Environment Variables

The app supports these optional Vite environment variables:

```text
VITE_OPENAI_API_KEY=
VITE_OPENAI_MODEL=gpt-4o-mini
```

Do not put a real API key in this frontend project before deploying it publicly. Any variable prefixed with `VITE_` is bundled for browser use and can be seen by visitors. For a public production deployment, keep `VITE_OPENAI_API_KEY` empty or move OpenAI calls behind a server-side API.

## Build

Create the production build:

```cmd
npm.cmd run build
```

The deployable files are generated in:

```text
dist/
```

The `dist` folder is a static site output and can be deployed directly.

## Netlify Deployment

This project includes `netlify.toml`.

Recommended Netlify settings:

```text
Build command: npm run build
Publish directory: dist
```

The Netlify config redirects all routes to `index.html`, which keeps SPA-style refreshes from returning 404.

## Vercel Deployment

This project includes `vercel.json`.

Recommended Vercel settings:

```text
Framework preset: Vite
Build command: npm run build
Output directory: dist
```

The Vercel config rewrites all routes to `index.html`, which keeps SPA-style refreshes from returning 404.
