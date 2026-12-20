# Memory Meadow
Production: https://match.raisedcurious.com — a child-oriented matching and memory games collection from Raise Curious. Cloudflare Worker `raisedcurious-match` serves the app and durable, generated Finn, Forest Friends and original Snowbell Village character illustrations from MEDIA KV, with a fixed list of upstream URLs for cold-cache recovery. No child identity, tracking, leaderboard, or server-side progress. Progress and preferences stay in localStorage. The Curious Club launcher's frame origin is explicitly permitted; direct visitors can return to the club via the link.
## Play
- Hidden Pairs and Picture Match: 2×2 through 6×6, odd boards use one fixed free star. 16 worlds: Forest Friends, Snowbell Village, Animals, Dino Expedition, Ocean, Vehicles, Space, Fruit & Snacks, Farm, Toys, Christmas, Color & Shape, Letters, Numbers, Big & Little Letters, Count & Match. Learning decks use related pairs (uppercase/lowercase; number/dots), not simply duplicate pictures.
- Remember Spots: study the star positions until ready, then locate them.
- Follow the Pattern: recall the order of the glowing tiles, varying sequence length and presentation speed.
- Missing Friend: study a small set, find the item removed out of multiple options.
- Feedback is encouraging; there is no failure timer or leaderboard. Each mode permits help and repeat. The game suggests a larger/easier board or longer challenge according to completed-round behavior, not a diagnostic score. Calm mode and optional device voice/audio.
## Research basis and limitations
Harvard Center on the Developing Child (Executive Function Activities 3–5, 5–7 and Brain-Building Through Play) supports play involving appropriately challenging attention, rule following, location recall, adult scaffolding and working memory.
- https://developingchild.harvard.edu/resources/handouts-tools/brainbuildingthroughplay/
- https://pubmed.ncbi.nlm.nih.gov/17616915/ — Fritz et al. (2007): spaced retrieval and recalling learned preschool item names; the game uses recall and feedback and allows themed revisiting, not a reproduction of the experiment.
- https://pubmed.ncbi.nlm.nih.gov/30652908/ — Kassai et al. (2019): training can improve targeted executive skills, not convincing far transfer. No claim this game produces general memory capacity, IQ or academic transfer.
Design choices including board sizes and thresholds are product judgments, not validated developmental norms. No clinical assessment. Short child-led practice with grown-up supervision recommended. Physical iPad verification remains necessary.
## Build and deploy
Run `node build.mjs` then `node --check worker.mjs` and `node test.mjs`. Upload worker.mjs as the main ES module with `MEDIA` KV binding. Preserve match.raisedcurious.com. Register independently published games in the Curious Club registry at launcher/catalog.external.json. This game uses no camera/mic/location permissions.

Snowbell Village contains original named winter-village creatures and is not affiliated with or a recreation of any existing holiday franchise. The subdomain is publicly reachable; it does not claim private access control or copyrighted-character rights.
