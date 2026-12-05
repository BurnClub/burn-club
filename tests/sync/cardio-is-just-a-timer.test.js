// The cardio work screen is just a timer (Chris, 2026-12-05: "i think i want
// the cardio screen to just a timer. no need for anything else at this
// point"). The heading and the activity picker came off it.
//
// THE THING THIS FILE EXISTS TO PROTECT: the picker is not decoration. A
// cardio block with no this.cardioChoice records NOTHING and counts NO
// MINUTES, because the choice gates both halves:
//
//   logCardioBlock()  if (!this.cardioMinutes || !this.cardioChoice) return;
//   next()            if (leaving.kind === "cardio-choice" && this.cardioChoice)
//                       this.cardioMinutes += ...
//
// Taking the picker off the WORK screen is safe only because the member picks
// one screen earlier, on the transition screen, where Chris moved the choice
// on 2026-12-04. showBlockTransition() renders its own picker. If somebody
// ever takes THAT one out as well - the obvious next tidy-up, since the two
// hosts look like duplicates - cardio silently stops being logged, with no
// error and nothing on screen to show for it.
//
// Verified in the browser end to end before this was written: pick Walk on
// the preview, start, let it run, skip -> cardioMinutes 0 -> 4, and
// logCardioActivity called with {activityType: "Walk", minutes: 10,
// source: "workout"}. With cardioChoice nulled, nothing is logged.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
var HTML = readFile("../../index.html");
var CSS = readFile("../../style.css");

// ---------------- the work screen is a timer ----------------

// There are TWO `phase.kind === "cardio-choice"` blocks in app.js - the other
// is a one-liner in the sub-pill helper - so pick the renderPhase() one by
// the thing only it does, rather than taking whichever comes first.
var branches = APP.match(/if \(phase\.kind === "cardio-choice"\) \{[\s\S]*?\n    \}/g) || [];
var branch = branches.filter(function (b) { return b.indexOf("player-clock-label") !== -1; });
check(branch.length === 1,
  "found the renderPhase() cardio-choice branch (" + branch.length + " of "
  + branches.length + " candidates)");

check(branch.length === 1 && branch[0].indexOf("player-cardio-picker") === -1,
  "the work screen no longer shows the activity picker");
check(branch.length === 1 && branch[0].indexOf("Cardio — Your Choice") === -1,
  "and no longer sets the big heading");
check(branch.length === 1 && /player-clock-label/.test(branch[0]),
  "the clock and its label are what is left");

// ---------------- but the choice must still be reachable ----------------
// This is the guard that matters. The preview screen's picker is now the ONLY
// place a member can pick, so it cannot quietly go the same way.

check(/transition-cardio-picker/.test(HTML),
  "the preview screen still has its own picker element");
check(/transition-cardio-picker/.test(APP),
  "and app.js still renders into it");
check(/if \(isCardio\) \{\s*this\.renderCardioPicker\(\);/.test(APP),
  "showBlockTransition() still renders the picker for a cardio block — this is "
  + "now the ONLY way this.cardioChoice is ever set");

// The two gates themselves, pinned so their shape cannot drift unnoticed.
check(/if \(!this\.cardioMinutes \|\| !this\.cardioChoice\) return;/.test(APP),
  "logCardioBlock() still refuses to record without a choice");
check(/leaving\.kind === "cardio-choice" && this\.cardioChoice/.test(APP),
  "and next() still banks cardioMinutes only when a choice was made");

// ---------------- the skip copy ----------------
// Pre-existing, found while stripping the screen: a cardio-choice phase has
// no exerciseName, so skipConfirmText() fell through to the default and asked
// "Skip undefined and move on?".

check(/case "cardio-choice":/.test(APP),
  "skipConfirmText() has a cardio-choice case");
var skipFn = APP.match(/skipConfirmText\(\) \{[\s\S]*?\n  \},/);
check(!!skipFn && /cardio-choice[\s\S]{0,160}skips your whole cardio block/.test(skipFn[0]),
  "and it names the cardio block instead of printing undefined");
// The phase genuinely has no exerciseName — that is why the default was wrong.
check(!/kind: "cardio-choice",[\s\S]{0,200}exerciseName/.test(APP),
  "PINNED: the cardio-choice phase still carries no exerciseName, which is why "
  + "the default branch cannot be allowed to catch it again");

// ---------------- the layout that replaced the content ----------------

check(/#screen-player\[data-phase-kind="cardio-choice"\] #player-center \{[^}]*margin-top:\s*auto/.test(CSS),
  "the clock takes the space above it, so it sits in the middle of the screen");
check(/#screen-player\[data-phase-kind="cardio-choice"\] #player-controls \{[^}]*margin-top:\s*24px/.test(CSS),
  "and Pause/Skip sit a fixed 24px under the clock rather than halfway down "
  + "the page — #player-controls and .player-foot both carry margin-top:auto, "
  + "and two autos split the free space between them");

print("");
print(pass + " passed   " + fail + " failed");
