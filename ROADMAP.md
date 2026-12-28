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

Later ideas (not committed): v2.3 body measurements and deeper analytics; v2.4 personalized planning. Native preview now prepared; actual builds, device tests and store distribution still pending.
