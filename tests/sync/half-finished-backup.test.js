// A backup that fails halfway empties the server, and the member's OTHER
// device then clears itself to match (tester T-100, reported as Suspected —
// "reasoned from code; I did not run the destructive half"). It fires.
//
// A REPLACING store backs up by deleting every row the member has in that
// table and inserting the list again. Two separate requests, no transaction,
// no rollback. If the delete lands and the insert does not — a lift doors
// closing, a dropped connection, one bad row — the server is left EMPTY.
//
// The pushing device is fine: the push returns false, the store stays dirty,
// and it will try again. The damage is done to a SECOND device, which has
// nothing dirty and has pulled before, so none of the existing guards apply
// to it. It reads an empty table, treats it as the member's real answer —
// which for a replacing store it normally is, that is how unpinning a PR on
// one device disappears from another — and writes the empty list over its own
// localStorage.
//
// REPRODUCED here against the real sync.js before the fix:
//
//   server after the phone's first backup   3 rows   (w1, w2, w3)
//   pc pulls, holds                         w1,w2,w3
//   phone edits, pushes, insert fails       server: 0 rows   <- the window
//   pc hydrates, nothing dirty              pc local: []     <- gone
//
// Six stores are built this way: showcasedPRs, notebookNotes, scheduledItems,
// preferences, myHabits and savedWorkouts. savedWorkouts is driven here
// because it goes through the ordinary store path; the shape is identical for
// the rest.
//
// THE FIX is on the writing side, because the reading side cannot tell a
// transient empty from a real one — and must not, or removing your last pin
// on the phone would never disappear from the PC. pushReplace() no longer
// opens the window: it writes the new rows FIRST with an upsert, then deletes
// only the rows that are not in the new list. The server goes from the old
// list to the new one without ever being empty, and a failed write leaves the
// old list standing instead of nothing.
//
// The one case that still legitimately empties the table is a member who
// removed everything — rows.length === 0 — which is a delete and nothing else.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }
async function settle() {
  for (var i = 0; i < 80; i++) { await null; if (!SYNC_STATE.running && !SYNC_STATE.queue.size) return; }
}

// ---- failure injection: the insert fails, the delete does not ----
// The mock has no such switch of its own, so it is added here rather than in
// mock-supabase.js: this is the only test that needs a half-finished write,
// and a shared switch is a thing other tests can leave on by accident.
var FAIL_WRITE_ON = null;
var realInsert = Q.prototype.insert;
var realUpsert = Q.prototype.upsert;
var realThen = Q.prototype.then;
Q.prototype.insert = function (rows) {
  if (FAIL_WRITE_ON === this.t) { this.op = "insert"; this.failedWrite = true; this.inserted = []; return this; }
  return realInsert.call(this, rows);
};
Q.prototype.upsert = function (rows, opt) {
  if (FAIL_WRITE_ON === this.t) {
    return Promise.resolve({ error: { message: "upsert failed (simulated connection drop)" } });
  }
  return realUpsert.call(this, rows, opt);
};
Q.prototype.then = function (res) {
  if (this.failedWrite) {
    return Promise.resolve({ data: null, error: { message: "insert failed (simulated connection drop)" } }).then(res);
  }
  return realThen.call(this, res);
};

function savedIds() {
  return tbl("saved_workouts").map(function (r) { return r.workout_id; }).sort();
}
function localSaved() {
  return JSON.parse(localStorage.getItem(memberKey(SAVED_WORKOUTS_KEY)) || "[]")
    .map(function (w) { return w.id; }).sort();
}
function setLocalSaved(ids) {
  localStorage.setItem(memberKey(SAVED_WORKOUTS_KEY),
    JSON.stringify(ids.map(function (id) { return { id: id, title: id.toUpperCase() }; })));
}

