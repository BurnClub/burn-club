// Swapping an exercise part-way through a TIMED block broke the block.
//
// CONFIRMED ON SHIPPED v136, pre-existing (tester T-103, and the other half
// of T-102's cause). Measured in the browser on the deployed site:
//
//   live 8-min AMRAP, 3:00 left   Pause/Skip/round counter GONE, "Start"
//                                 button up over a clock still counting down
//   PAUSED AMRAP, 3:00 left       remaining 180 -> 480, paused -> false:
//                                 the whole eight minutes handed back
//   PAUSED mid-interval, 15s left remaining 15 -> 40, pause cancelled AND
//                                 the clock set running on its own
//
// THE CAUSE, and why it is the same one as T-102. The amrap, emom and cardio
// branches of renderPhase() — and the first work phase of an interval block —
// choose between a Start button and a running clock with isNewBlockStart(),
// which is purely POSITIONAL. Each of those blocks is a single phase, so it is
// for ever the first phase of its block, and every re-render took the
// awaitStart() branch. The branches also assign `remaining = phase.duration`
// before deciding.
//
// WHY MID-BLOCK WORK WAS NEVER HIT, which is the part worth keeping. Its
// branch falls through to beginPhaseTimer() -> runTimer() -> stop(), and
// stop()'s syncRemaining() quietly rescues `remaining` off the live deadline.
// So a running mid-block interval self-heals. That is also exactly why PAUSED
// was the worst case of the set: stop() is guarded on intervalId, so with no
// interval there was nothing to rescue it and `remaining` kept the full
// duration the branch had just assigned.
//
// THE FIX is the one resumeInto() has always used — "renderPhase() decides the
// clock and the Start button for itself, so resuming re-runs it and then
// overrides both". swapExercise() now snapshots the live clock and puts it
// back, beside the set ticks it already carries (T-102).
//
// WHY NOT FIX isNewBlockStart(). Same answer as 2026-12-06: it drives the
// block preview, the Start button, the Get Ready card and the rest exclusion.
// Redefining it would move four behaviours to fix one. The preview pass added
// startedBlocks beside it; this pass overrides the clock after the fact, which
// leaves every other caller of renderPhase() untouched.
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
eval(liftFunction("applyExerciseSwaps"));

var SCREEN = {};
var document = {
  getElementById: function (id) {
    return (SCREEN[id] = SCREEN[id] || { style: {}, textContent: "", classList: {
      add: function () {}, remove: function () {}, contains: function () { return false; },
    } });
  },
};

// AMRAP and EMOM are one phase per block, which is what makes every re-render
// "the first phase of its block". `work` comes in two positions on purpose:
// first-of-block was broken, mid-block was not, and both must end up right.
function timedPhase(kind, name, blockIndex) {
  return { kind: kind, blockIndex: blockIndex || 0, duration: kind === "work" ? 40 : 480,
           interval: 60, exercises: [{ name: name }], exerciseName: name };
}

