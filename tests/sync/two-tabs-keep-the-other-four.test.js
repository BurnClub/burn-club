// The completions fix (v141) was one instance of a general bug: a saveX() that
// writes the whole structure back replaces the list rather than adding to it,
// so a second tab erases the first tab's entry. Chris asked for the rest to be
// checked; SEVEN stores lose data, and these are the four that can take the
// same fix. Reproduced with two real tabs each before anything was written.
//
// The other three - myHabits, notebookNotes, showcasedPRs - must NOT take it.
// They are REPLACE_STORES with no delete tracking anywhere, and applying this
// merge to a real deletion brings the deleted row back. Same error class as
// merging round counts by maximum. There is a check at the bottom pinning that
// they were left alone.
//
// Chris was asked and chose to KEEP last-writer-wins on those three rather
// than add a tombstone list to each (2026-12-10). So the checks at the bottom
// guard a decision, not a gap waiting to be filled: if one of them fails,
// somebody has merged a replace store, and deleted habits or notes will start
// coming back.
//
// dailyStats is not here either: DAILY_STATS is assigned once at boot and no
// member action writes it, so two tabs cannot lose each other's.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces");
}
// saveCheckin's parameters are DESTRUCTURED, so the first { after the name is
// the parameter object and not the body. Match the parens first, then the body.
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  var depth = 0, i = APP.indexOf("(", at);
  for (; i < APP.length; i++) {
    if (APP[i] === "(") depth++;
    else if (APP[i] === ")") { depth--; if (depth === 0) break; }
  }
  return APP.slice(at + 1, i + 1) + braceMatch(APP, i + 1);
}

var STORE = {};
var localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(STORE, k) ? STORE[k] : null; },
  setItem: function (k, v) { STORE[k] = String(v); },
  removeItem: function (k) { delete STORE[k]; },
};
var SUFFIX = "-chris-v";
function memberKey(k) { return k + SUFFIX; }
var BENCHMARK_RESULTS_STORAGE_KEY = "burnclub-benchmark-results";
var CHECKIN_STORAGE_KEY = "burnclub-checkins";
var SESSION_NOTES_KEY = "burnclub-session-notes";
var SESSION_NOTE_DELETES_KEY = "burnclub-session-note-deletes";
var HABIT_CHECKS_STORAGE_KEY = "burnclub-habit-checks";
var BENCHMARK_RESULTS = [], CHECKINS = [], SESSION_NOTES = {}, HABIT_CHECKS = {};
var SESSION_NOTE_DELETES = [];
// Per page load in app.js: only what THIS page wrote is laid over the disk.
var SESSION_NOTES_TOUCHED = new Set();
// Same idea one store along: which (day, habit) ticks this page has made.
var HABIT_CHECKS_TOUCHED = new Set();
// And one more: which DAYS this page has checked in on.
var CHECKINS_TOUCHED = new Set();
// And the fourth, which fixes nothing today - see the block at the bottom.
var BENCHMARK_RESULTS_TOUCHED = new Set();
// saveCheckin() always writes "today", so this is how a test picks the day.
var TODAY = "2026-12-16";
function dateKey() { return TODAY; }
var SYNCED = [];
function queueSync(name) { SYNCED.push(name); }

eval(liftFunction("mergeWithStoredRows"));
eval(liftFunction("mergeWithStoredMap"));
eval(liftFunction("checkTouchKey"));
eval(liftFunction("mergeWithStoredChecks"));
eval(liftFunction("mergeStoredIdList"));
eval(liftFunction("saveBenchmarkResults"));
eval(liftFunction("saveCheckins"));
eval(liftFunction("checkinFor"));
// The REAL one. Mirroring it in the test is how the habit-check block came to
// be exercising its own fake (2026-12-13): gutting the shipped function left
// every check passing.
eval(liftFunction("saveCheckin"));
eval(liftFunction("saveSessionNotes"));
eval(liftFunction("saveSessionNoteDeletes"));
eval(liftFunction("saveHabitChecks"));
eval(liftFunction("setSessionNote"));

