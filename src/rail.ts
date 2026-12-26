import { packed } from '@takumi_dev/jp-rail-data';
import {
  checkPoint,
  meters,
  scale,
  positive,
  count,
  type Point,
} from './geo.js';
export type Position = readonly [longitude: number, latitude: number];
export interface RailSection {
  operator: string;
  line: string;
  coordinates: readonly Position[];
}
export interface RailFilter {
  operator?: string;
  line?: string;
  where?: (section: RailSection) => boolean;
}
export interface SearchOptions extends RailFilter {
  radiusMeters?: number;
  limit?: number;
}
export interface RailHit extends Point {
  operator: string;
  line: string;
  distanceMeters: number;
  sectionIndex: number;
  segmentIndex: number;
}
let data: RailSection[] | undefined;
/** Coordinates use GeoJSON order. Treat the shared snapshot as immutable. */
export function railSections(): readonly RailSection[] {
  if (!data) {
    const [lines, paths] = JSON.parse(packed) as [
      [string, string][],
      [number, string][],
    ];
    data = paths.map(([i, s]) => {
      let offset = 0,
        x = 0,
        y = 0;
      function delta() {
        let n = 0,
          shift = 0,
          b;
        do {
          b = s.charCodeAt(offset++) - 63;
          n |= (b & 31) << shift;
          shift += 5;
        } while (b >= 32);
        return (n >>> 1) ^ -(n & 1);
      }
      const coordinates: Position[] = [];
      while (offset < s.length)
        coordinates.push([(x += delta()) / 1e5, (y += delta()) / 1e5]);
      return { operator: lines[i][0], line: lines[i][1], coordinates };
    });
  }
  return data;
}
export function accepts(section: RailSection, options: RailFilter) {
  return (
    (options.line === undefined || options.line === section.line) &&
    (options.operator === undefined || options.operator === section.operator) &&
    (!options.where || options.where(section))
  );
}
export function createRailIndex(sections: readonly RailSection[]) {
  const grid = new Map<number, number[]>();
  const overflow: number[] = [];
  const cell = (x: number) => Math.floor(x * 20);
  const key = (x: number, y: number) => x * 5000 + y;
  const all = sections.map((section, i) => {
    if (section.coordinates.length < 2)
      throw new RangeError('A section needs two or more points');
    let l = Infinity,
      r = -Infinity,
      t = -Infinity,
      b = Infinity;
    for (const [lng, lat] of section.coordinates) {
      checkPoint({ lat, lng });
      l = Math.min(l, cell(lng));
      r = Math.max(r, cell(lng));
      b = Math.min(b, cell(lat));
      t = Math.max(t, cell(lat));
    }
    if ((r - l + 1) * (t - b + 1) > 2048) overflow.push(i);
    else
      for (let x = l; x <= r; x++)
        for (let y = b; y <= t; y++) {
          const k = key(x, y);
          let items = grid.get(k);
          if (!items) grid.set(k, (items = []));
          items.push(i);
        }
    return i;
  });
  function nearestRailways(
    lat: number,
    lng: number,
    options: SearchOptions = {},
  ): RailHit[] {
    checkPoint({ lat, lng });
    const max =
        options.radiusMeters === undefined
          ? Infinity
          : positive(options.radiusMeters, true),
      limit = count(options.limit ?? 1);
    const cos = Math.abs(lat) === 90 ? 0 : scale(lat);
    const hits = new Map<string, RailHit>(),
      seen = new Set<number>();
    function visit(i: number) {
      if (seen.has(i)) return;
      seen.add(i);
      const section = sections[i];
      if (!accepts(section, options)) return;
      const { line, operator, coordinates: c } = section;
      const id = JSON.stringify([operator, line]);
      let best = hits.get(id);
      for (let j = 1; j < c.length; j++) {
        const [x, y] = c[j - 1],
          [u, v] = c[j];
        const dx = (u - x) * cos,
          dy = v - y;
        // Clamp projection to the finite segment, including repeated vertices.
        const f = Math.max(
          0,
          Math.min(
            1,
            ((lng - x) * cos * dx + (lat - y) * dy) / (dx * dx + dy * dy || 1),
          ),
        );
        // Preserve the input endpoint exactly for zero-radius searches.
        const a = f === 1 ? u : x + f * (u - x),
          b = f === 1 ? v : y + f * dy;
        const d = Math.hypot((a - lng) * cos, b - lat) * meters;
        if (
          d <= max &&
          (!best ||
            d < best.distanceMeters ||
            (d === best.distanceMeters && i < best.sectionIndex))
        )
          best = {
            lat: b,
            lng: a,
            line,
            operator,
            distanceMeters: d,
            sectionIndex: i,
            segmentIndex: j - 1,
          };
      }
      if (best) hits.set(id, best);
    }
    let radius = Math.min(max, 1000);
    overflow.forEach(visit);
    for (;;) {
      const h = radius / meters,
        w = cos === 0 ? Infinity : h / cos;
      const full = w > 2 || h > 2;
      if (full) all.forEach(visit);
      else
        for (let x = cell(lng - w); x <= cell(lng + w); x++)
          for (let y = cell(lat - h); y <= cell(lat + h); y++)
            grid.get(key(x, y))?.forEach(visit);
      const sorted = [...hits.values()].sort(
        (a, b) =>
          a.distanceMeters - b.distanceMeters ||
          a.sectionIndex - b.sectionIndex,
      );
      if (
        full ||
        seen.size === all.length ||
        radius >= max ||
        (sorted.length >= limit && sorted[limit - 1].distanceMeters <= radius)
      )
        return sorted.slice(0, limit);
      radius = Math.min(radius * 2, max);
    }
  }
  return { nearestRailways };
}
export type RailIndex = ReturnType<typeof createRailIndex>;
let index: RailIndex | undefined;
export function nearestRailways(
  lat: number,
  lng: number,
  options?: SearchOptions,
) {
  return (index ??= createRailIndex(railSections())).nearestRailways(
    lat,
    lng,
    options,
  );
}
export function isNearRailway(
  lat: number,
  lng: number,
  radiusMeters: number,
  filter: RailFilter = {},
) {
  return (
    nearestRailways(lat, lng, { ...filter, radiusMeters, limit: 1 }).length > 0
  );
}
