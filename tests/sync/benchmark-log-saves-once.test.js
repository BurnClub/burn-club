// The twin of benchmark-score-saves-once (v166). saveBenchmarkLog() pushes a
// row the member sees in Progress and CANNOT delete, so a double tap must not
// create two.
//
// Unlike saveBenchmarkScore, this one needed no new guard: closeBenchmarkLog()
// sets benchmarkLogId = null synchronously at the end of the save, and the
// save opens by looking the benchmark up BY that id and returning when it
// finds nothing. The state reset IS the guard.
//
// That protection is real but implicit, which is exactly why it is written
// down here. If closeBenchmarkLog() is ever moved later in the function, made
// async, or stops clearing the id, the guard disappears with no visible sign
// at the call site. This test fails if that happens.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at);
}

var BENCHMARKS = [{ id: "bm-1", name: "Murph", scoreType: "reps" }];
var BENCHMARK_RESULTS = [];
var BENCHMARK_RESULTS_TOUCHED = { add: function () {} };
var benchmarkLogId = null, benchmarkRetestCircuitId = null;
var saved = 0, rendered = 0;
function saveBenchmarkResults() { saved++; }
function renderBenchmarkList() { rendered++; }
function benchmarkLowerIsBetter() { return false; }
function dateKey() { return "2026-12-20"; }

// Minimal DOM: the one input the reps path reads, and the overlay the close
// clears. classList.remove is a no-op; what matters is the id being nulled.
var FIELDS = { "benchmark-log-count": { value: "100" } };
var document = {
  getElementById: function (id) {
    return FIELDS[id] || { classList: { remove: function () {} } };
  }
};

eval(liftFn("closeBenchmarkLog"));
eval(liftFn("saveBenchmarkLog"));

(function () {
  benchmarkLogId = "bm-1";
  saveBenchmarkLog();
  check(BENCHMARK_RESULTS.length === 1, "one tap on Save logs one result");
  check(benchmarkLogId === null, "and the save clears the id on its way out");

  // The double tap. Nothing has re-opened the dialog in between.
  saveBenchmarkLog();
  print("after a SECOND tap: rows = " + BENCHMARK_RESULTS.length);
  check(BENCHMARK_RESULTS.length === 1,
        "a second tap logs NOTHING — the member gets one row, not two");
  check(saved === 1, "and does not write the store a second time");

  // Re-opening is still allowed: this is a guard against a double tap, not a
  // one-shot that locks the member out of logging the same benchmark again.
  benchmarkLogId = "bm-1";
  FIELDS["benchmark-log-count"].value = "110";
  saveBenchmarkLog();
  check(BENCHMARK_RESULTS.length === 2,
        "re-opening the dialog and saving again DOES log a second result");
  check(BENCHMARK_RESULTS[1].score === 110, "and it records the new score");

  // The guard is the id lookup. Name it so a refactor cannot quietly drop it.
  var src = liftFn("saveBenchmarkLog");
  check(/BENCHMARKS\.find\([\s\S]{0,80}benchmarkLogId[\s\S]{0,60}if \(!benchmark\) return;/.test(src),
        "the lookup-and-return is still the first thing the save does");
  check(/benchmarkLogId = null/.test(liftFn("closeBenchmarkLog")),
        "and closeBenchmarkLog is still what clears the id");
})();
