# Curious Club
A child-friendly iPad home-screen launcher for RaisedCurious games.
Production: https://launch.raisedcurious.com
Worker: raisedcurious-launch; DATA KV namespace: raisedcurious-launch-data. The 512px original app icon is cached durably in KV; icon.png is same-origin. No child account, launcher analytics, or personal data sent to the server.

## Build and deploy
Run `node build.mjs` and `node test.mjs` inside launcher/. Upload worker.mjs with its existing DATA KV binding. Preserve the Cloudflare custom domain. The source shell.html has a fallback placeholder injected at build time. The live app is served by the Worker, not by the repository Pages path.
The manifest and apple-touch-icon support installation from Safari via Share > Add to Home Screen. The service worker caches the launcher shell/catalog, not remote games.

## Automatic catalog
- All games listed in the Play hub's literal five-string `games` array are picked up automatically. The launcher parses data without evaluating remote JavaScript, validates paths and deduplicates entries. The hub is the single authoritative list for Play games.
- Separate public child-oriented game sites are registered in launcher/catalog.external.json, served at https://play.raisedcurious.com/launcher/catalog.external.json by the existing production Pages deployment. Add a new external game here at publish time; the launcher discovers changes without redeployment. A new hostname alone is not enough evidence that a site is child-appropriate. Do not automatically import arbitrary subdomains.
- Refresh on app open/resume and every five minutes while on the launcher; edge catalog cache is five minutes. A last-good KV snapshot and built-in fallback preserve the list when upstreams fail. On long-lived offline devices, the service worker also retains the last catalog.
- External records: id, title, icon, description, url (HTTPS RaisedCurious only), category (Learn, Animals, Build, Move, Create, Science, Christmas, Play together, Explore), optional featured, camera, grownup. Use a stable unique id. A redirect alias is not a separate game.
- Test every new game inside https://launch.raisedcurious.com. Configure any CSP frame-ancestors rule to allow this exact origin in addition to existing intended origins. A sandboxed iframe retains the game's own origin and its local data when browser policies permit; launching does not proxy game requests. Home removes the iframe to stop its activity and audio. No unrestricted top navigation or fullscreen delegation.
- Camera is delegated only to the existing Wiggle World domains; actual permission remains under the user's/browser's control. Future camera games require an explicit scoped permissions review.
- Santa static assets have a narrowly scoped Cloudflare response-header transform on santa.raisedcurious.com to preserve its existing CSP except adding launch.raisedcurious.com to frame-ancestors and removing conflicting X-Frame-Options. The original Santa application/assets were not changed. Revisit rule if its security directives change.
- Letter Adventure's existing Worker template allows the exact launcher origin. Its MEDIA binding is unchanged.

## Test
`node test.mjs`: catalog extraction/validation, merge, syntax, offline fallback, app manifest. Physical iPad Safari/PWA testing remains necessary, especially camera/motion sensors and game storage.
