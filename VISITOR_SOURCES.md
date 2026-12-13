# Visitor guides and imagery

## Editorial review on 13 December 2026

The six bilingual records in [gofa-destinations.ts](src/data/gofa-destinations.ts) list their sources and review dates. This was a desk review of published material. No local field sign-off is claimed. Each record flags sources read through indexed copies when the South Ethiopia Tourism Bureau or the agricultural research institute was unavailable. Recheck those pages and confirm access with local staff before adding operational details.

The historical account of [the Gofa royal court at Lote](https://endf.et/wp-content/uploads/2025/04/History-G11-M2.pdf#page=103) establishes historical context. No location, entrance or photograph of the court was verified. Its guide has no map pin or location image.

The map connects area centres only when the visitor opts in. Nearby results are ranked by great-circle separation. Day counts describe sample schedules. Keep GPX disabled until both the actual route and a corresponding downloadable file have been independently checked. Never derive a track from these lines.

## Satellite views

Contains modified Copernicus Sentinel data 2025. [Use and attribution terms](https://dataspace.copernicus.eu/terms-and-conditions) and [Sentinel data notice](https://ewds.climate.copernicus.eu/licences/ec-sentinel).

The five local WebP files show the landscape on 19 February 2025. The source is the true-colour image asset of each Sentinel-2C Level-2A scene from [37NBH](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_37NBH_20250219_0_L2A) and [37NBG](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_37NBG_20250219_0_L2A). Each is a 960 by 540 pixel window at native resolution, encoded as WebP at quality 82. Offsets below are pixels from the top left of the TCI asset.

| File under public/destinations | Scene | Column, row | Location evidence |
| --- | --- | --- | --- |
| sawla.webp | 37NBH | 6101, 10049 | [Town coordinates](https://latitude.to/articles-by-country/et/ethiopia/193076/sawla) and the visible town grid |
| bulki.webp | 37NBG | 5303, 243 | [Bulki town in Geze Gofa](https://mapcarta.com/13028618) and the visible settlement |
| maze.webp | 37NBH | 9982, 8773 | [Published park study area](https://pmc.ncbi.nlm.nih.gov/articles/PMC6986001/), without identifying a gate or animals |
| melo.webp | 37NBH | 3109, 8211 | [District study area](https://doi.org/10.3390/earth7010023) and the Melekoza district polygon |
| oyda.webp | 37NBG | 5177, 1150 | [District reference point](https://www.wikidata.org/wiki/Q16977708) and the Ayida district polygon |

### Source replay on 13 December 2026

All five files matched byte for byte when encoded from the catalog’s `visual` GeoTIFFs with WebP quality 82 and method 4. The [per-file records](src/data/satellite-sources.json) store the catalog item, asset URL, UTC acquisition time, granule sensing time, source window, projected bounds, geographic envelope and SHA-256 hashes of the interleaved RGB and WebP bytes. These are scene times, not timestamps for individual pixels.

| Scene | STAC datetime on 19 February 2025 (UTC) | Granule SENSING_TIME (UTC) | Matched files |
| --- | --- | --- | --- |
| 37NBH | 08:08:31.145000 | 08:08:31.145185 | Sawla, Maze, Melo |
| 37NBG | 08:08:45.699000 | 08:08:45.699425 | Bulki, Oyda |

Both rasters have 10 m pixels in WGS 84 / UTM zone 37N (EPSG:32637). Windows use zero-based column, row, width and height. Bounds follow west, south, east, north at the outer pixel edges, in metres for EPSG:32637 and longitude/latitude degrees for the WGS 84 envelope. A crop does not delineate a park, district, entrance or trail.

The same Sawla extent fits in 37NBG at column 6101, row 47. The Bulki extent also fits in 37NBH at column 5303, row 10245. Neither alternative reproduced the checked-in WebP. The audit used raster transforms and source pixels, independently of the map pins.

Run `python3 scripts/verify-satellite-sources.py` from the repository root for a read-only replay against public Earth Search records, granule XML and unsigned raster range requests. Tested with Python 3.13, GDAL 3.10.3 Python bindings, Pillow 11.1.0 and libwebp 1.5.0. If the encoder changes, investigate any byte mismatch against the raw RGB hash before accepting a new file. CI remains offline for this check. It verifies the audited item, timestamp, offset, native bounds, local and served bytes, localized labels and links. Recheck the live sources separately when imagery changes.

The district cross-check used [geoBoundaries ETH ADM3](https://www.geoboundaries.org/api/current/gbOpen/ETH/ADM3/), dataset ETH-ADM3-50319843 from Open Africa and Code for Ethiopia, ODbL 1.0. Those boundaries represent 2016. They serve only as a location cross-check.

No ground-level photos were cleared for these pages. Before adding one, record the photographer, original source, reuse terms, location evidence, any required consent and the date checked. Include a visible credit, a caption and alternative text in both languages.
