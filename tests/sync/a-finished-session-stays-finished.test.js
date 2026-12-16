// A completed scheduled cardio session must still be completed after a sync.
//
// Found on 2026-12-16 running phone script 1 against the LIVE site, signed in
// as a real member — not on demo data, and not by any of the 22 tester runs
// before it, because a demo profile never pulls from the server.
//
// What the member saw: schedule a cardio session, tap it, Mark Complete. The
// card goes green, "✓ Logged", "Cardio · 30 min logged". Reload. The card is
// back to "Cardio · Tap to complete" — while the completion it logged is still
// on the books and still counting (Progress read "Cardio: 2" for one Walk and
// this one session).
//
// The cause was a field-name mismatch, deterministic rather than a race:
//
//   app.js writes:        item.completedId, item.completedMinutes
//   scheduledItemsToRows: payload.completed = i.completed || false
//
// `item.completed` is set NOWHERE in app.js — the single match in the whole
// file is a CSS comment — so the payload carried `false` every time and the
// two real fields were never sent at all. scheduledItems is in REPLACE_STORES,
// so the next pull overwrote the phone's list with the server's, and the link
// to the completion was gone.
//
// Why that is worse than a wrong label: confirmCompleteScheduled() blocks a
// repeat only with `if (!item || item.completedId) return;`. With completedId
// destroyed that guard passes, so a second tap on a card that is now inviting
// one calls logCardioActivity() again and writes a DUPLICATE completion —
// double-counted cardio, inflated streak and challenge points.
//
// These checks fail on the old scheduledItemsToRows and pass on the fixed one.
var KEY = "sched-chris";
function sched() { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
function item(id) { return sched().filter(function (i) { return i.id === id; })[0]; }
function put(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }
async function settle() {
  for (var i = 0; i < 80; i++) { await null; if (!SYNC_STATE.running && !SYNC_STATE.queue.size) return; }
}

(async function () {
  // Both devices have pulled before: a REPLACING store does not push from a
  // device that has never pulled (T-50), so this is the honest model of a
  // phone that has been used, not a workaround.
  function established(name) {
    onDevice(name);
    localStorage.setItem(memberKey("burnclub-hydrated"), "1");
  }
  established("phone");
  established("pc");

  // The member schedules three sessions: one they will complete, one they
  // will complete with no minutes entered, and a workout MOVED to this day,
  // which lives in the same table and must not be collateral damage.
  onDevice("phone");
  put([
    { id: "s-stairs", type: "cardio", date: "2026-12-16", activity: "Stairs" },
    { id: "s-bike",   type: "cardio", date: "2026-12-17", activity: "Bike" },
    { id: "s-untouched", type: "cardio", date: "2026-12-18", activity: "Row" },
    { id: "s-moved",  type: "workout", date: "2026-12-19", activity: "Chest and Tris", day: 11 },
  ]);
  queueSync("scheduledItems"); await settle();

  // Mark Complete. This is what confirmCompleteScheduled() writes.
  var list = sched();
  list[0].completedId = "local-1766000000001";
  list[0].completedMinutes = 30;
  list[1].completedId = "local-1766000000002";
  list[1].completedMinutes = 0;          // logged with no minutes entered
  put(list);
  queueSync("scheduledItems"); await settle();

  // --- The bug itself: the member reloads the page. ---
  await hydrateMemberData(); await settle();

  var stairs = item("s-stairs");
  print("after reload  s-stairs=" + JSON.stringify(stairs));
  check(!!stairs, "the scheduled session itself survives the reload");
  check(stairs && stairs.completedId === "local-1766000000001",
        "a completed session still knows WHICH completion it logged after a reload");
  check(stairs && stairs.completedMinutes === 30,
        "the minutes logged survive the reload, so the card can say '30 min logged'");

  // renderScheduledItems decides the label with `!!item.completedId`, and
  // confirmCompleteScheduled refuses a repeat on the same field. One check for
  // each, in the words of what the member would see.
  check(stairs && !!stairs.completedId,
        "the card reads '30 min logged' and not 'Tap to complete'");
  check(stairs && !!stairs.completedId,
        "a second tap is refused, so no DUPLICATE completion is logged");

  // 0 minutes is a real value a member can log. A truthy test loses it and the
  // session un-completes exactly as before, which is why the fix reads
  // `!= null`.
  var bike = item("s-bike");
  print("after reload  s-bike=" + JSON.stringify(bike));
  check(bike && bike.completedId === "local-1766000000002",
        "a session completed with ZERO minutes is still completed after a reload");
  check(bike && bike.completedMinutes === 0,
        "zero minutes round-trips as 0 and does not come back undefined");

  // A session never completed must not acquire a completion out of nowhere.
  var untouched = item("s-untouched");
  check(untouched && untouched.completedId === undefined,
        "a session the member never completed still reads 'Tap to complete'");

  // The moved workout shares this table; the old payload carried `day` and the
  // fix must not have dropped it.
  var moved = item("s-moved");
  print("after reload  s-moved=" + JSON.stringify(moved));
  check(moved && moved.day === 11, "a workout MOVED to another day still carries its programme day");
  check(sched().length === 4, "all four sessions came back, none deleted");

  // --- And it has to reach the member's other device, not just survive here. ---
  onDevice("pc");
  await hydrateMemberData(); await settle();
  var pcStairs = item("s-stairs");
  print("on the PC     s-stairs=" + JSON.stringify(pcStairs));
  check(pcStairs && pcStairs.completedId === "local-1766000000001",
        "the PC sees the session as completed too, not as still to do");
  check(pcStairs && pcStairs.completedMinutes === 30,
        "the PC sees the minutes logged");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
