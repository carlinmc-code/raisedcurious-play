# Life on the Farm — v1.0.0 audio staging candidate
Purpose: playful visual matching, animal care, sequencing, exploration, purposeful vehicle play and gardening; ages 2–7. Six modes are playable without reading, account or network-dependent gameplay. No child data, trackers, cameras, microphones or progress collection. Only local parent preferences persist. Animal and machine visuals are original generated artwork. Audio hooks use an explicit local manifest: no synthetic fallback and no third-party runtime calls. Fal assets generated after approval: 22 effects and 34 narration clips. No production deployment or launcher change.

## Module review
Play main base 3e337beafe2e8cf0c94c5c73ef2563abdc4b0141 (approved local diagnostics pilot incumbent only). Reviewed registry metadata/artifact manifest/adoptions and browser/family-game candidates. M028 and M027 0.1.0, M033/M034 0.2.0, M002/M009 0.1.0 are contract candidates. Directly importing would not provide the necessary complete touch scene, split audio channels or safe cache lifecycle. No module integration/version upgrade assumed. App-specific local implementation, no new shared executable shipped. Proposed reusable contribution: pointer-safe drop-target behavior with tap alternative, local-only sprite scene, and multi-channel audio with iOS interruption/mute tests; separate module branch/review before adoption.

## Release backlog
- Audibly verify every voice/effect and baby animal call accuracy; calf, foal and piglet currently reuse adult calls.
- Improve scene depth, individual baby animal calls and animal-specific care, add farm equipment controls and more crop/animal variations after first review.
- Run actual iPad Safari, standalone PWA, audio and real touch checks; local Chromium binary missing at first attempted automated run.
- Stage via isolated branch. Verify exact HTTPS candidate, then stage catalog/launcher integration after actual standalone deployment configuration. Keep existing Feed the Farm unchanged. Production requires explicit owner approval, deploy exact approved candidate, verify launcher catalog after five minutes, smoke test. Rollback: restore prior production commit and remove new external catalog entry if deployed; no schema/data migration.
- Proposed final domain farm.raisedcurious.com; not probed or created.

## Local command
node --check game.js && node --check sw.js
node tests/smoke.cjs (requires Playwright and installed Chromium)

## Visual staging evidence
Cloudflare preview commit 4ee350f8f45e03fab50383d485946396a4f52278 deployed successfully (preview only). Desktop browser: drag Donkey to matching target, tap Goat and slot, animal tap/pond navigation, water animal and observe care completion, tractor/trailer field load and barn delivery, plant/water/water/harvest, morning job completed, settings dialog. Browser logs showed extension errors but no app error in the inspected sample. Visual inspection found distorted sprites and disproportionate small animals; revised CSS preserves square sprite proportions and relative animal scale. Syntax checks pass; full automated suite, physical iPad/iPhone and offline validation remain pending due missing local Chromium executable. This visual smoke test preceded the audio update.

## Audio candidate evidence
23 Fal jobs completed; original MP3s downloaded and narration split on provider character timestamps into 34 phrases. All 56 local clips are distinct, checksum-verified and ffprobe-readable. Service worker cache advanced to stage-3 and versioned URLs to v=3. Master mute stops all channels while independent voice/effect/ambient settings persist. Runtime contains no Fal URL or external media fetch. Automated audio integrity and JS syntax passed; audible content accuracy and actual iPad playback remain pending. Estimated generation cost $0.19792 (not a confirmed final billing receipt). No deployment approval or production catalog change.

Run: node tests/audio.cjs (requires ffprobe).
Cached MP3 byte-range response unit checks passed (six cases); full Safari offline validation pending.


## v2.0.0 — farm activity refresh (2026-12-31)
Five primary activities: Puzzle (familiar matching, simplified optional controls and replay), Explore (animal name and call controls), Photo Hunt (picture-to-scene matching, three difficulties, hints), Feed Animals (food picture match), Animal Sounds (listen and choose, visual fallback). More Activities: Find My Baby (four existing parent/baby pairs), Collect Eggs (1–5), Build Your Farm (tap-to-place, tap-to-hear, undo/remove, session-local layout), and all four untouched original modes. No data schema changes, tracking, account or external audio calls. Existing settings key is unchanged. Six new local Fal Rachel voice prompts and 56 prior clips. No new provider calls during play. Existing baby animal calls remain adult aliases.
Module review: M027/M028 0.1.0, M033/M034 0.2.0, N018 0.2.0 remain contract candidates; no lockfile or production module upgrade. Candidate reusable primitives for separate review: picture-target scene hunt, accessible visual sound fallback, and tap placement. No module feedback includes game/child data.
Rollback: restore previous farm-only deployment/commit ecab2c0dcc213122e50bf4b559732d074e1cca48. No changes to Play main, Feed the Farm or Family Progress.

## v2.1.0 — My Saved Farm and baby calls (2026-12-31)
- Build Your Farm automatically saves its latest layout after a placement, undo or item removal, and has an explicit Save control and truthful status. More Activities shows My Saved Farm when a nonempty saved layout exists; reopening restores exact objects/coordinates. One local saved farm per browser storage partition; no cloud sync, login, child identifier or analytics. Clearing site data removes the local save. The prior v2.0 session-only state could not be migrated after that page was closed, because it was never stored.
- Additive, versioned storage key rc.farm.builder.v1 stores only numeric positions, known object identifiers and internal numeric item keys. Validate version, bounds, count, unique keys and allowable identifiers; malformed storage is not rendered or overwritten by passive loading. Blocked writes retain the playable session but show Not saved. Existing preferences and all other activities unchanged. No account data migration.
- Fal ElevenLabs sound-effects v3 generated individual calf, foal and piglet calls; retain existing distinct chick audio. These four baby animals are now available in the builder, and successful Find My Baby matches play the dedicated call; baby names can be replayed separately. All 65 audio assets remain local and in the updated offline cache.
- Module portal checked (Access sign-in required); source registry and relevant packages reviewed (M027/M028/M033/M034/N012/N018 remain contract candidates); no dependency or module upgrade. Saved-layout validation is app-specific to the sprite catalog and placement rules; a generic local snapshot adapter could be proposed separately with no game data.
- Release gate: current farm-only preview and full browser regression, save/reload/removal/undo/offline and invalid/denied-storage tests, audio mapping checks; actual iPad Safari and human listening remain acceptance checks. Rollback: restore prior production commit 65cbeba3cb34ae04bccaaa84e404a589406079f2. The new save key is additive and retained on rollback; the older app does not read it.
