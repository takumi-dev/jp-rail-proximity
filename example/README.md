# jp-rail-proximity

建物や土地の座標から、近くを通る路線と、線路までの直線距離・方角を調べます。指定した範囲に線路があるかどうかだけを判定することもできます。

物件から500 m以内の路線を探し、近い順に最大3件の路線名、方角、距離を表示します。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。

```sh
npm init -y
npm pkg set type=module
npm install jp-rail-proximity
node main.ts
```

## English

Find the distance and direction to nearby railway tracks from a property, or check for tracks within a given radius.

Show up to three lines within 500 m of a property, closest first, with compass directions and distances in meters.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24.
