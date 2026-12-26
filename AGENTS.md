# AGENTS.md

Inhale is a mindful breathing PWA built for a parent and daughter with plain TypeScript, Vite, and Workbox (no React).

## Reference files

- `prototype-glass/` and `screens/` are read-only approved UX and visual references. Leave `prototype-glass/` untouched; build production code under `src/`.
- Read `docs/adr/0005-organize-features-with-clean-architecture.md` before adding modules or crossing layer boundaries.
- Read `docs/features/mindful-breathing/product-decisions.md`, `docs/features/mindful-breathing/approved-design.md`, and `docs/features/mindful-breathing/ux-flows.md` before changing breathing behavior, labels, or screen states.
- Read `docs/architecture-map.md` for broader stack and deployment context.

## Commands

Requires Node 24+ (pinned in `.nvmrc`).

- `npm run dev` — start the Vite dev server
- `npm run typecheck` — run TypeScript checks (`tsc --noEmit`)
- `npm run build` — run typecheck and Vite production build
- `npm run preview` — serve the built app locally on `127.0.0.1:4173`
- `npm run test:unit` — run Vitest unit tests
- `npm run test:browser` — run Playwright browser tests on Chromium and WebKit
- `npm run lint` — run ESLint, including architecture boundary rules

## Architecture (ADR 0005)

- Organize features under `src/features/{breathing,sessions,settings,auth}/` with `domain/`, `application/`, `infrastructure/`, and `ui/` only where real code exists.
- Keep `domain/` and `application/` pure: no Firebase, DOM, Workbox, or browser adapter imports. Define narrow ports in `application/` and wire concrete adapters in `src/app/`.
- Call across features through each feature's `index.ts` or compose workflows inside `src/app/`. ESLint enforces both layer and cross-feature boundaries.
- Put reusable styles, tokens, and translations in `src/shared/` and service-worker update handling in `src/pwa/`.

## Current phase boundary (core-first)

- Focus on the core breathing app with in-memory adapters behind application ports.
- Defer Firebase Auth, Cloud Firestore, Google Sign-In, Firebase emulators, GitHub Actions CI/CD, hosted Firebase environments, and physical-device PWA install checks until after core breathing is implemented.
- Guest practice is transient in memory. Do not install Firebase packages or add a throwaway `localStorage` guest session database during the core phase.

## Product decisions snapshot

- Use **Sessions** terminology, not "Journal".
- **Stop** records elapsed practice (when signed in) and returns to the ready state.
- Natural completion opens the session summary.
- Initial audio direction is Tibetan bells, kept replaceable behind an audio adapter.
- Proposed default for the Firebase phase: signing out or switching accounts mid-practice discards the unfinished session.

## Testing

- Colocate Vitest unit tests with source files as `src/**/*.test.ts`.
- Keep Playwright E2E tests in `tests/browser/`, covering both Chromium and WebKit.
- Keep inner-layer tests free of DOM and network dependencies by using controlled clocks and in-memory adapters.
