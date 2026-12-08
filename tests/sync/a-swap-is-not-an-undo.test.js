// Swapping an exercise part-way through a straight-sets block wiped the sets
// the member had already ticked — off the screen AND out of the saved record,
// with no undo and nothing said.
//
// CONFIRMED ON SHIPPED v135, pre-existing, and NOT from the preview fix of
// 2026-12-06. Measured in the browser on the local no-store server, driving
// the real controls on the demo block-straight-sets circuit:
//
//     tick set 1, tick set 2        setsChecked [t,t,f,f]  record [t,t,f,f]
//     swap -> Eccentric Push Up     setsChecked [f,f,f,f]  record [f,f,f,f]
//
// A member who notices redoes two sets. One who does not stops two sets short
// of the workout and never learns why.
//
// THE CAUSE. swapExercise() rebuilds the queue and calls renderPhase(), whose
// `sets` branch does `this.setsChecked = phase.sets.map(() => false)` and
// `this.tickOrder = []` unconditionally — it has to, it is the same code that
// opens a fresh phase. renderPhase() then ends with persist(), which is what
// carried the wipe into the record. resume() has always re-applied the ticks
// after its own renderPhase(); swapExercise() never did.
//
// WHY THE SAVED ARRAY STILL FITS. applyExerciseSwaps() rewrites `name` and
// nothing else, so the rebuilt queue has the same blocks, sets, rounds and
// kinds. The ticks line up set for set. That invariant is pinned below: if it
// ever stops holding, this fix is restoring an array to a phase that has
// changed under it.
//
// WHAT IT TOOK WITH IT (tester T-104). exit() keeps a half-done session by
// asking what the member RECORDED, not where the queue got to — and on a
// BODYWEIGHT first block the ticks are the only evidence there is, since
// nothing was weighed. Fit & Functional Week 1 Chest & Tris (Home) opens on
// Push-Ups. Measured both ways on that workout: with the wipe, one tap of the
// X binned the session; with the ticks carried, the record survives.
//
// FOUND WHILE FIXING IT, AND FIXED HERE TOO. Back is shown on a sets phase
// BECAUSE there is a tick to undo (canGoBack -> setsBackTarget), but nothing
// re-rendered the button when a tick was made. back() has always re-rendered
// it after changing tickOrder; toggleSetChecked() never did. On a block that
// is not the first, `index > 0` had already shown Back on arrival and hid
// this completely. On a workout whose FIRST block is straight sets — Week 1
// Shoulders & Abs (Home) opens on Push Press — a mis-tapped set could not be
// taken back at all. Measured: canGoBack() true, button display "none".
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

// The real one, so the shape invariant this fix rests on is the shipped one.
eval(liftFunction("applyExerciseSwaps"));

var NEW_CONTROL_DEAD_MS = 400;

// ---------------- a player with a real sets phase under it ----------------

var SCREEN = {};
var document = {
  getElementById: function (id) {
    return (SCREEN[id] = SCREEN[id] || { style: {}, textContent: "", classList: {
      add: function () {}, remove: function () {}, contains: function () { return false; },
    } });
  },
};

function setsPhase(name) {
  return {
    kind: "sets", blockIndex: 0, exerciseName: name, exerciseCue: "",
    sets: [{ num: 1, reps: 10 }, { num: 2, reps: 10 }, { num: 3, reps: 10 }, { num: 4, reps: 10 }],
  };
}

