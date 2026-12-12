#!/usr/bin/env bash
# Starts the staging API for the browser tests (see server.ts). Creates a throw-away self-signed certificate.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
: "${PMR_PLATFORM_DIR:?Set PMR_PLATFORM_DIR to the pmr-esevai-platform checkout}"
TMP=$(mktemp -d)
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=127.0.0.1" -addext "subjectAltName=IP:127.0.0.1,DNS:localhost" \
  -keyout "$TMP/key.pem" -out "$TMP/cert.pem" >/dev/null 2>&1
export STAGING_CERT="$TMP/cert.pem" STAGING_KEY="$TMP/key.pem"
exec deno run -A --no-lock --node-modules-dir=none "$HERE/server.ts"
