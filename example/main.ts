import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.703, lng: 139.57 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t => t.line + ' 約' + Math.round(t.distanceMeters) + 'm');
console.log(labels.length ? labels.join(' / ') : '該当なし');
