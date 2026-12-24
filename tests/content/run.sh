#!/bin/sh
# Content-derivation tests: the functions that turn a circuit's blocks into the
# duration and focus a member reads under a workout title. They live in
# admin/data.js so the seed generator and admin compute the same string.
#
# Same shape and the same guards as tests/player/run.sh - those guards were paid
# for by a runner that reported "all passing" with nine checks failing on screen,
# and they are not re-derived here.
set -u
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
DIR=$(cd "$(dirname "$0")" && pwd)
fails=0
for f in "$DIR"/*.test.js; do
  name=$(basename "$f")
  out=$("$JSC" "$f" 2>&1)
  printf '%s\n' "$out"
  n_fail=$(printf '%s\n' "$out" | grep -c "^  FAIL  ")
  n_pass=$(printf '%s\n' "$out" | grep -c "^  PASS  ")
  if printf '%s\n' "$out" | grep -q "Exception:"; then
    printf '  >> %s THREW (checks after this point never ran)\n' "$name"
    fails=$((fails + 1)); continue
  fi
  if [ "$n_pass" -eq 0 ] && [ "$n_fail" -eq 0 ]; then
    printf '  >> %s RAN NO CHECKS (crashed?)\n' "$name"
    fails=$((fails + 1)); continue
  fi
  if [ "$n_fail" -gt 0 ]; then
    printf '  >> %s: %d failing\n' "$name" "$n_fail"
    fails=$((fails + n_fail))
  fi
done
echo "---"
[ "$fails" -eq 0 ] && { echo "all passing"; exit 0; } || { echo "$fails failing"; exit 1; }