(async function () {
  // ---------------- the member's phone, backed up ----------------
  onDevice("phone");
  localStorage.setItem(memberKey("burnclub-hydrated"), "1");
  setLocalSaved(["w1", "w2", "w3"]);
  queueSync("savedWorkouts"); await settle();
  check(savedIds().join(",") === "w1,w2,w3",
    "set up: three saved workouts on the server (" + JSON.stringify(savedIds()) + ")");

  // ---------------- the member's PC, which has pulled them ----------------
  onDevice("pc");
  await hydrateMemberData();
  check(localSaved().join(",") === "w1,w2,w3",
    "set up: the PC has pulled the same three (" + JSON.stringify(localSaved()) + ")");
  check(deviceHasHydrated() === true, "set up: the PC has completed a pull");
  check(!loadDirty().has("savedWorkouts"), "set up: and has nothing of its own waiting");

  // ---------------- the phone saves a fourth, and the write fails ----------
  onDevice("phone");
  setLocalSaved(["w1", "w2", "w3", "w4"]);
  FAIL_WRITE_ON = "saved_workouts";
  queueSync("savedWorkouts"); await settle();
  FAIL_WRITE_ON = null;

  // THE POINT OF THE WHOLE FILE. Before the fix this was 0.
  check(savedIds().length > 0,
    "a failed backup does NOT leave the member's row count at zero (got "
    + savedIds().length + ": " + JSON.stringify(savedIds()) + ")");
  check(savedIds().join(",") === "w1,w2,w3",
    "the list that was already safely on the server is still there ("
    + JSON.stringify(savedIds()) + ")");

  // The pushing device was never the one at risk, but it must still hold the
  // edit rather than believe it landed.
  check(loadDirty().has("savedWorkouts"),
    "the phone still holds the unsent edit, so it will try again");
  check(localSaved().join(",") === "w1,w2,w3,w4",
    "and has not thrown away what the member saved (" + JSON.stringify(localSaved()) + ")");

  // ---------------- the PC opens, mid-failure ----------------
  onDevice("pc");
  var rep = await hydrateMemberData();
  check(localSaved().length > 0,
    "the PC's saved workouts have NOT been wiped by the other device's failed "
    + "backup (" + JSON.stringify(localSaved()) + ")");
  check(localSaved().join(",") === "w1,w2,w3",
    "it still holds the member's list (" + JSON.stringify(localSaved()) + ")");
  check(!/cleared/.test(String(rep && rep.report && rep.report.savedWorkouts)),
    "and did not report clearing itself (got "
    + JSON.stringify(rep && rep.report && rep.report.savedWorkouts) + ")");

  // ---------------- the retry lands, and everything agrees ----------------
  onDevice("phone");
  queueSync("savedWorkouts"); await settle();
  check(savedIds().join(",") === "w1,w2,w3,w4",
    "the retry puts the fourth workout up (" + JSON.stringify(savedIds()) + ")");
  check(!loadDirty().has("savedWorkouts"), "and the store goes clean");

  onDevice("pc");
  await hydrateMemberData();
  check(localSaved().join(",") === "w1,w2,w3,w4",
    "the PC picks it up on its next pull (" + JSON.stringify(localSaved()) + ")");

  // ---------------- removal still has to work ----------------
  // The fix must not turn a replacing store into an upsert. Unsaving is a
  // delete: if "replace" stopped removing rows, the member's last unpin would
  // never disappear from their other device - which is the bug this store
  // type exists to avoid.
  onDevice("phone");
  setLocalSaved(["w1", "w4"]);
  queueSync("savedWorkouts"); await settle();
  check(savedIds().join(",") === "w1,w4",
    "unsaving two still removes them from the server (" + JSON.stringify(savedIds()) + ")");

  onDevice("pc");
  await hydrateMemberData();
  check(localSaved().join(",") === "w1,w4",
    "and the PC follows the removal (" + JSON.stringify(localSaved()) + ")");

  // ---------------- and emptying the list on purpose still empties it ------
  onDevice("phone");
  setLocalSaved([]);
  queueSync("savedWorkouts"); await settle();
  check(savedIds().length === 0,
    "a member who unsaves EVERYTHING still ends with an empty table - that is "
    + "a real answer, not a half-finished write (" + JSON.stringify(savedIds()) + ")");

  onDevice("pc");
  await hydrateMemberData();
  check(localSaved().length === 0,
    "and the PC clears too, which is the behaviour replacing stores are for");

  print("");
  print(pass + " passed   " + fail + " failed");
})().catch(function (e) {
  // A throw inside the async body used to END THE FILE IN SILENCE: jsc exits 0,
  // the checks after it never print, and run.sh counted what did print as a
  // clean pass. Four real checks sat dead this way (2026-12-11, found while
  // fixing T-110). Loud now.
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
