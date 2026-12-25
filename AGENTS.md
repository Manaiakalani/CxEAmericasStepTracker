# AGENTS.md

## What this is

CxE Americas Offsite 2025 Step Tracker: a **static** HTML/CSS/JS PWA (no build step for the main site) with a separately-built React admin SPA. Supabase PostgreSQL sync with localStorage fallback; Open-Meteo weather; live display for event screens.

## Commands

```bash
npm install
npm run dev                # http-server . on http://localhost:4173 (no cache)
npm run test:e2e           # Playwright (Chromium/Firefox/WebKit + mobile profiles)
npm run test:e2e:headed    # / :debug variants exist
```

The main site is edited in place (`index.html`, `script.js`, `supabase-config.js`, CSS files at the root). The admin console is a React + shadcn/ui SPA with its own package/build — see `admin/README.md`; the pre-built bundle is served at `/admin/dist/` (legacy `admin-login.html` / `admin-dashboard.html` redirect to it).

## CI / Deploy

- `.github/workflows/playwright.yml` (push/PR to main): installs, `npx playwright install --with-deps chromium`, `npx playwright test --project=chromium`. Tests only — **no deploy pipeline exists**; the old Azure Static Web Apps site is retired.
- Serve the repo root from any static host; nothing builds on push to `main`.

## Architecture & pitfalls

- Admin auth uses the Supabase `verify_admin_credentials` RPC — never embed credentials in static HTML. Config: `SUPABASE_CONFIG` in `supabase-config.js`; teams/weather/playlist constants live in `script.js`.
- Playwright starts `http-server . -p 4173 -c-1` itself (see `playwright.config.ts`); five browser projects, parallel across files.
- Service worker + offline support are core: `tests/service-worker.spec.ts` guards them; bump the SW cache version when changing cached assets.
- XSS sanitization is spec-covered (`tests/xss-sanitize.spec.ts`) — keep user input escaped/sanitized end-to-end.
- WCAG 2.1 AA orientation and keyboard shortcuts (`Alt+1`–`4`, `Ctrl/Cmd+D`, `Escape`) are part of the spec suite; don't regress them.
- Don't delete `admin/dist/` thinking it's build output to regenerate on the fly — the site links to the committed bundle; rebuild it from `admin/` when admin source changes.
- The live display (`/live-display/`) auto-refreshes every 30 s; keep it self-contained.
