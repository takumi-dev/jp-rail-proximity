import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.7, lng: 139.456 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t =>
  [t.line, t.direction, '約' + Math.round(t.distanceMeters) + 'm'].filter(Boolean).join(' ')
);
console.log(labels.length ? labels.join(' / ') : '該当なし');
