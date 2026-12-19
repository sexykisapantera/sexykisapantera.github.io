#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
nohup node editor/editor.mjs >/tmp/portfolio-editor.log 2>&1 </dev/null &
