#!/bin/sh
# Player tests. Unlike tests/sync, these need a DOM, which jsc does not have —
# so each file stubs the handful of DOM pieces it needs and pulls the REAL
# function out of app.js by name. That matters: it tests what ships, not a copy
# that can drift. Same PASS/FAIL prefixes as the sync runner.
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
DIR=$(cd "$(dirname "$0")" && pwd)
fail=0
for f in "$DIR"/*.test.js; do
  echo "--- $(basename "$f")"
  "$JSC" "$f" || fail=1
done
echo "---"
[ "$fail" -eq 0 ] && echo "all passing" || echo "FAILURES"
exit "$fail"
