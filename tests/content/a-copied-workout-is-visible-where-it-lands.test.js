// A workout copied or moved into a programme must be VISIBLE in that programme.
//
// Chris copied a week of 30 Minute Burn into a rolling test programme on
// 2026-12-28, and the copies published perfectly: right program_id, right
// blocks, right dates, no errors, no skips. The member app pulled all three
// onto his phone and showed none of them.
//
// category is why. It is not decoration - it is what the home feed filters on.
// app.js:11254 picks a rolling week's workouts with
//
//   !isEvergreen(c) && c.category !== "structured"
//
// so "structured" means "deliberately not in a rolling feed". That tag is how a
// structured programme's content stays out of a feed it was never written for,
// and it is doing its job correctly here - it was simply still attached to a
// workout that had moved somewhere the tag was wrong.
//
// Copy to changed the folder and left the tag, and NOTHING failed. The whole
// chain reported success: admin said saved, the server accepted the rows, the
// diagnostics panel said "3 for test-week-burn-club". Only the screen disagreed.
//
// Two devices made it worse. Admin writes burnClubLiveCircuits into the same
// browser's localStorage, so on Chris's desktop the member app read the copies
// through that bridge and showed them. The phone, with no bridge and only the
// server, was the one telling the truth.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/app.js");
function lift(name) {
  var start = SRC.indexOf("function " + name + "(");
  if (start < 0) { print("  FAIL  could not find " + name); quit(1); }
  var depth = 0, end = -1;
  for (var i = SRC.indexOf("{", start); i < SRC.length; i++) {
    if (SRC[i] === "{") depth++;
    else if (SRC[i] === "}") { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  return SRC.slice(start, end);
}

// ---- the smallest world the function touches --------------------------------
var PROGRAMS = [
  { id: "thirty-minute-burn", name: "30 Minute Burn", scheduleType: "structured" },
  { id: "test-week-burn-club", name: "Test Week Burn Club", scheduleType: "rolling" },
];
var FOLDERS = [
  { id: "tmb-week-1",  program: "thirty-minute-burn" },
  { id: "test-week-1", program: "test-week-burn-club" },
];
function programById(id) { return PROGRAMS.filter(function (p) { return p.id === id; })[0]; }
function folderById(id) { return FOLDERS.filter(function (f) { return f.id === id; })[0]; }
function circuitProgramId(circuit) {
  if (circuit.programId) return circuit.programId;
  var folder = folderById(circuit.folderId);
  return folder ? folder.program : null;
}

var pendingBulkAction = "copy";
var TARGET = "test-week-1";
function targetIsDate() { return false; }
var document = { getElementById: function (id) {
  return { value: id === "target-folder-modal-select" ? TARGET : "" };
} };
var SYNCED = [];
function syncCircuitToMemberApp(c) { SYNCED.push(c); }
function closeTargetFolderModal() {}
function renderScopeDetail() {}
function renderFolderGrid() {}
function renderPrograms() {}
function renderLibrary() {}

// Structured workouts carry NO explicit programId - they derive it from their
// folder (verified against admin/data.js: all 176 structured circuits). That is
// why program_id came out right while category did not.
var CIRCUITS = [
  { id: "tmb-w1-lower-home", slotId: "tmb-w1-lower", variant: "home", title: "Lower Body Burn", folderId: "tmb-week-1", category: "structured" },
  { id: "tmb-w1-upper-home", slotId: "tmb-w1-upper", variant: "home", title: "Upper Body Burn", folderId: "tmb-week-1", category: "structured" },
  { id: "tmb-stretch",       title: "Full Body Stretch", folderId: "tmb-week-1", category: "stretch", always: true },
];
var selectedCircuitIds = new Set(["tmb-w1-lower-home", "tmb-w1-upper-home", "tmb-stretch"]);

eval(lift("confirmTargetFolderModal"));
confirmTargetFolderModal();

var copies = CIRCUITS.filter(function (c) { return c.id.indexOf("-copy-") >= 0; });
check(copies.length === 3, "every selected workout is copied (" + copies.length + " of 3)");

// ---- the member app's own rule, copied from app.js:11253-11254 ---------------
var STRETCH_CORE_CATEGORIES = ["stretch", "core-burn"];
function isEvergreen(c) { return STRETCH_CORE_CATEGORIES.indexOf(c.category) >= 0; }
function showsInRollingWeek(c) { return !isEvergreen(c) && c.category !== "structured"; }

var workouts = copies.filter(function (c) { return !isEvergreen(c); });
check(workouts.length === 2, "two of the copies are ordinary workouts");

// THE BUG. Before the fix every one of these arrived tagged "structured".
workouts.forEach(function (c) {
  check(c.category === "circuit",
        c.title + " is tagged for a rolling programme, not its old structured one");
  check(showsInRollingWeek(c),
        c.title + " passes the home feed's own filter, so a member can see it");
});

// Evergreen content is evergreen anywhere, and shows via isEvergreen rather
// than the week filter - retagging it would hide it from the Stretch & Core shelf.
var ever = copies.filter(isEvergreen)[0];
check(!!ever && ever.category === "stretch",
      "a stretch workout keeps its own tag instead of being flattened to circuit");

// ---- and the same rule in reverse -------------------------------------------
// Copying INTO a structured programme must tag for structured, or the workout
// would appear in a rolling feed it does not belong to.
CIRCUITS = [
  { id: "rolling-one", title: "A rolling workout", folderId: "test-week-1", category: "circuit" },
];
selectedCircuitIds = new Set(["rolling-one"]);
TARGET = "tmb-week-1";
confirmTargetFolderModal();
var back = CIRCUITS.filter(function (c) { return c.id.indexOf("-copy-") >= 0; })[0];
check(!!back && back.category === "structured",
      "copied the other way it becomes structured, so it stays out of rolling feeds");

print("");
print(pass + " passed, " + fail + " failed");
if (fail) quit(1);
