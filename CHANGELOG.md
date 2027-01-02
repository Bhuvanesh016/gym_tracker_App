# Changelog

## v2.2 preview 7 — 2027-01-01 (unpublished)

- Warm-ups: four new categories — Upper body (12 items), Lower body (11 items), Volleyball (12 items), Cricket (12 items). Same format as the existing routines (one short cue and a target per item: 10–15 reps where reps make sense, otherwise a duration). No view code changes — the two-level navigation renders categories from `warmups.js`.
- `sw.js`: cache version `setflow-v2-4-preview7`; skipWaiting/clients.claim kept so installed apps pick the update up.
- `test.mjs`: covers the six warm-up routines, the new category list and detail views, and the preview7 cache name.

## v2.2 preview 6 — 2026-12-29 (unpublished)

- Muscle illustrations restored: the `assets/` directory (100 muscle maps and 3 start/finish motion illustrations) is back on `main`, copied from the `native-preview` branch — assets only, no branch merge. Exercise thumbnails and detail-page muscle maps load again instead of showing broken image icons.
- `app.js`: exercise images now hide gracefully when missing (`onerror` hides the image) so a missing file never shows a broken-image icon.
- `sw.js`: cache version `setflow-v2-4-preview6`; skipWaiting/clients.claim kept so installed apps pick the update up.
- `test.mjs`: covers the preview6 cache name and the image fallback on all three exercise image spots.

## v2.2 preview 5 — 2026-12-28 (unpublished)

- Service worker: new versions apply immediately — the install handler calls `self.skipWaiting()` and the activate handler calls `self.clients.claim()`, so an open page is taken over by the new worker instead of waiting on the old cached shell. Previously a new worker installed but stayed waiting while any page was still controlled by the old worker, so the Warm-ups navigation update did not appear after closing and reopening.
- `sw.js`: cache version `setflow-v2-4-preview5`.
- `test.mjs`: covers the worker lifecycle (skipWaiting, clients.claim, preview5 cache name).

## v2.2 preview 4 — 2026-12-28 (unpublished)

- Warm-ups: two-level navigation — the Warm-ups tab now opens a category list (Running, Bouldering, each with its item count) and tapping a category opens that routine's full list, with a back control to the list. Adding a future category is one entry in `warmups.js`; no new view code needed. Items, cues and targets unchanged.
- `sw.js`: cache version `setflow-v2-4-preview4`.
- `test.mjs`: covers the warm-ups category list, detail views, back navigation and nav reset.

## v2.2 preview 3 — 2026-12-28 (unpublished)

- Warm-ups: a new section in the main navigation with Running (12 items) and Bouldering (11 items) routines. Every item shows a short cue and a target — 10–15 reps where reps make sense, otherwise a duration (30 seconds, or 5 minutes for the easy jog and easy traversing).
- `warmups.js`: warm-up data file in the same pattern as `guides.js`/`movement.js`; `sw.js` cache version `setflow-v2-4-preview3` includes it in the offline shell.
- `test.mjs`: covers the warm-ups data and view (both routines render with targets).

## v2.2 preview 2 — 2026-12-26 (unpublished)

- Original detailed draft notes for all 100 catalog exercises: primary/supporting muscles, setup, execution, common mistakes and general safety. General directory reference for 97; direct movement references for three. No full individual review yet.
- 100 locally generated front/back target-region maps and three original start/finish movement schematics. Dark purple = primary, lavender = supporting. Schematic approximations, not clinical anatomy or exact equipment geometry.
- Lazy image thumbnails, accessible detail views, optional asset precache (does not block core shell if an illustration is missing), cache version preview2.
- Native iOS and Android source projects, Capacitor 9 + SQLite, native backup sharing, journal recovery, native package app icon, Xcode 27/Android CI workflow. Native cloud mode is disabled, existing web behavior retained.
- Automated web and storage suites pass; Chromium at 390px and 320px passes library, movement guide and swap workflows, offline reopening including all 103 illustrations, and modal width. Dependency installation, asset bundling and both platform syncs pass. Native compilation, store signing, physical iOS/Android and real Supabase accounts remain unverified.


## v2.2 preview 1 — 2026-12-26 (unpublished)

Base: `main` source archive at `3d5a488299833fcc4a9b9906a3b057621b0b8746`, “updated workout list”. Source archive used because direct Git clone failed in the environment. Live v2.1 catalog was checked: 100 exercises and 54 Legs & hips.

- `movement.js`: static original movement group, rough difficulty and trade-off metadata for all 100 built-ins. Curated ordering for leg press, hip abduction machine, hip adduction machine. Suggestions can be filtered by home availability and equipment, and never use catalog array positions as user's exercise IDs. Three referenced text guides; no artwork.
- `app.js`: add Favorites/Recent filtering, exercise history and a chart of best kg, reps or seconds per session (last six sessions), alternatives in the library and active workout. Replacing exercises copies only incomplete sets, resets weight to zero, resets repetitions/seconds to defaults when tracking units change, preserves finished sets and the active rest timer. Optional changes to a linked saved routine require an exact, unique match of the source routine and its tracked slot. Session-only is default. Stale or ambiguous routine links and pre-preview workouts can only be updated in the session. No automatic conversion of a previous set's load.
- `index.html`, `style.css`: use separate offline metadata script and additional mobile-friendly controls/cards while retaining the existing visual design.
- `sw.js`: cache version `setflow-v2-4-preview1`; includes `movement.js` in the offline shell.
- `test.mjs`: extends the offline suite with coverage for catalog metadata, custom IDs, duplicate/ambiguous matches, distinct inward/outward hip alternatives, filters, swaps, unit changes, timer, reopen, history and per-account favorites/substitutions. Node v24.24.0 passed original baseline and expanded tests.
- `README.md`, `HANDOFF.md`, `ROADMAP.md`, `ASSET_LICENSES.md`: release notes, build and testing status, references and remaining work.

Unchanged: `config.js` (baseline placeholders), `cloud.js`, `cloud.css`, `setup.sql`, `SETUP.md`, existing manifest, icons and hosting configuration. No API or SQL migration. The updated UI was not run in a real browser: Chromium is missing in the execution environment. Physical iPhone/Android, service-worker update activation, real-account sync and artwork remain unverified. Do not treat this as a release candidate yet.

## v2.1 — live baseline

100 built-in exercises, including 54 Legs & hips; filters/search; visual rest countdown; optional cloud sync; offline PWA.
