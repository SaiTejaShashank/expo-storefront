#!/usr/bin/env bash
# Writes Firebase config files from EAS environment variables during cloud builds.
# GOOGLE_SERVICES_JSON and GOOGLE_SERVICE_INFO_PLIST may be file paths or raw file contents.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

write_config() {
  local dest="$1"
  local value="$2"
  local label="$3"

  if [ -z "$value" ]; then
    return
  fi

  if [ -f "$dest" ]; then
    echo "Keeping existing $dest"
    return
  fi

  if [ -f "$value" ]; then
    cp "$value" "$dest"
    echo "Wrote $dest from $label file variable"
    return
  fi

  printf '%s' "$value" > "$dest"
  echo "Wrote $dest from $label secret"
}

write_config google-services.json "${GOOGLE_SERVICES_JSON:-}" "GOOGLE_SERVICES_JSON"
write_config GoogleService-Info.plist "${GOOGLE_SERVICE_INFO_PLIST:-}" "GOOGLE_SERVICE_INFO_PLIST"
