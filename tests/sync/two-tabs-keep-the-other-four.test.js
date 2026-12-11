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
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at + 1);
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
var SYNCED = [];
function queueSync(name) { SYNCED.push(name); }

eval(liftFunction("mergeWithStoredRows"));
eval(liftFunction("mergeWithStoredMap"));
eval(liftFunction("checkTouchKey"));
eval(liftFunction("mergeWithStoredChecks"));
eval(liftFunction("mergeStoredIdList"));
eval(liftFunction("saveBenchmarkResults"));
eval(liftFunction("saveCheckins"));
eval(liftFunction("saveSessionNotes"));
eval(liftFunction("saveSessionNoteDeletes"));
eval(liftFunction("saveHabitChecks"));
eval(liftFunction("setSessionNote"));

function disk(key) { try { return JSON.parse(STORE[key + SUFFIX]); } catch (e) { return "unparseable"; } }

// ---------------- benchmark results: keyed on id ----------------

STORE[BENCHMARK_RESULTS_STORAGE_KEY + SUFFIX] = JSON.stringify([{ id: "br-old" }]);
var tabA = [{ id: "br-old" }], tabB = [{ id: "br-old" }];   // one snapshot, two tabs

tabA.push({ id: "br-A" });
BENCHMARK_RESULTS = tabA; saveBenchmarkResults(); tabA = BENCHMARK_RESULTS;
tabB.push({ id: "br-B" });
BENCHMARK_RESULTS = tabB; saveBenchmarkResults(); tabB = BENCHMARK_RESULTS;

var ids = disk(BENCHMARK_RESULTS_STORAGE_KEY).map(function (r) { return r.id; });
check(ids.indexOf("br-A") > -1 && ids.indexOf("br-B") > -1,
  "a benchmark result logged in each tab survives - before this, tab B's save "
  + "wrote a list that did not contain tab A's");
check(ids.length === 3, "three rows, not a pile-up");
check(tabB.some(function (r) { return r.id === "br-A"; }),
  "and tab B's own list picks tab A's up, so its next save does not drop it");

// ---------------- check-ins: keyed on the date ----------------

STORE[CHECKIN_STORAGE_KEY + SUFFIX] = JSON.stringify([{ date: "2026-10-01", mental: 3 }]);
tabA = [{ date: "2026-10-01", mental: 3 }];
tabB = [{ date: "2026-10-01", mental: 3 }];

tabA.push({ date: "2026-11-01", mental: 5 });
CHECKINS = tabA; saveCheckins(); tabA = CHECKINS;
tabB.push({ date: "2026-11-02", mental: 1 });
CHECKINS = tabB; saveCheckins(); tabB = CHECKINS;

var dates = disk(CHECKIN_STORAGE_KEY).map(function (c) { return c.date; });
check(dates.indexOf("2026-11-01") > -1 && dates.indexOf("2026-11-02") > -1,
  "a check-in made in each tab survives");

// A second check-in on a date that exists EDITS that row. The merge must not
// turn an edit into a second row for the same day.
CHECKINS = disk(CHECKIN_STORAGE_KEY);
CHECKINS.find(function (c) { return c.date === "2026-11-01"; }).mental = 1;
var was = CHECKINS.length;
saveCheckins();
var edited = disk(CHECKIN_STORAGE_KEY);
check(edited.length === was
   && edited.filter(function (c) { return c.date === "2026-11-01"; }).length === 1
   && edited.find(function (c) { return c.date === "2026-11-01"; }).mental === 1,
  "and editing one keeps a single row for that day, with the new value - the "
  + "date IS the identity here, so an edit must not become a duplicate");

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
var SRC = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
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