function makePlayer(opts) {
  opts = opts || {};
  var kind = opts.kind || "sets";
  var P = {
    sourceCircuit: kind === "sets"
      ? { id: "test", blocks: [{ type: "straight", exercise: { name: "Barbell Bench Press" }, sets: [1, 2, 3, 4] }] }
      : { id: "test", blocks: [{ type: kind, exercises: [{ name: "DB Thruster" }], duration: 720 }] },
    swaps: {},
    index: 0,
    remaining: 0,
    setsChecked: [],
    tickOrder: [],
    setWeights: {},
    screenChangedAt: 0,
    // swapExercise() also carries a live CLOCK across the re-render now
    // (2026-12-07, tester T-103). Nothing in this file has one: a sets phase
    // has no duration, and the amrap case below is never started. So the real
    // liveClockSnapshot() is lifted rather than stubbed — it should return
    // null throughout, and a check below says so.
    intervalId: null,
    paused: false,
    deadlineAt: null,
    stored: null,
    renders: 0,
    rowRenders: 0,
    popups: 0,
    phases: [kind === "sets" ? setsPhase("Barbell Bench Press")
                             : { kind: kind, blockIndex: 0, exercises: [{ name: "DB Thruster" }], duration: 720 }],
    currentPhase: function () { return this.phases[this.index]; },
    // Only the two fields this bug lives in. The real persist() writes
    // nineteen, all from the same object, so a wipe that reaches `stored`
    // here reached localStorage there.
    persist: function () {
      this.stored = { setsChecked: (this.setsChecked || []).slice(), tickOrder: (this.tickOrder || []).slice() };
    },
    renderSetRows: function () { this.rowRenders++; },
    showSetPopup: function () { this.popups++; },
    setLogSlot: function () { return null; },
    syncLoggedExerciseWeight: function () {},
    // renderPhase() in miniature. The whole of this bug is the two lines the
    // `sets` branch runs and the persist() on the way out; the real method
    // touches several dozen element ids. Both are pinned against the source
    // at the foot of this file, so a miniature that drifts is caught.
    renderPhase: function () {
      this.renders++;
      var phase = this.currentPhase();
      if (phase.kind === "sets") {
        this.setsChecked = phase.sets.map(function () { return false; });
        this.tickOrder = [];
        this.renderSetRows();
      }
      this.renderBackBtn();
      this.persist();
    },
  };
  eval("P.swapExercise = " + liftMethod("swapExercise(fromName, toName)"));
  eval("P.originalNameFor = " + liftMethod("originalNameFor(name)"));
  eval("P.restoreSetTicks = " + liftMethod("restoreSetTicks(saved, savedOrder)"));
  eval("P.setsBackTarget = " + liftMethod("setsBackTarget()"));
  eval("P.emomBackTarget = " + liftMethod("emomBackTarget()"));
  eval("P.canGoBack = " + liftMethod("canGoBack()"));
  eval("P.renderBackBtn = " + liftMethod("renderBackBtn()"));
  eval("P.liveClockSnapshot = " + liftMethod("liveClockSnapshot()"));
  eval("P.restoreLiveClock = " + liftMethod("restoreLiveClock(snap)"));
  eval("P.syncRemaining = " + liftMethod("syncRemaining()"));
  eval("P.tapCameFromTheLastScreen = " + liftMethod("tapCameFromTheLastScreen()"));
  eval("P.toggleSetChecked = " + liftMethod("toggleSetChecked(setIndex)"));
  SCREEN = {};
  return P;
}

// A rename cannot change the queue's shape, so the test queue is rebuilt the
// same way the real one is: same phase, new name. Pinned below against
// applyExerciseSwaps(), which is what actually guarantees it.
function buildPhaseQueue(circuit) {
  var b = circuit.blocks[0];
  if (b.type === "straight") return [setsPhase(b.exercise.name)];
  return [{ kind: b.type, blockIndex: 0, exercises: b.exercises, duration: b.duration }];
}
function backShown(P) { return SCREEN["player-back-btn"].style.display; }

// ---------------- the invariant the fix rests on ----------------

var shape = applyExerciseSwaps(
  { blocks: [{ exercise: { name: "Barbell Bench Press" }, sets: [1, 2, 3, 4], rounds: 3, type: "straight" }] },
  { "Barbell Bench Press": "Eccentric Push Up" });
check(shape.blocks[0].exercise.name === "Eccentric Push Up",
  "applyExerciseSwaps() renames the exercise");
check(shape.blocks[0].sets.length === 4 && shape.blocks[0].rounds === 3 && shape.blocks[0].type === "straight",
  "and changes NOTHING else — same sets, rounds and type, which is the only "
  + "reason a saved tick array still lines up with the rebuilt phase");

