# SetFlow

A mobile-first, installable and offline-capable workout tracker for gym and home sessions. Log weights, repetitions or timed sets, build routines and track progress. No account is needed for guest mode; Supabase accounts are optional.

- [Current live app](https://bhuvanesh016.github.io/gym_tracker_App/) (baseline v2.1 as of December 26, 2026)
- [Developer handoff](HANDOFF.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Optional cloud setup](SETUP.md)

## This package: v2.2 preview 4 (not deployed)

Adds movement-based alternatives, safe substitutions during an active workout, favorites, recently performed movements, exercise-specific history and charts, and detailed draft instructions for every one of the 100 built-in exercises. Also adds a Warm-ups section with Running and Bouldering routines, each item with a short cue and a target; the Warm-ups tab opens a category list and tapping a category shows that routine's full list. Includes 100 original front/back muscle-highlight maps and three pilot start/finish movement schematics (leg press, hip abduction and hip adduction). The remaining 97 motion diagrams and individual accuracy review are still pending. Related movements are suggestions, not equivalent loads or individualized training advice. Full movement-content verification and device tests are release gates.

## Run the development checks

```sh
node test.mjs
python -m http.server 8000 --bind 127.0.0.1
```

Use Node 22+. No installation or build is required. With a disposable guest profile, open http://127.0.0.1:8000/ and follow the manual checks in HANDOFF.md. Data is local to each browser origin/profile. Export a private backup before switching devices or updating. Preserve the repository's existing `config.js` on upload and do not rerun `setup.sql` for this preview. Never publish personal workouts or credentials.

## Native development

Android and iOS Capacitor source projects and an offline SQLite-backed guest preview are included in `native/`. The [native guide](NATIVE.md) describes building on a GitHub-hosted macOS runner (no personal Mac necessary), Android preview APK, backup migration, test gates and signing requirements. Native compilation, signing and physical-device tests are not complete; no installer is included.

## Deployment

The preview is deliberately unpublished. Review the changed files and complete the device/manual release checks before approving a push to `main`. GitHub Pages serves the repository root; all app paths are relative. No backend or database changes are needed. Do not update live services without the project owner's approval.

Optional browser regression test (requires Playwright and a Chromium installation): serve the repository root at http://127.0.0.1:8000/ and run `node scripts/browser-check.cjs`. Use `SETFLOW_TEST_URL` to check another local path; `CHROMIUM_EXECUTABLE` can select an installed browser. The script creates disposable browser contexts, never uses your real account.
