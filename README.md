<div align="center">
  <img src="favicon.svg" alt="CxE Americas Offsite 2025 logo" width="96" />
  <h1>CxE Americas Offsite 2025: Step Tracker</h1>
  <p><strong>Track daily steps and compete across 9 teams at the CxE Americas Offsite 2025 — live leaderboards, weather, dark mode, and offline PWA support in one mobile-first web app.</strong></p>
  <p>Built with HTML, CSS, vanilla JavaScript, and Supabase, with a Microsoft-inspired visual language and a React admin console.</p>
  <p>
    <img src="https://img.shields.io/badge/Mobile%20First-PWA-blue" alt="Mobile First" />
    <img src="https://img.shields.io/badge/Team-Competition-green" alt="Team Competition" />
    <img src="https://img.shields.io/badge/Offline-Ready-orange" alt="Offline Support" />
    <img src="https://img.shields.io/badge/Live-Weather-lightblue" alt="Live Weather" />
    <img src="https://img.shields.io/badge/WCAG-2.1%20AA-purple" alt="Accessibility" />
  </p>
  <p>
    <a href="#features">Features</a> &middot;
    <a href="#quick-start">Quick start</a> &middot;
    <a href="#configuration">Configuration</a> &middot;
    <a href="#license">License</a>
  </p>
  <img src="docs/assets/hero.png" alt="CxE Americas Offsite 2025 Step Tracker screenshot" width="800" />
</div>

> **Live demo:** no hosted demo is currently published. The previous Azure Static Web Apps site has been retired; run the app locally with the steps below.

**Keywords:** step tracker · team step challenge · CxE Americas Offsite 2025 · leaderboard · PWA · offline · Supabase · Open-Meteo · dark mode · accessibility · Microsoft-inspired

## Features

### Team competition

- **9 CxE teams:** CARE, CCP, IDNA, Management, CxE LT, Purview/CES, Scale Enablement, Shared Services, Threat Protection
- Overachiever recognition, live achievement alerts, and team standings

### Tracking and leaderboards

- Personal dashboard with animated progress, daily goal, and Microsoft/Seattle-themed challenges
- Individual and team leaderboards (today / week / total) with progressive loading
- Live display mode for event screens, auto-refreshing every 30 seconds

### Platform

- PWA install, service-worker caching, and full offline use
- Supabase PostgreSQL sync across devices, with localStorage fallback
- Admin SPA at `/admin/dist/` for user management, manual step entry, and diagnostics
- Open-Meteo weather for Redmond, WA, plus the official CxE Americas 2025 Spotify playlist
- WCAG 2.1 AA-oriented markup, keyboard shortcuts (`Alt+1`-`4`, `Ctrl/Cmd+D`, `Escape`)

## Quick start

1. Clone the repo and open `index.html` in a modern browser, or serve the tree locally:

   ```bash
   git clone https://github.com/Manaiakalani/CxEAmericasStepTracker.git
   cd CxEAmericasStepTracker
   npx http-server . -p 4173 -c-1
   ```

2. Register with a display name and CxE team.
3. Log steps. Cloud sync is used when Supabase is reachable; otherwise the app stays on-device.

### Admin

The admin console is a React + shadcn/ui SPA at `/admin/dist/`. The legacy `admin-login.html` and `admin-dashboard.html` pages redirect to it. Authentication uses the Supabase `verify_admin_credentials` RPC: no credentials are embedded in the static HTML. See [`admin/README.md`](admin/README.md) for stack, routes, and build commands.

1. Open `/admin/dist/#/login` (or `/admin-login.html`).
2. Sign in with admin credentials verified against Supabase.
3. Manage users, view analytics, add manual steps.

### Live display

Open `/live-display/` for a presentation view. It refreshes every 30 seconds; a manual refresh is also available. See [`live-display/README.md`](live-display/README.md).

### PWA install

- Chrome/Edge: install button in the address bar
- Safari: Share → Add to Home Screen
- Mobile: “Add to Home Screen” prompt

## Tech stack

- **Main app:** HTML5, CSS3, vanilla JavaScript (no build step), service worker + web app manifest for offline/PWA support
- **Data:** Supabase PostgreSQL (via the Supabase JS client) with `localStorage` fallback
- **Admin console:** React + shadcn/ui SPA, pre-built into `admin/dist/`
- **Integrations:** Open-Meteo weather API, Font Awesome 6, Inter (Google Fonts)
- **Testing:** Playwright E2E across Chromium, Firefox, WebKit, and mobile profiles

## Hosting

This is a static site (HTML/CSS/JS) plus a pre-built admin bundle in `admin/dist/`. Serve the repository root from any static host.

The Azure Static Web Apps site that previously hosted this app has been retired. There is no CI/CD pipeline that deploys on push to `main` or on pull requests. Playwright tests still run on GitHub Actions; they do not publish a site.

## Testing

- Manual checklist: [`TESTING.md`](TESTING.md)
- E2E: `npm install && npx playwright install && npm run test:e2e` (Chromium, Firefox, WebKit, and mobile profiles)
- Playwright starts `http://localhost:4173` via `http-server`

## Configuration

Supabase lives in `supabase-config.js`. Teams, weather coordinates (Redmond, WA: 47.6740, −122.1215), and the Spotify playlist URL are in `script.js`.

```js
const SUPABASE_CONFIG = {
    url: 'https://your-project.supabase.co',
    anonKey: 'your-anon-key'
};
```

## Version history

Current release: **v2.4.1**: Testing & Polish Edition (23 January 2026). Full notes are in [`CHANGELOG.md`](CHANGELOG.md).

| Version | Date | Highlights |
|---------|------|------------|
| **2.4.1** | 2026-01-23 | Playwright E2E, persistence fix, accessibility, UI polish |
| **2.3.0** | 2025-09-24 | Supabase, admin dashboard, live display |
| **2.2.0** | 2025-09-11 | Premium hamburger menu, micro-interactions |
| **2.1.0** | 2025-09-03 | CxE LT team, interactive footer |
| **2.0.0** | 2025-08-28 | Weather API, dark mode, PWA, Spotify |
| **1.5.0** | 2025-08-27 | Challenges, activity widget |
| **1.0.0** | 2025-08-26 | Initial release |

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a feature branch.
2. Keep the service worker cache version bumped when changing cached assets, and preserve the existing accessibility and XSS-sanitization behavior.
3. Run `npm run test:e2e` (or at least the Chromium project) before opening a PR.
4. Never commit Supabase service-role keys or admin credentials.

## License

[MIT](./LICENSE). Weather data from [Open-Meteo](https://open-meteo.com). Icons: Font Awesome 6. Fonts: Inter (Google Fonts). Built for the CxE Americas Offsite 2025.
