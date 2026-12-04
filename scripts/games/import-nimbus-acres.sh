#!/usr/bin/env bash
# Rebuild Nimbus Acres from its own repository and copy the build into
# public/play/nimbus-acres/ (served at /play/nimbus-acres/index.html, loaded
# only inside the site's game player iframe).
#
# Source: https://github.com/PiotrCembrowski/farm (Vite + React + PixiJS).
#
# The site build differs from the game's own build in three ways, applied by
# scripts/games/nimbus-acres.patch:
#   1. Google Fonts <link>s are removed; Fredoka and Nunito are bundled from
#      @fontsource packages instead (the site loads nothing from font CDNs).
#   2. The platform adapter is always the no-op one: the CrazyGames SDK
#      adapter is not in the build at all (no third-party scripts, no ads).
#   3. <base href="/play/nimbus-acres/" /> in <head>: Vercel (cleanUrls)
#      serves the build at /play/nimbus-acres with no trailing slash, where
#      Vite's relative "./assets/..." paths would otherwise 404.
# The game's own repository is never modified.
#
# Usage:
#   scripts/games/import-nimbus-acres.sh [path-to-farm-checkout]
# Default checkout path: ../farm (next to this repository).

set -euo pipefail

SITE_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$(cd "${1:-$SITE_ROOT/../farm}" && pwd)"
PATCH="$SITE_ROOT/scripts/games/nimbus-acres.patch"
DEST="$SITE_ROOT/public/play/nimbus-acres"

if [ -n "$(git -C "$SRC" status --porcelain)" ]; then
  echo "warning: $SRC has uncommitted changes; they will be included in the build" >&2
fi
COMMIT="$(git -C "$SRC" rev-parse HEAD)"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Export the checked-out tree (tracked files only) into a clean work dir.
git -C "$SRC" ls-files -z | (cd "$SRC" && xargs -0 tar -cf - --) | tar -xf - -C "$WORK"

cd "$WORK"
git apply "$PATCH"
npm ci --no-audit --no-fund
npm install --no-save --no-audit --no-fund @fontsource/fredoka@5.3.0 @fontsource/nunito@5.3.0
VITE_PLATFORM=none npm run build

if grep -rqE "fonts\.(googleapis|gstatic)\.com|sdk\.crazygames\.com" dist; then
  echo "error: the build still references a font CDN or the CrazyGames SDK" >&2
  exit 1
fi
grep -q '<base href="/play/nimbus-acres/"' dist/index.html || { echo "error: <base> missing from index.html" >&2; exit 1; }

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R dist/. "$DEST/"

echo "Imported farm@$COMMIT into public/play/nimbus-acres/"
echo "Record this commit in the commit message of the website change."
