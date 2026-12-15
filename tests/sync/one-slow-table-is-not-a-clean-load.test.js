// One failed pull during sign-in must not leave a phone believing its calendar
// is whole (tester T-113, reported as Suspected — "I could not make the
// underlying request fail on demand").
//
// It fires. Reproduced here against the real sync.js by making `scheduled_items`
// the one table that errors while every other query succeeds:
//
//   member's calendar on the server:      3 items
//   scheduled_items pull:                 fails
//   every other pull:                     succeeds
//   device marked hydrated?               TRUE      <- the whole bug
//   member schedules one cardio session
//   server calendar after that push:      1 item    <- two deleted, silently
//
// Two of the member's scheduled sessions - and any workout they had MOVED to
// another day, which lives in the same table - deleted by a phone whose only
// crime was a slow query on gym wifi. No error, no toast; the backup screen
// reported everything healthy.
//
// Why it reached that far: schedErr was read and never written into `report`,
// and the health profile's error was discarded outright
// (`const { data: hp } = await ...`). SYNC_STATE.lastError is a scan of
// `report` for a value starting with "error", so it found none and the
// hydrated flag went down. devicePulled() is
// `deviceHasHydrated() || pulledStores().has(name)`, and markPulled was never
// called for scheduledItems or preferences - so the flag alone satisfied
// pushStore's guard, and pushReplace deletes every server row missing from
// the list it is handed.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }
async function settle() {
  for (var i = 0; i < 80; i++) { await null; if (!SYNC_STATE.running && !SYNC_STATE.queue.size) return; }
}
var SYNC = readFile("../../sync.js");
var SYNCCODE = SYNC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

// Make exactly one table fail on select, the way one slow query does.
var FAIL_TABLE = null;
var realFrom = SB.from;
SB.from = function (t) {
  var q = realFrom(t);
  if (t === FAIL_TABLE) {
    var boom = function (res) {
      return Promise.resolve({ data: null, error: { message: "timeout" } }).then(res);
    };
    q.then = boom;
    // maybeSingle() resolves on its own rather than through then(), so a
    // one-row pull - preferences, the health profile - needs its own hook or
    // the injected failure never reaches it. Found by this test passing the
    // calendar case and quietly not testing the other two.
    q.maybeSingle = function () {
      return Promise.resolve({ data: null, error: { message: "timeout" } });
    };
  }
  return q;
};

