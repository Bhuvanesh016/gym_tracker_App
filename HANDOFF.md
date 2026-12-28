# Preview 2 continuation — 2026-12-26

See README.md, CHANGELOG.md, ROADMAP.md and **NATIVE.md** for current progress. The following handoff preserves the preview 1 history and operating constraints, but its content/illustration/browser-test status is superseded. Preview 2: 100 draft exercise guides, 100 schematic muscle maps, 3 start/finish illustrations, Chromium browser checks and native source scaffold with tested storage adapter. No live service change. Remaining: 97 motion diagrams, per-exercise accuracy review, physical-device verification, actual native builds and signing. Do not publish without owner approval.

# SetFlow | v2.2 preview 1 developer handoff

SetFlow is an installable workout log for gym and home sessions on iPhone and Android. The next release should help people recognize movements and find substitutes when equipment is unavailable.

- [Repository](https://github.com/Bhuvanesh016/gym_tracker_App) · [Live app](https://bhuvanesh016.github.io/gym_tracker_App/) · [Deployments](https://github.com/Bhuvanesh016/gym_tracker_App/actions)
- Verified December 26, 2026: main commit `3d5a488299833fcc4a9b9906a3b057621b0b8746` (updated workout list) and deployed v2.1 library with 100 built-ins / 54 Legs & hips. This is an **unpublished v2.2 preview 1** built on that archive. The direct Git clone failed; this is an extracted source archive, not a Git checkout. Compare the remote before applying changes.
- GitHub Pages serves the root of main. Keep index.html at the top level. Older packages had a site subfolder. This archive already has the correct layout.
- The repository and deployed frontend are public. Keep personal data, workout exports, credentials, account identifiers and private conversations out of the repository.

## Start here on a new laptop

Clone the repository once, then enter its directory. If you already cloned it, check git status and pull with git pull --ff-only before editing.

```sh
git clone https://github.com/Bhuvanesh016/gym_tracker_App.git
cd gym_tracker_App
git status
git log -1 --oneline
node test.mjs
```

Use Node 22 or later for the offline tests. There is no package installation or build step. To preview on a personal computer with Python installed, run `python -m http.server 8000 --bind 127.0.0.1` in the repository and open http://127.0.0.1:8000/. Stop with Ctrl+C. Use a disposable browser profile and sample data. Test the production subpath on GitHub Pages too.

## What ships in v2.1

- Six starter routines, custom routines and exercises, live workouts, previous set suggestions, kg/reps or timed sets, history, personal records, weekly goal and progress chart.
- 100 built-in exercises, including 54 matching Legs & hips. Search names and aliases such as RDL, inner thigh and outer thigh. Filter by location, muscle group and equipment. Open a movement to see its last logged sets or add it to a session.
- A sticky visual rest countdown starts on set completion. Default 60 seconds. Presets of 30, 60, 90 and 120 seconds, custom duration, disable, extend, skip and restart. Preserve the visual-only choice. No sound, vibration or lock-screen notification work is requested.
- Guest mode, JSON backup/restore, offline app shell and optional Supabase email/password accounts. Cloud configuration and real cross-device behavior are unverified. The supplied config.js uses placeholders and disables public registration.
- The light neutral background, dark text, purple accents, lime action buttons, rounded cards and one-handed phone layout define the existing design.

## File map

| File | Role |
|---|---|
| index.html, style.css | App shell and mobile layout |
| app.js | Catalog, filters, routines, session actions, timer, history, validation, import and export |
| movement.js | Static movement group, difficulty estimate, trade-offs and pilot guides keyed by normalized name; never saved in snapshots |
| cloud.js, cloud.css | Auth forms, profile storage, REST requests, token refresh, optimistic revision checks, conflict UI |
| config.js | Public Supabase URL and publishable key only. Keep existing configured values during updates |
| sw.js | Offline asset list and cache version. Preview uses setflow-v2-4-preview1 |
| app.webmanifest, icon-192.png, icon-512.png | Installation metadata and icons |
| _headers | Optional host-specific headers. Do not depend on GitHub Pages applying them |
| setup.sql, SETUP.md | Optional Supabase setup, access controls, account management and verification |
| test.mjs | Node smoke tests with a simulated DOM and simulated API |

## Data integrity rules

1. Guest storage uses localStorage key setflow.1. Account copies are scoped by project and user ID. Browser profiles, installed app storage and origins can differ. Export privately before switching. Sign-in does not automatically upload guest records. Import replaces the selected profile.
2. An exercise ID is an index in that user's exercises array. The first 30 positions are historical. A returning user may already have custom exercises at index 30 and beyond. expandLibrary appends missing names without moving existing records. Never reorder or replace this array to match a new catalog. Sort only the displayed results.
3. Use a stable catalog key or a normalized name mapping for illustrations and alternatives. Resolve each user's local ID at selection time. Avoid guessing a match for ambiguous custom names. Preserve custom names, tracking units, timers, saved routines, completed sets and previous records.
4. The cloud table public.setflow_states holds one JSON snapshot per user with an integer revision, protected by row-level security. Updates compare revisions. Concurrent changes require a user choice, with backups available. There is no automatic merge. Keep illustrations, media and static instructions out of snapshots. The SQL payload limit is 2 MB.
5. Keep the public client free of secret keys, service role credentials and database passwords. Guest data is browser-local. Project admins can access cloud data. Never treat an unguessable URL or a hidden signup button as access control.
6. Keep paths relative for /gym_tracker_App/. Change cacheName in sw.js for each frontend release. Retain offline support and avoid caching cloud requests. An unavailable optional illustration must not break installation.

## Upload the previous baseline release (historical instructions; do not follow for this preview)

1. Export workouts first. Review the existing root config.js. Keep that version if configured. The archive's config.js is a template.
2. Extract the archive. On the [repository page](https://github.com/Bhuvanesh016/gym_tracker_App), select Add file → Upload files. Select the extracted files directly. Omit config.js if the repository already has one. Leave the existing README.md in place. Do not upload the ZIP, its parent directory, or personal backups.
3. For an existing unchanged v2.0 checkout the minimal update is app.js, style.css, sw.js and HANDOFF.md. Include test.mjs, SETUP.md and setup.sql for full development context. If the remote has other edits, compare first and merge those changes.
4. Review the file list. Commit to main if allowed, or use a branch and merge a reviewed pull request. Suggested message is “SetFlow v2.1: expand exercise library and add developer handoff”.
5. Check Actions for a successful Pages deployment. Close all open app windows and reopen online. Verify Workouts → Exercise library → Legs & hips. Search hip adduction machine, hip abduction machine and RDL. Existing custom exercises may increase the counts. Avoid clearing storage to refresh.
6. The app works in guest mode. For accounts, follow [SETUP.md](SETUP.md). The library upgrade needs no database migration. Do not rerun setup.sql just to update the app.

## Preview 1 status and manual review

- See CHANGELOG.md for exact changes; ROADMAP.md for completed and pending work; ASSET_LICENSES.md for pilot content references.
- The original Node tests and new regression tests pass under Node 24.24.0. The service-worker asset list includes movement.js. A real browser check of updated source could not run because Chromium was not installed in the execution environment. No live database or phone test was performed. Do not push before review.
- In a disposable browser profile, open Workouts → Exercise library. Test Favorites/Recent, search for the hip machines, verify their opposite movement directions and alternatives, select Home or equipment filters. Open Leg press and review its guide.
- Start Leg Day, complete one leg-press set with a conspicuous sample load, open Find alternative during rest, choose a substitute, apply This workout only, and confirm completed sets and rest countdown remain. Pending sets have kg reset to zero and changed tracking units use default counts. Check the saved routine is unchanged. Repeat with Update saved routine too, checking the correct slot.
- Minimize/reopen, finish a sample workout, inspect exercise-specific history, export/import a private backup. Test repeat with offline PWA and separate simulated/real test accounts. Use real devices before release, and test at the production subpath.
- Never publish this preview without user approval; preserve existing config.js even if it differs. Keep live data and any real account configuration unchanged.

## Original v2.2 brief (remaining work tracked in ROADMAP.md)

### Illustrations and instructions

- Cover all 100 built-ins. Use original or appropriately licensed assets, consistent anatomy and recognizable equipment. Show start and finish where helpful. Highlight primary muscles in purple and secondary muscles in lavender, with text labels for accessibility.
- Provide lightweight thumbnails in selection lists and larger exercise detail views. Include useful alt text and a fallback for custom exercises. Consider optional step-by-step views with reduced-motion support. Avoid repetitive placeholders.
- Research each movement with credible exercise references. Include target and supporting muscles, equipment, difficulty, setup, execution, common errors and short safety notes. Keep wording original and concise. Record supporting links separately from artwork rights.
- Starting references include the [ACE library](https://www.acefitness.org/resources/everyone/exercise-library/), [AAOS hip conditioning](https://orthoinfo.aaos.org/en/recovery/hip-conditioning-program/) and [StrengthLog hip exercises](https://www.strengthlog.com/hip-exercises/). These informed the library expansion. They do not grant permission to copy artwork or establish that every future entry has been verified.
- Use compressed local assets and a deliberate offline caching plan. Measure initial transfer size, scroll performance and offline coverage. Document creator, URL, license, attribution and modifications for every third-party asset in ASSET_LICENSES.md.

### Alternatives and substitution

Offer three to five alternatives where appropriate. Rank by movement, target muscles, available equipment, home/gym context and difficulty. Explain the main trade-off. Do not imply every related movement is equivalent.

| Original | Candidates to evaluate |
|---|---|
| Leg press | Goblet squat, barbell squat, hack squat, Bulgarian split squat |
| Hip abduction machine | Cable hip abduction, banded hip abduction, side-lying hip abduction, lateral band walk |
| Hip adduction machine | Cable hip adduction, side-lying hip adduction, standing band hip adduction |

Keep inward and outward hip movements distinct. Resolve alternatives to existing entries and avoid duplicates and self-links. In an active session offer “This workout only” and, for a linked routine, “Update saved routine too”. Default to the session. Preserve completed sets under the original exercise. Move only uncompleted work, respect changes between kg/reps and seconds, and never apply an old load blindly. If a routine cannot be identified reliably, leave it unchanged. Test substitution after a completed set, during rest, offline and after reopening.

### Library improvements

Add interactive muscle selection, favorites, recently performed exercises, equipment preferences, exercise-specific history and progress charts. Reuse existing search and previous-set data. Keep optional preferences backward compatible. Provide a usable text-based selection path.

## Release checks

- Run node test.mjs before and after changes. Existing tests cover local recovery, simulated cloud behavior, revision conflicts, account isolation, refresh, rest controls, exercise filters, migration, routine selection and logging. They do not validate a physical phone, artwork, live database policies or hosted deployment.
- Add regression tests for substitutions, catalog coverage, alternative links, asset availability, old backups and custom IDs. Test guest and signed-in sessions separately with non-sensitive data.
- Check phone layouts on iPhone and Android, installation, app reopening, offline logging, reconnection, update activation, backups and two-account isolation. Report what was actually tested and any limitations.
- Update README.md, HANDOFF.md, CHANGELOG.md, ROADMAP.md and ASSET_LICENSES.md, creating missing files. Provide a deployment-ready archive, changed-file summary and unresolved items. Keep dependencies and hosting costs low. Obtain explicit approval before pushing or deploying changes.

## Later ideas

v2.3 could cover body measurements and deeper analytics. v2.4 could explore personalized planning. Evaluate a native app only if real device requirements justify one. These ideas are uncommitted.

## Prompt for the next coding session

> Read HANDOFF.md, SETUP.md and the current source. Check git status and compare the checkout with the v2.1 baseline. Run the offline tests. Implement the v2.2 brief, prioritizing accurate illustrations and safe exercise substitutions. Preserve my data, visual timer and configured endpoints. Work in small testable changes, document sources and licenses, and deliver a tested package. Explain any gaps. Do not push, publish or change live services without my approval.
