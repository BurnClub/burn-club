// T-116. SYNC_STATE.running is the only thing stopping a second drain from
// starting, and drainSyncQueue() had no try/finally — so any exception left it
// set for the life of the page. Everything downstream is gated on that one
// flag: queueSync() returns at its first line, the 30-second retry is never
// armed, the "online" event cannot restart anything, and warnIfStale() is
// reached ONLY from the failure branch, so the 24-hour "not backing up"
// warning could never fire again either. Sync switched itself off and the one
// mechanism built to notice was downstream of the switch.
//
// The route in was a full disk — measured on a push that had already LANDED,
// with clearDirty() failing to record that it had. So the fix is in two parts
// and this file tests both: the bookkeeping writes no longer throw, AND
// nothing that throws can leave sync off, whatever it is and wherever it came
// from. The second part is the one that has to hold for bugs nobody has found.
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }
async function settle() { for (var i = 0; i < 80; i++) { await null; } }

// The mock's setTimeout is a no-op, so count arms rather than wait for them.
var TIMERS = 0;
setTimeout = function () { TIMERS++; return TIMERS; };
clearTimeout = function () {};

// A full disk, one key at a time, so the rest of the app behaves normally.
// QuotaExceededError is what Safari and Chrome both throw when storage is out
// of room — and what iOS throws on EVERY write in private browsing.
var FULL_FOR = null;
var realSet = Store.prototype.setItem;
Store.prototype.setItem = function (k, v) {
  if (FULL_FOR && k.indexOf(FULL_FOR) !== -1) {
    var e = new Error("The quota has been exceeded.");
    e.name = "QuotaExceededError";
    throw e;
  }
  return realSet.call(this, k, v);
};

var realUpsert = Q.prototype.upsert;
var realInsert = Q.prototype.insert;
function dead() { return Promise.resolve({ error: { message: "Failed to fetch" } }); }
function breakPushes() { Q.prototype.upsert = dead; Q.prototype.insert = dead; }
function fixPushes() { Q.prototype.upsert = realUpsert; Q.prototype.insert = realInsert; }

function reset() {
  SYNC_STATE.queue.clear();
  SYNC_STATE.running = false;
  SYNC_STATE.errors = {};
  SYNC_STATE.failures = 0;
  SYNC_STATE.online = true;
  navigator.onLine = true;
  TIMERS = 0;
  TOASTS = [];
  staleWarnedThisSession = false;
  clearUnsynced();
}

function setNotes(list) {
  NOTEBOOK_NOTES = { coach: list, other: [] };
  localStorage.setItem(memberKey(NOTEBOOK_NOTES_KEY), JSON.stringify(NOTEBOOK_NOTES));
}

