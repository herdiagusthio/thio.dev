#!/bin/bash
# Idempotent auto-deploy watcher for thio.dev:
# Syncs public content from second-brain, hashes the projected public inputs + repo HEAD,
# and only rebuilds/deploys when something actually changed (0 build overhead on no-op ticks).
# Enforces the >= 500 MB available RAM headroom invariant before starting any build.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEPLOY_DIR="${THIO_DEV_DEPLOY_DIR:-/var/www/thio.dev}"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/thio-dev"
STATE_FILE="$STATE_DIR/last-deployed.sha256"
LOCK_FILE="/tmp/thio-dev-auto-deploy.lock"
MIN_RAM_MB="${THIO_DEV_MIN_RAM_MB:-500}"
FORCE=0

if [ "${1:-}" = "--force" ]; then
  FORCE=1
fi

mkdir -p "$STATE_DIR"

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  echo "[auto-deploy] Another run is already active; exiting."
  exit 0
fi

cd "$REPO_DIR"

# 1. Sync public content from second-brain (fast, fail-closed)
npm run --silent sync >/dev/null

# 2. Compute deterministic fingerprint over repo HEAD + all synced public content
repo_head=$(git rev-parse HEAD 2>/dev/null || echo "no-git")
content_hash=$(
  {
    printf 'HEAD %s\n' "$repo_head"
    find content -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum
  } | sha256sum | awk '{print $1}'
)

prev_hash=""
if [ -f "$STATE_FILE" ]; then
  prev_hash=$(tr -d '[:space:]' < "$STATE_FILE")
fi

if [ "$FORCE" -eq 0 ] && [ "$content_hash" = "$prev_hash" ] && [ -f "$DEPLOY_DIR/index.html" ]; then
  echo "[auto-deploy] No public content or repo changes ($content_hash); skipping rebuild."
  exit 0
fi

# 3. Guard host RAM headroom (>= 500 MB) before starting Astro/Sharp build
avail_mb=$(free -m | awk '/^Mem:/ {print $7}')
if [ -n "$avail_mb" ] && [ "$avail_mb" -lt "$MIN_RAM_MB" ]; then
  echo "[auto-deploy] Skipping rebuild: available RAM ${avail_mb}MB < ${MIN_RAM_MB}MB invariant."
  exit 0
fi

echo "[auto-deploy] Public content changed (${prev_hash:-none} -> $content_hash); running tests, build, CSP gate & deploy..."
npm test
npm run build

if [ ! -f "dist/index.html" ] || [ ! -f "dist/k8s/index.html" ]; then
  echo "[auto-deploy] ERROR: missing dist/index.html or dist/k8s/index.html after build" >&2
  exit 1
fi

rsync -az --delete dist/ "$DEPLOY_DIR/"
scripts/smoke-check.sh

tmp_state="$STATE_FILE.tmp.$$"
printf '%s\n' "$content_hash" > "$tmp_state"
mv -f "$tmp_state" "$STATE_FILE"

echo "[auto-deploy] Deployed cleanly ($content_hash)."
