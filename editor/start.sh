#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
# A reconnect and container start may happen at the same time.
if [[ ${1:-} != --worker ]]; then
  nohup bash editor/start.sh --worker </dev/null >>/tmp/portfolio-editor.log 2>&1 &
  exit 0
fi
exec 9>/tmp/portfolio-editor.lock
flock -n 9 || exit 0
for delay in 2 4 8 15 30 60; do
  if curl -fsS --max-time 3 http://127.0.0.1:4174/ -o /dev/null; then exit 0; fi
  node editor/editor.mjs && exit 0
  sleep "$delay"
done
