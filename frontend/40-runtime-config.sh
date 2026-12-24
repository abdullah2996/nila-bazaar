#!/bin/sh
# Runs when the frontend container starts (the nginx image runs every script in /docker-entrypoint.d).
# It writes config.js so the same image can talk to any backend address.
set -e

API_URL="${API_URL:-http://localhost:3000}"

# allow only normal URL characters, so nothing can break out of the string below
case "$API_URL" in
  *[!A-Za-z0-9:/._?=\&%@-]*) echo "[config] API_URL has invalid characters"; exit 1 ;;
esac

printf 'window.__APP_CONFIG__ = { API_URL: "%s" };\n' "$API_URL" > /usr/share/nginx/html/config.js
echo "[config] the frontend will call the API at $API_URL"
