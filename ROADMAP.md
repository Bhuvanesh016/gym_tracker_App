# Roadmap

## v2.2: exercise recognition and substitutions

Preview 1 (completed in source, not deployed):
- [x] Baseline verification, existing tests, append-only exercise IDs.
- [x] Movement grouping and difficulty estimates for all 100 built-ins; ranked alternatives with equipment and location filtering. Some unique movements have no close substitute. Individual research verification of every mapping is still pending.
- [x] Workout-only substitution and explicit optional saved routine update; history, rest timer, offline persistence and conflict behavior protected by tests.
- [x] Favorites, recent exercises and movement-specific history/chart.
- [x] Three pilot text guides: leg press, hip abduction machine, hip adduction machine.

Preview 2 (implemented in source, not released):
- [x] Draft guide text and original front/back region maps for 100/100 exercises. Three pilot start/finish movement schematics.
- [x] Local assets, lazy thumbnails, nonblocking optional precache; Chromium offline asset and phone-width checks.
- [x] Native local-only SQLite adapter, backup sharing, platform scaffolds and branch-scoped GitHub Actions build automation.

Remaining v2.2 release work:
- [ ] Research/verify detailed instructions and movement alternatives individually across the entire catalog, including primary/secondary muscle distinctions, difficulty, contraindications limited to general safety, and reliable sources.
- [ ] Review the three pilot start/finish drawings and create/verify the remaining 97 movement-specific illustrations in the same style, with accurate equipment and clear accessibility labels. Do not invent or reuse copyrighted exercise artwork.
- [ ] Measure scroll performance on real phones; review artwork for individual form and muscle targeting.
- [ ] Interactive muscle selection with text fallback, equipment preferences per profile, expand exercise-specific progress reporting.
- [ ] Check updated browser UX on narrow and regular phone widths, real iOS and Android, offline installation and reopening, service worker activation, guest and two isolated accounts, backups and conflict flow, update under production subpath. Record measured results.
- [ ] Review the package with the owner before publishing.

## v2.3: cardio, streaks and sharing (planned Dec 27, 2026)

Goal: the tracker covers the whole training week — lifting and cardio — stays free, and gives people a reason to come back and to share it.

- [ ] Cardio logging first: run, bike, walk (swim later). Distance + time, pace auto-calculated, weekly mileage, fastest 5K and longest ride records. Reuse the existing timed-set and history machinery; cardio entries must work offline exactly like strength logs.
- [ ] Streaks: consecutive training days. Monthly challenges (e.g. run 50 miles in January, 100 pull-ups). The weekly goal already exists — extend it, don't replace it.
- [ ] Shareable workout card: one tap exports a finished workout as a clean image for Instagram / Shorts. Free, no watermark.
- [ ] Body measurements and weight tracking, with progress charts.
- [ ] Keep everything offline-first; keep the app free with no ads and no paywall.

## v2.4: friends and sync (planned, needs Supabase first)

- [ ] Finish the Supabase setup (SETUP.md): free project, setup.sql, config.js, manual accounts. Guest mode stays; nobody is forced into the cloud.
- [ ] Friends and kudos: follow friends, cheer completed workouts, share routines. Private by default.
- [ ] Apple Health sync (native app only — a PWA cannot read HealthKit): Apple Watch runs land in the app automatically.
- [ ] Personalized planning and deeper analytics (old v2.4 idea).

## Later: local community (not committed — only once there is a real user base)

- [ ] Private crew groups first (the owner's own training group), then Austin events and gym-buddy matching. Location shown by city only, never exact. Moderation and reporting before any public listing.
- [ ] App Store launch only if the app earns it: Apple Developer Program ($99/year), TestFlight, privacy disclosures. Until then the PWA is the iPhone path.

## Name

Working name SetFlow is under review (Dec 27, 2026) — a catchier name is being considered before any store launch. The provisional bundle identifier `com.setflow.workout` changes with the name; renaming is cheap now and expensive later, so decide before TestFlight.
