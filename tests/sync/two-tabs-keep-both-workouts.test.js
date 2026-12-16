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
// Per page load in app.js: which completions THIS page actually wrote. Every
// block below that does not set it is deliberately a tab that wrote nothing
// new - the merge must then leave the disk alone.
var COMPLETIONS_TOUCHED = new Set();
var SYNCED = [];
function queueSync(name) { SYNCED.push(name); }

// A tab is a page load: its own list AND its own touched set.
function onTab(list, touched) { COMPLETIONS = list; COMPLETIONS_TOUCHED = touched || new Set(); }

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
onTab(tabA, new Set(["local-100"])); saveCompletions(); tabA = COMPLETIONS;
check(titles(onDisk()).indexOf("Core Crusher") > -1, "tab A's workout reaches the disk");

// tab B, still holding its OWN pre-A snapshot, logs a different one
tabB.push(row("local-200", "Lower Body Blast"));
var touchedB = new Set(["local-200"]);
onTab(tabB, touchedB); saveCompletions(); tabB = COMPLETIONS;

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
onTab(tabA, new Set(["local-100"])); saveCompletions(); tabA = COMPLETIONS;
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

// ---------------- only what this tab wrote (2026-12-15) ----------------
// The v141 merge above fixed rows going MISSING. It left a second bug behind
// that none of the checks above can see, because every one of them has memory
// and disk agreeing about the rows they share: a tab cannot tell a row it
// WROTE from one it merely LOADED at boot, and the merge laid its whole list
// over the disk either way. So a tab holding a stale copy of a row quietly
// reverted whatever another tab had done to it, and queueSync carried that
// revert to every device.
//
// On completions the only edit to an existing row is the RPE slider on the
// finish screen - reachable only straight after finishing - so it needs a
// second tab opened in the window between finishing and dragging the slider.
// Narrow. It is in here because "narrow" is not "cannot happen", and because
// the next edit path added to a completion widens it with no warning.

function rpeRow(id, rpe) { return { id: id, title: "Full Body Burn", rpe: rpe }; }

STORE[KEY] = JSON.stringify([rpeRow("c1", 5)]);
var finishTab = JSON.parse(STORE[KEY]);     // the tab that logged it
var otherTab = JSON.parse(STORE[KEY]);      // a tab opened just after

// The slider: "that was a 9, not a 5."
finishTab.find(function (r) { return r.id === "c1"; }).rpe = 9;
onTab(finishTab, new Set(["c1"]));
saveCompletions();
finishTab = COMPLETIONS;
check(onDisk()[0].rpe === 9, "the RPE correction reaches the disk");

// The other tab logs a cardio session. It never opened that workout.
otherTab.push(row("c2", "Run"));
onTab(otherTab, new Set(["c2"]));
saveCompletions();
check(onDisk().find(function (r) { return r.id === "c1"; }).rpe === 9,
  "a tab logging something ELSE does not put the default RPE back over the "
  + "member's correction - it never opened that workout, so its boot copy is "
  + "not an opinion about it");
check(!!onDisk().find(function (r) { return r.id === "c2"; }),
  "while the row it DID write still lands");

// Not "the disk always wins": a tab that genuinely edits a row still writes.
onTab(onDisk(), new Set(["c1"]));
COMPLETIONS.find(function (r) { return r.id === "c1"; }).rpe = 2;
saveCompletions();
check(onDisk().find(function (r) { return r.id === "c1"; }).rpe === 2,
  "a deliberate rewrite still goes through, downwards as well as up");

// A delete must not hand this tab authority over everything else it holds.
// saveCompletions(removedIds) is called with a list of rows the tab has been
// sitting on since boot; gating is what stops that one call reverting them.
STORE[KEY] = JSON.stringify([rpeRow("d1", 9), row("d2", "remove me"), rpeRow("d3", 9)]);
onTab([rpeRow("d1", 5), rpeRow("d3", 5)], new Set());    // stale copies, none written
saveCompletions(["d2"]);
var afterDelete = onDisk();
check(!afterDelete.find(function (r) { return r.id === "d2"; }),
  "the named row is still removed");
check(afterDelete.find(function (r) { return r.id === "d1"; }).rpe === 9
   && afterDelete.find(function (r) { return r.id === "d3"; }).rpe === 9,
  "and a delete does NOT quietly revert the other rows the tab was holding");

// ---------------- source pins ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
// One function's body out of the stripped source, so a pin cannot be satisfied
// by the symbol appearing somewhere else entirely in the file.
function sliceOf(src, header) {
  var at = src.indexOf(header);
  if (at < 0) throw new Error(header + " is gone from app.js");
  // Match the parameter list before looking for the body: logCardioActivity's
  // parameters are destructured, so the first { after the name is theirs.
  var depth = 0, i = src.indexOf("(", at);
  for (; i < src.length; i++) {
    if (src[i] === "(") depth++;
    else if (src[i] === ")") { depth--; if (depth === 0) break; }
  }
  return braceMatch(src, i + 1);
}
check(/COMPLETIONS = mergeWithStoredRows\(/.test(CODE),
  "saveCompletions() assigns the merged list back to COMPLETIONS");
check(/saveCompletions\(\[item\.completedId\]\)/.test(CODE),
  "and the one local delete names the id it removed - without that argument "
  + "the merge reads the row back off the disk and hands it straight back");

// Lifting saveCompletions() only means something while the callers are the
// ones recording the touch. A mirror of them written here would pass with the
// real ones gutted, which is exactly how the habit-check and check-in blocks
// went quietly vacuous.
check(/COMPLETIONS_TOUCHED/.test(sliceOf(CODE, "function saveCompletions")),
  "saveCompletions() hands the touched set to the merge");
var logSrc = sliceOf(CODE, "function logCompletion");
check(/COMPLETIONS_TOUCHED\.add\(/.test(logSrc),
  "logCompletion() records the completion it just made");
check(logSrc.indexOf("COMPLETIONS_TOUCHED.add(") < logSrc.indexOf("saveCompletions()"),
  "and does it BEFORE saving, or the merge runs without knowing");
var cardioSrc = sliceOf(CODE, "function logCardioActivity");
check(/COMPLETIONS_TOUCHED\.add\(/.test(cardioSrc)
   && cardioSrc.indexOf("COMPLETIONS_TOUCHED.add(") < cardioSrc.indexOf("saveCompletions()"),
  "logCardioActivity() records its row before saving too - it is the second "
  + "way a completion gets made and nothing else would notice if it stopped");
check(/COMPLETIONS_TOUCHED\.add\(currentCompletionEntry\.id\)/.test(CODE),
  "and the RPE slider - the one thing that edits an EXISTING completion - "
  + "records it too, rather than relying on the entry having been made in "
  + "this same page load");
check(!/COMPLETIONS_TOUCHED\.add/.test(sliceOf(CODE, "function removeScheduledItem")),
  "while the delete path records nothing - a save that removes one row must "
  + "not hand this tab authority over every other row it is holding");
check(/const COMPLETIONS_TOUCHED = new Set\(\);/.test(CODE),
  "and the set starts empty on every page load, never read back from storage");

print("");
print(pass + " passed   " + fail + " failed");
