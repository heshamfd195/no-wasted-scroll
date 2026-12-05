#!/bin/sh
# Rebuild the README pictures from the pages in this folder.
#   sh assets/make/capture.sh        (needs Chrome and ffmpeg)
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d)
shot() {  # page width height out [query]
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$TMP/p$4" \
    --window-size="$2,$3" --virtual-time-budget=3000 --screenshot="$4" "file://$PWD/$1$5" >/dev/null 2>&1
}
# depth-and-side.gif: 10 fps, 18 s
i=0; t=0
while [ "$(echo "$t < 18" | bc)" = 1 ]; do
  shot depth-map.html 1344 1110 "$TMP/d$(printf %04d $i).png" "?t=$t" &
  i=$((i+1)); t=$(echo "$t + 0.1" | bc)
  [ $((i % 8)) = 0 ] && wait
done; wait
ffmpeg -loglevel error -y -framerate 10 -i "$TMP/d%04d.png" -vf "scale=760:-1:flags=lanczos,split[x][y];[x]palettegen=max_colors=64[p];[y][p]paletteuse=dither=bayer:bayer_scale=4" -loop 0 ../depth-and-side-abc.gif
# pipeline.png
shot pipeline.html 1260 420 ../pipeline.png
rm -rf "$TMP"
