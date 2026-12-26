# jp-rail-proximity

Look up the lines closest to a property or check whether any track lies within a given distance. Works offline in TypeScript without an API key.

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## Example · List the railway lines near a property

Compare the nearest line with the list of tracks within 500 meters of the property.

Compare distances to the tracks of each line. Station entrances can be farther away. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="線路までの距離 · jp-rail-proximity">

## Quick start

The standalone HTML demo works offline. A standalone preview archive includes the data. For a regular local build, pass both tarballs as shown below. After publication npm resolves `@takumi_dev/jp-rail-data` automatically.

```sh
npm install /path/to/jp-rail-proximity-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
```

Build a property summary with up to three lines within 500 meters and handle an empty result.

```ts
import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.703, lng: 139.57 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t => t.line + ' 約' + Math.round(t.distanceMeters) + 'm');
console.log(labels.length ? labels.join(' / ') : '該当なし'); // => 中央線 約9m
```

## Measure distance to a custom line

`railSections()` returns the bundled sections, each with `operator`, `line` and `coordinates` in longitude, latitude order. The example uses one synthetic section.

Reuse the index returned by `createRailIndex`. Its `nearestRailways(lat, lng, options)` method returns the closest projected points (`lat`, `lng`), distance in meters (`distanceMeters`) and zero-based `sectionIndex` and `segmentIndex` within the input. No matches within `radiusMeters` yield an empty array.

`accepts(section, filter)` tests all supplied `operator`, `line` and `where` conditions. To check only whether bundled data contains a railway within 500 meters, call `isNearRailway(35.703, 139.57, 500)`.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { createRailIndex, accepts, type RailSection } from 'jp-rail-proximity';

const sections: RailSection[] = [
  { operator: 'Demo', line: 'X', coordinates: [[139, 35], [140, 35]] },
];
const index = createRailIndex(sections);
const filter = { operator: 'Demo' };
const [hit] = index.nearestRailways(35, 139.5, { ...filter, radiusMeters: 50 });
console.log(accepts(sections[0], filter), hit?.line, hit?.distanceMeters); // => true X 0
```

## Options

`nearestRailways(lat, lng, { limit, radiusMeters, line, operator, where })` returns the closest projected point per operator/line, sorted by distance. Default limit 1, unbounded radius. `isNearRailway` tests an inclusive threshold. Use `createRailIndex(sections)` once for repeated searches in your own geometry.

## Scope and accuracy

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only.

The index uses a 0.05° grid and a local plane scaled at the query latitude. Results are approximate, especially far from Japan. Distances are to mapped centerlines, including tunnels and elevated routes. There is no elevation, noise or parcel information.

## Development

Before the initial release, run `npm pack` in the data repository and seed the npm cache with `npm cache add /path/to/takumi_dev-jp-rail-data-0.1.0.tgz` before running the following commands.

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
