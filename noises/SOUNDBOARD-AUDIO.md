# Noise Maker — sample audio v2

The farm kit retains the 12 previously generated animal recordings and its original playback controller. The other 60 pads now use 32 original Fal / ElevenLabs Sound Effects v3 generated clips: 12 percussion, 12 fictional space effects and 8 isolated piano, saxophone and bell recordings. No copyrighted music, existing sound effects or commercial recordings were requested.

- Percussion and space are one recording per pad. Space sounds are imaginative rather than recordings of vacuum phenomena.
- Piano, saxophone and bells use pitched sample anchors; the original C pentatonic and C blues scales are preserved. The generator did not reliably honor requested octaves, so audio was measured, resampled and tuned. Measured post-encode pitch anchors (Hz) are in index.html. The final playback rate is computed from each anchor to concert-pitch MIDI frequency. Bells are inharmonic; tuning is based on the dominant stable low partial.
- All clips are same-origin mono 44.1 kHz MP3, 64 kbps; silence trimmed, edges faded and peaks bounded. Musical tuning is based on spectral estimates, not a guarantee of studio-instrument accuracy or a subjective listening assessment.
- Four simultaneous voices in instrumental and percussion kits; same-pad retriggers release the previous voice. Space and farm use separate monophonic playback. Kit switch, page hide, and backgrounding release all voices and cancel pending requests.
- Fetch and decode are cached and reuse the shared user-gesture-unlocked AudioContext. All clips are included in the generated offline manifest.

The source farm audio and the visual design, six-kit selector and pad layout are unchanged.