// ---------------- the bug ----------------

var P = makePlayer();
P.renderPhase();                       // arrive on the block
P.screenChangedAt = 0;
P.toggleSetChecked(0);
P.screenChangedAt = 0;
P.toggleSetChecked(1);
check(P.setsChecked.join() === "true,true,false,false",
  "two sets ticked through the real toggle");
check(P.tickOrder.join() === "0,1", "and the order they were ticked in is kept");
check(P.stored.setsChecked.join() === "true,true,false,false",
  "and written down — the record agrees with the screen before the swap");

P.swapExercise("Barbell Bench Press", "Eccentric Push Up");

check(P.currentPhase().exerciseName === "Eccentric Push Up",
  "the swap lands: the phase is now the substitute");
check(P.setsChecked.join() === "true,true,false,false",
  "the two ticked sets SURVIVE the swap — this is the bug, and the whole "
  + "file exists for this line");
check(P.tickOrder.join() === "0,1",
  "and so does the order, or Back would un-tick a set the member never touched");
check(P.stored.setsChecked.join() === "true,true,false,false",
  "and the SAVED RECORD agrees — renderPhase() persists the wipe on its way "
  + "out, so restoring only the screen would still lose the sets on reload");
check(P.stored.tickOrder.join() === "0,1", "order persisted too");
check(P.rowRenders >= 2, "the rows are re-rendered, so the ticks are on screen "
  + "and not just in the object");

// ---------------- it must not INVENT work ----------------

var fresh = makePlayer();
fresh.renderPhase();
fresh.swapExercise("Barbell Bench Press", "Eccentric Push Up");
check(fresh.setsChecked.join() === "false,false,false,false",
  "a swap on a block nothing has been done in ticks nothing");
check(fresh.tickOrder.length === 0, "and leaves the order empty");
check(fresh.stored.setsChecked.join() === "false,false,false,false",
  "and writes that down rather than a phantom set");

// An undo is a swap like any other, and the work done before it still stands.
var undo = makePlayer();
undo.renderPhase();
undo.screenChangedAt = 0;
undo.toggleSetChecked(0);
undo.swapExercise("Barbell Bench Press", "Eccentric Push Up");
undo.swapExercise("Eccentric Push Up", "Barbell Bench Press");
check(undo.currentPhase().exerciseName === "Barbell Bench Press",
  "choosing the original again undoes the swap");
check(undo.setsChecked.join() === "true,false,false,false",
  "and the set done before any of it still stands");

// ---------------- other kinds are left alone ----------------
// restoreSetTicks() guards on the phase kind, so a stale array from an
// earlier sets phase cannot be dealt onto an AMRAP's screen.

var amrap = makePlayer({ kind: "amrap" });
amrap.setsChecked = [true, true, true];     // stale, from a block already done
amrap.tickOrder = [0, 1, 2];
amrap.swapExercise("DB Thruster", "Eccentric Push Up");
check(amrap.currentPhase().kind === "amrap", "still on the AMRAP");
check(amrap.rowRenders === 0,
  "swapping on an AMRAP renders no set rows — a stale tick array from an "
  + "earlier block must not be dealt onto a screen that has no checklist");

// ---------------- Back, the control that undoes a tick ----------------

var b = makePlayer();
b.renderPhase();
check(backShown(b) === "none",
  "Back is hidden on arrival at the workout's first block: nothing to undo yet");
b.screenChangedAt = 0;
b.toggleSetChecked(0);
check(b.canGoBack() === true, "one tick later there IS something to undo");
check(backShown(b) === "block",
  "and the button is now on screen — before this fix canGoBack() said true "
  + "while the button stayed hidden, so a mis-tapped set on a workout's "
  + "first block could not be taken back at all");

var r = makePlayer();
r.renderPhase();
r.screenChangedAt = 0;
r.toggleSetChecked(0);
r.swapExercise("Barbell Bench Press", "Eccentric Push Up");
check(backShown(r) === "block",
  "and it is still there after a swap — renderPhase() renders the button "
  + "while the order is empty, so restoreSetTicks() has to render it again");

