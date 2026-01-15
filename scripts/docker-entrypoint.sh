#!/usr/bin/env bash

set -euo pipefail

if [ -z "${APP_NAME:-}" ]; then
  echo "ERROR: APP_NAME env var is required (e.g. APP_NAME=admin)"
  exit 1
fi

APP_PUBLIC_DIR="apps/${APP_NAME}/public"
RUNTIME_CONFIG_PATH="${APP_PUBLIC_DIR}/runtime-config.js"

mkdir -p "${APP_PUBLIC_DIR}"

echo "Writing runtime config to ${RUNTIME_CONFIG_PATH}..."

{
  echo "/* Auto-generated at container startup. Do not edit. */"
  echo "window.__RUNTIME_CONFIG__ = {"

  # Export all NEXT_PUBLIC_* vars into the browser (must be non-secret by convention).
  while IFS='=' read -r name _; do
    if [[ "${name}" == NEXT_PUBLIC_* ]]; then
      value_json="$(node -e 'process.stdout.write(JSON.stringify(process.env[process.argv[1]] ?? ""))' "${name}")"
      echo "  \"${name}\": ${value_json},"
    fi
  done < <(env)

  echo "};"
  echo "Object.freeze(window.__RUNTIME_CONFIG__);"
} > "${RUNTIME_CONFIG_PATH}"

exec "$@"

#!/usr/bin/env bash

set -euo pipefail

if [ -z "${APP_NAME:-}" ]; then
  echo "ERROR: APP_NAME env var is required (e.g. APP_NAME=admin)"
  exit 1
fi

APP_PUBLIC_DIR="apps/${APP_NAME}/public"
RUNTIME_CONFIG_PATH="${APP_PUBLIC_DIR}/runtime-config.js"

mkdir -p "${APP_PUBLIC_DIR}"

echo "Writing runtime config to ${RUNTIME_CONFIG_PATH}..."

{
  echo "/* Auto-generated at container startup. Do not edit. */"
  echo "window.__RUNTIME_CONFIG__ = {"

  # Export all NEXT_PUBLIC_* vars into the browser.
  # These are intended to be non-secret by convention.
  while IFS='=' read -r name _; do
    if [[ "${name}" == NEXT_PUBLIC_* ]]; then
      value_json="$(node -e 'process.stdout.write(JSON.stringify(process.env[process.argv[1]] ?? ""))' "${name}")"
      echo "  \"${name}\": ${value_json},"
    fi
  done < <(env)

  echo "};"
  echo "Object.freeze(window.__RUNTIME_CONFIG__);"
} > "${RUNTIME_CONFIG_PATH}"

echo "Runtime config keys:"
node -e 'const c=require("fs").readFileSync(process.argv[1],"utf8"); const m=[...c.matchAll(/"NEXT_PUBLIC_[^"]+"/g)].map(x=>x[0]); console.log(m.join(", "))' "${RUNTIME_CONFIG_PATH}" || true

exec "$@"


