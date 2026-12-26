# Contributing

Run npm ci, edit src, add a public API test, then run npm test and npm run demo. Include regenerated docs. Never submit personal coordinates, private listings or credentials.

The shared snapshot comes from `@takumi_dev/jp-rail-data`. Before its first registry release, run `npm cache add /path/to/takumi_dev-jp-rail-data-0.1.0.tgz` before `npm ci`. Update the pinned dependency and lockfile together and regenerate the standalone demo. Keep the data notice in sync.

## Good first issue

Add regression cases for vertices on grid boundaries. Include expected output and a short explanation. Keep the test offline and deterministic. The public API should remain compatible.
