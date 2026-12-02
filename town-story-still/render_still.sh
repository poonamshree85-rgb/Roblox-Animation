#!/usr/bin/env bash
# Re-render town-story-still/boy_still.png with the town-story-engine skill.
#
#   ./render_still.sh [path-to-skill-dir]
#
# The skill dir must be an unzipped town-story-engine-claude-web.zip with the
# asset bundles laid out under <skill>/assets/ (see README.md). This script
# copies the renderer patches and the scene in, then bakes + renders frame 24
# (spring-settled wave) at 1080x1920.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SKILL="${1:-$HERE/../town-story-engine}"

if [ ! -f "$SKILL/bounce/run.py" ]; then
  echo "skill not found at $SKILL (unzip town-story-engine-claude-web.zip and pass its path)" >&2
  exit 1
fi

# renderer patches (custom-avatar support) + scene
cp -f "$HERE"/renderer-patches/* "$SKILL/bounce/render/"
mkdir -p "$SKILL/bounce/scenes"
cp -f "$HERE/boy_still.py" "$SKILL/bounce/scenes/boy_still.py"

# Chromium for the Three.js renderer (npm @sparticuz/chromium extraction works;
# override CHROME_BIN / LD_LIBRARY_PATH for any other headless Chromium)
export CHROME_BIN="${CHROME_BIN:-/tmp/chromium}"
export LD_LIBRARY_PATH="${LD_LIBRARY_PATH:-/tmp/al2023/lib}"

cd "$SKILL"
python3 bounce/run.py bounce/scenes/boy_still.py \
  --fps 24 --res 1080x1920 --samples 24 --quality final \
  --frames 24-24 --sheet-only --out bounce/out/boy_still

echo "still -> $SKILL/bounce/out/boy_still/frames/0024.png"