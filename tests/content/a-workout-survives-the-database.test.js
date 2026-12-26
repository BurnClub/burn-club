// A workout that goes into the content tables and comes back out must be the
// SAME workout. Every circuit, every block - not a sample.
//
// The member app is moving to reading workouts from the database. Anything the
// schema cannot store is silently gone the moment it does, and "silently" is
// the problem: a dropped column does not error, it just changes what the
// member's workout does.
//
// This caught six such fields on 2026-12-23, when 364 of 366 blocks came back
// identical and the two that did not were losing things the player runs on: a
// static hold, an interval block's timed/rep-based flag, and per-exercise
// cues, holds, drop sets and rep schemes. block-static-hold - a workout whose
// entire purpose is to demonstrate a hold - was seeding as an ordinary
// straight set. See 38-block-detail.sql.
//
// Runs the REAL dumper and the REAL circuitFromRows, so neither can drift
// away from the other without this going red.

var REPO = "/Users/vogel/Desktop/Claude Projects/Burn Club App";

// jsc has no DOM and admin/data.js is loaded by the browser; the member merge
// reads localStorage. Minimal stubs, nothing clever.
var localStorage = { getItem: function () { return null; }, setItem: function () {} };
var window = {}, document = { addEventListener: function () {} }, navigator = { userAgent: "jsc" };

load(REPO + "/admin/data.js");

// Capture the dumper instead of letting it print.
var captured = null, realPrint = print;
print = function (s) { captured = s; };
load(REPO + "/supabase/dump-content.js");
print = realPrint;
var d = JSON.parse(captured);

// Pull circuitFromRows out of sync.js by name rather than copying it.
var SRC = read(REPO + "/sync.js");
var start = SRC.indexOf("function circuitFromRows(");
if (start < 0) { print("  FAIL  could not find circuitFromRows in sync.js"); quit(1); }
var i = SRC.indexOf("{", start), depth = 0, end = -1;
for (var j = i; j < SRC.length; j++) {
  if (SRC[j] === "{") depth++;
  else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
}
eval(SRC.slice(start, end));

var nameById = {};
d.exercises.forEach(function (e) { nameById[e.id] = e.name; });
var blocksByWorkout = {}, exByBlock = {};
d.blocks.forEach(function (b) {
  b.id = b.key;                       // the real query returns a generated id
  (blocksByWorkout[b.workout_id] = blocksByWorkout[b.workout_id] || []).push(b);
});
d.block_exercises.forEach(function (r) {
  r.block_id = r.block_key;
  (exByBlock[r.block_key] = exByBlock[r.block_key] || []).push(r);
});

function norm(o) {
  var out = {};
  Object.keys(o).sort().forEach(function (k) {
    if (o[k] === undefined || o[k] === null) return;
    out[k] = o[k];
  });
  return out;
}

var total = 0, same = 0, lost = {}, firstFew = [];
CIRCUITS.forEach(function (c) {
  var rows = blocksByWorkout[c.id] || [];
  var exRows = [];
  rows.forEach(function (b) { exRows = exRows.concat(exByBlock[b.key] || []); });
  var w = d.workouts.filter(function (x) { return x.id === c.id; })[0];
  if (!w) return;
  var back = circuitFromRows(w, rows, exRows, nameById);
  (c.blocks || []).forEach(function (ob, bi) {
    total++;
    var nb = back.blocks[bi] || {};
    var o = norm(ob);
      // NOTHING IS NORMALISED AWAY ANY MORE, and that is the whole point.
      //
      // This used to collapse a singular `exercise` into a one-item list and
      // push a block-level `reps` down onto each exercise before comparing,
      // with a comment calling both "deliberate and one-way". They ARE one-way
      // in the dumper - and the inverse has to undo them, which it did not.
      //
      // So this reported "all 357 blocks survive the database unchanged" while
      // the two commonest fields on the commonest block type were being lost.
      // app.js:6080 reads block.exercise.name unguarded, so a round-tripped
      // straight set threw and the Start button did nothing. The test did not
      // MISS the bug - it was written to ignore it. A round-trip test that
      // normalises the two sides until they agree is not testing a round trip.
      //
      // Compared exactly now: if the dumper and the restore ever disagree by
      // any field, this says which.
    var want = JSON.stringify(norm(o)), got = JSON.stringify(norm(nb));
    if (want === got) { same++; return; }
    var keys = {};
    Object.keys(o).concat(Object.keys(norm(nb))).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      if (JSON.stringify(o[k]) !== JSON.stringify(nb[k])) lost[k] = (lost[k] || 0) + 1;
    });
    if (firstFew.length < 3) firstFew.push(c.id + " block " + (bi + 1));
  });
});

