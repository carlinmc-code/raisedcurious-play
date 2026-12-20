# RaisedCurious game publishing
When publishing a new child-oriented game to RaisedCurious:
- For a Play arcade game, add its literal five-string row to the root index.html `const games` array. The Curious Club launcher reads this live catalog and requires no per-game launcher code changes.
- For a separately deployed child game subdomain, add its metadata to launcher/catalog.external.json in the production branch as part of the same release. This is the shared external game catalog; it is not a list of all DNS records. Include only age-appropriate verified games; exclude adult/family administration, commerce, staging sites and duplicate redirect aliases.
- Verify a live HTTPS game opens inside https://launch.raisedcurious.com and that the top launcher Home button returns to the launcher. If necessary extend CSP frame-ancestors only to the exact launcher origin; do not disable unrelated protections or change game data. Do not broadly delegate camera or microphone permission.
- Verify https://launch.raisedcurious.com/api/games after Play Pages deployment and the five-minute catalog cache interval. No child names, accounts or other personal data in public source/catalog.
