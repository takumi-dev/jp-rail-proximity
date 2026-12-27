# jp-rail-proximity

建物や土地の座標から、近くを通る路線と、線路までの直線距離・方角を調べます。指定した範囲に線路があるかどうかだけを判定することもできます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.en.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## こんな使い方ができます

- **物件の近くを通る路線を調べる**　物件情報に「南へ約60 mのところに中央線が通っています」と表示できます。
- **候補地を絞り込む**　複数の店舗候補のうち、指定した路線が半径500 m以内を通る場所だけを一覧にできます。
- **地図に目印を付ける**　線路上の最寄りの点にピンを置いたり、現在地からその点に向けて矢印を描いたりできます。

## 使用例　物件の周囲を通る路線を調べる

サンプル地点の南、約59.8 m先に中央線が通っています。検索半径を500 mにすると、中央線だけが残ります。距離は線路の中心線までの直線距離の概算です。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

線路までの距離を路線別に比較します。駅までの距離とは異なります。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="線路までの距離と方角 · jp-rail-proximity">

## 使い方

[docs/index.html](docs/index.html) はブラウザで開くだけで試せます。アプリに導入すると、共通データ `@takumi_dev/jp-rail-data` も自動でインストールされます。

```sh
npm install jp-rail-proximity
```

npm未公開の間は[GitHub Releases](https://github.com/takumi-dev/jp-rail-proximity/releases/tag/v0.1.0)の配布物を使用できます。共通データv0.2.0も同じコマンドで指定します。

```sh
npm install https://github.com/takumi-dev/jp-rail-data/releases/download/v0.2.0/takumi_dev-jp-rail-data-0.2.0.tgz https://github.com/takumi-dev/jp-rail-proximity/releases/download/v0.1.0/jp-rail-proximity-0.1.0.tgz
```

物件から500m以内の路線を最大3件表示します。該当する路線がない場合は空の検索結果として扱います。

```ts
import { nearestRailways } from 'jp-rail-proximity';

const property = { lat: 35.7, lng: 139.456 };
const tracks = nearestRailways(property.lat, property.lng, { radiusMeters: 500, limit: 3 });
const labels = tracks.map(t =>
  [t.line, t.direction, '約' + Math.round(t.distanceMeters) + 'm'].filter(Boolean).join(' ')
);
console.log(labels.length ? labels.join(' / ') : '該当なし'); // => 中央線 南 約60m
```

## 結果のデータ構造

`nearestRailways()` は近い順に並んだ `RailHit[]` を返します。事業者と路線の組ごとに、最も近い線路上の点を1件だけ返します。該当なしなら `[]` です。有無だけを調べる `isNearRailway()` の戻り値は `boolean` です。

| プロパティ | 型 | 内容 |
| --- | --- | --- |
| `operator` | `string` | 鉄道事業者名 |
| `line` | `string` | 路線名。同じ路線名でも事業者が異なる場合があります |
| `lat` | `number` | 線路上の最近点の緯度（度） |
| `lng` | `number` | 線路上の最近点の経度（度） |
| `distanceMeters` | `number` | 入力地点から線路上の最近点までの直線距離（m） |
| `bearingDegrees` | `number` または `null` | 北を0°として時計回りに測った方位角（0°以上360°未満、東は90°） |
| `direction` | `Direction` または `null` | 北・北東・東・南東・南・南西・西・北西のいずれか |
| `sectionIndex` | `number` | 索引の作成に使った区間配列の添字（0始まり） |
| `segmentIndex` | `number` | 区間内の線分の始点の添字（0始まり）。終点は次の座標 |

方角は検索地点から線路上の最も近い点を見た向きです。列車の進行方向は示しません。距離と同じ平面上で方位角を求め、最も近い8方位に丸めます。距離が0 mの場合や検索地点が北極・南極の場合は、どちらの値も `null` です。

上の例の `tracks` には、物件の南（約178.3°）、約59.8 m先の中央線が1件入ります。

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

## 独自の線路データで距離を調べる

独自の線路データの各区間には事業者（`operator`）、路線名（`line`）、経度・緯度の組を並べた `coordinates` が入っています。次の例では架空の1区間を使います。

同じ線路データを何度も検索する場合は、`createRailIndex()` で作った索引を再利用できます。

`accepts(section, filter)` は区間が `operator`、`line`、`where` の条件をすべて満たすかを判定します。同梱データで距離内に線路があるかだけを知りたい場合は `isNearRailway(35.7, 139.456, 500)` のように半径をメートルで指定します。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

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

## 設定

緯度、経度の順に指定します。初期値は距離制限なしの最寄り1路線。radiusMeters で半径、limit で件数、where で独自の対象条件を指定できます。独自データには createRailIndex が使えます。

事業者と路線の組ごとに最も近い投影点を距離順で返します。`line`、`operator` でも絞り込めます。`isNearRailway` は指定距離ちょうどを含みます。独自データの繰り返し検索には `createRailIndex(sections)` を再利用してください。0.05度の格子と検索緯度に合わせた局所平面を使い、日本から離れるほど誤差が生じやすくなります。標高や敷地境界の情報は含みません。

## データと精度

全国の線路の座標列を直接取得するには、[jp-rail-data の使い方（`railSections()`）](https://github.com/takumi-dev/jp-rail-data#使い方)をご覧ください。この関数は `@takumi_dev/jp-rail-data` からインポートします。

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。

地下や高架も含む地図上の中心線への概算距離です。境界測量や騒音の判定には使えません。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
