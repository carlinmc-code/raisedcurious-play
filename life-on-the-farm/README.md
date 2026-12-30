# Life on the Farm — v1.0.0 visual staging candidate
Purpose: playful visual matching, animal care, sequencing, exploration, purposeful vehicle play and gardening; ages 2–7. Six modes are playable without reading, account or network-dependent gameplay. No child data, trackers, cameras, microphones or progress collection. Only local parent preferences persist. Animal and machine visuals are original generated artwork. Audio hooks use an explicit local manifest: no synthetic fallback and no third-party runtime calls. Fal generation pending spend approval. No production deployment or launcher change.

## Module review
Play main base 3e337beafe2e8cf0c94c5c73ef2563abdc4b0141 (approved local diagnostics pilot incumbent only). Reviewed registry metadata/artifact manifest/adoptions and browser/family-game candidates. M028 and M027 0.1.0, M033/M034 0.2.0, M002/M009 0.1.0 are contract candidates. Directly importing would not provide the necessary complete touch scene, split audio channels or safe cache lifecycle. No module integration/version upgrade assumed. App-specific local implementation, no new shared executable shipped. Proposed reusable contribution: pointer-safe drop-target behavior with tap alternative, local-only sprite scene, and multi-channel audio with iOS interruption/mute tests; separate module branch/review before adoption.

## Release backlog
- Complete Fal originals, verify correct species/equipment sound mapping and voice segmentation; generate manifests/provenance and invalidate candidate SW cache.
- Improve scene depth, individual baby animal calls and animal-specific care, add farm equipment controls and more crop/animal variations after first review.
- Run actual iPad Safari, standalone PWA, audio and real touch checks; local Chromium binary missing at first attempted automated run.
- Stage via isolated branch. Verify exact HTTPS candidate, then stage catalog/launcher integration after actual standalone deployment configuration. Keep existing Feed the Farm unchanged. Production requires explicit owner approval, deploy exact approved candidate, verify launcher catalog after five minutes, smoke test. Rollback: restore prior production commit and remove new external catalog entry if deployed; no schema/data migration.
- Proposed final domain farm.raisedcurious.com; not probed or created.

## Local command
node --check game.js && node --check sw.js
node tests/smoke.cjs (requires Playwright and installed Chromium)

## Visual staging evidence
Cloudflare preview commit 4ee350f8f45e03fab50383d485946396a4f52278 deployed successfully (preview only). Desktop browser: drag Donkey to matching target, tap Goat and slot, animal tap/pond navigation, water animal and observe care completion, tractor/trailer field load and barn delivery, plant/water/water/harvest, morning job completed, settings dialog. Browser logs showed extension errors but no app error in the inspected sample. Visual inspection found distorted sprites and disproportionate small animals; revised CSS preserves square sprite proportions and relative animal scale. Syntax checks pass; full automated suite, physical iPad/iPhone and offline validation remain pending due missing local Chromium executable. Audio is still ungenerated pending Fal credit approval.
