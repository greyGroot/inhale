# Inhale

Inhale is a mindful breathing Progressive Web App (PWA) for a parent and daughter. It uses plain TypeScript, Vite, and Workbox with no frontend framework.

## Prerequisites

- Node.js 24+ (see `.nvmrc`) and npm

## Getting started

```bash
npm ci
npm run dev
```

## Available commands

- `npm run dev` — start the local Vite dev server
- `npm run typecheck` — check TypeScript types
- `npm run build` — run typecheck and build for production
- `npm run preview` — preview the production build locally at `http://127.0.0.1:4173`
- `npm run lint` — run ESLint, including feature and clean-architecture boundary checks
- `npm run test:unit` — run Vitest unit tests (`src/**/*.test.ts`)
- `npm run test:browser` — run Playwright browser tests on Chromium and WebKit

### Playwright OS dependencies on Ubuntu

If Chromium or WebKit system libraries are missing on Ubuntu, install them once with:

```bash
sudo env "PATH=/home/serhii/.local/node-v24/bin:$PATH" ./node_modules/.bin/playwright install-deps chromium webkit
```

## Design reference

`prototype-glass/` and `screens/` hold the preserved, read-only UX and visual references. Do not modify `prototype-glass/`.

## Deferred milestone

The repository is currently in the core-first local phase. Guest practice stays transient in memory behind application ports. Firebase Auth, Cloud Firestore, Google Sign-In, Firebase emulators, GitHub Actions CI/CD, hosted Firebase environments, and physical-device PWA installation checks are deferred until after the core breathing app is implemented.

## Contributor guide

See [AGENTS.md](AGENTS.md) for architecture rules, product decisions, and testing expectations.
# inhale-factory
