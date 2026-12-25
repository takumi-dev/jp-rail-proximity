# jp-rail-proximity

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

Measure distance from coordinates to Japanese rail lines. TypeScript, offline, no runtime dependencies or API keys.

## Quick start

Open docs/index.html directly in a browser. For a local install, run npm ci and npm pack in the repository, then install the archive from your application.

```sh
npm install /path/to/jp-rail-proximity-0.1.0.tgz
```

```ts
import { nearestRailways } from 'jp-rail-proximity';

console.log(nearestRailways(35.703, 139.57, { radiusMeters: 500, limit: 3 }));
```

## Options

`nearestRailways(lat, lng, { limit, radiusMeters, line, operator, where })` returns the closest projected point per operator/line, sorted by distance. Default limit 1, unbounded radius. `isNearRailway` tests an inclusive threshold. Use `createRailIndex(sections)` once for repeated searches in your own geometry.

## Scope and accuracy

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only.

The index uses a 0.05° grid and a local plane scaled at the query latitude. Results are approximate, especially far from Japan. Distances are to mapped centerlines, including tunnels and elevated routes. There is no elevation, noise or parcel information.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
