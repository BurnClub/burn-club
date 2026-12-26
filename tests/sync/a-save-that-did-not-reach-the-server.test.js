// Admin publishing a workout to the database - the half that removes the
// manual step from the loop.
//
// The failure that matters here is the quiet one. Kelly saves a workout, admin
// says nothing, and the workout never reaches a member - she has no reason to
// doubt it until someone says the workout never arrived. That is exactly what
// pushToMember does today and why it is on the backlog, so this path says so
// out loud instead.
//
// Extracts the REAL publishCircuitToServer out of admin/app.js.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

load("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/data.js");

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/app.js");
function grabFn(sig) {
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + sig + " in admin/app.js"); quit(1); }
  var i = SRC.indexOf("{", start), depth = 0, end = -1;
  for (var j = i; j < SRC.length; j++) {
    if (SRC[j] === "{") depth++;
    else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return SRC.slice(start, end);
}
var ALERTS = [];
function alert(m) { ALERTS.push(m); }
console.error = function () {};
eval(grabFn("async function publishCircuitToServer("));
eval(grabFn("async function deleteCircuitFromServer("));
eval(grabFn("function reportPublish("));

// SYNTHETIC, and deliberately not borrowed from admin/data.js. This used to use
// block-static-hold, which was deleted as demo content on 2026-12-25 and took
// the test with it. Nothing in the real content uses holds any more, so a
// publish test that borrows a workout to prove holds reach the server is a test
// that dies the next time someone tidies up. Real exercise names, so the name
// resolution in circuitToRows is still exercised for real.
var CIRCUIT = {
  id: "publish-round-trip", programId: "burn-club", always: true,
  category: "circuit", title: "Holds", blocks: [
    { type: "straight", label: "Reps, Then a Hold", hold: 20, sets: 3, reps: 10,
      exercises: [{ name: EXERCISE_LIBRARY[0].name, reps: 10 }] },
    { type: "superset", label: "Hold as a Station",
      exercises: [{ name: EXERCISE_LIBRARY[0].name, reps: 10 },
                  { name: EXERCISE_LIBRARY[1].name, hold: 30 }] },
  ],
};

(async function () {
  SERVER.workouts = []; SERVER.workout_blocks = []; SERVER.block_exercises = [];
  FAIL_TABLE = null; ALERTS = [];

  var r = await publishCircuitToServer(CIRCUIT);
  check(r.ok === true, "a workout publishes: " + (r.reason || "ok"));
  check(SERVER.workouts.length === 1, "the workout row lands");
  check(SERVER.workouts[0].meta === circuitMeta(CIRCUIT), "carrying the subtitle admin would show");
  check(SERVER.workout_blocks.length === CIRCUIT.blocks.length,
        "every block lands (" + SERVER.workout_blocks.length + " of " + CIRCUIT.blocks.length + ")");

  // The detail that was silently vanishing before 38-block-detail.sql.
  var held = SERVER.workout_blocks.filter(function (b) { return b.hold != null; })[0];
  check(!!held && held.hold === 20, "the block hold is written, not dropped");
  var exHold = SERVER.block_exercises.filter(function (e) { return e.hold != null; })[0];
  check(!!exHold && exHold.hold === 30, "the per-exercise hold is written too");

  // Every exercise row must point at a block that exists, or it belongs to the
  // wrong workout - the failure the block-id check exists to prevent.
  var blockIds = {};
  SERVER.workout_blocks.forEach(function (b) { blockIds[b.id] = true; });
  var orphans = SERVER.block_exercises.filter(function (e) { return !blockIds[e.block_id]; });
  check(orphans.length === 0, "every exercise row points at a real block");

  // ---- republishing replaces, it does not duplicate -----------------------
  r = await publishCircuitToServer(CIRCUIT);
  check(r.ok === true, "republishing succeeds");
  check(SERVER.workouts.length === 1, "and does not duplicate the workout");
  check(SERVER.workout_blocks.length === CIRCUIT.blocks.length,
        "nor the blocks (" + SERVER.workout_blocks.length + ")");

  // ---- a failure is REPORTED, never swallowed -----------------------------
  ALERTS = [];
  FAIL_TABLE = "workouts";
  r = await publishCircuitToServer(CIRCUIT);
  check(r.ok === false, "a failed workout write reports failure");
  reportPublish("Workout", CIRCUIT.id, r);
  check(ALERTS.length === 1, "and says so out loud rather than failing silently");
  check(ALERTS[0].indexOf("NOT sent to members") >= 0, "in words that say what it means for members");

  ALERTS = [];
  FAIL_TABLE = "workout_blocks";
  r = await publishCircuitToServer(CIRCUIT);
  check(r.ok === false, "a failed block write reports failure too");
  reportPublish("Workout", CIRCUIT.id, r);
  check(ALERTS.length === 1, "and is also announced");

  // ---- a success never alerts ---------------------------------------------
  ALERTS = [];
  FAIL_TABLE = null;
  r = await publishCircuitToServer(CIRCUIT);
  reportPublish("Workout", CIRCUIT.id, r);
  check(ALERTS.length === 0, "a successful publish does not nag");

  // ---- delete reaches the server ------------------------------------------
  r = await deleteCircuitFromServer(CIRCUIT.id);
  check(r.ok === true, "a delete succeeds");
  check(SERVER.workouts.length === 0, "and the workout is gone from the server");

  FAIL_TABLE = "workouts";
  r = await deleteCircuitFromServer(CIRCUIT.id);
  check(r.ok === false, "a failed delete is reported, not assumed");

  print("  " + pass + " passed, " + fail + " failed");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