function disk(key) { try { return JSON.parse(STORE[key + SUFFIX]); } catch (e) { return "unparseable"; } }

// These files explain the old behaviour in prose, so a search for a symbol
// hits the note about the bug rather than the code. Strip before searching.
function stripTestComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}
var SRC = stripTestComments(APP);

// ---------------- benchmark results: keyed on id ----------------

STORE[BENCHMARK_RESULTS_STORAGE_KEY + SUFFIX] = JSON.stringify([{ id: "br-old" }]);
var tabA = [{ id: "br-old" }], tabB = [{ id: "br-old" }];   // one snapshot, two tabs

// A tab is a page load: its own list AND its own touched set. Recording the
// touch beside the push is what the real writers do - saveBenchmarkLog() and
// saveBenchmarkScore() both add the id immediately before calling save, and
// there are source pins further down this file holding them to it. Building a
// tab that pushes WITHOUT touching models something no member can reach, and
// before T-120 that difference did not show, so this read as a fair test of a
// tab. It is not: an untouched row absent from disk is now read as a row
// another tab deleted, which is exactly what it would mean in the app.
var tabATouched = new Set(), tabBTouched = new Set();
function onBenchTab(list, touched) {
  BENCHMARK_RESULTS = list;
  BENCHMARK_RESULTS_TOUCHED = touched;
}

tabA.push({ id: "br-A" }); tabATouched.add("br-A");
onBenchTab(tabA, tabATouched); saveBenchmarkResults(); tabA = BENCHMARK_RESULTS;
tabB.push({ id: "br-B" }); tabBTouched.add("br-B");
onBenchTab(tabB, tabBTouched); saveBenchmarkResults(); tabB = BENCHMARK_RESULTS;

var ids = disk(BENCHMARK_RESULTS_STORAGE_KEY).map(function (r) { return r.id; });
check(ids.indexOf("br-A") > -1 && ids.indexOf("br-B") > -1,
  "a benchmark result logged in each tab survives - before this, tab B's save "
  + "wrote a list that did not contain tab A's");
check(ids.length === 3, "three rows, not a pile-up");
check(tabB.some(function (r) { return r.id === "br-A"; }),
  "and tab B's own list picks tab A's up, so its next save does not drop it");

// benchmarkResults takes the touched rule as well, and is the ONE store where
// it fixes nothing: both writers push a fresh id and nothing mutates a result,
// so a row in memory is always identical to its copy on disk and there is no
// revert to reproduce. The gating is there for the first edit path somebody
// adds. These two checks are what keeps that claim honest - if an edit path
// appears, the first one fails and whoever added it has to come and read this.
var mutators = SRC.split("\n").filter(function (l) {
  return /BENCHMARK_RESULTS\[|BENCHMARK_RESULTS\.splice|BENCHMARK_RESULTS\.find\([^)]*\)\s*\./.test(l);
});
check(mutators.length === 0,
  "nothing in the app edits an existing benchmark result - the moment "
  + "something does, this store needs a real two-tab check like the others");
check(/BENCHMARK_RESULTS_TOUCHED/.test(stripTestComments(liftFunction("saveBenchmarkResults"))),
  "and the gating is already wired, so that edit path will not open the hole");

