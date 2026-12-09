// A member could swap one movement of a superset or AMRAP for an exercise
// ALREADY in that block, and the two rows then shared one weight slot: the
// last number typed overwrote the first, and the heavier lift was thrown away.
//
// CONFIRMED THROUGH TO THE DATABASE on 2026-12-09 (tester T-107), as Jordan
// Tester on his real programme. QUADS/GLUTES block 1 is a 4-round superset of
// two weighted, cue-less movements. Swapped row 2 to row 1's exercise, logged
// 45 and 30, agreed with the pre-fill for rounds 2-4 — the designed usage —
// and finished. The server kept FIVE `lifts` rows for NINE sets of work, four
// of them at 30. The 45 lb movement appeared nowhere: not in `lifts`, not in
// the completion's `weights`, not in the personal-best history. Kelly would
// open that session and see half of it at the lighter weight with nothing
// marking it incomplete.
//
// THE CAUSE. Two rows of a block that share a name AND a cue share a slot:
//   superset  restLogSlotsFor()  `blockIndex|name|Set n`   (app.js ~7284)
//   amrap     weightSlotFor()    `index|name|amrap-n`      (app.js ~8271)
// Neither carries the row's position. Measured on that block with the guard
// below switched off, both rows resolved to the identical key
// `1|Dual DB Top Loaded Squat|Set 1`. topWeightsFrom() then takes the heaviest
// of what SURVIVED, which is why the real heaviest lift is the one lost.
//
// The cue is what normally keeps two copies of a lift apart — `Set 1 · left`
// against `Set 1 · right` — and a swap cannot set a cue.
//
// AND THE PICKER STEERED MEMBERS INTO IT. exerciseSubstitutes() ranks on
// shared muscle groups, which is exactly why two movements get supersetted
// together, so for 77 of the 199 superset/AMRAP blocks in the library the
// picker offered the OTHER row of the block by name, no searching, both
// directions. Verified independently of the tester, over the content loaded on
// a signed-in page.
//
// THE FIX CHRIS CHOSE (2026-12-09), of two on the table: stop the duplicate
// happening, rather than give every box its own slot. The key format is
// untouched — it round-trips through `lifts.set_label` and segment 1 is read
// as the exercise name by both topWeightsFrom() and sync.js liftsToRows(), and
// that format has already caused one row-duplication bug (see the T-23 comment
// in sync.js). So nothing stored changes and there is nothing to migrate.
//
// WHAT THAT LEAVES OPEN, deliberately and on the record: if a coach ever
// programs two identical weighted cue-less rows into one block from Admin, the
// data loss is still there and nothing here catches it. No content does today
// — all 170 circuits checked, zero collisions — and the picker was the only
// route a member could reach. The second fix stays available.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces from " + from);
}
function liftMethod(sig) {
  var at = APP.indexOf("\n  " + sig + " {");
  if (at < 0) throw new Error(sig + " is gone from the player");
  var src = braceMatch(APP, at + 1);
  return "function " + src.slice(src.indexOf("("));
}
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at + 1);
}

// The real ones: the guard is only as good as the swap it is predicting.
eval(liftFunction("applyExerciseSwaps"));
eval(liftFunction("exerciseTracksWeight"));

// Two that take a weight, one that does not — enough for every case below.
var EXERCISE_LIBRARY = [
  { name: "Goblet Squat", trackWeight: true },
  { name: "Dual DB Top Loaded Squat", trackWeight: true },
  { name: "Lat Pulldown", trackWeight: true },
  { name: "Push-Ups", trackWeight: false },
];

function makePlayer(blocks) {
  var P = { sourceCircuit: { id: "t", title: "T", blocks: blocks }, swaps: {} };
  eval("P.swapWouldCollide = " + liftMethod("swapWouldCollide(fromName, toName)"));
  eval("P.originalNameFor = " + liftMethod("originalNameFor(name)"));
  eval("P.restLogSlotsFor = " + liftMethod("restLogSlotsFor(phase, ref)"));
  eval("P.setLogSlot = " + liftMethod("setLogSlot(phase, setIndex)"));
  eval("P.weightSlotFor = " + liftMethod("weightSlotFor(name)"));
  return P;
}
function superset(rows, type) {
  return { type: type || "superset", rounds: 4, exercises: rows };
}

// ---------------- the cause is still the cause ----------------
// If these keys ever start carrying the row, the guard below is belt on top of
// braces and somebody should be told rather than left guessing.

var keyP = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                 { name: "Goblet Squat", reps: 10 }])]);
var phase = { kind: "superset", blockIndex: 1, rounds: 4,
              exercises: [{ name: "Goblet Squat", reps: 10 }, { name: "Goblet Squat", reps: 10 }] };
var keys = keyP.restLogSlotsFor(phase, 1).map(function (s) { return s.key; });
check(keys.length === 2, "a two-row superset renders two weight slots");
check(keys[0] === keys[1],
  "and two rows of the SAME name with no cue still produce the identical key "
  + "— the collision this guard exists to prevent is real and unfixed at the "
  + "key level, which is the trade Chris chose");

var cued = { kind: "superset", blockIndex: 1, rounds: 4,
             exercises: [{ name: "Goblet Squat", cue: "left", reps: 10 },
                         { name: "Goblet Squat", cue: "right", reps: 10 }] };
var cuedKeys = keyP.restLogSlotsFor(cued, 1).map(function (s) { return s.key; });
check(cuedKeys[0] !== cuedKeys[1],
  "a CUE is what keeps two copies of a lift apart, and a swap cannot set one");

// ---------------- the guard: same block ----------------