(async function () {
  onDevice("phone");

  // The member's calendar, as the server holds it.
  SERVER.scheduled_items = [
    { member_id: "chris", client_id: "s1", activity: "Spin", scheduled_on: "2026-12-15" },
    { member_id: "chris", client_id: "s2", activity: "Swim", scheduled_on: "2026-12-16" },
    { member_id: "chris", client_id: "s3", activity: "Walk", scheduled_on: "2026-12-17" },
  ];
  // A preferences row, or the pull reports "none" and never marks it pulled -
  // which is correct behaviour and would make the check below vacuous.
  SERVER.member_preferences = [{
    member_id: "chris", theme: "dark", tour_seen: true, checkin_enabled: true,
    checkin_dismissed_on: null, notification_prefs: {}, wearable: {}, equipment: ["dumbbells"],
  }];
  check(tbl("scheduled_items").length === 3, "set up: three sessions on the server");

  // A phone that has read nothing, and whose calendar query is the one that
  // fails. Everything else answers normally.
  localStorage.removeItem(memberKey("burnclub-pulled"));
  localStorage.removeItem(memberKey("burnclub-hydrated"));
  localStorage.removeItem(SCHEDULED_ITEMS_STORAGE_PREFIX + AUTH_MEMBER.id);
  FAIL_TABLE = "scheduled_items";
  var res = await hydrateMemberData();
  await settle();
  FAIL_TABLE = null;

  check(String(res.report.scheduledItems || "").indexOf("error") === 0,
    "THE FAILURE REACHES THE REPORT - it was read into schedErr and written "
    + "nowhere, which is what let everything below happen (got "
    + JSON.stringify(res.report.scheduledItems) + ")");
  check(res.ok === false,
    "so the hydrate reports that it did not finish");
  check(deviceHasHydrated() === false,
    "AND THE DEVICE IS NOT MARKED HYDRATED - that flag is what later lets the "
    + "app open on the local copy without waiting, so it has to mean the copy "
    + "is whole");
  check(devicePulled("scheduledItems") === false,
    "and the calendar does not count as read");

  // The member schedules a session on that phone. Before the fix this push
  // went ahead and took the other two with it.
  localStorage.setItem(SCHEDULED_ITEMS_STORAGE_PREFIX + AUTH_MEMBER.id, JSON.stringify([
    { id: "s9", activity: "Yoga", date: "2026-12-18" },
  ]));
  var held = await pushStore("scheduledItems");
  check(held === PUSH_HELD,
    "THE PUSH IS HELD rather than attempted - a device that could not read the "
    + "member's calendar is in no position to say what it should be");
  check(tbl("scheduled_items").length === 3,
    "SO THE MEMBER'S CALENDAR SURVIVES - this is the finding: the push used to "
    + "go through and leave one row where three had been, deleting two "
    + "sessions and any moved workout, on every device, in silence");
  var ids = tbl("scheduled_items").map(function (r) { return r.client_id; });
  check(ids.indexOf("s1") !== -1 && ids.indexOf("s2") !== -1 && ids.indexOf("s3") !== -1,
    "all three still there by name");

  // --- and the health profile's error, the same hole one query along ---
  localStorage.removeItem(memberKey("burnclub-hydrated"));
  SERVER.health_profile = [{ member_id: "chris", profile: { height: 170 } }];
  FAIL_TABLE = "health_profile";
  var res2 = await hydrateMemberData();
  await settle();
  FAIL_TABLE = null;
  check(String(res2.report.healthProfile || "").indexOf("error") === 0,
    "a failed health profile pull is reported too - its error was discarded "
    + "outright, `const { data: hp }`, and reached the same hydrated flag");
  check(deviceHasHydrated() === false,
    "and it also stops the device calling the load clean");

  // --- a clean pull still works, or the fix is just a lock ------------
  localStorage.removeItem(memberKey("burnclub-pulled"));
  localStorage.removeItem(memberKey("burnclub-hydrated"));
  var res3 = await hydrateMemberData();
  await settle();
  check(res3.ok === true,
    "with nothing failing, the hydrate reports a clean load (report: "
    + JSON.stringify(res3.report.scheduledItems) + ")");
  check(deviceHasHydrated() === true, "and the device is marked hydrated");
  var marked = JSON.parse(localStorage.getItem(memberKey("burnclub-pulled")) || "[]");
  check(marked.indexOf("scheduledItems") !== -1,
    "THE CALENDAR IS MARKED PULLED IN ITS OWN RIGHT (got " + JSON.stringify(marked)
    + ") - markPulled was never called for it, so it had nothing to stand on "
    + "but the all-or-nothing flag, and one slow table anywhere took it away");
  check(marked.indexOf("preferences") !== -1,
    "and so are preferences - the other store that had only that flag, which "
    + "is how an equipment change could sit unsent for ever and then be "
    + "overwritten by the next pull");

  // --- a dirty device still counts as having read it ------------------
  // Otherwise the two guards deadlock, which is exactly what T-50's fix had to
  // untangle: the dirty flag makes the pull skip the store, and never-pulled
  // makes the push refuse it, so the edit never leaves the phone.
  onDevice("pc");
  localStorage.removeItem(memberKey("burnclub-pulled"));
  localStorage.removeItem(memberKey("burnclub-hydrated"));
  localStorage.setItem(SCHEDULED_ITEMS_STORAGE_PREFIX + AUTH_MEMBER.id, JSON.stringify([
    { id: "s9", activity: "Yoga", date: "2026-12-18" },
  ]));
  queueSync("scheduledItems");
  // THIS hydrate is the one where the store is still dirty at pull time: the
  // device has never pulled, so its push is held, so the edit is still
  // outstanding when the pull runs. Asking a second time would be asking after
  // the push had gone through and the store was clean, which reports "1 rows"
  // and tests nothing.
  var dirtyReport = (await hydrateMemberData()).report.scheduledItems;
  localStorage.removeItem(memberKey("burnclub-hydrated"));
  check(dirtyReport === "unsynced local edit \u2014 kept",
    "and it SAYS so in the report, in the same words the other stores use - "
    + "the backup screen reads this, and a store that reports nothing at all "
    + "is indistinguishable there from one that was never asked about (got "
    + JSON.stringify(dirtyReport) + ")");

  var marked2 = JSON.parse(localStorage.getItem(memberKey("burnclub-pulled")) || "[]");
  check(marked2.indexOf("scheduledItems") !== -1,
    "a device holding an unsynced calendar edit is STILL marked as having read "
    + "the member's list - it saw the answer, it just declined to overwrite "
    + "itself with it, and holding its push for that would strand the edit");

  // --- the source, for what a mock cannot see -------------------------
  check(/markPulled\("preferences"\)/.test(SYNCCODE),
    "preferences is marked pulled in the pull itself");
  var prefs = SYNCCODE.slice(SYNCCODE.indexOf("const prefs = (async () => {"));
  prefs = prefs.slice(0, prefs.indexOf("\n  })();"));
  var noneAt = prefs.indexOf('"none"');
  var markAt = prefs.indexOf('markPulled("preferences")');
  check(noneAt > -1 && markAt > noneAt,
    "and ONLY on a row that came back - 'the server has no preferences row' "
    + "is a real answer but it is not this device having seen the member's, "
    + "and acting on it would let a reinstall's defaults overwrite tour_seen "
    + "for every device, which is the 2026-10-02 bug this pull exists for");

  print("");
  print(pass + " passed   " + fail + " failed");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
