# Noise Maker – tuned playground percussion (v2.1.0 candidate)

## Scope
Adds rainbow xylophone, wooden marimba and tubular chimes to the existing six kits. Each exposes twelve ascending C-pentatonic notes in an instrument-shaped play surface. Tap, sweep across the bars, play up to four voices, or focus the new note targets and activate with Enter/Space. All nine selectors remain visible on supported phone/tablet layouts. Shorter bars correspond to higher pitches; muted motion preference suppresses expanding rings and strike scaling for new instruments. Existing sample playback, animal sounds, home navigation, diagnostics and storage remain unchanged.

## Audio and provenance
Nine new isolated original modelled percussion strikes (three exact-pitch anchors per instrument) in the established sample-audio-v2 directory, mono 44.1 kHz MP3. The reproducible generator is scripts/noise-percussion-samples.py; checksums and tuning are in percussion-audio-v1.json. These are physical/modal approximations, not recorded instruments or Fal outputs. No music, third-party audio, family images or child data used. Peak targets are bounded for four-voice playback. No credit spend. Listening acceptance remains open.

## Release engineering
Baseline production commit 2f6d89131d01551c1bd258b5105fee34597a0ead; exact offline baseline reproduced (dc94b54ef402). Production modules portal is Access-protected; reviewed source registry and artifact/adoption manifests at 3f4d3fedd4865a9f75d16bc5d3d183e36aa35fa4. M027/M028/M033/N018 remain contract candidates; current M001 pin unchanged. No automatic module adoption; this instrument rendering and sample mapping are app-specific. Existing bounded sample player reused. Regenerated sitewide version stamps are cache-only changes outside Noisemaker. No new permissions, telemetry or persistence.

Validation: existing 11 installation, 29 offline, 11 animal audio, and expanded 123 soundboard assertions; new browser regression script covers touch, orientation, keyboard, offline. Physical Safari/PWA and subjective listening remain pending. Production requires owner release approval. Rollback: revert candidate commit, regenerate cache versions, deploy previous behavior on main; no data migration.
