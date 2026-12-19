#!/usr/bin/env bash
# Render every static/images/*.svg to a 1200x630 JPEG card in static/images/card/.
# Why: social platforms (og:image / twitter:image) cannot render SVG, and the post list
# uses these as thumbnails. Hugo cannot rasterize, so this runs before every build
# (scripts/blog/publish.sh, scripts/semar/blog-stg/build.sh in pi-life). Output is gitignored.
# Needs: rsvg-convert (librsvg) and ImageMagick. Only re-renders when the SVG is newer.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=static/images/card
mkdir -p "$OUT"
for svg in static/images/*.svg; do
  [[ -e "$svg" ]] || continue
  jpg="$OUT/$(basename "${svg%.svg}").jpg"
  [[ -f "$jpg" && "$jpg" -nt "$svg" ]] && continue
  rsvg-convert --keep-aspect-ratio -w 1080 -h 540 "$svg" \
    | magick png:- -background '#fcfcfb' -gravity center -extent 1200x630 -quality 90 -strip "$jpg"
  echo "card: $jpg"
done

# List thumbnails: AVIF (since 2026-12-19, Adhika: new images are AVIF; q50 speed 6) at two widths, Lanczos-downscaled from the source raster or SVG card, keeping
# the source's aspect ratio (fit inside a 640x640 box, no crop; Adhika 2026-12-15: a portrait hero
# stays portrait in the list). The browser must not do the 1600->160 px shrink itself: it aliases
# (pixelated, Adhika 2026-11-18). The desktop column is 10rem (160 px), so 320 covers it at 2x; on a
# phone the row is full width, so it takes 640. Sizes measured 2026-11-18 on one 16:9 card: 61 KB as
# 640x336 JPEG q85, 39 KB as WebP q78, 12 KB at 320. Dropped to q65 + method 6 + sharp-yuv on
# 2026-11-20 (Lighthouse image-delivery flagged ~27 KB of 39 KB per thumb). post-item.html emits
# srcset with the real pixel widths + sizes="(max-width: 640px) 100vw, 160px".
shopt -s nullglob
rm -f "$OUT"/*.thumb.jpg "$OUT"/*.thumb.webp "$OUT"/*.thumb-320.webp
for src in static/images/*.{webp,jpg,jpeg,png} "$OUT"/*.jpg; do
  [[ "$src" == *.thumb.* ]] && continue
  name="$(basename "${src%.*}")"
  th640="$OUT/$name.thumb.avif"
  th320="$OUT/$name.thumb-320.avif"
  # Also redo when this script changes (new quality settings), not only when the source does.
  self="${BASH_SOURCE[0]}"
  [[ -f "$th640" && "$th640" -nt "$src" && "$th640" -nt "$self" && -f "$th320" && "$th320" -nt "$src" && "$th320" -nt "$self" ]] && continue
  magick "$src" -filter Lanczos -resize '640x640' -background "#fcfcfb" -define heic:speed=6 -quality 50 -strip "$th640"
  magick "$src" -filter Lanczos -resize '320x320' -background "#fcfcfb" -define heic:speed=6 -quality 50 -strip "$th320"
  # Hugo cannot decode AVIF, so post-item.html reads the pixel sizes from these sidecars.
  magick "$src" -filter Lanczos -resize '640x640' -format '%w %h' info: > "$OUT/$name.thumb.dim"
  magick "$src" -filter Lanczos -resize '320x320' -format '%w' info: > "$OUT/$name.thumb-320.dim"
  echo "thumb: $th640 + $th320"
done
