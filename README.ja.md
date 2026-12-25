# jp-rail-proximity

[English](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

線路までの距離のための TypeScript ライブラリです。オフライン対応、実行時の外部依存・APIキー不要です。

## 使い方

docs/index.html をブラウザで開くとそのまま試せます。ソースから使う場合は、このリポジトリで npm ci と npm pack を実行し、アプリ側で生成物をインストールしてください。

```sh
npm install /path/to/jp-rail-proximity-0.1.0.tgz
```

```ts
import { nearestRailways } from 'jp-rail-proximity';

console.log(nearestRailways(35.703, 139.57, { radiusMeters: 500, limit: 3 }));
```

## 設定

緯度、経度の順に指定します。初期値は距離制限なしの最寄り1路線。radiusMeters で半径、limit で件数、where で独自の対象条件を指定できます。独自データには createRailIndex が使えます。

## データと精度

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。

地下や高架も含む地図上の中心線への概算距離です。境界測量や騒音の判定には使えません。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
