#!/bin/sh
# Runs early (05-) inside nginx's /docker-entrypoint.d/ pipeline.
# Validates env before the image's built-in 20-envsubst step renders the template.
set -e

if [ -z "$ABS_UPSTREAM" ]; then
  echo "ERROR: ABS_UPSTREAM is not set (e.g. http://audiobookshelf:80)" >&2
  exit 1
fi

# NH_APP_NAME and NH_LOGO_URL land inside a JSON string literal in the injected
# <script>. A double quote or backslash would produce invalid JSON and the theme
# would fail to read its config, so refuse to start rather than half-work.
case "$NH_APP_NAME$NH_LOGO_URL" in
  *'"'*|*'\'*)
    echo 'ERROR: NH_APP_NAME / NH_LOGO_URL must not contain " or \' >&2
    exit 1
    ;;
esac

NH_PUBLIC_MODE="${NH_PUBLIC_MODE:-false}"
NH_GUEST_USERNAME="${NH_GUEST_USERNAME:-guest}"
NH_GUEST_PASSWORD="${NH_GUEST_PASSWORD:-}"

for var in NH_SHOW_LOGO_TEXT NH_COLORIZE_LOGO NH_SHOW_RECENT_SERIES NH_CUSTOM_SERIES_CARDS NH_SHOW_HERO_CAROUSEL NH_SHOW_RATINGS NH_PUBLIC_MODE; do
  eval "val=\$$var"
  case "$val" in
    true|false) ;;
    *) echo "ERROR: $var must be exactly 'true' or 'false' (got '$val')" >&2; exit 1 ;;
  esac
done

# NH_PROXY_BUFFER_SIZE lands in three nginx directives verbatim (#32).
case "$NH_PROXY_BUFFER_SIZE" in
  [0-9]*[0-9]|[0-9]*[0-9][kKmM]) ;;
  *) echo "ERROR: NH_PROXY_BUFFER_SIZE must be an nginx size like 16k or 32k (got '$NH_PROXY_BUFFER_SIZE')" >&2; exit 1 ;;
esac

# UI-saved server defaults live here; mount a volume at /data/nh to keep them
# across container recreations. Seed an empty config so the SSI include in the
# page head always yields valid JS.
mkdir -p /data/nh
[ -f /data/nh/server-config.json ] || printf '{}' > /data/nh/server-config.json
# Move a guest password saved by an older panel out of the public config.
if ! njs /etc/nginx/njs/nh-migrate.js; then
  echo "WARNING: could not check server-config.json for a guest password; inspect it by hand" >&2
fi
# Server-wide ratings store (see njs/nh-ratings.js); seed so first GET is valid JSON.
[ -f /data/nh/ratings.json ] || printf '{"v":1,"items":{}}' > /data/nh/ratings.json
chown -R nginx:nginx /data/nh
if [ -d /data/nh/private ]; then chmod 700 /data/nh/private; fi

echo "[nanohive-secure] upstream=${ABS_UPSTREAM} version=${THEME_VERSION:-latest} theme=${NH_BASE_THEME} accent=${NH_ACCENT_COLOR}"
