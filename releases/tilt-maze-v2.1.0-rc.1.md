# Tilt Maze 2.1.0-rc.1 — motion reliability hotfix (2026-12-31)

## Objective / findings
Physical iPad feedback: marble moves the wrong way, does not respond, or appears trapped. Production Play main 1dd53cebf63a0493d1f4bd18ea7f51502dfe9ab0.
- Reproduced a wrong-sign mapping at 90° and 270° from W3C screen angle definitions. Previous synthetic fixtures encoded the same error. Independent physical vectors prove old right-tilt becomes left in both landscape rotations.
- Previous calibration subtracted the entire initial horizontal gravity vector; starting at 45° yielded a zero tilt vector despite substantial physical tilt. Rotation also forced recalibration.
- A 1.2s sensor interruption removed the listener and required a tap; slow/late sensor delivery could lock play. Intuitive physical tilt and auto-recovery replace that behavior.
- Previous collision resolution projected after boundary clamping and could reintroduce overlap at adjoining walls. Replaced with conservative substeps, legal-position axis movement, tangent sliding and zero blocked-axis velocity; reverse tilt releases contact. No claim of reproducing the exact physical-device lock.
- Same-size resize events no longer restart a maze. New immutable asset filenames prevent four-hour cache reuse of the old motion helper.

## Delivered
Accelerometer-only gravity input, physical portrait/landscape mapping, iPad legacy orientation handling, sign detection without subtracting pitch, short smoothing/dead zone, gentle controlled speed, automatic stream and visibility recovery, robust wall and bounds handling, preserved position on resize. No finger steering. Parent-only free-roll test at /tilt/#motion-check (explicit deep link, open board, normalized direction and screen angle). No PII, sensor storage, network capture, telemetry or broadened permissions. No launcher change: current production direct launching remains intact. M031 v0.2.0 is contract candidate, no accelerometer adapter; no module change/adoption. Follow-up issue #3 in carlinops-modules.

## Validation
14 deterministic tests, including 32 physical vectors, 16 full-game direction cases, tilted startup, recenter, missing/late data, interruption and foreground recovery, contact slide/reverse, resize, 15 board reachability configurations, 27,000 legal collision stress steps and actual physics completion of all 3 mazes in both iPad orientations. Browser physical sensor testing still pending; a simulated signal cannot identify iPad-specific permission, rotation-lock or hardware issues. Parent can isolate sensor mapping with the free-roll check, and verify normal play in both rotations.
Pre-release standard: syntax, regenerated offline/cache versions, install/offline/diagnostic regression, exact preview smoke. Production approval after physical iPad acceptance.
Rollback: previous Play production deployment 0091eaf9-10b3-4d59-b4d3-a6708f6d9fb1 / main 1dd53cebf63a0493d1f4bd18ea7f51502dfe9ab0. No shared module, launcher, data or authorization changes.
