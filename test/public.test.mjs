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

function track(coordinates) {
  return a.createRailIndex([{line:'X',operator:'Y',coordinates}]).nearestRailways;
}
test('high latitude cutoff is inclusive, even at the poles', () => {
  const near = track([[10,85],[10,85.02]]);
  const [hit] = near(85.01,10.01);
  assert.ok(Math.abs(hit.distanceMeters - 96.72) < 0.2);
  assert.deepEqual(near(85.01,10.01,{radiusMeters:hit.distanceMeters}),[hit]);
  assert.deepEqual(near(85.01,10.01,{radiusMeters:hit.distanceMeters-0.001}),[]);
  for(const lat of [90,-90]) {
    const polar = track([[110,lat],[110,lat*0.99]]);
    assert.equal(polar(lat,-150,{radiusMeters:0})[0].distanceMeters,0);
  }
});
test('long overflow sections preserve the exact endpoint at radius zero', () => {
  const near = track([[-120,0],[0.1,0]]);
  assert.equal(near(0,0.1,{radiusMeters:0})[0].lng,0.1);
  assert.equal(near(0,-100)[0].distanceMeters,0);
  assert.ok(Math.abs(near(10,-100)[0].distanceMeters - 1111950.8) < 1);
});
test('grid boundary includes both operators for an exact tie', () => {
  const index = a.createRailIndex(['A','B'].map(operator=>({
    line:'X',operator,coordinates:[[139,35],[139.05,35]],
  })));
  assert.deepEqual(index.nearestRailways(35,139.05,{radiusMeters:0,limit:2}).map(x=>x.operator),['A','B']);
});
