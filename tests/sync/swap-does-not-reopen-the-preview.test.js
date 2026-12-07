// Swapping an exercise on the FIRST phase of a block threw the member back to
// that block's preview screen, with the running clock hidden underneath it.
//
// CONFIRMED ON SHIPPED v131, and not introduced by the player redesign — the
// positional test has been the only test since the preview screen was built
// (2026-12-04). Measured in the browser on the local server:
//
//     block-straight-sets    work screen  ->  preview up, "Start straight sets"
//     block-interval-circuit clock at 38s ->  preview up, CLOCK STILL AT 37s
//
// The interval case is the worse one. Player.intervalId is still live behind
// the preview, so the member's work time drains while they look at a screen
// telling them the block has not started.
//
// THE CAUSE. swapExercise() rebuilds the phase queue and calls renderPhase(),
// whose tail asked isNewBlockStart() whether to put the preview up. That
// helper is purely POSITIONAL — true whenever the current phase is the first
// of its block — and nothing anywhere recorded that the block had already
// been begun. So ANY renderPhase() while parked on a block's first phase
// re-opened the preview.
//
// WHY IT IS THE COMMON CASE, NOT AN EDGE. A straight-sets block is a SINGLE
// phase, so it is always its block's first one: every swap on one hit this.
// Jordan Tester's programme (Fit & Functional) is 240 straight blocks to 16
// interval blocks.
//
// THE SAME CAUSE, A SECOND PLACE. resumeInto() also calls renderPhase(), so
// coming back from a phone call mid-straight-sets re-showed the preview over
// restored set ticks. Measured the same way: transitionAfterStart false,
// transitionAfterResume true. Chris chose the fix that covers both
// (2026-12-06), which is why startedBlocks is persisted rather than
// session-only.
//
// WHY NOT JUST FIX isNewBlockStart(). It also drives the Start button
// (app.js ~8751), the Get Ready card (~8980), and the rest exclusion (~9015,
// ~9028). Redefining it would have moved four behaviours to fix one. The flag
// is consulted ALONGSIDE it instead, in shouldShowBlockTransition().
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

// ---------------- the player, with a real queue under it ----------------
// STRAIGHT is the shape that makes this bug the common case: one phase, one
// block, so index 0 is for ever "the first phase of its block". TWO_BLOCK is
// there to prove the fix does not suppress a preview that is owed.
var STRAIGHT = [{ kind: "sets", blockIndex: 0, exerciseName: "Barbell Bench Press" }];
var TWO_BLOCK = [
  { kind: "work", blockIndex: 0, exerciseName: "DB Thruster", duration: 40 },
  { kind: "work", blockIndex: 0, exerciseName: "Push Press", duration: 40 },
  { kind: "work", blockIndex: 1, exerciseName: "Goblet Squat", duration: 40 },
];

var SCREEN = {};
var document = {
  getElementById: function (id) {
    return (SCREEN[id] = SCREEN[id] || { style: {}, textContent: "" });
  },
};
// beginBlockFromTransition() reaches for these two on the awaiting-Start path.
var audioUnlocked = 0;
function ensureAudio() { audioUnlocked++; }

function makePlayer(phases, opts) {
  opts = opts || {};
  var P = {
    phases: phases,
    index: opts.index || 0,
    startedBlocks: new Set(),
    steppingBack: false,
    swaps: {},
    stored: null,
    shown: [],
    getReady: 0,
    currentPhase: function () { return this.phases[this.index]; },
    // Stands in for the real one, which writes to localStorage. Only the
    // startedBlocks round-trip matters here, and it is the array form that
    // persist() actually stores.
    persist: function () { this.stored = { startedBlocks: [].concat([...this.startedBlocks]) }; },
    hideBlockTransition: function () { this.shown.push(false); },
    showBlockTransition: function () { this.shown.push(true); },
    startGetReady: function () { this.getReady++; },
    // renderPhase() in miniature: the only part of it this bug lives in is
    // the tail decision, and the real method touches several dozen element
    // ids and six sub-renders.
    renderPhase: function () {
      if (this.shouldShowBlockTransition()) this.showBlockTransition();
      else this.hideBlockTransition();
    },
  };
  eval("P.isNewBlockStart = " + liftMethod("isNewBlockStart()"));
  eval("P.shouldShowBlockTransition = " + liftMethod("shouldShowBlockTransition()"));
  eval("P.beginBlockFromTransition = " + liftMethod("beginBlockFromTransition()"));
  eval("P.originalNameFor = " + liftMethod("originalNameFor(name)"));
  SCREEN = {};
  return P;
}
function lastShown(P) { return P.shown[P.shown.length - 1]; }

// ---------------- isNewBlockStart() is still positional ----------------
// If this ever stops being true the fix below is solving a problem that has
// moved, and the four behaviours listed in the header have moved with it.

var pos = makePlayer(STRAIGHT);
check(pos.isNewBlockStart() === true,
  "isNewBlockStart() is still purely positional — true on a straight-sets block "
  + "whether or not it has been started, which is why a second flag is needed");

