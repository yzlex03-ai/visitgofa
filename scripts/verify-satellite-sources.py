"""Read-only public catalog audit. Run manually outside the offline CI tests."""
import hashlib
import io
import json
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from urllib.request import urlopen

from osgeo import gdal, osr
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/"
COGS = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load_scene(record):
    url = record["catalog"]
    require(url == CATALOG + record["itemId"], url)
    with urlopen(url, timeout=30) as response:
        item = json.load(response)
    asset = item["assets"]["visual"]
    xml = item["assets"]["granule_metadata"]["href"]
    require(item["id"] == record["itemId"] and item["collection"] == "sentinel-2-l2a", url)
    require(asset["href"].startswith(COGS) and xml.startswith(COGS), url)
    with urlopen(xml, timeout=30) as response:
        sensing = ET.parse(response).findtext(".//SENSING_TIME")
    raster = gdal.Open("/vsicurl/" + asset["href"])
    require(int(raster.GetSpatialRef().GetAuthorityCode(None)) == item["properties"]["proj:epsg"] == 32637, url)
    x, dx, skew_x, y, skew_y, dy = raster.GetGeoTransform()
    require([dx, skew_x, x, skew_y, dy, y] == asset["proj:transform"], url)
    require([dx, skew_x, skew_y, dy] == [10, 0, 0, -10], url)
    require([raster.RasterYSize, raster.RasterXSize] == asset["proj:shape"], url)
    require(raster.RasterCount == 3 and raster.GetRasterBand(1).DataType == gdal.GDT_Byte, url)
    return item, sensing, raster


def reproduce(raster, col, row, width, height):
    # Compare interleaved source pixels and the lossy encoding in memory only.
    rgb = raster.ReadRaster(col, row, width, height, buf_pixel_space=3,
                            buf_line_space=3 * width, buf_band_space=1)
    output = io.BytesIO()
    Image.frombytes("RGB", (width, height), rgb).save(output, format="WEBP", quality=82, method=4)
    return hashlib.sha256(rgb).hexdigest(), output.getvalue()


def audit():
    records = json.loads((ROOT / "src/data/satellite-sources.json").read_text())
    geographic = osr.SpatialReference()
    geographic.ImportFromEPSG(4326)
    geographic.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    scenes = {}
    for path, record in records.items():
        url = record["catalog"]
        if url not in scenes:
            scenes[url] = load_scene(record)
        item, sensing, raster = scenes[url]
        props = item["properties"]
        require(props["platform"] == record["platform"].lower(), path)
        require(props["datetime"] == record["acquiredAt"], path)
        require(sensing == record["granuleSensingTime"], path)
        require(datetime.fromisoformat(sensing).isoformat(timespec="milliseconds") ==
                datetime.fromisoformat(props["datetime"]).isoformat(timespec="milliseconds"), path)
        require(item["assets"]["visual"]["href"] == record["visual"], path)
        col, row, width, height = record["window"]
        transform = raster.GetGeoTransform()
        west, north = gdal.ApplyGeoTransform(transform, col, row)
        east, south = gdal.ApplyGeoTransform(transform, col + width, row + height)
        bounds = [west, south, east, north]
        require(bounds == record["boundsEPSG32637"], path)
        to_lonlat = osr.CoordinateTransformation(raster.GetSpatialRef(), geographic)
        envelope = to_lonlat.TransformBounds(*bounds, 21)
        require([round(n, 7) for n in envelope] == record["boundsWGS84"], path)
        digest, encoded = reproduce(raster, *record["window"])
        require(digest == record["rgbSha256"], path + " source RGB mismatch")
        require(encoded == (ROOT / "public" / path.lstrip("/")).read_bytes(), path + " WebP mismatch")
        require(hashlib.sha256(encoded).hexdigest() == record["webpSha256"], path)
        print(path, item["id"], sensing, bounds, "exact WebP match", flush=True)

    # A pin cannot distinguish neighbouring granules. Recheck every shared window.
    for path, record in records.items():
        west, south, east, north = record["boundsEPSG32637"]
        _, _, width, height = record["window"]
        for url, (item, _, other) in scenes.items():
            if record["catalog"] == url:
                continue
            transform = other.GetGeoTransform()
            col, row = map(round, gdal.ApplyGeoTransform(gdal.InvGeoTransform(transform), west, north))
            if (0 <= col <= other.RasterXSize - width and 0 <= row <= other.RasterYSize - height):
                require(gdal.ApplyGeoTransform(transform, col, row) == [west, north], path)
                require(gdal.ApplyGeoTransform(transform, col + width, row + height) == [east, south], path)
                _, encoded = reproduce(other, col, row, width, height)
                require(hashlib.sha256(encoded).hexdigest() != record["webpSha256"], path + " ambiguous")
                print(path, item["id"], "overlapping crop differs")


if __name__ == "__main__":
    gdal.UseExceptions()
    osr.UseExceptions()
    with gdal.config_options({"GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR",
                              "CPL_VSIL_CURL_USE_HEAD": "NO", "GDAL_HTTP_MULTIRANGE": "SERIAL",
                              "GDAL_HTTP_TIMEOUT": "30", "GDAL_HTTP_MAX_RETRY": "2"}):
        audit()
