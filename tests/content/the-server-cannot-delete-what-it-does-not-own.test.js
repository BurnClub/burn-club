// Folding published workouts into the bundled list. This is the ONLY place in
// the whole content pipeline that can take a workout away from a member, so
// the checks here are mostly about what it must NOT touch.
//
// Everything before this step was additive: seed the database, store a
// subtitle, add columns. This one deletes. It is safe only because
// pullPublishedWorkouts refuses to cache an empty or failed answer, so getting
// here at all means the server really did send a list - and even then it may
// only remove a workout that is on the SAME program and could have been
// published in the first place.
//
// Extracts the REAL applyPublishedCircuits out of data.js.

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/data.js");
function grabFn(sig) {
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + sig + " in data.js"); quit(1); }
  var i = SRC.indexOf("{", start), depth = 0, end = -1;
  for (var j = i; j < SRC.length; j++) {
    if (SRC[j] === "{") depth++;
    else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return SRC.slice(start, end);
}
var mColors = SRC.match(/^const PUBLISHED_CARD_COLORS = .*?;$/m);
if (!mColors) { print("  FAIL  could not find PUBLISHED_CARD_COLORS"); quit(1); }
eval(mColors[0].replace("const", "var"));
eval(grabFn("function colorForCircuitId("));
eval(grabFn("function applyPublishedCircuits("));

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

function bundle() {
  return [
    { id: "w1", programId: "burn-club", always: true, title: "Ab Burn",
      meta: "10 min \u00b7 Abs", color: "yellow", blocks: [] },
    { id: "gone", programId: "burn-club", availableFrom: "2026-12-01", title: "Deleted Later",
      meta: "20 min \u00b7 Legs", color: "blue", blocks: [] },
    { id: "draft", programId: "burn-club", title: "A Draft", meta: "x", color: "blue", blocks: [] },
    { id: "other", programId: "fit-functional", always: true, title: "Other Program",
      meta: "15 min \u00b7 Core", color: "deepblue", blocks: [] },
  ];
}
function ids(list) { return list.map(function (c) { return c.id; }).sort().join(","); }

// ---- nothing to say changes nothing --------------------------------------
var L = bundle();
check(applyPublishedCircuits(L, null).applied === false, "a null payload does nothing");
check(ids(L) === "draft,gone,other,w1", "and leaves every bundled workout alone");

L = bundle();
applyPublishedCircuits(L, { programId: "burn-club", circuits: [] });
check(ids(L) === "draft,gone,other,w1", "an EMPTY circuit list changes nothing");

L = bundle();
applyPublishedCircuits(L, { circuits: [{ id: "w1", title: "x" }] });
check(ids(L) === "draft,gone,other,w1", "a payload with no programId is refused outright");

// ---- a workout the member already has keeps how it looks -----------------
L = bundle();
var r = applyPublishedCircuits(L, { programId: "burn-club", circuits: [
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn (edited)", meta: null, blocks: [{ type: "amrap" }] },
  { id: "gone", programId: "burn-club", availableFrom: "2026-12-01", title: "Deleted Later", meta: "20 min \u00b7 Legs", blocks: [] },
] });
var w1 = L.filter(function (c) { return c.id === "w1"; })[0];
check(w1.title === "Ab Burn (edited)", "the server's edit comes through");
check(w1.color === "yellow", "but the card keeps the colour it already had");
check(w1.meta === "10 min \u00b7 Abs", "and keeps its subtitle when the server has none");
check(r.updated === 2 && r.removed === 0, "nothing was removed, since the server sent both");

// ---- THE DELETE, and everything it must not touch ------------------------
L = bundle();
r = applyPublishedCircuits(L, { programId: "burn-club", circuits: [
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn", meta: "m", blocks: [] },
] });
check(L.filter(function (c) { return c.id === "gone"; }).length === 0,
      "a published workout the server no longer has IS removed");
check(r.removed === 1, "and the report says so");
check(L.filter(function (c) { return c.id === "other"; }).length === 1,
      "a workout on ANOTHER program is untouched");
check(L.filter(function (c) { return c.id === "draft"; }).length === 1,
      "a bundled DRAFT is untouched - it was never the server's to publish");

// ---- a workout only the server has ---------------------------------------
L = bundle();
r = applyPublishedCircuits(L, { programId: "burn-club", circuits: [
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn", meta: "m", blocks: [] },
  { id: "gone", programId: "burn-club", availableFrom: "2026-12-01", title: "D", meta: "m", blocks: [] },
  { id: "brand-new", programId: "burn-club", always: true, title: "New One", meta: "5 min \u00b7 Core", blocks: [] },
] });
check(r.added === 1, "a workout only the server has is added");
var fresh = L.filter(function (c) { return c.id === "brand-new"; })[0];
check(PUBLISHED_CARD_COLORS.indexOf(fresh.color) >= 0, "and gets a real colour, not undefined");
check(colorForCircuitId("brand-new") === colorForCircuitId("brand-new"),
      "the derived colour is stable, so a card does not change colour between loads");

// ---- a junk entry inside an otherwise good payload -----------------------
L = bundle();
r = applyPublishedCircuits(L, { programId: "burn-club", circuits: [
  null, { title: "no id at all" },
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn", meta: "m", blocks: [] },
] });
check(r.applied === true && r.updated === 1, "entries with no id are skipped rather than throwing");
check(L.filter(function (c) { return c.id === "other"; }).length === 1, "and the rest of the list survives");

// ---- "I could not read it" is not "it is gone" ---------------------------
// A workout the server HAS but the device could not build - half-written, or
// naming an exercise the library did not return - arrives as a skipped id
// rather than silence. Without this it looks identical to a deleted workout
// and the member loses the copy they already had, over a server-side problem
// they can do nothing about.
L = bundle();
r = applyPublishedCircuits(L, { programId: "burn-club", skippedIds: ["gone"], circuits: [
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn", meta: "m", blocks: [] },
] });
check(L.filter(function (c) { return c.id === "gone"; }).length === 1,
      "a SKIPPED workout keeps its bundled copy instead of being deleted");
check(r.removed === 0, "and is not counted as a removal");

// Belt and braces: a skipped id the bundle does not have changes nothing.
L = bundle();
r = applyPublishedCircuits(L, { programId: "burn-club", skippedIds: ["never-heard-of-it"], circuits: [
  { id: "w1", programId: "burn-club", always: true, title: "Ab Burn", meta: "m", blocks: [] },
] });
check(r.removed === 1, "a skipped id for a workout nobody has does not protect anything else");

print("  " + pass + " passed, " + fail + " failed");
