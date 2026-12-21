// A SYNC ERROR OUTLIVED THE FAILURE THAT CAUSED IT (tester T-136).
//
// Run 24 found "Error on messages: Failed to fetch" still sitting on Backup &
// Sync long after one dropped poll, with every poll since having worked. The
// screen a member opens to ask "is my data safe?" was answering with something
// that stopped being true minutes ago.
//
// recordSyncError() had no other half. SYNC_STATE.errors[table] was written on
// failure and read by syncDiagnosticsText(), and the ONLY place anything ever
// removed one was inside the generic pushRows/pushReplace/tidy paths, which
// did it with an inline `delete`. Every hand-written push and pull in the file
// — messages both ways, coach_notes, member_preferences, health_profile, the
// three delete paths — recorded and never cleared. The error was not sticky
// for messages specifically; messages is just where a member notices, because
// a poll that fails once and then works is normal and happens most days.
//
// The one case that must NOT clear: a table still holding a row the server set
// aside. That message is the only place anyone can see something did not make
// it, so a later success for the OTHER rows must not wipe it.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var AUTH_MEMBER = { id: "member-1", first_name: "Jordan", last_name: "P" };
var THREADS = ["dm-member-1"];
function errs() { return Object.keys(SYNC_STATE.errors || {}); }
function errFor(t) { return SYNC_STATE.errors[t] && SYNC_STATE.errors[t].message; }
function shownOnScreen(t) { return syncDiagnosticsText().indexOf("Error on " + t) > -1; }

(async function () {
  onDevice("phone");

  // ---------------- the bug, end to end ----------------

  FAIL_TABLE = "messages";
  var bad = await fetchMessages(THREADS);
  FAIL_TABLE = null;
  check(!bad.ok && !!errFor("messages"),
    "a dropped poll is recorded — that part was never the bug, and the member "
    + "being able to ask why is the whole reason the store exists");
  check(shownOnScreen("messages"),
    "and Backup & Sync says so");

  var good = await fetchMessages(THREADS);
  check(good.ok, "the next poll works, which is the ordinary case");
  check(!errFor("messages"),
    "AND THE ERROR IS GONE. A poll that succeeded is proof the last failure is "
    + "over, and the screen must not keep reporting it");
  check(!shownOnScreen("messages"),
    "so Backup & Sync stops showing it too");
  check(syncDiagnosticsText().indexOf("none recorded yet") > -1,
    "and goes back to saying there is nothing wrong, rather than leaving a row "
    + "with no error left in it");

  // ---------------- a send, the other half of the same table ----------------

  recordSyncError("messages", "Failed to fetch");
  var sent = await pushMessage({
    conversationId: "dm-member-1", kind: "dm", memberId: "member-1",
    programId: null, body: "Is it ok to do legs two days running?",
  });
  check(sent.ok, "a send reaches the server");
  check(!errFor("messages"),
    "and clears the table's error as well — a member whose message just landed "
    + "is not a member with a messaging problem");

  FAIL_TABLE = "messages";
  var failedSend = await pushMessage({
    conversationId: "dm-member-1", kind: "dm", memberId: "member-1",
    programId: null, body: "second try",
  });
  FAIL_TABLE = null;
  check(!failedSend.ok && !!errFor("messages"),
    "a send that fails still records, in the same place as before");

  // ---------------- the rest of the family, one cause ----------------

  recordSyncError("coach_notes", "Failed to fetch");
  check(await pushCoachNote("note-1", "felt strong today") === true
    && !errFor("coach_notes"),
    "a coach note that lands clears coach_notes");

  recordSyncError("member_preferences", "Failed to fetch");
  check(await pushPreferences() === true && !errFor("member_preferences"),
    "preferences that land clear member_preferences");

  recordSyncError("session_notes", "remove: Failed to fetch");
  SESSION_NOTE_DELETES = ["gone-1"];
  await pushSessionNotes();
  check(!errFor("session_notes"),
    "a session-note removal that lands clears session_notes");

  // ---------------- the same cause wearing a different key ----------------
  //
  // pushStore's catch records under the STORE name; the generic push paths
  // clear under the TABLE name. For five of the seven stores those differ, so
  // an exception there left a message nothing could ever reach.
  recordSyncError("dailyStats", "exception: whatever went wrong");
  // A real row, not an empty placeholder: an empty list short-circuits inside
  // pushRows and never reaches the server, which would make this check pass
  // without anything having been pushed.
  localStorage.setItem(memberKey(DAILY_STATS_STORAGE_KEY), JSON.stringify(
    [{ date: "2026-12-20", steps: 5000, calories: 300, restingHR: 58 }]));
  check(await pushStore("dailyStats") === true && !errFor("dailyStats"),
    "a store whose NAME differs from its table (dailyStats/daily_stats) clears "
    + "under the name it was recorded under, not the one the table is called");

  recordSyncError("completions", "exception: whatever went wrong");
  check(await pushStore("completions") === true && !errFor("completions"),
    "and a store whose name happens to match its table still clears");

  // A push merely waiting to be allowed up has not succeeded.
  recordSyncError("showcasedPRs", "exception: whatever went wrong");
  var held = await pushStore("showcasedPRs");
  check(held !== true && errFor("showcasedPRs") === "exception: whatever went wrong",
    "a push HELD until this device has pulled clears nothing — it has not "
    + "succeeded, it has not even been attempted");

  // The device's own storage, recorded under a name no table has.
  recordSyncError("device storage", "could not write to this device's storage: QuotaExceededError");
  check(shownOnScreen("device storage"), "a failed local write is reported");
  saveDirty(new Set(["completions"]));
  check(!errFor("device storage"),
    "and a write that then works clears it — a phone that was full this "
    + "morning and has been cleared out since is not a phone with a problem");

  // ---------------- what must not change ----------------

  recordSyncError("messages", "Failed to fetch");
  recordSyncError("completions", "something else entirely");
  await fetchMessages(THREADS);
  check(!errFor("messages") && errFor("completions") === "something else entirely",
    "clearing is PER TABLE: a working poll says nothing about a table it never "
    + "touched, and wiping the lot would hide a real failure behind an "
    + "unrelated success");

  // A row the server set aside. The whole point of that message is that it
  // survives: it is the only place the member or Chris sees that one record
  // did not make it, and the other rows in the same table keep pushing fine.
  SYNC_STATE.errors = {};
  REFUSED_ROWS["completions"] = new Set(["set-aside-row"]);
  recordSyncError("completions", "The server refused this row: bad date");
  clearSyncError("completions");
  check(errFor("completions") === "The server refused this row: bad date",
    "a table still holding a SET-ASIDE row keeps its message, even on a later "
    + "success — that message is not about the last request, it is about a "
    + "record that is still stuck on this phone");
  REFUSED_ROWS["completions"] = new Set();
  clearSyncError("completions");
  check(!errFor("completions"),
    "and once the set-aside row is gone, so is the message");

  SYNC_STATE.errors = {};
  check(errs().length === 0 && syncDiagnosticsText().indexOf("none recorded yet") > -1,
    "a session with nothing wrong still reads as nothing wrong");

  print("");
  print(pass + " passed   " + fail + " failed");
})().catch(function (e) { print("  FAIL  threw: " + e); print(""); print(pass + " passed   " + (fail + 1) + " failed"); });