// ---------------- arriving at a block still shows the preview ----------------

var fresh = makePlayer(STRAIGHT);
fresh.renderPhase();
check(lastShown(fresh) === true,
  "arriving at a block for the first time still puts the preview up");

var second = makePlayer(TWO_BLOCK, { index: 2 });
second.startedBlocks.add(0);
second.renderPhase();
check(lastShown(second) === true,
  "and reaching the SECOND block shows its preview — a block already begun "
  + "must not suppress a different block's");

// ---------------- the bug ----------------

var straight = makePlayer(STRAIGHT);
straight.renderPhase();                       // preview
straight.beginBlockFromTransition();          // member taps the CTA
check(lastShown(straight) === false, "the CTA takes the preview down");
check(straight.startedBlocks.has(0),
  "and records that block 0 has been begun");

straight.renderPhase();                       // what a swap does
check(lastShown(straight) === false,
  "a re-render while parked on a started straight-sets block leaves the "
  + "preview DOWN — this is the bug, and the whole file exists for this line");

// A swap really does land here: it rebuilds the queue and re-renders, and the
// member's position is unchanged because a name cannot change the queue's
// SHAPE. Driven through the real control path rather than asserted about.
var swapped = makePlayer(STRAIGHT);
swapped.renderPhase();
swapped.beginBlockFromTransition();
swapped.swaps[swapped.originalNameFor("Barbell Bench Press")] = "Eccentric Push Up";
swapped.phases = [{ kind: "sets", blockIndex: 0, exerciseName: "Eccentric Push Up" }];
swapped.renderPhase();
check(lastShown(swapped) === false,
  "swapping to Eccentric Push Up on a started straight-sets block does not "
  + "re-open the preview");

// Mid-block was never broken, and must stay that way.
var mid = makePlayer(TWO_BLOCK, { index: 1 });
mid.startedBlocks.add(0);
mid.renderPhase();
check(lastShown(mid) === false, "mid-block re-renders still show nothing");

// ---------------- the other two exclusions are untouched ----------------

var back = makePlayer(TWO_BLOCK, { index: 2 });
back.steppingBack = true;
back.renderPhase();
check(lastShown(back) === false,
  "a step back into a block's first phase still shows no preview");

var rest = makePlayer([{ kind: "rest", blockIndex: 0, duration: 30 }]);
rest.renderPhase();
check(lastShown(rest) === false,
  "a REST that opens a block still gets no preview in front of it");
// A rest-opened block therefore never reaches the CTA, so its flag is never
// set. Harmless: the block's next phase is mid-block, so the positional test
// is already false there. Pinned so nobody "fixes" it into a preview.
check(!rest.startedBlocks.has(0),
  "and so never records the block as begun, which nothing downstream needs");

// ---------------- it has to survive a resume ----------------
// Session-only, the flag is gone after a reload and resumeInto() re-opens the
// preview over restored set ticks — the second instance in the header.

var before = makePlayer(STRAIGHT);
before.renderPhase();
before.beginBlockFromTransition();
check(before.stored !== null,
  "the CTA persists on the spot — a sets block starts no clock, so it reaches "
  + "no other persist() until the next heartbeat");
check(before.stored.startedBlocks.indexOf(0) !== -1,
  "and the stored record carries startedBlocks as an array, not a dead Set");

var after = makePlayer(STRAIGHT);
after.startedBlocks = new Set(before.stored.startedBlocks || []);
after.renderPhase();
check(lastShown(after) === false,
  "a resume onto a started block's first phase shows no preview (Chris, "
  + "2026-12-06: the persisted flag, not the session-only one)");

// An in-flight record from before the fix has no startedBlocks at all.
var legacy = makePlayer(STRAIGHT);
legacy.startedBlocks = new Set(undefined || []);
legacy.renderPhase();
check(lastShown(legacy) === true,
  "a record written before the fix resumes with an empty set and shows the "
  + "preview once, exactly as it did before — nothing to migrate");

// ---------------- the wiring that cannot be lifted ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
check(/startedBlocks:\s*\[\.\.\.this\.startedBlocks\]/.test(CODE),
  "persist() writes startedBlocks");
check(/this\.startedBlocks = new Set\(rec\.startedBlocks \|\| \[\]\)/.test(CODE),
  "resume() reads it back");
check(/beginFresh\([\s\S]{0,3000}?this\.startedBlocks = new Set\(\);/.test(CODE),
  "beginFresh() clears it, so a new session cannot inherit the last one's");
// The tail of renderPhase() must go through the helper. Inlined again, the
// behavioural checks above would all still pass against a broken screen.
var tail = CODE.match(/if \(this\.shouldShowBlockTransition\(\)\) \{\s*this\.showBlockTransition\(\);/);
check(!!tail,
  "renderPhase() asks shouldShowBlockTransition() — inlined, every check "
  + "above would pass while the real screen stayed broken");

print("");
print(pass + " passed   " + fail + " failed");
