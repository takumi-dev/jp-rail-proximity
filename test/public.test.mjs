import assert from 'node:assert/strict';
import test from 'node:test';
import { railSections } from '@takumi_dev/jp-rail-data';
import * as a from '../dist/index.js';
test('データ取得関数 railSections はデータパッケージだけで公開する', () => {
  assert.equal('railSections' in a, false);
});
test('nationwide snapshot', () => {
  assert.equal(railSections().length, 21933);
  assert.equal(
    new Set(railSections().map((x) => x.operator + '/' + x.line)).size,
    596,
  );
  assert.equal(a.nearestRailways(35.7, 139.456)[0].line, '中央線');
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
  assert.ok(!a.isNearRailway(35.7, 139.456, 100, { operator: 'none' }));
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

test('direction points from the query to the nearest track in all eight sectors', () => {
  const offsets = [[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
  const labels = ['北','北東','東','南東','南','南西','西','北西'];
  for (const [i, [x,y]] of offsets.entries()) {
    const [hit] = track([[x,y],[2*x,2*y]])(0,0);
    assert.equal(hit.bearingDegrees, i * 45);
    assert.equal(hit.direction, labels[i]);
  }
});

test('bearing uses the perpendicular foot and does not depend on track order', () => {
  for (const path of [[[139,35],[140,35]], [[140,35],[139,35]]]) {
    const near = track(path);
    const [hit] = near(35.001,139.5);
    assert.equal(hit.bearingDegrees,180);
    assert.equal(hit.direction,'南');
    const [onTrack] = near(35,139.5);
    assert.equal(onTrack.bearingDegrees,null);
    assert.equal(onTrack.direction,null);
  }
});

test('bearing scales longitude, wraps at north and is undefined at a pole', () => {
  const [ne] = track([[0.002,60.001],[0.004,60.002]])(60,0);
  assert.ok(Math.abs(ne.bearingDegrees - 45) < 1e-8);
  assert.equal(ne.direction,'北東');
  const [north] = track([[-0.001,0.01],[-0.002,0.02]])(0,0);
  assert.ok(north.bearingDegrees > 350 && north.bearingDegrees < 360);
  assert.equal(north.direction,'北');
  const [polar] = track([[0,89],[1,89]])(90,0);
  assert.equal(polar.bearingDegrees,null);
  assert.equal(polar.direction,null);
});

test('bundled results retain their own direction after sorting and limiting', () => {
  const hits = a.nearestRailways(35.7,139.456,{limit:2});
  assert.deepEqual(hits.map(h=>h.direction), ['南','東']);
  assert.equal(hits[0].line,'中央線');
  assert.ok(Math.abs(hits[0].bearingDegrees - 178.25) < 0.1);
});
