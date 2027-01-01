"""Build the static LEIS pack from a reviewed IGN snapshot. No network by default."""
from pathlib import Path
import hashlib
import json
import sys
import urllib.request
import numpy as np
from rasterio.warp import transform

cache = Path(".geo-cache")
out = Path("public/scenarios/leis")
cache.mkdir(exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
urls = {
    "near": "https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Elevacion25830_2&SUBSET=x(1003394,1005594)&SUBSET=y(4407952,4410152)&FORMAT=application/asc&SCALESIZE=x(1100),y(1100)",
    "far": "https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Elevacion25830_25&SUBSET=x(993494,1015494)&SUBSET=y(4398053,4420053)&FORMAT=application/asc",
    "photo": "https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25831&FORMAT=image/jpeg&BBOX=488805,4391495,490805,4393495&WIDTH=4096&HEIGHT=4096",
    "region": "https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25831&FORMAT=image/jpeg&BBOX=479805,4382495,499805,4402495&WIDTH=3000&HEIGHT=3000",
    "strip": "https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25831&FORMAT=image/jpeg&BBOX=489340,4392240,489740,4392640&WIDTH=1200&HEIGHT=1200"
}
lock = json.loads(Path("tools/geo/sources.json").read_text())
assets = {}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def source(key):
    path = cache / (key + (".asc" if key in ("near", "far") else ".jpg"))
    if not path.exists() and "--fetch" in sys.argv:
        with urllib.request.urlopen(urls[key], timeout=120) as response:
            data = response.read(12_000_001)
        if digest(data) != lock[key]:
            raise ValueError(f"{key} changed. Review edition and license first.")
        path.write_bytes(data)
    data = path.read_bytes()
    if digest(data) != lock[key]:
        raise ValueError(f"Unexpected {key} snapshot")
    return data


def write(name, data):
    assets[name] = dict(bytes=len(data), sha256=digest(data))
    (out / name).write_bytes(data)


def grid(key, radius, step):
    data = source(key)
    if b"ETRS89_UTM_zone_30N" not in data:
        raise ValueError("Unexpected projection")
    lines = data[data.index(b"ncols"):].split(b"--wcs")[0].splitlines()
    cols, rows, left, bottom, size = [float(line.split()[1]) for line in lines[:5]]
    values = np.loadtxt(lines[5:])
    if values.shape != (rows, cols) or not np.all((values > 0) & (values < 1310)):
        raise ValueError("NoData or incomplete input")
    # Transform actual grid nodes, not pixel corners. Keep north at row zero.
    axis = np.arange(-radius, radius+1, step)
    result = np.empty((len(axis), len(axis)))
    for start in range(0, len(axis), 64):
        e, n = np.meshgrid(489805+axis, 4392495-axis[start:start+64])
        x, y = transform(25831, 25830, e.ravel(), n.ravel())
        u = (np.array(x)-left)/size-.5
        v = rows-.5-(np.array(y)-bottom)/size
        if not np.all((u >= 0) & (u < cols-1) & (v >= 0) & (v < rows-1)):
            raise ValueError("Insufficient halo")
        i, j = u.astype(int), v.astype(int)
        u, v = u-i, v-j
        h = ((1-v)*((1-u)*values[j,i]+u*values[j,i+1]) +
             v*((1-u)*values[j+1,i]+u*values[j+1,i+1]))
        result[start:start+len(e)] = h.reshape(e.shape)
    print(key, result.min(), result.max(), result[len(axis)//2,len(axis)//2])
    return result


source("strip")  # Check the image used for manual georeferencing.
outer = grid("far", 10000, 40)
inner = grid("near", 1000, 2)
# Suppress sub-wheel LiDAR noise inside the strip, preserve longitudinal grade.
z, x = np.mgrid[-1000:1002:2, -1000:1002:2]
a = np.arctan2(420,543)
along = (x+260)*np.sin(a)-(z-45)*np.cos(a)
across = (x+260)*np.cos(a)+(z-45)*np.sin(a)
weight = np.clip((122-abs(along))/8,0,1)*np.clip((17-abs(across))/8,0,1)
smooth = inner.copy()
for _ in range(5):
    smooth[1:-1,1:-1] = (4*smooth[1:-1,1:-1]+smooth[:-2,1:-1]+smooth[2:,1:-1]
                          +smooth[1:-1,:-2]+smooth[1:-1,2:])/8
print("strip correction m", abs(weight*(smooth-inner)).max())
inner += weight*(smooth-inner)
# Transition over the last 40 m to each coarse edge. Runtime samples exact
# coarse segments on the common edge, avoiding a second rounding there.
outer = np.rint(outer*50)/50
ring = outer[225:276,225:276]
for _ in range(4):
    edge = np.interp(np.arange(1001),np.arange(0,1001,20),ring[0])
    inner[:20] += (edge-inner[0])[None,:] * (1-np.arange(20)[:,None]/20)
    inner, ring = np.rot90(inner), np.rot90(ring)
for name, heights in (("near",inner),("far",outer)):
    if not np.all((heights>0)&(heights<1310)):
        raise ValueError("Height out of range")
    write(name+".bin", np.rint(heights*50).astype("<u2").tobytes())
for name in ("photo","region"):
    write(name+".jpg",source(name))
manifest = dict(version=1, crs="EPSG:25831", origin=[489805,4392495],
                vertical="PNOA orthometric (EGM08 reference)", metresPerUnit=.02,
                attribution="Obra derivada de PNOA y MDT 2027-01-01 CC BY 4.0 scne.es",
                assets=assets)
(out/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n", encoding="utf8")
