// A benchmark result is a row the member sees in Progress and cannot delete.
// Until 2026-12-18 the only thing stopping saveBenchmarkScore() writing two of
// them for one finished workout was the Save button getting display:none at
// the end of the function - a CSS property standing in for a flag.
//
// That held in practice: the handler is synchronous, so a second tap always
// arrived after the hide; the score section is only ever built by finish();
// and the button is not in a form, so Enter could not reach it either. No
// route to a duplicate was found by hand.
//
// It is fixed anyway, for the same reason finish-once (T-77) was: the row is
// permanent and the member cannot remove it, so the guard should not depend on
// a stylesheet rule continuing to be written the way it is today. Anyone
// adding a keyboard shortcut, a second Save control, or a retry on a failed
// push would silently get two rows.
//
// This pins the behaviour, not the mechanism: call it twice, get one result.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces from " + from);
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at);
}

// ---------------- the real functions, with the screen stubbed ----------------
var BENCHMARKS = [
  { id: "b-amrap", name: "Cindy", scoreType: "rounds" },
  { id: "b-time", name: "Fran", scoreType: "time" },
];
var BENCHMARK_RESULTS = [];
var BENCHMARK_RESULTS_TOUCHED = new Set();
var currentBenchmarkId = null;
var benchmarkScoreSaved = false;   // the fix; absent in app.js before 12-18
var savedCalls = 0;
function saveBenchmarkResults() { savedCalls++; }
function dateKey() { return "2026-12-18"; }
function benchmarkLowerIsBetter(b) { return b.scoreType === "time"; }
function countedRoundsFor() { return null; }

var SCREEN = {};
var document = {
  getElementById: function (id) {
    return (SCREEN[id] = SCREEN[id] || { value: "", textContent: "", placeholder: "", style: {} });
  },
};

eval(liftFn("setupBenchmarkScoreSection"));
eval(liftFn("saveBenchmarkScore"));

// ---------------- 1. one finish, two saves ----------------
setupBenchmarkScoreSection({ isBenchmark: true, benchmarkId: "b-amrap", blocks: [] }, null);
SCREEN["benchmark-score-rounds"].value = "14";

saveBenchmarkScore();
check(BENCHMARK_RESULTS.length === 1, "first save writes the result");
var firstId = BENCHMARK_RESULTS[0] && BENCHMARK_RESULTS[0].id;

saveBenchmarkScore();
saveBenchmarkScore();
print("  after three calls: results=" + BENCHMARK_RESULTS.length + "  ids=" +
      BENCHMARK_RESULTS.map(function (r) { return r.id; }).join(","));
check(BENCHMARK_RESULTS.length === 1,
      "calling it again writes NOTHING - one finish, one result");
check(BENCHMARK_RESULTS[0].id === firstId, "and the result kept is the first one");
check(savedCalls === 1, "and the store is not re-written either");

// ---------------- 2. the guard is per finish, not forever ----------------
// A member who does the same benchmark again later must be able to score it.
setupBenchmarkScoreSection({ isBenchmark: true, benchmarkId: "b-amrap", blocks: [] }, null);
SCREEN["benchmark-score-rounds"].value = "16";
saveBenchmarkScore();
print("  after a SECOND finish: results=" + BENCHMARK_RESULTS.length);
check(BENCHMARK_RESULTS.length === 2,
      "a later finish of the same benchmark CAN be scored - the guard resets");
check(BENCHMARK_RESULTS[1].score === 16, "and it stores the new score, not the old one");

// ---------------- 3. a time-scored benchmark behaves the same ----------------
setupBenchmarkScoreSection({ isBenchmark: true, benchmarkId: "b-time", blocks: [] }, null);
SCREEN["benchmark-score-min"].value = "4";
SCREEN["benchmark-score-sec"].value = "30";
saveBenchmarkScore();
saveBenchmarkScore();
print("  after a time benchmark twice: results=" + BENCHMARK_RESULTS.length);
check(BENCHMARK_RESULTS.length === 3, "a time benchmark also writes exactly once");
check(BENCHMARK_RESULTS[2].score === 270, "and converts 4:30 to 270 seconds");

// ---------------- 4. a rejected save must not burn the guard ----------------
// An empty box returns early. That is not a save, so the member must still be
// able to fill it in and save properly.
setupBenchmarkScoreSection({ isBenchmark: true, benchmarkId: "b-amrap", blocks: [] }, null);
SCREEN["benchmark-score-rounds"].value = "";
saveBenchmarkScore();
check(BENCHMARK_RESULTS.length === 3, "an empty box writes nothing");
SCREEN["benchmark-score-rounds"].value = "9";
saveBenchmarkScore();
print("  after empty-then-filled: results=" + BENCHMARK_RESULTS.length);
check(BENCHMARK_RESULTS.length === 4,
      "and the member can still save once they fill it in");