var same = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                 { name: "Dual DB Top Loaded Squat", reps: 10 }])]);
check(same.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === true,
  "swapping one row of a superset to the OTHER row's exercise is refused — "
  + "this is the bug, and the whole file exists for this line");
check(same.swapWouldCollide("Goblet Squat", "Lat Pulldown") === false,
  "while a substitute that is not in the block is allowed through, which is "
  + "every other exercise in the library");

var amrap = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                  { name: "Dual DB Top Loaded Squat", reps: 10 }], "amrap")]);
check(amrap.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === true,
  "the same on an AMRAP, whose rows carry the same kind of box");

// ---------------- the guard: a block the member is not looking at ----------------
// A swap applies to the WHOLE workout, so this cannot be answered from the
// block on screen. No content in the library has this shape today, so without
// this case the whole-circuit scan would be untested.

var cross = makePlayer([
  { type: "straight", exercise: { name: "Goblet Squat" }, sets: [{ num: 1, reps: 10 }] },
  superset([{ name: "Goblet Squat", reps: 10 }, { name: "Dual DB Top Loaded Squat", reps: 10 }]),
]);
check(cross.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === true,
  "a swap made on block 0 is refused because it would collide BLOCK 1 — the "
  + "member is not even on that screen, and applyExerciseSwaps() renames "
  + "every copy in the workout");
check(cross.swapWouldCollide("Goblet Squat", "Lat Pulldown") === false,
  "and the same swap to an exercise in neither block is still fine");

// ---------------- what must NOT be refused ----------------

var cuedBlock = makePlayer([superset([{ name: "Goblet Squat", cue: "left", reps: 10 },
                                      { name: "Dual DB Top Loaded Squat", cue: "right", reps: 10 }])]);
check(cuedBlock.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === false,
  "two rows that differ by CUE are separate slots already, so Kelly's "
  + "left/right pairs must stay swappable");

var holdBlock = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                      { name: "Dual DB Top Loaded Squat", hold: 20 }])]);
check(holdBlock.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === false,
  "a HOLD row is never asked for a weight, so it has no box to collide with");

var dropBlock = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                      { name: "Dual DB Top Loaded Squat", drop: true, reps: 8 }])]);
check(dropBlock.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === false,
  "and nor does a DROP segment");

var bwBlock = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                    { name: "Push-Ups", reps: 10 }])]);
check(bwBlock.swapWouldCollide("Goblet Squat", "Push-Ups") === false,
  "and nor does a bodyweight movement — swapping onto one cannot lose a "
  + "number nobody was asked for");

var setsOnly = makePlayer([
  { type: "straight", exercise: { name: "Goblet Squat" }, sets: [{ num: 1, reps: 10 }] },
  { type: "straight", exercise: { name: "Dual DB Top Loaded Squat" }, sets: [{ num: 1, reps: 10 }] },
]);
check(setsOnly.swapWouldCollide("Goblet Squat", "Dual DB Top Loaded Squat") === false,
  "two straight-sets blocks of the same lift do not collide: one exercise per "
  + "phase, so there are never two boxes open at once");

// ---------------- the undo must never be refused ----------------
// The coach's own exercise is pinned to the top of the picker and IS the undo.
// Refusing it would trap a member in a swap.

var undo = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                 { name: "Dual DB Top Loaded Squat", reps: 10 }])]);
undo.swaps = { "Goblet Squat": "Lat Pulldown" };
check(undo.swapWouldCollide("Lat Pulldown", "Goblet Squat") === false,
  "going back to the coach's pick is never refused — it removes the swap "
  + "rather than adding one, and the block it returns to is the block as "
  + "programmed");

// A swap already in place must not make itself look like a collision.
var standing = makePlayer([superset([{ name: "Goblet Squat", reps: 10 },
                                     { name: "Dual DB Top Loaded Squat", reps: 10 }])]);
standing.swaps = { "Goblet Squat": "Lat Pulldown" };
check(standing.swapWouldCollide("Lat Pulldown", "Push-Ups") === false,
  "and swapping a substitute for a different substitute is judged on the "
  + "circuit that swap WOULD produce, not the one standing");
check(standing.swapWouldCollide("Lat Pulldown", "Dual DB Top Loaded Squat") === true,
  "while a second swap that would collide is still caught — the map is "
  + "re-keyed on the coach's name, so chains cannot hide one");

// ---------------- the wiring that cannot be lifted ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

var picker = CODE.slice(CODE.indexOf("function renderSwapPickerList("));
picker = picker.slice(0, picker.indexOf("\n}"));
check(/const clash = Player\.swapWouldCollide\(swapPickerFor, e\.name\);/.test(picker),
  "the picker asks the guard about every row it draws");
check(/clash \? " is-unavailable" : ""/.test(picker),
  "and marks a refused row, so it is dimmed rather than silently dropped");
check(/clash \? " disabled" : ` data-swap-to=/.test(picker),
  "a refused row carries NO data-swap-to — the delegated handler matches on "
  + "that attribute, so leaving it off is the whole of what makes the row "
  + "inert. Keep the two together.");
check(/"Already in this block"/.test(picker),
  "and it says why, in the slot that otherwise lists muscles and equipment");

var handler = CODE.slice(CODE.indexOf('on("swap-picker-list", "click"'));
handler = handler.slice(0, 400);
check(/closest\("\[data-swap-to\]"\)/.test(handler),
  "the click handler still matches on [data-swap-to] — if it ever matches on "
  + "`.swap-row` instead, every refused row becomes tappable again and this "
  + "whole fix is off");

// The undo row is rendered separately and deliberately has no guard on it.
check(/data-swap-to="\$\{esc\(original\)\}"/.test(CODE),
  "the undo row keeps its data-swap-to unconditionally");

print("");
print(pass + " passed   " + fail + " failed");
