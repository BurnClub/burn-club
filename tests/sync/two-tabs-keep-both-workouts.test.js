// Two tabs on one account erased each other's workouts (tester, 2026-12-07;
// mechanism traced 12-08, fixed 12-09).
//
// COMPLETIONS is snapshotted from localStorage at page load, and
// saveCompletions() wrote the WHOLE array back. So a save did not add a row,
// it replaced the list with one tab's idea of the list. Driven with two real
// tabs on the same profile, before the fix:
//
//   tab A  logCompletion(core-crusher)      stored 246 -> 247, row present
//   tab B  logCompletion(lower-body-blast)  stored 247 -> 247, ITS row present,
//                                           tab A's core-crusher row GONE
//
// HOW BAD. For a signed-in member the server usually saved them: `completions`
// is a merging store in sync.js, not in REPLACE_STORES, and queueSync() drains
// immediately, so tab A's row was already upserted and came back on the next
// pull. NOT recoverable when the push had not landed - offline, failed or
// held - and never in demo mode, where queueSync() returns early on
// !SB || !AUTH_MEMBER and nothing is pushed at all.
//
// The tester's "two tabs keep two different round counts" is the same
// mechanism seen through the in-progress record. That half is NOT fixed here
// and must not be fixed this way: rounds can go DOWN (bumpRounds(-1)), so a
// merge that keeps the larger value would silently undo the minus button.
// Two tabs running one workout needs an answer about ownership, not a merge.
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
var KEY = "burnclub-completions-chris-v";
function memberKey() { return KEY; }
var COMPLETIONS_STORAGE_KEY = "burnclub-completions";
var COMPLETIONS = [];
var SYNCED = [];
function queueSync(name) { SYNCED.push(name); }

eval(liftFunction("mergeWithStoredRows"));
eval(liftFunction("saveCompletions"));

function onDisk() { try { return JSON.parse(STORE[KEY] || "[]"); } catch (e) { return "unparseable"; } }
function titles(rows) { return rows.map(function (r) { return r.title; }); }
function row(id, title) { return { id: id, title: title }; }

// ---------------- the bug, as two tabs actually produced it ----------------

STORE[KEY] = JSON.stringify([row("seed-1", "old one"), row("seed-2", "old two")]);
// both tabs load the same snapshot
var tabA = [row("seed-1", "old one"), row("seed-2", "old two")];
var tabB = [row("seed-1", "old one"), row("seed-2", "old two")];

// tab A logs a workout
tabA.push(row("local-100", "Core Crusher"));
COMPLETIONS = tabA; saveCompletions(); tabA = COMPLETIONS;
check(titles(onDisk()).indexOf("Core Crusher") > -1, "tab A's workout reaches the disk");

// tab B, still holding its OWN pre-A snapshot, logs a different one
tabB.push(row("local-200", "Lower Body Blast"));
COMPLETIONS = tabB; saveCompletions(); tabB = COMPLETIONS;

var after = titles(onDisk());
check(after.indexOf("Lower Body Blast") > -1, "and so does tab B's");
check(after.indexOf("Core Crusher") > -1,
  "AND TAB A'S SURVIVES IT - this is the whole bug. Tab B wrote a list that "
  + "did not contain tab A's row, and in demo mode or offline that workout "
  + "was gone for good");
check(onDisk().length === 4, "four rows on disk: the two seeded and one from each tab");

check(tabB.indexOf(tabB.find(function (r) { return r.title === "Core Crusher"; })) > -1,
  "tab B's own list picks tab A's row up too - without that, tab B's NEXT "
  + "save would drop it again and the fix would last exactly one write");

// tab A saves again from its still-older list and must not undo the merge
COMPLETIONS = tabA; saveCompletions(); tabA = COMPLETIONS;
check(titles(onDisk()).indexOf("Lower Body Blast") > -1,
  "and tab A saving again keeps tab B's row - the merge has to hold in both "
  + "directions or it only delays the loss");
check(onDisk().length === 4, "still four rows, not five - a merge, not a pile-up");

// ---------------- a delete still deletes ----------------
// Merging is additive by nature, so the one path that removes a completion
// would otherwise have the row handed straight back off the disk.

STORE[KEY] = JSON.stringify([row("a", "keep"), row("b", "remove me"), row("c", "keep too")]);
COMPLETIONS = [row("a", "keep"), row("c", "keep too")];
saveCompletions(["b"]);
check(titles(onDisk()).join(",") === "keep,keep too",
  "a completion named in removedIds stays removed - this is removeScheduledItem() "
  + "dropping the completion a scheduled cardio created");

STORE[KEY] = JSON.stringify([row("a", "keep"), row("b", "remove me")]);
COMPLETIONS = [row("a", "keep")];
saveCompletions();
check(titles(onDisk()).indexOf("remove me") > -1,
  "while a row missing from memory WITHOUT being named is kept - that is the "
  + "other tab having added it, which is the entire point, and the merge "
  + "cannot tell the two apart on its own");

// ---------------- order, and rows that cannot be matched ----------------

STORE[KEY] = JSON.stringify([row("a", "first"), row("b", "second")]);
COMPLETIONS = [row("a", "first"), row("b", "second"), row("c", "third")];
saveCompletions();
check(titles(onDisk()).join(",") === "first,second,third",
  "stored order is kept and this tab's new rows are appended, so a list both "
  + "tabs have been adding to stays in the order it was written");

STORE[KEY] = JSON.stringify([row("a", "mine"), row("a", "theirs")]);
COMPLETIONS = [row("a", "mine")];
saveCompletions();
check(onDisk().length === 2,
  "a duplicate id on disk is not silently collapsed into one row");

STORE[KEY] = JSON.stringify([{ title: "no id at all" }]);
COMPLETIONS = [row("x", "has an id")];
saveCompletions();
check(titles(onDisk()).indexOf("no id at all") > -1,
  "a row with NO id is kept rather than guessed at - a duplicate is cosmetic, "
  + "a dropped workout is not");

// ---------------- the disk being unreadable ----------------

STORE[KEY] = "{ not json";
COMPLETIONS = [row("a", "mine")];
saveCompletions();
check(onDisk().length === 1 && titles(onDisk())[0] === "mine",
  "an unreadable disk copy falls back to this tab's list rather than throwing "
  + "- a save that throws loses the workout that was just finished");

STORE[KEY] = JSON.stringify({ not: "an array" });
COMPLETIONS = [row("a", "mine")];
saveCompletions();
check(onDisk().length === 1,
  "and so does a stored value that parses but is not an array");

// ---------------- it still syncs ----------------

SYNCED = [];
STORE[KEY] = JSON.stringify([]);
COMPLETIONS = [row("a", "mine")];
saveCompletions();
check(SYNCED.length === 1 && SYNCED[0] === "completions",
  "the save still queues a sync - the server copy is what rescues a signed-in "
  + "member, and the merge must not cost that");

// ---------------- source pins ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
check(/COMPLETIONS = mergeWithStoredRows\(/.test(CODE),
  "saveCompletions() assigns the merged list back to COMPLETIONS");
check(/saveCompletions\(\[item\.completedId\]\)/.test(CODE),
  "and the one local delete names the id it removed - without that argument "
  + "the merge reads the row back off the disk and hands it straight back");

print("");
print(pass + " passed   " + fail + " failed");
