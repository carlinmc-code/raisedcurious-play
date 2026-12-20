# Letter Adventure 2.0
Production: https://letters.raisedcurious.com
Staging: https://raisedcurious-letters-stage.carlin-matt.workers.dev

Cloudflare Workers: raisedcurious-letters and raisedcurious-letters-stage. Both use the MEDIA binding to the dedicated raisedcurious-letters-media KV namespace. The nine original image/audio assets were generated with Fal and loaded into KV. Same-origin media paths are fixed and allowlisted, with immutable caching. No runtime package dependencies.

## Build and deploy
Edit shell.html (markup and styles), game.js (interaction and progress), curriculum.js (six learning stages), and assets.js (audio timing map). media.json is the server-only fallback source map; worker-template.mjs handles hosting and caching. Run `node build.mjs` to generate index.html and worker.mjs. Upload worker.mjs as an ES module with the MEDIA KV binding. Verify /health reports version 2.0.0, mediaReady true and assetCount 9 before promoting.

## Learning design
- Guided upper- and lowercase tracing for 52 letter forms; sequential checkpoints, model demonstration, and optional independent drawing. Children may resume after lifting their finger.
- Six open stages recommend practice from a small first-sound set to short vowel words, sound teams, vowel-consonant-e, tricky words and short sentences. Adaptive review uses recent first-attempt outcomes; progression is not an assessment.
- Read and blend 80 words; build words from letter tiles; check meaning with pictures or short text questions; nine connected sentences.
- Original illustrated alphabet friends, 26 narrated rewards, four dance loops and environments. Recorded narration is preferred; browser speech is a fallback.
- Personalized name tracing and parent dashboard. Previous local letter progress retained. No account, microphone, transmitted name or analytics scripts; practice history stays on the device.
- Brief celebration, no time pressure, failure penalties, streak demands or locks.

Research: IES Foundational Skills to Support Reading for Understanding (2016): https://ies.ed.gov/ncee/wwc/PracticeGuide/21; National Early Literacy Panel (2008): https://lincs.ed.gov/publications/pdf/NELPReport09.pdf; James & Engelhardt (2012): https://doi.org/10.1016/j.tine.2012.08.001.

## Verification and limitations
Staged browser tests: Y trace and reward, name setup, word and sentence comprehension, build activity, sound activity, and dashboard. Media presence verified in KV. Individual generated phoneme pronunciation and physical tablet/Apple Pencil input still need educator and device review. Some word illustrations use platform emoji or simple graphic representations. Research-informed practice tool; not an independently validated educational intervention.