// The second block up was never broken, and must stay that way.
var later = makePlayer();
later.phases = [setsPhase("Push Press"), setsPhase("Barbell Bench Press")];
later.index = 1;
later.renderPhase();
check(backShown(later) === "block",
  "on any block but the first, Back is shown on arrival as it always was");

// ---------------- T-104: what the wipe took with it ----------------
// exit() keeps a half-done session when the member RECORDED something. On a
// bodyweight block the ticks are the whole of that evidence.

var bw = makePlayer();
bw.renderPhase();
bw.screenChangedAt = 0;
bw.toggleSetChecked(0);
bw.swapExercise("Push-Ups", "Eccentric Push Up");
var didSomething =
  (bw.setsChecked || []).some(Boolean)
  || Object.keys(bw.setWeights || {}).length > 0;
check(didSomething === true,
  "after a swap on a BODYWEIGHT first block there is still evidence the "
  + "member did something — nothing was weighed, so the ticks are all there "
  + "is, and the wipe used to let one tap of the X bin the session (T-104)");

// ---------------- the clock carry stays out of this one's way ----------------

var noClock = makePlayer();
noClock.renderPhase();
check(noClock.liveClockSnapshot() === null,
  "a sets phase has no duration, so the T-103 clock carry never fires on one "
  + "— the two halves of swapExercise() are mutually exclusive by phase kind");

// ---------------- the wiring that cannot be lifted ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

check(/this\.setsChecked = phase\.sets\.map\(\(\) => false\);\s*this\.tickOrder = \[\];/.test(CODE),
  "renderPhase()'s sets branch still clears both arrays — if it ever stops, "
  + "this whole fix is carrying something nothing is taking away");
check(/this\.noteScreenChanged\(\);\s*this\.persist\(\);\s*\},/.test(CODE),
  "renderPhase() still ends with persist(), which is why the restore has to "
  + "come after it and be persisted again");

var swapSrc = CODE.slice(CODE.indexOf("swapExercise(fromName, toName) {"));
swapSrc = swapSrc.slice(0, swapSrc.indexOf("\n  },"));
check(/const checked = [\s\S]*?this\.renderPhase\(\);[\s\S]*?this\.restoreSetTicks\(checked, order\);/.test(swapSrc),
  "swapExercise() snapshots the ticks, re-renders, THEN restores — restoring "
  + "before renderPhase() would be wiped by the very call it is guarding against");
// The clock carry (T-103) is allowed to sit between the two, and nothing else:
// persist() has to be the last thing swapExercise() does, whatever is being
// carried across the re-render.
check(/this\.restoreSetTicks\(checked, order\);\s*(if \(clock\) this\.restoreLiveClock\(clock\);\s*)?this\.persist\(\);$/.test(swapSrc.trimEnd()),
  "and persists after restoring, as the LAST thing it does, or the record "
  + "keeps the wipe while the screen looks right — the half of this bug a "
  + "member only meets on reload");

var restoreSrc = CODE.slice(CODE.indexOf("restoreSetTicks(saved, savedOrder) {"));
restoreSrc = restoreSrc.slice(0, restoreSrc.indexOf("\n  },"));
check(/this\.renderSetRows\(\);\s*this\.renderBackBtn\(\);/.test(restoreSrc),
  "restoreSetTicks() re-renders Back as well as the rows, so the resume path "
  + "gets the same fix without a second copy of it");

var toggleSrc = CODE.slice(CODE.indexOf("toggleSetChecked(setIndex) {"));
toggleSrc = toggleSrc.slice(0, toggleSrc.indexOf("\n  },"));
check(/this\.renderBackBtn\(\);/.test(toggleSrc),
  "toggleSetChecked() renders Back when it makes the tick that Back undoes");

check(/\(this\.setsChecked \|\| \[\]\)\.some\(Boolean\)/.test(CODE),
  "exit() still decides on setsChecked — T-104 rides entirely on this line "
  + "still being the one that keeps a bodyweight session");

print("");
print(pass + " passed   " + fail + " failed");