function makePlayer(opts) {
  opts = opts || {};
  var kind = opts.kind || "amrap";
  var P = {
    sourceCircuit: { id: "t", blocks: [{ type: kind, exercises: [{ name: opts.name || "DB Thruster" }],
                                        exercise: { name: opts.name || "DB Thruster" }, duration: kind === "work" ? 40 : 480 }] },
    swaps: {},
    phases: opts.midBlock
      ? [timedPhase(kind, "Warm Up", 0), timedPhase(kind, opts.name || "DB Thruster", 0)]
      : [timedPhase(kind, opts.name || "DB Thruster", 0)],
    index: opts.midBlock ? 1 : 0,
    remaining: 0,
    deadlineAt: null,
    intervalId: null,
    paused: false,
    setsChecked: [],
    tickOrder: [],
    amrapRoundsByBlock: {},
    startedBlocks: new Set([0]),
    steppingBack: false,
    restIncoming: false,
    lastShownRemaining: null,
    timerStarts: 0,
    clockPaints: 0,
    stored: null,
    currentPhase: function () { return this.phases[this.index]; },
    updateClock: function () { this.clockPaints++; },
    persist: function () {
      this.stored = { remaining: this.remaining, paused: this.paused, deadlineAt: this.deadlineAt };
    },
    renderSetRows: function () {},
    syncRoundControls: function () {},
    // The real one's first three lines, which is all of it this bug concerns.
    runTimer: function () {
      this.stop();
      this.deadlineAt = Date.now() + this.remaining * 1000;
      this.intervalId = "live";
      this.timerStarts++;
    },
    // Faithful to the real stop() in the one way that matters: syncRemaining()
    // runs ONLY when an interval is actually live. That guard is why the
    // paused case had nothing to rescue it.
    stop: function () {
      if (this.intervalId) { this.syncRemaining(); this.intervalId = null; }
    },
    dismissRestOverlay: function () {},
    dismissGetReady: function () {},
    // renderPhase() in miniature: `remaining = phase.duration`, then the
    // positional choice between awaitStart() and beginPhaseTimer(). Both
    // shapes are pinned against the source at the foot of this file.
    renderPhase: function () {
      this.paused = false;
      // The reset block every renderPhase() opens with (app.js ~8845-8880):
      // every conditional section off, and the pause label back to "Pause".
      // THIS is what strips Pause, Skip and the round counter off a block
      // that is actually running, and what loses a "Resume". Pinned against
      // the source at the foot of this file so the miniature cannot drift
      // away from it.
      document.getElementById("player-round-counter").style.display = "none";
      document.getElementById("player-controls").style.display = "none";
      document.getElementById("player-start-btn").style.display = "none";
      document.getElementById("player-pause-btn").textContent = "Pause";
      var phase = this.currentPhase();
      this.remaining = phase.duration;
      this.updateClock();
      if (this.isNewBlockStart() || this.steppingBack) this.awaitStart();
      else this.beginPhaseTimer();
      this.persist();
    },
  };
  eval("P.swapExercise = " + liftMethod("swapExercise(fromName, toName)"));
  eval("P.originalNameFor = " + liftMethod("originalNameFor(name)"));
  eval("P.restoreSetTicks = " + liftMethod("restoreSetTicks(saved, savedOrder)"));
  eval("P.renderBackBtn = " + liftMethod("renderBackBtn()"));
  eval("P.canGoBack = " + liftMethod("canGoBack()"));
  eval("P.setsBackTarget = " + liftMethod("setsBackTarget()"));
  eval("P.emomBackTarget = " + liftMethod("emomBackTarget()"));
  eval("P.isNewBlockStart = " + liftMethod("isNewBlockStart()"));
  eval("P.syncRemaining = " + liftMethod("syncRemaining()"));
  eval("P.awaitStart = " + liftMethod("awaitStart()"));
  eval("P.beginPhaseTimer = " + liftMethod("beginPhaseTimer()"));
  eval("P.showRunningControls = " + liftMethod("showRunningControls()"));
  eval("P.liveClockSnapshot = " + liftMethod("liveClockSnapshot()"));
  eval("P.restoreLiveClock = " + liftMethod("restoreLiveClock(snap)"));
  eval("P.togglePause = " + liftMethod("togglePause()"));
  SCREEN = {};
  return P;
}
function buildPhaseQueue(circuit) {
  var b = circuit.blocks[0];
  var name = (b.exercises && b.exercises[0].name) || b.exercise.name;
  return CURRENT.phases.map(function (p) {
    return p.exerciseName === CURRENT.swappedFrom ? timedPhase(p.kind, name, p.blockIndex) : p;
  });
}
var CURRENT = null;

// Puts the player where a member would be: `elapsed` seconds into a block
// that is already going. The clock is cleared FIRST — beginPhaseTimer() goes
// through runTimer() -> stop(), whose syncRemaining() would read the deadline
// of whatever was already running and overwrite the figure being set here.
function startBlock(P, elapsed, pauseIt) {
  P.intervalId = null;
  P.deadlineAt = null;
  P.remaining = P.currentPhase().duration - elapsed;
  P.beginPhaseTimer();
  if (pauseIt) P.togglePause();
}
// Through getElementById, not SCREEN directly: an element nothing has touched
// yet does not exist in the stub until it is asked for, exactly as a real one
// would read as its default.
function view(P) {
  var el = function (id) { return document.getElementById(id); };
  return {
    start: el("player-start-btn").style.display,
    controls: el("player-controls").style.display,
    rounds: el("player-round-counter").style.display,
    pauseLabel: el("player-pause-btn").textContent,
  };
}
function swap(P, from, to) {
  CURRENT = { phases: P.phases, swappedFrom: from };
  P.swapExercise(from, to);
}

// ---------------- isNewBlockStart() is still positional ----------------

var pos = makePlayer();
check(pos.isNewBlockStart() === true,
  "a single-phase AMRAP block is for ever 'the first phase of its block', "
  + "which is why every re-render on one took the awaitStart() branch");

// ---------------- the bug: a LIVE amrap ----------------

var live = makePlayer();
live.renderPhase();
startBlock(live, 300, false);
live.amrapRoundsByBlock[0] = 2;
var liveBefore = { remaining: live.remaining, deadlineAt: live.deadlineAt, view: view(live) };
check(liveBefore.view.controls === "flex" && liveBefore.view.start === "none",
  "a running AMRAP shows Pause/Skip and no Start button");
check(liveBefore.view.rounds === "flex", "and the round counter");

swap(live, "DB Thruster", "Eccentric Push Up");