// Both writers record, even though a missing touch costs nothing today: a new
// row is appended whether it is touched or not. It starts costing the moment
// the edit path above arrives, and by then nobody is looking here.
["saveBenchmarkLog", "saveBenchmarkScore"].forEach(function (fn) {
  var src = stripTestComments(liftFunction(fn));
  check(/BENCHMARK_RESULTS_TOUCHED\.add\(/.test(src)
     && src.indexOf("BENCHMARK_RESULTS_TOUCHED.add(") < src.indexOf("saveBenchmarkResults()"),
    fn + "() records its row before saving - it costs nothing today, and "
    + "everything on the day a result becomes editable");
});

// ---------------- check-ins: keyed on the date ----------------
// Driven through the REAL saveCheckin(), which is the only thing that writes
// a check-in. Setting CHECKINS by hand and calling saveCheckins() tests a path
// no member can reach, and since the touched rule landed it tests the wrong
// answer too: a save that recorded no touch is meant to lay nothing over disk.

// Each tab is a page load: its own list AND its own touched set.
function onTab(list, touched) { CHECKINS = list; CHECKINS_TOUCHED = touched; }

STORE[CHECKIN_STORAGE_KEY + SUFFIX] = JSON.stringify([{ date: "2026-10-01", mental: 3 }]);
tabA = [{ date: "2026-10-01", mental: 3 }];
tabB = [{ date: "2026-10-01", mental: 3 }];
var touchedA = new Set(), touchedB = new Set();

TODAY = "2026-11-01";
onTab(tabA, touchedA);
saveCheckin({ mental: 5, physical: 3, sleepHours: 7, sleepQuality: 3, note: "" });
tabA = CHECKINS;
TODAY = "2026-11-02";
onTab(tabB, touchedB);
saveCheckin({ mental: 1, physical: 2, sleepHours: 5, sleepQuality: 2, note: "" });
tabB = CHECKINS;

var dates = disk(CHECKIN_STORAGE_KEY).map(function (c) { return c.date; });
check(dates.indexOf("2026-11-01") > -1 && dates.indexOf("2026-11-02") > -1,
  "a check-in made in each tab survives");

// A second check-in on a date that exists EDITS that row. The merge must not
// turn an edit into a second row for the same day.
TODAY = "2026-11-01";
onTab(disk(CHECKIN_STORAGE_KEY), new Set());
var was = CHECKINS.length;
saveCheckin({ mental: 1, physical: 1, sleepHours: 4, sleepQuality: 1, note: "" });
var edited = disk(CHECKIN_STORAGE_KEY);
check(edited.length === was
   && edited.filter(function (c) { return c.date === "2026-11-01"; }).length === 1
   && edited.find(function (c) { return c.date === "2026-11-01"; }).mental === 1,
  "and editing one keeps a single row for that day, with the new value - the "
  + "date IS the identity here, so an edit must not become a duplicate");

// ---- the hole the four-store fix left behind (measured 2026-12-15) ----
// A tab cannot tell a row it WROTE from one it merely LOADED at boot. Tab B
// has had the page open since this morning; it never opened yesterday's entry.
// Logging TODAY used to lay its whole boot list over the disk, reverting a
// correction tab A had made to YESTERDAY - and then queueSync("checkins")
// carried the revert to every other device.
STORE[CHECKIN_STORAGE_KEY + SUFFIX] = JSON.stringify(
  [{ date: "2026-12-15", mental: 3, note: "rough day" }]);
tabA = JSON.parse(STORE[CHECKIN_STORAGE_KEY + SUFFIX]);
tabB = JSON.parse(STORE[CHECKIN_STORAGE_KEY + SUFFIX]);
touchedA = new Set(); touchedB = new Set();

TODAY = "2026-12-15";
onTab(tabA, touchedA);
saveCheckin({ mental: 5, physical: 4, sleepHours: 8, sleepQuality: 4, note: "actually fine" });
tabA = CHECKINS;
check(disk(CHECKIN_STORAGE_KEY)[0].mental === 5, "tab A's correction reaches the disk");

TODAY = "2026-12-16";
onTab(tabB, touchedB);
saveCheckin({ mental: 4, physical: 4, sleepHours: 7, sleepQuality: 4, note: "" });
var both = disk(CHECKIN_STORAGE_KEY);
var yesterday = both.find(function (c) { return c.date === "2026-12-15"; });
check(yesterday.mental === 5 && yesterday.note === "actually fine",
  "a tab logging TODAY does not revert another tab's correction to YESTERDAY - "
  + "it never opened that day, so its boot copy is not an opinion about it");
check(!!both.find(function (c) { return c.date === "2026-12-16"; }),
  "while the day it DID write still lands");

// The other direction, so this is "only what this tab did" and not "the disk
// always wins": a tab that opens a day and deliberately lowers a score must
// still be able to, even though the disk holds something higher.
TODAY = "2026-12-15";
onTab(disk(CHECKIN_STORAGE_KEY), new Set());
saveCheckin({ mental: 1, physical: 1, sleepHours: 3, sleepQuality: 1, note: "worse again" });
var lowered = disk(CHECKIN_STORAGE_KEY).find(function (c) { return c.date === "2026-12-15"; });
check(lowered.mental === 1 && lowered.note === "worse again",
  "a deliberate rewrite still goes through, downwards as well as up");

// Lifting saveCheckin() is what makes the two checks above mean anything, but
// only while it is the function that records the touch. Pinned in the source,
// because a mirror of it in this file would pass with the real one gutted -
// which is exactly how the habit-check block went quietly vacuous.
var saveCheckinSrc = stripTestComments(liftFunction("saveCheckin"));
check(/CHECKINS_TOUCHED\.add\(/.test(saveCheckinSrc),
  "saveCheckin() records the day it wrote");
check(saveCheckinSrc.indexOf("CHECKINS_TOUCHED.add(") < saveCheckinSrc.indexOf("saveCheckins()"),
  "and does it BEFORE saving, or the merge runs without knowing");
check(/touchedIds/.test(stripTestComments(liftFunction("mergeWithStoredRows"))),
  "and the row merge is the one that takes a touched set");
check(/CHECKINS_TOUCHED/.test(stripTestComments(liftFunction("saveCheckins"))),
  "and saveCheckins() hands it over");

// The contract at the level it is DEFINED, not just as today's callers happen
// to use it. An empty set means "this tab wrote nothing", which is a different
// thing from passing no set at all. Every row store now passes one, so this is
// the only thing holding the no-set path up - and it is the path anything
// added later starts on.
STORE["merge-probe" + SUFFIX] = JSON.stringify([{ date: "d1", v: "disk" }]);
var nothingTouched = mergeWithStoredRows(
  "merge-probe" + SUFFIX, [{ date: "d1", v: "stale boot copy" }],
  function (c) { return c && c.date; }, null, new Set());
check(nothingTouched.length === 1 && nothingTouched[0].v === "disk",
  "an EMPTY touched set lays nothing over the disk - it is not the same as "
  + "passing no set, which still means whole-list-wins for the other stores");
var noSetAtAll = mergeWithStoredRows(
  "merge-probe" + SUFFIX, [{ date: "d1", v: "stale boot copy" }],
  function (c) { return c && c.date; });
check(noSetAtAll[0].v === "stale boot copy",
  "and a caller that passes no set still gets whole-list-wins - every row "
  + "store now passes one, so this check is the only thing holding that path "
  + "up, and it is the path anything added later starts on");

// Per PAGE LOAD is the whole mechanism. A touched set that survived a reload
// would let a tab claim it "wrote" a day it opened yesterday, which is the bug
// again with extra steps. Checked in the source because the test supplies its
// own sets and so cannot see where the shipped ones come from.
[["SESSION_NOTES_TOUCHED", "session notes"],
 ["HABIT_CHECKS_TOUCHED", "habit checks"],
 ["CHECKINS_TOUCHED", "check-ins"],
 ["COMPLETIONS_TOUCHED", "completions"],
 ["BENCHMARK_RESULTS_TOUCHED", "benchmark results"]].forEach(function (pair) {
  var name = pair[0];
  var decl = SRC.split("\n").filter(function (l) { return l.indexOf("const " + name + " =") > -1; });
  check(decl.length === 1 && /= new Set\(\);\s*$/.test(decl[0]),
    "the " + pair[1] + " touched set starts empty on every page load");
  var persisted = SRC.split("\n").filter(function (l) {
    return l.indexOf(name) > -1 && /localStorage|persistSeed/.test(l);
  });
  check(persisted.length === 0,
    "and is never written to or read from storage");
});

// ---------------- session notes: a map, with tombstones ----------------

STORE[SESSION_NOTES_KEY + SUFFIX] = JSON.stringify({ "entry-old": "old note" });
SESSION_NOTE_DELETES = [];
SESSION_NOTES = { "entry-old": "old note" };
setSessionNote("entry-A", "Tab A note");
var tabANotes = SESSION_NOTES, tabADeletes = SESSION_NOTE_DELETES;

SESSION_NOTES = { "entry-old": "old note" };            // tab B's stale map
SESSION_NOTE_DELETES = [];
setSessionNote("entry-B", "Tab B note");

var notes = disk(SESSION_NOTES_KEY);
check(!!notes["entry-A"] && !!notes["entry-B"],
  "a session note written in each tab survives - SESSION_NOTES is an object, "
  + "so the same whole-structure write loses a note on a different entry");

// A deletion must still delete, and must not take the other tab's note with it.
SESSION_NOTES = disk(SESSION_NOTES_KEY);
SESSION_NOTE_DELETES = [];
setSessionNote("entry-A", "");
check(!disk(SESSION_NOTES_KEY)["entry-A"],
  "clearing a note still removes it - the merge must not read it back off the "
  + "disk, which is the T-20 removal failing all over again");
check(disk(SESSION_NOTE_DELETES_KEY).indexOf("entry-A") > -1,
  "and the removal is still recorded, so the server is told");
check(!!disk(SESSION_NOTES_KEY)["entry-B"],
  "while the other tab's note is untouched by that delete");

// Writing it again settles the tombstone. This is the bug I wrote first: a
// union cannot express "cleared", so the rewrite has to NAME the id.
setSessionNote("entry-A", "changed my mind");
check(disk(SESSION_NOTE_DELETES_KEY).indexOf("entry-A") === -1,
  "writing a note again takes it off the removal list - a plain union read "
  + "the tombstone straight back and the member's rewritten note would have "
  + "been deleted on the server after all");
check(!!disk(SESSION_NOTES_KEY)["entry-A"], "and the note itself is back");

// sync.js empties the list once the server has accepted the deletes. Same
// trap: without naming them, the merge resurrects every one.
SESSION_NOTES = {};
SESSION_NOTE_DELETES = ["settled-1", "settled-2"];
saveSessionNoteDeletes();
SESSION_NOTE_DELETES = [];
saveSessionNoteDeletes(["settled-1", "settled-2"]);
check(disk(SESSION_NOTE_DELETES_KEY).length === 0,
  "and ids the SERVER has settled stay gone - sync.js clears this list after "
  + "the delete lands, which a union on its own would undo");

// ---------------- habit checks: nested, and the same day is the likely case --

// What toggleHabit() does, which is the only thing that writes a habit check:
// set it, record the touch, save. toggleHabit() itself cannot be lifted - it
// reaches MY_HABITS, isHabitChecked(), dateKey() and a render - so this helper
// stands in for it, and THIS HELPER IS A FAKE. The source check below is what
// ties it to the real thing: without it, gutting toggleHabit() leaves every
// check here passing, which is how it behaved before the check existed.
function tickHabit(dateStr, habitId, value) {
  if (!HABIT_CHECKS[dateStr]) HABIT_CHECKS[dateStr] = {};
  HABIT_CHECKS[dateStr][habitId] = value;
  HABIT_CHECKS_TOUCHED.add(checkTouchKey(dateStr, habitId));
  saveHabitChecks();
}

STORE[HABIT_CHECKS_STORAGE_KEY + SUFFIX] = JSON.stringify({});
HABIT_CHECKS = {}; HABIT_CHECKS_TOUCHED.clear();
tickHabit("2026-11-05", "habit-A", true);

HABIT_CHECKS = {}; HABIT_CHECKS_TOUCHED.clear();     // tab B, its own page
tickHabit("2026-11-05", "habit-B", true);

var day = disk(HABIT_CHECKS_STORAGE_KEY)["2026-11-05"] || {};
check(day["habit-A"] === true && day["habit-B"] === true,
  "TWO HABITS TICKED ON THE SAME DAY IN DIFFERENT TABS both survive - this is "
  + "why the merge goes a level deeper than the others. Merging whole dates "
  + "would lose one, and the same morning in two tabs is the likeliest case "
  + "of all");

HABIT_CHECKS = disk(HABIT_CHECKS_STORAGE_KEY);
HABIT_CHECKS_TOUCHED.clear();
tickHabit("2026-11-05", "habit-A", false);
var after = disk(HABIT_CHECKS_STORAGE_KEY)["2026-11-05"];
check(after["habit-A"] === false,
  "unchecking a habit sticks - it stores an explicit false rather than "
  + "deleting the key, which is the only reason per-habit 'mine wins' is safe");
check(after["habit-B"] === true, "and does not disturb the other tab's tick");

// A STALE TAB MUST NOT REVERT THE OTHER TAB'S TICK (2026-12-10).
// The same hole as T-111, one store along, and the reachable one of the three:
// this tab loaded `false` for a habit, the other tab ticked it true, and this
// tab's next save - of a DIFFERENT habit on the same day - wrote its stale
// false back over it.

STORE[HABIT_CHECKS_STORAGE_KEY + SUFFIX] = JSON.stringify({ "2026-12-10": { "habit-H": false, "habit-G": false } });

// tab A ticks H
HABIT_CHECKS = { "2026-12-10": { "habit-H": false, "habit-G": false } };
HABIT_CHECKS_TOUCHED.clear();
tickHabit("2026-12-10", "habit-H", true);
check(disk(HABIT_CHECKS_STORAGE_KEY)["2026-12-10"]["habit-H"] === true,
  "set up: tab A ticked habit H");

// tab B was loaded BEFORE that - it still holds H as false - and ticks G
HABIT_CHECKS = { "2026-12-10": { "habit-H": false, "habit-G": false } };
HABIT_CHECKS_TOUCHED.clear();
tickHabit("2026-12-10", "habit-G", true);

var both = disk(HABIT_CHECKS_STORAGE_KEY)["2026-12-10"];
check(both["habit-H"] === true,
  "A STALE TAB TICKING A DIFFERENT HABIT DOES NOT REVERT THE FIRST - it holds "
  + "H as false only because it loaded it that way, which is not the same as "
  + "having unticked it");
check(both["habit-G"] === true,
  "while the tick that tab actually made does land");

// And a deliberate untick still unticks, from either tab.
HABIT_CHECKS_TOUCHED.clear();
tickHabit("2026-12-10", "habit-H", false);
check(disk(HABIT_CHECKS_STORAGE_KEY)["2026-12-10"]["habit-H"] === false,
  "but unticking it on purpose still works - 'only what this tab did', not "
  + "'the disk always wins'");

var habitTouchedDecl = APP.slice(APP.indexOf("HABIT_CHECKS_TOUCHED = "));
habitTouchedDecl = habitTouchedDecl.slice(0, habitTouchedDecl.indexOf(";"));
check(habitTouchedDecl.indexOf("localStorage") === -1 && /new Set\(\s*\)/.test(habitTouchedDecl),
  "and the touch set starts empty every page load (got `" + habitTouchedDecl + "`)");

// Comment-stripped here rather than reusing the file's `CODE`, which is not
// declared until the replace-store checks further down.
// SRC is defined near the top, beside stripTestComments().
var toggle = SRC.slice(SRC.indexOf("function toggleHabit("));
toggle = toggle.slice(0, toggle.indexOf("\n}"));
var touchAt = toggle.indexOf("HABIT_CHECKS_TOUCHED.add(checkTouchKey(key, habitId))");
check(touchAt > -1,
  "THE REAL toggleHabit() RECORDS THE TOUCH - the helper above only mirrors "
  + "it, so nothing else here would notice if it stopped");
check(touchAt > -1 && touchAt < toggle.indexOf("saveHabitChecks()"),
  "and records it BEFORE saving, or the save merges without it and the tick "
  + "is dropped on its way to the disk");

check(/JSON\.stringify\(\[dateStr, habitId\]\)/.test(APP),
  "the composite touch key is JSON, not a delimiter - a habit id is "
  + "app-defined today but a delimiter in a composite key is how the weight "
  + "slot format became load-bearing");

// ---------------- the disk being unreadable ----------------

STORE[SESSION_NOTES_KEY + SUFFIX] = "{ not json";
SESSION_NOTES = { mine: "kept" };
SESSION_NOTE_DELETES = [];
saveSessionNotes();
check(disk(SESSION_NOTES_KEY).mine === "kept",
  "an unreadable map falls back to this tab's copy rather than throwing");

// Asserting my own key survived was NOT enough: with the Array guard removed,
// Object.keys([1,2,3]) is ["0","1","2"] and those leak in as dates alongside
// it, so the check passed either way. The absence of the indices is the test.
STORE[HABIT_CHECKS_STORAGE_KEY + SUFFIX] = JSON.stringify([1, 2, 3]);
HABIT_CHECKS = { "2026-01-01": { h: true } };
// Touched, or the tick is correctly not laid over and this would be testing
// the touched rule rather than the Array guard it is here for.
HABIT_CHECKS_TOUCHED.clear();
HABIT_CHECKS_TOUCHED.add(checkTouchKey("2026-01-01", "h"));
saveHabitChecks();
var checksKeys = Object.keys(disk(HABIT_CHECKS_STORAGE_KEY));
check(checksKeys.length === 1 && checksKeys[0] === "2026-01-01",
  "an ARRAY where a map of habit checks belongs is not trusted - typeof [] is "
  + "'object', so without the Array check its indices arrive as dates (got "
  + JSON.stringify(checksKeys) + ")");

STORE[SESSION_NOTES_KEY + SUFFIX] = JSON.stringify(["a", "b"]);
SESSION_NOTES = { "entry-mine": "kept" };
SESSION_NOTE_DELETES = [];
// Touched, or the note is correctly NOT laid over and this would be testing
// the touched rule instead of the Array guard it is here for.
SESSION_NOTES_TOUCHED.add("entry-mine");
saveSessionNotes();
var noteKeys = Object.keys(disk(SESSION_NOTES_KEY));
check(noteKeys.length === 1 && noteKeys[0] === "entry-mine",
  "and the same for a map of session notes - both merges carry that guard and "
  + "both need it");

// ---------------- T-111: a stale tab must not resurrect a deleted note ------
// The first version of the map merge laid over the whole of `mine`, and a tab
// cannot tell a note it WROTE from one it merely LOADED.
//
// THE TOMBSTONE IS NOT ENOUGH, and my first attempt at this test proved
// nothing because of it: a second tab's save unions the tombstones off the
// disk, so while tab A's tombstone is still sitting there the deleted note is
// excluded anyway and the bug does not show. The window is AFTER THE DELETE
// HAS SYNCED - sync.js then clears that tombstone, by design, and nothing is
// left to say the note ever went. Which is where the tester caught it, live,
// through to the database.

STORE[SESSION_NOTES_KEY + SUFFIX] = JSON.stringify({ "entry-doomed": "delete me", "entry-other": "keep" });
STORE[SESSION_NOTE_DELETES_KEY + SUFFIX] = JSON.stringify([]);

// tab A deletes it, through the real writer
SESSION_NOTES = { "entry-doomed": "delete me", "entry-other": "keep" };
SESSION_NOTE_DELETES = [];
SESSION_NOTES_TOUCHED.clear();
setSessionNote("entry-doomed", "");
check(!disk(SESSION_NOTES_KEY)["entry-doomed"]
   && disk(SESSION_NOTE_DELETES_KEY).indexOf("entry-doomed") > -1,
  "set up: tab A's delete removed the note and recorded a tombstone");

// the server accepts the delete, so sync.js settles the tombstone - exactly
// what pushSessionNotes() does once the row is gone
SESSION_NOTE_DELETES = [];
saveSessionNoteDeletes(["entry-doomed"]);
check(disk(SESSION_NOTE_DELETES_KEY).length === 0,
  "set up: the delete synced, so nothing on disk records it any more");

// tab B was loaded BEFORE any of that. It still holds the note, has no
// tombstone, and writes an unrelated note.
SESSION_NOTES = { "entry-doomed": "delete me", "entry-other": "keep" };
SESSION_NOTE_DELETES = [];
SESSION_NOTES_TOUCHED.clear();
setSessionNote("entry-new", "something else");

check(!disk(SESSION_NOTES_KEY)["entry-doomed"],
  "A STALE TAB'S UNRELATED SAVE DOES NOT BRING THE DELETED NOTE BACK - it is "
  + "only in that tab's map because the tab loaded it, which is not the same "
  + "as having written it. Before this the note returned, and reached the "
  + "server, where a coach can read something the member removed");
check(!!disk(SESSION_NOTES_KEY)["entry-new"],
  "while the note that tab actually wrote does land");
check(!!disk(SESSION_NOTES_KEY)["entry-other"],
  "and the untouched one is still there, off the disk rather than off the "
  + "stale copy");

// The same tab rewriting it deliberately IS allowed to bring it back: that is
// a member decision, not a stale snapshot.
SESSION_NOTES_TOUCHED.clear();
setSessionNote("entry-doomed", "actually, keep this");
check(disk(SESSION_NOTES_KEY)["entry-doomed"] === "actually, keep this",
  "but writing it again DOES restore it - the rule is 'only what this tab "
  + "wrote', not 'never anything that was deleted'");

// Per page load, and never stored. A persisted set would mean a reloaded tab
// claiming to have written notes it only loaded, which is the bug again with
// extra steps.
var touchedDecl = APP.slice(APP.indexOf("SESSION_NOTES_TOUCHED = "));
touchedDecl = touchedDecl.slice(0, touchedDecl.indexOf(";"));
check(touchedDecl.indexOf("localStorage") === -1 && /new Set\(\s*\)/.test(touchedDecl),
  "the touched set starts EMPTY on every page load and is never read back "
  + "from storage (got `" + touchedDecl + "`)");

// ---------------- they all still sync ----------------

SYNCED = [];
saveBenchmarkResults(); saveCheckins(); saveSessionNotes(); saveHabitChecks();
check(SYNCED.indexOf("benchmarkResults") > -1 && SYNCED.indexOf("checkins") > -1
   && SYNCED.indexOf("sessionNotes") > -1 && SYNCED.indexOf("habitChecks") > -1,
  "all four still queue their sync - the server copy is what rescues a "
  + "signed-in member and the merge must not cost that");

// ---------------- the three that must NOT have been touched ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
["saveMyHabits", "saveNotebookNotes", "saveShowcasedPRs"].forEach(function (name) {
  var body = braceMatch(CODE, CODE.indexOf("function " + name + "("));
  check(!/merge(WithStored|StoredIdList)/.test(body),
    name + "() is NOT merged - it is a REPLACE store with no delete tracking, "
    + "and this merge applied to a real deletion brings the deleted row back");
});

print("");
print(pass + " passed   " + fail + " failed");
