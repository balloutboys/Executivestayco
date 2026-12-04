#!/usr/bin/env bash
# Rebuild the Deal Finder's self-hosted OpenStreetMap basemap (Port St. Lucie to Miami, plus Kissimmee).
# The published page can't load tiles from any outside host, so the map ships inside the artifact:
#   1. extract a PMTiles file for the territory from a Protomaps daily OSM build
#   2. base64-encode it and split it in two text files (the artifact file server serves .txt, max 16 MB each)
#   3. publish map/sfl-0.txt and map/sfl-1.txt next to deal-finder.html (paths in MAP_PARTS)
# Needs: go install github.com/protomaps/go-pmtiles@latest, and network access to build.protomaps.com
set -euo pipefail
BUILD=${1:-$(date -u -d yesterday +%Y%m%d)}
OUT=${2:-map}
mkdir -p "$OUT"
go-pmtiles extract "https://build.protomaps.com/$BUILD.pmtiles" "$OUT/south-florida.pmtiles" --bbox=-80.55,25.60,-80.00,27.45 --maxzoom=13
base64 -w0 "$OUT/south-florida.pmtiles" > "$OUT/all.b64"
L=$(stat -c%s "$OUT/all.b64"); H=$(( (L/2/4)*4 ))
head -c "$H" "$OUT/all.b64" > "$OUT/sfl-0.txt"
tail -c +"$((H+1))" "$OUT/all.b64" > "$OUT/sfl-1.txt"
rm "$OUT/all.b64"
cat "$OUT/sfl-0.txt" "$OUT/sfl-1.txt" | base64 -d | cmp - "$OUT/south-florida.pmtiles" && echo "ok: $OUT/sfl-0.txt and $OUT/sfl-1.txt"
# Kissimmee area: one part fits under the 16 MB file limit
go-pmtiles extract "https://build.protomaps.com/$BUILD.pmtiles" "$OUT/kissimmee.pmtiles" --bbox=-81.70,27.98,-81.20,28.45 --maxzoom=13
base64 -w0 "$OUT/kissimmee.pmtiles" > "$OUT/kis-0.txt"
base64 -d "$OUT/kis-0.txt" | cmp - "$OUT/kissimmee.pmtiles" && echo "ok: $OUT/kis-0.txt"
