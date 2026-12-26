// A workout's subtitle may be authored, and when it is, nothing may overwrite
// it with a guess.
//
// Deriving the subtitle from the blocks looked harmless until it was measured:
// all 19 workouts that can actually publish changed, and three changed for the
// worse (2026-12-23).
//
//   the-gauntlet            lost its "Benchmark" label
//   block-superset          "Block demo - Upper Body" became an ordinary
//                           workout subtitle, losing the only thing that told
//                           a member the workout exists to demonstrate a format
//   block-interval-circuit  derived as "Lower Body" for a full-body circuit,
//                           because deriveWorkoutFocus counts body-part tags
//                           and cannot read intent
//
// So circuitMeta prefers the authored string and derives only as a fallback.
// Extracts the REAL circuitMeta out of admin/data.js.

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/data.js");

function grabFn(sig) {
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + sig); quit(1); }
  var i = SRC.indexOf("{", start), depth = 0, end = -1;
  for (var j = i; j < SRC.length; j++) {
    if (SRC[j] === "{") depth++;
    else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return SRC.slice(start, end);
}
function grabConst(name) {
  var re = new RegExp("^const " + name + " = .*?;$", "m");
  var m = SRC.match(re);
  if (!m) { print("  FAIL  could not find " + name); quit(1); }
  return m[0].replace("const", "var");
}
function grabObject(name) {
  var sig = "const " + name + " = {";
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + name); quit(1); }
  var end = SRC.indexOf("\n};", start);
  if (end < 0) { print("  FAIL  could not find the end of " + name); quit(1); }
  return SRC.slice(start, end + 3).replace("const", "var");
}

eval(grabConst("SECONDS_PER_SET"));
eval(grabConst("CLOCKED_BLOCK_TYPES"));
eval(grabObject("AUTHORED_META"));
eval(grabFn("function estimateBlockSeconds("));
eval(grabFn("function estimateCircuitMinutes("));
eval(grabFn("function deriveWorkoutFocus("));
var EXERCISE_LIBRARY = [];           // deriveWorkoutFocus falls back to Full Body
eval(grabFn("function circuitMeta("));

var checks = 0, bad = 0;
function is(label, got, want) {
  checks++;
  if (got === want) print("  PASS  " + label);
  else { bad++; print("  FAIL  " + label + "\n          got    " + got + "\n          wanted " + want); }
}

// --- authored wins ---------------------------------------------------------
is("an authored subtitle is returned untouched",
   circuitMeta({ id: "the-gauntlet", blocks: [{ type: "amrap", duration: 720 }] }),
   AUTHORED_META["the-gauntlet"]);

// --- the three that regressed, by name -------------------------------------
// Named individually rather than counted, so deleting one from the table is a
// failure here rather than a silently smaller number.
is("the-gauntlet keeps its Benchmark label",
   /Benchmark/.test(AUTHORED_META["the-gauntlet"] || ""), true);
// This used to name block-superset and block-interval-circuit. Both were demo
// content and were deleted on 2026-12-25, which would have left the test
// asserting against workouts that no longer exist. Naming ids made it rot with
// the data, so it now asserts the PROPERTY across whatever is actually there -
// which cannot go stale, and covers far more than three workouts did.
// Driven off AUTHORED_META itself rather than CIRCUITS, which this file does
// not load - it extracts the real functions instead of pulling in the whole of
// admin/data.js. Blocks are irrelevant here by design: an authored subtitle
// wins whatever the workout contains, which is the whole claim.
var authoredIds = Object.keys(AUTHORED_META);
var wrong = authoredIds.filter(function (k) {
  return circuitMeta({ id: k, blocks: [] }) !== AUTHORED_META[k];
});
is("every authored subtitle is returned verbatim (" + authoredIds.length + " of them)",
   wrong.length, 0);
// Without this the check above passes by having nothing to check.
is("and there are enough of them that this cannot pass by being empty",
   authoredIds.length > 50, true);

// --- derived is the fallback, not the default ------------------------------
is("a workout with no authored subtitle derives one",
   circuitMeta({ id: "no-such-workout-anywhere", blocks: [{ type: "amrap", duration: 720 }] }),
   "12 min \u00b7 Full Body");

// --- the derived form must stay two segments -------------------------------
// circuitIconKey (app.js:33) splits on the separator and reads index 1 to pick
// the icon. A third segment would move the focus out from under it.
var derived = circuitMeta({ id: "also-not-a-real-id", blocks: [{ type: "emom", duration: 480 }] });
is("a derived subtitle has exactly two segments",
   derived.split(" \u00b7 ").length, 2);
is("circuitIconKey still finds the focus in a derived subtitle",
   (derived.split("\u00b7")[1] || "").trim(), "Full Body");

print("  " + (checks - bad) + " passed, " + bad + " failed");