check(live.remaining === 180,
  "the clock keeps the 3:00 it had — this is the bug, and the whole file "
  + "exists for this line");
check(live.deadlineAt === liveBefore.deadlineAt,
  "and the DEADLINE is not re-anchored: the clock the member was running is "
  + "still the one ticking, so it is left completely alone");
check(live.timerStarts === 1,
  "no second timer is started — one block, one clock");
check(view(live).controls === "flex" && view(live).start === "none",
  "Pause and Skip stay on screen, with no Start button over a running clock");
check(view(live).rounds === "flex", "and so does the round counter");
check(live.amrapRoundsByBlock[0] === 2, "the rounds already logged still stand");
check(live.paused === false, "and it is still running, not paused");
check(live.stored.remaining === 180,
  "the record agrees — renderPhase() persists its own guess on the way out, "
  + "so the restore has to be persisted after it");

// ---------------- the worse half: a PAUSED block ----------------

var held = makePlayer();
held.renderPhase();
startBlock(held, 300, true);
check(held.paused === true && held.intervalId === null,
  "a paused AMRAP has no live interval and `remaining` is the only truth");
check(view(held).pauseLabel === "Resume", "and the button says Resume");

swap(held, "DB Thruster", "Eccentric Push Up");

check(held.remaining === 180,
  "a swap while PAUSED keeps the 3:00 — before this it became 480, the whole "
  + "block, because stop()'s syncRemaining() is guarded on intervalId and "
  + "there was no interval to rescue it");
check(held.paused === true, "and the pause is still a pause");
check(held.intervalId === null,
  "with NO timer running behind it — a paused phase that comes out of here "
  + "ticking is a clock the member cannot see moving");
check(view(held).pauseLabel === "Resume",
  "and the button still says Resume, since togglePause() owns that label and "
  + "nothing else would put it back");
check(view(held).controls === "flex" && view(held).start === "none",
  "the controls are on screen, not replaced by Start");

// ---------------- EMOM, the same shape ----------------

var emom = makePlayer({ kind: "emom", name: "Bulgarian Split Squats" });
emom.renderPhase();
startBlock(emom, 90, false);
var emomDeadline = emom.deadlineAt;
swap(emom, "Bulgarian Split Squats", "Eccentric Push Up");
check(emom.remaining === 390 && emom.deadlineAt === emomDeadline,
  "an EMOM keeps its clock and its deadline too");
check(view(emom).rounds !== "flex",
  "and gets no round counter — that belongs to an AMRAP alone");

// ---------------- work phases, both positions ----------------

var wFirst = makePlayer({ kind: "work", name: "DB Thruster" });
wFirst.renderPhase();
startBlock(wFirst, 25, false);
var wFirstDeadline = wFirst.deadlineAt;
swap(wFirst, "DB Thruster", "Eccentric Push Up");
check(wFirst.remaining === 15 && wFirst.deadlineAt === wFirstDeadline,
  "the FIRST work phase of an interval block keeps its clock — positionally "
  + "it is a block start, so it took the same broken branch as the AMRAP");

// Mid-block was never broken, because beginPhaseTimer() -> stop() ->
// syncRemaining() rescued it. It must still not be broken, and must not grow
// a second timer out of the fix.
var wMid = makePlayer({ kind: "work", name: "DB Thruster", midBlock: true });
check(wMid.isNewBlockStart() === false, "a mid-block work phase is not a block start");
wMid.renderPhase();
startBlock(wMid, 25, false);
var midStarts = wMid.timerStarts;
swap(wMid, "DB Thruster", "Eccentric Push Up");
check(wMid.remaining === 15,
  "a running mid-block interval still keeps its clock, as it always did");
check(wMid.timerStarts === midStarts + 1,
  "it re-anchors exactly once: renderPhase() starts a timer against the full "
  + "duration on this path, so that one is replaced rather than left running");
check(wMid.intervalId === "live", "and ends up with a clock that is actually going");

var wMidHeld = makePlayer({ kind: "work", name: "DB Thruster", midBlock: true });
wMidHeld.renderPhase();
startBlock(wMidHeld, 25, true);
swap(wMidHeld, "DB Thruster", "Eccentric Push Up");
check(wMidHeld.remaining === 15 && wMidHeld.paused === true,
  "and a PAUSED mid-block interval keeps both — the case that used to hand "
  + "back 25 seconds of work AND cancel the pause");
check(wMidHeld.intervalId === null,
  "and its clock is stopped, not set running by the re-render");

// ---------------- it must not START a block nobody started ----------------

var notYet = makePlayer();
notYet.renderPhase();                       // arrived, Start offered, nothing running
check(view(notYet).start === "block" && view(notYet).controls !== "flex",
  "arriving at a timed block still offers Start");
