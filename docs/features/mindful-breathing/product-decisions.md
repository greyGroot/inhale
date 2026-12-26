# Confirmed product decisions

- Current approved visual direction: Glass v2, both light and dark themes. See `approved-design.md`. Glass is the only design; the previous prototype has been removed.

- Platform: mobile-first PWA installed through the browser on iPhone and Android. Chosen stack: plain TypeScript, Vite, Firebase Auth, Cloud Firestore, Firebase Hosting, and Workbox. See `../../architecture-map.md`.
- Keep the current continuous breathing-screen layout and session logic.
- Bottom controls: +1 minute, Play/Pause, Stop.
- Before starting, +1 minute is disabled and does not change the timer. Set the initial duration in Settings (1–30 minutes); duration rounds to a full breathing cycle.
- During practice, +1 minute extends by the smallest whole number of cycles totaling at least one minute.
- Pause freezes the phase and clocks; show a quiet pause symbol on the chart.
- Stop saves elapsed practice to Sessions (for signed-in accounts) and returns to ready; natural completion opens the session summary. Guest practice is transient and is not saved.
- Use the term **Sessions** (not "Journal") for the practice history.
- Signed-in accounts use Google Sign-In and Cloud Firestore with SDK-managed offline caching to sync sessions (deduplicated) and personal settings (latest saved wins) across devices. Offline practice before sign-in stays available once app resources are cached. See `../../idea-brief.md`.
- Offline audio guidance offers a choice between spoken phase cues, distinct gentle tones, and mute. Exact cues and assets remain for specification.
- Keep whole/half-second timing units, live timing calculations and English/Ukrainian language selection.
- No notes or activity heatmap.

These decisions supersede older exploratory prototype assumptions. Note that `prototype-glass/` remains an unchanged local-only, silent browser UX reference. Latest automated prototype checks could not execute earlier because of host launcher error HRESULT 0x80070020; real iPhone/Android device and browser verification is still required.
