"""Builds one small height map per state from the open Terrain Tiles dataset.

Writes public/terrain/<CODE>.png (8-bit, square-root scaled) and src/data/terrain.json
with the highest point in metres. Run: python tools/terrain.py [CODE...]
"""
import io, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

K, LON0, LAT0 = 20.9387, 68.18401, 37.084109  # the map outline is plain Mercator
merc = lambda lat: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))
unmerc = lambda y: math.degrees(2 * math.atan(math.exp(math.radians(y))) - math.pi / 2)
URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png'

def tile(a):
    for _ in range(4):
        try:
            return a, np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(URL.format(*a), timeout=30).read())).convert('RGB'), dtype=np.float32)
        except Exception as e:
            err = e
    raise err

maps = json.load(open('src/data/map.json', encoding='utf8'))
boxes = [m['b'] for m in maps.values()]
x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
# The whole country too, for the Land page.
maps['IN'] = {'b': [x0, y0, max(b[0] + b[2] for b in boxes) - x0, max(b[1] + b[3] for b in boxes) - y0]}
os.makedirs('public/terrain', exist_ok=True)
only = sys.argv[1:]
out = json.load(open('src/data/terrain.json')) if only else {}
for code, m in maps.items():
    if only and code not in only:
        continue
    SIZE = 420 if code == 'IN' else 200
    x, y, w, h = m['b']
    pad = max(w, h) * 0.02
    x, y, w, h = x - pad, y - pad, w + 2 * pad, h + 2 * pad
    lon = LON0 + x / K, LON0 + (x + w) / K
    my = merc(LAT0) - y / K, merc(LAT0) - (y + h) / K
    nx, ny = (SIZE, max(8, round(SIZE * h / w))) if w >= h else (max(8, round(SIZE * w / h)), SIZE)
    z = min(11, max(5, math.ceil(math.log2(max(nx, ny) * 1.6 * 360 / (256 * max(w, h) / K)))))
    n = 2 ** z * 256
    px = [(l + 180) / 360 * n for l in lon]
    py = [(0.5 - v / 360) * n for v in my]
    tx, ty = range(int(px[0] // 256), int(px[1] // 256) + 1), range(int(py[0] // 256), int(py[1] // 256) + 1)
    big = np.zeros((len(ty) * 256, len(tx) * 256), np.float32)
    with ThreadPoolExecutor(12) as ex:
        for (_, i, j), a in ex.map(tile, [(z, i, j) for i in tx for j in ty]):
            r, c = (j - ty[0]) * 256, (i - tx[0]) * 256
            big[r:r + 256, c:c + 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    box = (px[0] - tx[0] * 256, py[0] - ty[0] * 256, px[1] - tx[0] * 256, py[1] - ty[0] * 256)
    e = np.asarray(Image.fromarray(np.maximum(big, 0)).resize((nx, ny), Image.BOX, box=box))
    top = float(e.max())
    Image.fromarray(np.round(np.sqrt(e / max(top, 1)) * 255).astype(np.uint8)).save(f'public/terrain/{code}.png', optimize=True)
    out[code] = round(top)
    print(code, nx, ny, 'z', z, round(top), os.path.getsize(f'public/terrain/{code}.png') // 1024, 'KB', flush=True)
json.dump(out, open('src/data/terrain.json', 'w'))