check(notYet.liveClockSnapshot() === null,
  "and there is no live clock to snapshot — a block waiting on Start wants "
  + "exactly what renderPhase() gives it");
swap(notYet, "DB Thruster", "Eccentric Push Up");
check(view(notYet).start === "block",
  "so a swap BEFORE starting leaves the Start button alone");
check(notYet.intervalId === null && notYet.timerStarts === 0,
  "and starts no clock — a swap is not a Start");
check(notYet.remaining === 480, "with the full block still ahead of them");

// A phase with no clock at all has nothing to put back.
var sets = makePlayer();
sets.phases = [{ kind: "sets", blockIndex: 0, exerciseName: "Barbell Bench Press",
                 sets: [{ num: 1 }, { num: 2 }] }];
check(sets.liveClockSnapshot() === null,
  "a sets phase has no duration, so the clock carry and the tick carry can "
  + "never both apply to one swap");

// ---------------- the wiring that cannot be lifted ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

check((CODE.match(/if \(this\.isNewBlockStart\(\) \|\| this\.steppingBack\) this\.awaitStart\(\); else this\.beginPhaseTimer\(\);/g) || []).length === 3,
  "the three positional clock decisions are still there and still positional "
  + "— amrap, cardio and emom. The fix overrides them rather than editing "
  + "them, so if they change shape this file is guarding nothing");
check(/const waitForStart = \(this\.isNewBlockStart\(\) && phase\.kind !== "rest"\)/.test(CODE),
  "and the work branch still decides the same way, with its rest exclusion intact");

var swapSrc = CODE.slice(CODE.indexOf("swapExercise(fromName, toName) {"));
swapSrc = swapSrc.slice(0, swapSrc.indexOf("\n  },"));
check(/const clock = this\.liveClockSnapshot\(\);[\s\S]*?this\.renderPhase\(\);/.test(swapSrc),
  "swapExercise() snapshots the clock BEFORE the re-render");
check(/if \(clock\) this\.restoreLiveClock\(clock\);\s*this\.persist\(\);/.test(swapSrc),
  "and restores it after, then persists — in that order");

var snapSrc = CODE.slice(CODE.indexOf("liveClockSnapshot() {"));
snapSrc = snapSrc.slice(0, snapSrc.indexOf("\n  },"));
check(/if \(!this\.intervalId && !this\.paused\) return null;/.test(snapSrc),
  "the snapshot refuses a block that has not been started, which is the one "
  + "thing standing between this fix and a swap that starts a block early");
check(/if \(this\.intervalId\) this\.syncRemaining\(\);/.test(snapSrc),
  "and settles `remaining` off the live deadline before reading it");

var restSrc = CODE.slice(CODE.indexOf("restoreLiveClock(snap) {"));
restSrc = restSrc.slice(0, restSrc.indexOf("\n  },"));
check(/if \(!keepTicking\) this\.stop\(\);\s*this\.remaining = snap\.remaining;/.test(restSrc),
  "the restore stops a stray timer BEFORE writing `remaining` — the other "
  + "way round, stop()'s syncRemaining() overwrites it with phase.duration");
check(/this\.deadlineAt === snap\.deadlineAt/.test(restSrc),
  "and leaves a deadline that is already correct exactly where it is");

// The reset the miniature renderPhase() above copies. If these move, the
// checks about Pause, Skip, the round counter and the Resume label are all
// testing a screen the app no longer draws.
// Anchored on code, not on the "Reset all conditional sections" comment —
// CODE has every comment stripped out of it.
var reset = CODE.slice(CODE.indexOf("\n  renderPhase() {"));
reset = reset.slice(0, reset.indexOf('if (phase.kind === "work"'));
check(reset.length > 500 && reset.length < 12000,
  "the reset block was located inside renderPhase() and nowhere else");
check(/getElementById\("player-controls"\)\.style\.display = "none";/.test(reset),
  "renderPhase() still resets player-controls off, which is what takes Pause "
  + "and Skip away from a running block");
check(/getElementById\("player-round-counter"\)\.style\.display = "none";/.test(reset),
  "and the round counter");
check(/getElementById\("player-pause-btn"\)\.textContent = "Pause";/.test(reset),
  "and the pause label back to \"Pause\", which is what loses a \"Resume\" "
  + "— the restore has to put that back by hand");

var timerSrc = CODE.slice(CODE.indexOf("beginPhaseTimer() {"));
timerSrc = timerSrc.slice(0, timerSrc.indexOf("\n  },"));
check(/this\.showRunningControls\(\);\s*this\.runTimer\(\);/.test(timerSrc),
  "beginPhaseTimer() is the chrome plus the clock, split so a re-render can "
  + "put the chrome back without restarting the clock");

print("");
print(pass + " passed   " + fail + " failed");
