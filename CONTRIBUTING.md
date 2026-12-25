# Contributing

Run npm ci, edit src, add a public API test, then run npm test and npm run demo. Include regenerated docs. Never submit personal coordinates, private listings or credentials.

To regenerate geometry run python3 tool/rail.py /path/to/N02-25_GML.zip. Review attribution before updating the pinned archive.

## Good first issue

Add regression cases for vertices on grid boundaries. Include expected output and a short explanation. Keep the test offline and deterministic. The public API should remain compatible.