if (total === 0) { print("  FAIL  compared no blocks at all"); quit(1); }
if (same === total) {
  print("  PASS  all " + total + " blocks survive the database unchanged");
} else {
  print("  FAIL  " + (total - same) + " of " + total + " blocks changed on a round trip");
  print("          fields lost: " + JSON.stringify(lost));
  print("          first few:   " + firstFew.join(", "));
}

// Named explicitly: these are the two the gap was found on, and a count alone
// would not notice one of them silently going back to being dropped.
function blockOf(id) {
  var rows = blocksByWorkout[id] || [];
  var exRows = [];
  rows.forEach(function (b) { exRows = exRows.concat(exByBlock[b.key] || []); });
  var w = d.workouts.filter(function (x) { return x.id === id; })[0];
  return w ? circuitFromRows(w, rows, exRows, nameById).blocks[0] : null;
}
// ---- the six fields 38-block-detail.sql exists for ------------------------
// SYNTHETIC, deliberately. This used to round-trip block-static-hold, a demo
// workout - until that workout was deleted on 2026-12-25 and took the only
// coverage of `hold` with it. Nothing in the real content uses holds any more
// (checked: zero blocks, zero exercises), so a test that borrows a workout to
// prove these columns work is a test that dies the next time someone tidies up.
// Built here instead, it cannot be deleted by content work.
//
// All six fields in one workout: block hold, block timed:false, and per
// exercise cue, hold, drop and scheme.
var exA = EXERCISE_LIBRARY[0].name, exB = EXERCISE_LIBRARY[1].name;
var synthetic = {
  id: "holds-round-trip", programId: "burn-club", always: true,
  category: "circuit", title: "Holds", blocks: [
    { type: "straight", label: "Reps, Then a Hold", hold: 20, sets: 3, reps: 10,
      exercises: [{ name: exA, reps: 10, cue: "Squeeze at the top", drop: true }] },
    // timed:false is the case that `|| null` used to swallow, turning a
    // rep-based interval back into a timed one.
    { type: "interval", label: "Rep-based interval", timed: false, work: 40,
      exercises: [{ name: exA, reps: 12, scheme: [12, 10, 8] }] },
    { type: "superset", label: "Hold as a Station",
      exercises: [{ name: exA, reps: 10 }, { name: exB, hold: 30 }] },
  ],
};
var sr = circuitToRows(synthetic);
// circuitToRows emits key / block_key; the real insert gets generated ids back
// and joins on those, so the same aliasing the dumper rows get above. Without
// it every block collects EVERY exercise - which still passes three of the six
// checks below by accident, and is exactly how this was caught.
sr.blocks.forEach(function (b) { b.id = b.key; });
sr.blockExercises.forEach(function (x) { x.block_id = x.block_key; });
var sb = circuitFromRows(sr.workout, sr.blocks, sr.blockExercises, nameById).blocks;

function want(name, got, expected) {
  var ok = JSON.stringify(got) === JSON.stringify(expected);
  print((ok ? "  PASS  " : "  FAIL  ") + name + (ok ? "" : " (got " + JSON.stringify(got) + ")"));
}
// The shape itself, because losing it is what stopped the player starting.
want("a straight block comes back with a SINGULAR exercise, as authored",
     typeof sb[0].exercise === "object" && sb[0].exercise !== null, true);
want("and NOT as a one-item exercises list, which app.js:6080 cannot read",
     sb[0].exercises === undefined, true);
want("a straight block keeps its block-level reps, which every set is built from",
     sb[0].reps, 10);
want("and the reps are not left duplicated on the exercise",
     sb[0].exercise.reps === undefined, true);
want("a plural block is still plural", Array.isArray(sb[1].exercises), true);

want("a block hold survives the database", sb[0].hold, 20);
want("an exercise cue survives", sb[0].exercise.cue, "Squeeze at the top");
want("a drop set survives", sb[0].exercise.drop, true);
want("timed:false survives and is not coerced back to null", sb[1].timed, false);
want("an exercise scheme survives", sb[1].exercises[0].scheme, [12, 10, 8]);
want("a per-exercise hold survives", sb[2].exercises[1].hold, 30);

var stretch = blockOf("stretch-mobility");
if (stretch && stretch.timed === true) print("  PASS  stretch-mobility keeps timed:true");
else print("  FAIL  stretch-mobility lost its timed flag (got " + (stretch && stretch.timed) + ")");
