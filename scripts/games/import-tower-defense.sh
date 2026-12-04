#!/usr/bin/env bash
# Rebuild the Tower Defense game from its own repository and copy the build
# into public/play/tower-defense/ (served at /play/tower-defense/index.html,
# loaded only inside the site's game player iframe).
#
# Source: https://github.com/PiotrCembrowski/tower-defence (Vite + React).
#
# The site build differs from the CrazyGames submission build in two ways,
# applied by scripts/games/tower-defense.patch:
#   1. The CrazyGames SDK <script> is removed: the site loads no third-party
#      scripts. Without it the game runs on its built-in LocalAdapter.
#   2. The "+$75 ad" rewarded-ad button only renders on CrazyGames. Off-portal
#      it showed no ad and simply granted cash; the site shows no ads.
# After the build, <base href="/play/tower-defense/"> goes into index.html:
# Vercel (cleanUrls) serves the build at /play/tower-defense with no trailing
# slash, where Vite's relative "./assets/..." paths would otherwise 404.
# The game's own repository is never modified.
#
# Usage:
#   scripts/games/import-tower-defense.sh [path-to-tower-defence-checkout]
# Default checkout path: ../tower-defence (next to this repository).

set -euo pipefail

SITE_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$(cd "${1:-$SITE_ROOT/../tower-defence}" && pwd)"
PATCH="$SITE_ROOT/scripts/games/tower-defense.patch"
DEST="$SITE_ROOT/public/play/tower-defense"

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
npm run build

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R dist/. "$DEST/"
sed -i.bak 's|<head>|<head>\n    <base href="/play/tower-defense/" />|' "$DEST/index.html"
rm -f "$DEST/index.html.bak"
grep -q '<base href="/play/tower-defense/"' "$DEST/index.html" || { echo "error: could not add <base> to index.html" >&2; exit 1; }

echo "Imported tower-defence@$COMMIT into public/play/tower-defense/"
echo "Record this commit in the commit message of the website change."
