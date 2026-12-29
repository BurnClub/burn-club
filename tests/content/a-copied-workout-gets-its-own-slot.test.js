// Copying a structured workout to another folder or programme must give the
// copy its OWN session, and must not break the Home/Gym pair while doing it.
//
// Chris copied a week of 30 Minute Burn into a test programme on 2026-12-28 and
// every single workout came back:
//
//   Saved here, but NOT sent to members.
//   duplicate key value violates unique constraint "workouts_slot_id_variant_key"
//
// Copy to gave each copy a fresh id and left slotId and variant untouched, so
// the new workout published as a different row claiming a session the original
// already owned. `unique (slot_id, variant)` refused it, correctly. Sixteen
// workouts' worth of copying produced nothing on the server.
//
// It cost nothing for as long as copies only lived in one browser - the
// constraint is on the server, and admin only started writing there on 12-25.
//
// The subtle half is the PAIR. A structured session is a Home workout and a Gym
// workout sharing one slotId; that shared id is the entire reason they are a
// pair. Stamping each copy with its own new slot would publish without error
// and quietly split every session in two - a worse bug than the one being
// fixed, and a silent one.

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
var pendingBulkAction = "copy";
function targetIsDate() { return false; }
var document = { getElementById: function (id) {
  return { value: id === "target-folder-modal-select" ? "test-week-1" : "" };
} };
var SYNCED = [];
function syncCircuitToMemberApp(c) { SYNCED.push(c); }
function closeTargetFolderModal() {}
function renderScopeDetail() {}
function renderFolderGrid() {}
function renderPrograms() {}
function renderLibrary() {}

// applyTarget also retags a workout for its destination programme now
// (2026-12-28), so it reads the programme behind the target folder and this
// world needs one. The categories are incidental to what THIS test checks -
// a-copied-workout-is-visible-where-it-lands.test.js is the one that asserts
// them. Without these the lifted function throws, and the runner's THREW guard
// is the only reason that surfaced instead of reporting "all passing".
var PROGRAMS = [
  { id: "thirty-minute-burn",  scheduleType: "structured" },
  { id: "test-week-burn-club", scheduleType: "rolling" },
];
var FOLDERS = [
  { id: "tmb-week-1",     program: "thirty-minute-burn" },
  { id: "working-folder", program: "test-week-burn-club" },
  { id: "test-week-1",    program: "test-week-burn-club" },
];
function programById(id) { return PROGRAMS.filter(function (p) { return p.id === id; })[0]; }
function folderById(id) { return FOLDERS.filter(function (f) { return f.id === id; })[0]; }
function circuitProgramId(circuit) {
  if (circuit.programId) return circuit.programId;
  var folder = folderById(circuit.folderId);
  return folder ? folder.program : null;
}

// One session: Home and Gym sharing a slot. Plus a rolling workout, which has
// no slot at all and must come through untouched.
var CIRCUITS = [
  { id: "tmb-w1-lower-home", slotId: "tmb-w1-lower", variant: "home", title: "Week 1 Lower Body Burn", folderId: "tmb-week-1" },
  { id: "tmb-w1-lower-gym",  slotId: "tmb-w1-lower", variant: "gym",  title: "Week 1 Lower Body Burn", folderId: "tmb-week-1" },
  { id: "rolling-one",       title: "A rolling workout", folderId: "working-folder" },
];
var ORIGINALS = CIRCUITS.length;
var selectedCircuitIds = new Set(["tmb-w1-lower-home", "tmb-w1-lower-gym", "rolling-one"]);

eval(lift("confirmTargetFolderModal"));
confirmTargetFolderModal();

var copies = CIRCUITS.filter(function (c) { return c.id.indexOf("-copy-") >= 0; });
check(copies.length === 3, "every selected workout is copied (" + copies.length + " of 3)");
check(CIRCUITS.length === ORIGINALS + 3, "and the originals are still there");

var home = copies.filter(function (c) { return c.variant === "home"; })[0];
var gym  = copies.filter(function (c) { return c.variant === "gym"; })[0];
var roll = copies.filter(function (c) { return !c.slotId; })[0];

check(!!home && home.slotId !== "tmb-w1-lower",
      "the copy does NOT keep the source's slot - that is what the database refused");
check(!!gym && gym.slotId !== "tmb-w1-lower", "neither variant keeps it");

// The pair. This is the one that would fail silently.
check(!!home && !!gym && home.slotId === gym.slotId,
      "Home and Gym copies SHARE one new slot, so the session stays a pair");
check(!!home && !!gym && home.variant !== gym.variant,
      "and they are still different variants, so the pair is legal");

check(!!roll, "a rolling workout is copied too");
check(!!roll && roll.slotId === undefined,
      "and it is given no slot, because availability is a date and there is nothing to collide with");

var ids = {};
var dupeId = false;
CIRCUITS.forEach(function (c) { if (ids[c.id]) dupeId = true; ids[c.id] = 1; });
check(!dupeId, "every workout still has a unique id");

// The pair (slot_id, variant) must be unique across EVERYTHING, which is the
// constraint the server actually enforces.
var seen = {}, clash = [];
CIRCUITS.forEach(function (c) {
  if (!c.slotId) return;
  var k = c.slotId + "|" + c.variant;
  if (seen[k]) clash.push(k);
  seen[k] = 1;
});
check(clash.length === 0,
      "no two workouts claim the same (slot_id, variant)" +
      (clash.length ? " — clashes: " + clash.join(", ") : ""));

check(SYNCED.length === 3, "all three copies are sent to the publish path");
check(copies.every(function (c) { return c.folderId === "test-week-1"; }),
      "and every copy landed in the target folder");

print("  " + pass + " passed, " + fail + " failed");
