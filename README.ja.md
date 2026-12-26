# jp-rail-proximity

建物や土地の座標から、近くを通る路線と線路までの直線距離を調べます。指定した範囲に線路があるかどうかだけを判定することもできます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## 使用例　物件の周囲を通る路線を調べる

サンプル地点から最も近いのは約9.1 m先の中央線です。検索半径を500 mにすると、中央線だけが残ります。距離は線路の中心線までの直線距離の概算です。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

線路までの距離を路線別に比較します。駅までの距離とは異なります。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="線路までの距離 · jp-rail-proximity">

## 使い方

[docs/index.html](docs/index.html) は単体で動きます。共通データ同梱のローカル検証版を使う場合は、本体の tgz だけで導入できます。通常版の配布ファイルを使う場合は次の2つを指定します。npm公開後は本体を指定すると共通データ `@takumi_dev/jp-rail-data` も自動で入ります。

```sh
npm install /path/to/jp-rail-proximity-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
```

物件から500m以内の路線を最大3件表示します。該当する路線がない場合は空の検索結果として扱います。

```ts
import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.703, lng: 139.57 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t => t.line + ' 約' + Math.round(t.distanceMeters) + 'm');
console.log(labels.length ? labels.join(' / ') : '該当なし'); // => 中央線 約9m
```

## 独自の線路データで距離を調べる

`railSections()` で共通の線路データを取得できます。各区間には事業者（`operator`）、路線名（`line`）、経度・緯度の組を並べた `coordinates` が入っています。次の例では架空の1区間を使います。

`createRailIndex` で作った索引は繰り返し使えます。`nearestRailways(緯度, 経度, 条件)` は最寄りの線路上の点（`lat`、`lng`）と距離（`distanceMeters`）を返します。`sectionIndex` は元の区間、`segmentIndex` は区間内の線分の位置で、どちらも0始まりです。`radiusMeters` 以内に該当路線がなければ空配列です。

`accepts(section, filter)` は区間が `operator`、`line`、`where` の条件をすべて満たすかを判定します。同梱データで距離内に線路があるかだけを知りたい場合は `isNearRailway(35.703, 139.57, 500)` のように半径をメートルで指定します。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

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

## 設定

緯度、経度の順に指定します。初期値は距離制限なしの最寄り1路線。radiusMeters で半径、limit で件数、where で独自の対象条件を指定できます。独自データには createRailIndex が使えます。

事業者と路線の組ごとに最も近い投影点を距離順で返します。`line`、`operator` でも絞り込めます。`isNearRailway` は指定距離ちょうどを含みます。独自データの繰り返し検索には `createRailIndex(sections)` を再利用してください。0.05度の格子と検索緯度に合わせた局所平面を使い、日本から離れるほど誤差が生じやすくなります。標高や敷地境界の情報は含みません。

## データと精度

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。

地下や高架も含む地図上の中心線への概算距離です。境界測量や騒音の判定には使えません。

## 開発

初回公開前にソースからビルドする場合は、共通データのリポジトリで `npm pack` を実行し、生成したファイルを `npm cache add /path/to/takumi_dev-jp-rail-data-0.1.0.tgz` で登録してから実行します。

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
