import assert from 'node:assert/strict';
import test from 'node:test';
import * as a from '../dist/index.js';
test('nationwide snapshot', () => {
  assert.equal(a.railSections().length, 21933);
  assert.equal(
    new Set(a.railSections().map((x) => x.operator + '/' + x.line)).size,
    596,
  );
  assert.equal(a.nearestRailways(35.703, 139.57)[0].line, '中央線');
});
test('midpoint, endpoint and cutoff', () => {
  const idx = a.createRailIndex([
    {
      line: 'x',
      operator: 'y',
      coordinates: [
        [0, 0],
        [2, 0],
        [2, 0],
      ],
    },
  ]);
  const hit = idx.nearestRailways(0.001, 1)[0];
  assert.ok(Math.abs(hit.distanceMeters - 111.195) < 0.01);
  assert.equal(hit.lng, 1);
  assert.equal(idx.nearestRailways(0, 3)[0].lng, 2);
  assert.deepEqual(idx.nearestRailways(1, 1, { radiusMeters: 10 }), []);
  assert.equal(idx.nearestRailways(0, 1, { radiusMeters: 0 }).length, 1);
});
test('invalid input and operator', () => {
  assert.throws(() => a.nearestRailways(NaN, 1));
  assert.throws(() => a.nearestRailways(1, 2, { radiusMeters: -1 }));
  assert.ok(!a.isNearRailway(35.703, 139.57, 100, { operator: 'none' }));
});

test('deduplicate by operator and line', () => {
  const idx = a.createRailIndex(
    ['A', 'A', 'B'].map((operator, i) => ({
      line: 'L',
      operator,
      coordinates: [
        [0, i / 10],
        [1, i / 10],
      ],
    })),
  );
  assert.deepEqual(
    idx.nearestRailways(0, 0.2, { limit: 3 }).map((x) => x.operator),
    ['A', 'B'],
  );
});
