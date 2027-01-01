"""Convert the reviewed Mallorca 3D GeoPackage to an isolated ODbL dataset."""
import hashlib
import json
from pathlib import Path
import sqlite3
import struct
import sys

source = Path(sys.argv[1]).resolve()
sha = hashlib.sha256(source.read_bytes()).hexdigest()
if sha != '107ef67a394965b5e08a551a8bab61623944963dad6cd33bc3a771e8cd618231':
    raise ValueError('Review the new edition, CRS, licence and geometry before export')
db = sqlite3.connect(source.as_uri()+'?mode=ro&immutable=1', uri=True)
rows = db.execute("""SELECT osm_id, aeroway, building, altura_m, cota_tejado, geom
    FROM leis_edificios_3d_v1 ORDER BY fid""")
buildings = []
for way, aeroway, kind, height, roof, blob in rows:
    # This edition stores one little-endian polygon with one closed exterior ring.
    magic, crs = struct.unpack_from('<4si', blob)
    header = struct.unpack_from('<BIIBIII', blob, 40)
    if magic != b'GP\x00\x03' or crs != 3043 or header[:-1] != (1, 6, 1, 1, 3, 1):
        raise ValueError('Unsupported GeoPackage geometry')
    points = [[round(e, 2), round(n, 2)] for e, n in struct.iter_unpack('<dd', blob[62:])]
    if len(points) != header[-1] or points[0] != points[-1]:
        raise ValueError('Incomplete ring')
    buildings.append(dict(way=way, kind=aeroway or kind, height=height,
                          roof=round(roof, 3), footprint=points[:-1]))
db.close()
output = dict(source=source.name, sha256=sha, axes='E,N (m) · ETRS89 UTM 31N',
              attribution='© OpenStreetMap contributors · https://www.openstreetmap.org/copyright',
              license='https://opendatacommons.org/licenses/odbl/1-0/',
              heights='Mallorca 3D · PNOA LiDAR 2024 · CC BY 4.0 scne.es', buildings=buildings)
Path('src/world/leis-buildings.json').write_bytes((json.dumps(output, ensure_ascii=False, indent=2)+'\n').encode())
