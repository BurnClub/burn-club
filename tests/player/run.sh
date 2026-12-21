#!/bin/sh
# Player tests. Unlike tests/sync, these need a DOM, which jsc does not have —
# so each file stubs the handful of DOM pieces it needs and pulls the REAL
# function out of app.js by name. That matters: it tests what ships, not a copy
# that can drift. Same PASS/FAIL prefixes as the sync runner.
#
# THIS RUNNER COULD NOT FAIL (found 2026-12-21, writing T-139's test).
#
# It was `"$JSC" "$f" || fail=1` — jsc's exit code and nothing else. A test
# file prints its own PASS/FAIL lines and then exits 0 whatever they said, so
# the suite reported "all passing" with nine checks failing on screen. Measured:
# the T-139 fix was removed from app.js, run.sh said all passing, exit 0.
#
# That is the same hole the sync runner's comments describe being burned by
# twice, and it is worse here than a plain missing check: every player test
# written before today was only ever verified by someone reading the output.
# The guards below are the sync runner's, which were paid for once already.
set -u
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
DIR=$(cd "$(dirname "$0")" && pwd)
fails=0
for f in "$DIR"/*.test.js; do
  name=$(basename "$f")
  out=$("$JSC" "$f" 2>&1)
  printf '%s\n' "$out"
  # The PREFIX, not the word: a check whose own message says FAILED - and the
  # clearest ones do, because they describe what used to go wrong - must not
  # be counted as a failure while passing.
  n_fail=$(printf '%s\n' "$out" | grep -c "^  FAIL  ")
  n_pass=$(printf '%s\n' "$out" | grep -c "^  PASS  ")
  # A file that threw part way prints its checks up to that point and stops, so
  # it reads as a pass while the checks after the throw never ran.
  if printf '%s\n' "$out" | grep -q "Exception:"; then
    printf '  >> %s THREW (checks after this point never ran)\n' "$name"
    fails=$((fails + 1))
    continue
  fi
  # A file that ran no checks at all is a failure, not a pass.
  if [ "$n_pass" -eq 0 ] && [ "$n_fail" -eq 0 ]; then
    printf '  >> %s RAN NO CHECKS (crashed?)\n' "$name"
    fails=$((fails + 1))
    continue
  fi
  if [ "$n_fail" -gt 0 ]; then
    printf '  >> %s: %d failing\n' "$name" "$n_fail"
    fails=$((fails + n_fail))
  fi
done
echo "---"
[ "$fails" -eq 0 ] && { echo "all passing"; exit 0; } || { echo "$fails failing"; exit 1; }