(async function () {
  onDevice("phone");
  // A phone that has pulled before. notebookNotes is a REPLACING store and
  // those do not push from a device that has never pulled (T-50), so this is
  // the honest model of the phone this test is about, not a workaround.
  localStorage.setItem(memberKey("burnclub-hydrated"), "1");

  // ---- 1. the measured case: a push that LANDED, then a full disk ----
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  SYNC_STATE.queue.add("notebookNotes");
  FULL_FOR = "burnclub-sync-dirty";
  var threw = null;
  try { await drainSyncQueue(); } catch (e) { threw = e; }
  await settle();
  print("landed-then-full  rows=" + tbl("notebook_notes").length
        + "  running=" + SYNC_STATE.running + "  threw=" + (threw ? threw.name : "no"));
  check(tbl("notebook_notes").length === 1, "the push itself still lands");
  check(threw === null, "a full disk while recording it does not throw to the caller");
  check(SYNC_STATE.running === false, "and does NOT leave sync switched off");
  check(!!(SYNC_STATE.errors["device storage"] || {}).message,
        "the storage failure is recorded where the member can read it off the phone");
  check(/storage/.test((SYNC_STATE.errors["device storage"] || {}).message || ""),
        "and says it was the device's storage, not the connection");

  // The disk is the member's problem to clear; what matters is that the app
  // carries on syncing while it is full.
  FULL_FOR = null;
  var before = tbl("notebook_notes").length;
  setNotes(["note", "second note"]);
  queueSync("notebookNotes");
  await settle();
  print("later save        " + before + " -> " + tbl("notebook_notes").length + " rows");
  check(tbl("notebook_notes").length > before, "a save AFTER the full disk still uploads");

  // ---- 2. the 24-hour warning is downstream of the flag ----
  // Reached only from the failure branch of the drain, so a jammed drain
  // silences it permanently. This is the check that would have caught T-116
  // at its worst: work stranded for two days and the app saying nothing.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  localStorage.setItem(staleKey(), String(Date.now() - 50 * 60 * 60 * 1000));
  breakPushes();
  SYNC_STATE.queue.add("notebookNotes");
  await drainSyncQueue();
  await settle();
  fixPushes();
  print("stale warning     " + JSON.stringify(TOASTS));
  check(TOASTS.length === 1, "work stranded for two days still warns");
  check(/haven't backed up/.test(TOASTS[0] || ""), "in the member's own words");

  // A full disk on the FAILURE path skips the rest of that branch, and the
  // five-failure warning lives in it. The drain's own catch would hide that:
  // sync keeps working, and the member just never hears that it isn't backing
  // up. So the guard inside markUnsynced() earns its place here, not upstream.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  breakPushes();
  FULL_FOR = "burnclub-sync-stale-since";
  for (var i = 0; i < 5; i++) {
    SYNC_STATE.queue.add("notebookNotes");
    // Wrapped so that a drain which throws does not end this file before the
    // check below it runs — the check IS whether the warning still arrives.
    try { await drainSyncQueue(); } catch (e) { print("    (drain threw: " + (e && e.name) + ")"); }
    await settle();
  }
  FULL_FOR = null;
  fixPushes();
  print("full disk + fails toasts=" + JSON.stringify(TOASTS) + "  failures=" + SYNC_STATE.failures);
  check(TOASTS.length === 1 && /aren't backing up/.test(TOASTS[0] || ""),
        "five failed pushes on a FULL DISK still warn that nothing is backing up");

  // ---- 3. the guarantee: ANY throw, from anywhere, leaves sync on ----
  // Not the storage write this time. epochStillCurrent() is awaited before
  // anything is pushed, and a rejection there used to jam the drain with no
  // full disk involved at all. The point of the finally is that it does not
  // care which call it was.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  var realFrom = SB.from;
  SB.from = function (t) {
    if (t === "members") return { select: function () { return { eq: function () { return { maybeSingle: function () {
      return Promise.reject(new Error("socket hung up"));
    } }; } }; } };
    return realFrom(t);
  };
  SYNC_STATE.queue.add("notebookNotes");
  threw = null;
  try { await drainSyncQueue(); } catch (e) { threw = e; }
  await settle();
  SB.from = realFrom;
  print("rejected await    running=" + SYNC_STATE.running
        + "  queued=" + JSON.stringify([...SYNC_STATE.queue]) + "  timers=" + TIMERS);
  check(SYNC_STATE.running === false, "a rejected await leaves sync switched on");
  check(SYNC_STATE.queue.has("notebookNotes"),
        "and puts the store it was carrying back in the queue, not on the floor");
  check(TIMERS > 0, "and arms the retry");
  check(!!(SYNC_STATE.errors.sync || {}).message, "and records why");

  // The real test of a jam: does the next attempt actually do anything?
  setNotes(["note", "after the throw"]);
  queueSync("notebookNotes");
  await settle();
  var onServer = tbl("notebook_notes").map(function (r) { return r.body; });
  print("after the throw   server=" + JSON.stringify(onServer));
  check(onServer.indexOf("after the throw") !== -1, "and the next save uploads for real");

  // A throw AFTER the queue has been emptied is the case that can lose work:
  // by then the names are only in a local variable. It has to be the SUCCESS
  // path to prove anything — the failure and hold branches put their own
  // names back before they reach anything that might throw, so a throw there
  // is already covered and tests nothing.
  //
  // clearUnsynced() is the one call on the success path that touches storage,
  // and removeItem throws on a broken storage backend the same way setItem
  // does. The point is the shape rather than this particular call: anything
  // throwing past that line used to drop every store in the pass until the
  // next reload.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  // Two days of stranded work, and a drain that throws every time. This is
  // T-116 at its worst: the member's phone retries for ever, gets nowhere, and
  // the one warning built to tell them sits on a branch the throw jumps over.
  localStorage.setItem(staleKey(), String(Date.now() - 50 * 60 * 60 * 1000));
  var realRemove = Store.prototype.removeItem;
  Store.prototype.removeItem = function () { throw new Error("storage is unavailable"); };
  SYNC_STATE.queue.add("notebookNotes");
  threw = null;
  try { await drainSyncQueue(); } catch (e) { threw = e; }
  await settle();
  Store.prototype.removeItem = realRemove;
  print("success-path throw  running=" + SYNC_STATE.running
        + "  queued=" + JSON.stringify([...SYNC_STATE.queue]));
  check(threw === null, "a throw on the success path does not reach the caller");
  check(SYNC_STATE.running === false, "and leaves sync switched on");
  check(SYNC_STATE.queue.has("notebookNotes"),
        "and the store in flight is put back, not dropped until the next reload");
  check(TOASTS.length === 1 && /haven't backed up/.test(TOASTS[0] || ""),
        "and a day of stranded work is still reported, from the throwing path too");

  // A throw on the FIRST pass, with no clock already running, has to start one.
  // Without it the 24-hour warning has nothing to measure from, so a phone that
  // throws on every attempt from the outset stays quiet for ever — the same
  // silence as T-116, arrived at from the other end.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  Store.prototype.removeItem = function () { throw new Error("storage is unavailable"); };
  SYNC_STATE.queue.add("notebookNotes");
  try { await drainSyncQueue(); } catch (e) { /* must not reach here */ }
  await settle();
  Store.prototype.removeItem = realRemove;
  print("first-pass throw  stale clock started=" + !!localStorage.getItem(staleKey()));
  check(!!localStorage.getItem(staleKey()),
        "a throw with no clock running starts one, so the warning has something to measure");

  // ---- 4. reconnecting still restarts sync after a throw ----
  // The "online" handler calls drainSyncQueue(); with the flag stuck, coming
  // back into signal was a no-op, which is exactly the moment a member expects
  // their session to go up.
  reset();
  setNotes(["note"]);
  navigator.onLine = false;
  breakPushes();
  FULL_FOR = "burnclub-sync-stale-since";
  markDirty("notebookNotes");
  SYNC_STATE.queue.add("notebookNotes");
  try { await drainSyncQueue(); } catch (e) { /* recorded below */ }
  await settle();
  FULL_FOR = null;
  fixPushes();
  navigator.onLine = true;
  check(SYNC_STATE.running === false, "a full disk on the FAILURE path leaves sync on too");
  SYNC_STATE.queue.clear();
  markDirty("notebookNotes");
  setNotes(["note", "back in signal"]);
  fireEvent("online");
  await settle();
  print("reconnect         rows=" + tbl("notebook_notes").length
        + "  dirty=" + JSON.stringify([...loadDirty()]));
  check(!loadDirty().has("notebookNotes"), "coming back online uploads what was stranded");
  check(!localStorage.getItem(staleKey()), "and stops the staleness clock");

  // ---- 5. the flag still does its job ----
  // A finally that clears it is only safe if it cannot clear someone else's.
  // Two drains running at once would both read and clear the same queue.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  SYNC_STATE.queue.add("notebookNotes");
  var first = drainSyncQueue();          // in flight, not awaited
  var second = await drainSyncQueue();   // must bounce off the flag
  check(second === undefined && SYNC_STATE.running === true,
        "a second drain while one is in flight does nothing");
  await first;
  await settle();
  check(SYNC_STATE.running === false, "and the flag is down once the first finishes");

  // ---- 6. work queued DURING a drain still goes up in the same pass ----
  // The success branch re-enters for anything new. Moving the flag's reset
  // into the finally nearly broke this: the re-entry has to happen after the
  // reset, or it bounces off the outer call's own flag and waits for a timer
  // that the success path never arms.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  localStorage.setItem(memberKey(CHECKIN_STORAGE_KEY), JSON.stringify(
    [{ date: "2026-12-15", mental: 4, physical: 4, sleepHours: 7, sleepQuality: 4 }]));
  tbl("checkins").length = 0;
  var checkinsBefore = tbl("checkins").length;
  // Queued from INSIDE the push loop, which is the only moment that tests the
  // re-entry: the pass has already read its names, so a store added now is
  // picked up by the follow-up or not at all. Queueing it before the loop
  // starts proves nothing — it simply lands in the same names list.
  var realPush = pushStore;
  pushStore = function (name) {
    if (name === "notebookNotes") queueSync("checkins");
    return realPush(name);
  };
  SYNC_STATE.queue.add("notebookNotes");
  await drainSyncQueue();
  await settle();
  pushStore = realPush;
  print("queued mid-drain  checkins " + checkinsBefore + " -> " + tbl("checkins").length
        + "  timers=" + TIMERS);
  check(tbl("checkins").length > checkinsBefore,
        "a store queued DURING a drain goes up in the same pass, without waiting for a timer");
  check(SYNC_STATE.running === false, "and sync is left switched on afterwards");

  // And that follow-up pass has to be COVERED by the flag while it runs. Call
  // it from inside the try and the outer finally pulls the flag down from
  // under it, leaving a window where a second drain starts alongside and both
  // read and clear the same queue.
  //
  // The invariant, rather than the timing: nothing is ever pushed while the
  // flag says no drain is running. Checking it this way does not depend on how
  // the microtasks happen to interleave — an earlier version of this check
  // sampled the flag right after the outer pass resolved and was really
  // measuring the scheduler, which passed and failed for the wrong reasons.
  reset();
  setNotes(["note"]);
  markDirty("notebookNotes");
  var realPushStore = pushStore;
  var uncovered = 0;
  pushStore = function (name) {
    if (!SYNC_STATE.running) uncovered++;
    if (name === "notebookNotes") queueSync("checkins");
    return realPushStore(name);
  };
  SYNC_STATE.queue.add("notebookNotes");
  await drainSyncQueue();
  await settle();
  pushStore = realPushStore;
  print("follow-up pass    pushes with the flag down=" + uncovered
        + "  after=" + SYNC_STATE.running);
  check(uncovered === 0,
        "nothing is ever pushed while the flag says no drain is running");
  check(SYNC_STATE.running === false, "and the flag is down once it finishes");

  // ---- 7. the ordinary path is untouched ----
  reset();
  setNotes(["note", "two", "three"]);
  markDirty("notebookNotes");
  localStorage.setItem(staleKey(), String(Date.now() - 60 * 1000));
  SYNC_STATE.queue.add("notebookNotes");
  await drainSyncQueue();
  await settle();
  print("clean push        dirty=" + JSON.stringify([...loadDirty()])
        + "  stale=" + !!localStorage.getItem(staleKey()) + "  timers=" + TIMERS);
  check(!loadDirty().has("notebookNotes"), "a clean push still clears the dirty mark");
  check(!localStorage.getItem(staleKey()), "and stops the staleness clock");
  check(TIMERS === 0, "and arms no retry, because there is nothing to retry");
  check(SYNC_STATE.online === true && (SYNC_STATE.failures || 0) === 0,
        "and leaves the connection reported as working");

  // ---- 8. queueSync() must not break the save that called it ----
  // It runs markDirty() first, from inside saveCompletions() and friends,
  // AFTER the member's own data has been written. A throw there lands in the
  // middle of finishing a workout.
  reset();
  setNotes(["note"]);
  FULL_FOR = "burnclub-sync-dirty";
  threw = null;
  try { queueSync("notebookNotes"); } catch (e) { threw = e; }
  await settle();
  FULL_FOR = null;
  print("queueSync full    threw=" + (threw ? threw.name : "no"));
  check(threw === null, "queueSync on a full disk does not throw into the save that called it");
  check(SYNC_STATE.running === false, "and leaves sync switched on");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
