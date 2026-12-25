"""Build compact offline geometry from the MLIT N02-25 ZIP. Python 3.10+."""
import hashlib, json, sys, zipfile
from pathlib import Path

def encode(points):
    out = []
    last = [0, 0]
    for p in points:
        for i, coordinate in enumerate(p[:2]):
            n = round(coordinate * 100000)
            diff = n - last[i]
            last[i] = n
            x = diff * 2 if diff >= 0 else -diff * 2 - 1
            while x >= 32:
                out.append(chr(95 + (x & 31)))
                x >>= 5
            out.append(chr(63 + x))
    return ''.join(out)

archive = Path(sys.argv[1])
if hashlib.sha256(archive.read_bytes()).hexdigest() != 'aaf76af133b2e771e538fabc4646d2e443dc1d5a67b221382a28d744e706cc9f':
    sys.exit('Unrecognized archive. Review the schema and terms before updating.')
with zipfile.ZipFile(archive) as z:
    features = json.loads(z.read('N02-25_GML/UTF-8/N02-25_RailroadSection.geojson'))['features']
keys, lines, paths = {}, [], []
for f in features:
    p, geo = f['properties'], f['geometry']
    assert geo['type'] == 'LineString' and len(geo['coordinates']) >= 2
    operator, line = p['N02_004'], p['N02_003']
    if (operator, line) == ('三国芦原線', 'えちぜん鉄道'):
        operator, line = line, operator
    pair = (operator, line)
    if pair not in keys:
        keys[pair] = len(lines)
        lines.append(pair)
    paths.append([keys[pair], encode(geo['coordinates'])])
print(len(lines), len(paths))
payload = json.dumps([lines, paths], ensure_ascii=False, separators=(',', ':'))
Path('src/rail-data.ts').write_text('export const packed: string = ' + json.dumps(payload,ensure_ascii=False) + ';\n',encoding='utf8')

