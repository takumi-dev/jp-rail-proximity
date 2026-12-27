# jp-rail-proximity

Find the distance and direction to nearby railway tracks from a property, or check for tracks within a given radius. Works offline in TypeScript without an API key.

[日本語](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## What you can build

- **Check for tracks near a property.** Show a note such as “The Chuo Line runs about 60 m south of this property.”
- **Shortlist store locations.** Filter a list of sites to those within 500 m of a particular line.
- **Add a map marker.** Pin the nearest point on the track or draw an arrow toward it from the current location.

## Example · List the railway lines near a property

Compare the nearest line with the list of tracks within 500 meters of the property.

Compare distances to the tracks of each line. Station entrances can be farther away. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="線路までの距離と方角 · jp-rail-proximity">

## Quick start

Open [the demo](docs/index.html) in a browser to try it offline. npm installs `@takumi_dev/jp-rail-data` automatically with this package.

```sh
npm install jp-rail-proximity
```

Until npm publication, install the exact GitHub release archives together:

```sh
npm install https://github.com/takumi-dev/jp-rail-data/releases/download/v0.2.0/takumi_dev-jp-rail-data-0.2.0.tgz https://github.com/takumi-dev/jp-rail-proximity/releases/download/v0.1.0/jp-rail-proximity-0.1.0.tgz
```

Build a property summary with up to three lines within 500 meters and handle an empty result.

```ts
import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.7, lng: 139.456 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t =>
  [t.line, t.direction, '約' + Math.round(t.distanceMeters) + 'm'].filter(Boolean).join(' ')
);
console.log(labels.length ? labels.join(' / ') : '該当なし'); // => 中央線 南 約60m
```

## Result structure

`nearestRailways()` returns a `RailHit[]` in increasing distance order, with only the nearest point for each operator and line pair. An empty search returns `[]`. For a yes/no result, `isNearRailway()` returns a `boolean`.

| Property | Type | Meaning |
| --- | --- | --- |
| `operator` | `string` | Railway operator |
| `line` | `string` | Line name. Different operators can use the same name |
| `lat` | `number` | Latitude of the nearest point on this track in degrees |
| `lng` | `number` | Longitude of that point in degrees |
| `distanceMeters` | `number` | Straight-line distance from the input to that point in meters |
| `bearingDegrees` | `number` or `null` | Bearing clockwise from north in [0°, 360°), with east at 90° |
| `direction` | `Direction` or `null` | 北 (N), 北東 (NE), 東 (E), 南東 (SE), 南 (S), 南西 (SW), 西 (W) or 北西 (NW) |
| `sectionIndex` | `number` | Zero-based position in the section array used to build the index |
| `segmentIndex` | `number` | Zero-based position of the segment’s first coordinate. The next coordinate is its endpoint |

The bearing points from the query location to the nearest point on the track. It does not indicate the direction of train travel. The calculation uses the same local plane as the distance and rounds to the closest of eight compass directions for the label. Both fields are `null` at zero distance or when the query is at either pole.

The example’s `tracks` array contains one hit on the Chuo Line, about 59.8 m south of the property (178.3°).

```json
[
  {
    "lat": 35.6994620239933,
    "lng": 139.4560201997295,
    "line": "中央線",
    "operator": "東日本旅客鉄道",
    "distanceMeters": 59.848087756017,
    "sectionIndex": 15905,
    "segmentIndex": 5,
    "bearingDegrees": 178.25348854192055,
    "direction": "南"
  }
]
```

## Measure distance to a custom line

Each custom section contains `operator`, `line` and `coordinates` in longitude, latitude order. The example uses one synthetic section.

Reuse the index from `createRailIndex()` for repeated searches on the same tracks.

`accepts(section, filter)` tests all supplied `operator`, `line` and `where` conditions. To check only whether bundled data contains a railway within 500 meters, call `isNearRailway(35.7, 139.456, 500)`.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { createRailIndex, accepts, type RailSection } from 'jp-rail-proximity';

const sections: RailSection[] = [
  { operator: 'Demo', line: 'X', coordinates: [[139, 35], [140, 35]] },
];
const index = createRailIndex(sections);
const filter = { operator: 'Demo' };
const [hit] = index.nearestRailways(35, 139.5, { ...filter, radiusMeters: 50 });
console.log(accepts(sections[0], filter), hit?.line, hit?.distanceMeters, hit?.direction); // => true X 0 null
```

## Options

`nearestRailways(lat, lng, { limit, radiusMeters, line, operator, where })` returns the closest projected point per operator/line, sorted by distance. Default limit 1, unbounded radius. `isNearRailway` tests an inclusive threshold. Use `createRailIndex(sections)` once for repeated searches in your own geometry.

## Scope and accuracy

For all track coordinates, import `railSections()` from `@takumi_dev/jp-rail-data`. See the [jp-rail-data usage example](https://github.com/takumi-dev/jp-rail-data/blob/main/README.en.md#usage).

21,933 sections across 596 operator/line pairs. Geometry arrays use [longitude, latitude]. Treat the shared snapshot as read-only.

The index uses a 0.05° grid and a local plane scaled at the query latitude. Results are approximate, especially far from Japan. Distances are to mapped centerlines, including tunnels and elevated routes. There is no elevation, noise or parcel information.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
