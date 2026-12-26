# jp-rail-proximity

建物や土地の座標から、近くを通る路線と線路までの直線距離を調べます。指定した範囲に線路があるかどうかだけを判定することもできます。

物件から500 m以内の路線を探し、近い順に最大3件の路線名と距離を表示します。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。`/path/to/` は [日本語ガイド](../README.ja.md) の手順で作ったtgzファイルの保存先に置き換えてください。

```sh
npm init -y
npm pkg set type=module
npm install /path/to/jp-rail-proximity-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
node main.ts
```

## English

Look up the lines closest to a property or check whether any track lies within a given distance.

Show up to three lines within 500 m of a property, closest first, with distances in meters.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24. Replace `/path/to/` with the directory containing the package built in the [installation guide](../README.md).
