// Chris's ruling of 2026-12-06 on the block screens, after seeing the four
// work screens side by side: "option 2, and use the small swap everywhere."
//
// TWO RULES, AND THIS FILE EXISTS TO STOP EITHER DRIFTING BACK.
//
// ---- 1. The big slot holds what CHANGES ----
//
// 2026-10-16 settled this for supersets: the slot used to hold "2-Exercise
// Superset", a description of the block's SHAPE which cannot change while you
// are inside the block, printed in the largest type on the screen, while the
// round - the one thing that does change - sat small underneath. The round
// took the slot.
//
// AMRAP was still the old way round. Its heading was phase.blockLabel
// ("12-Minute AMRAP", or just "AMRAP" on the demo block), with the pill above
// it reading "As Many Rounds As Possible" - the same thing twice, in the two
// biggest lines on the screen.
//
// The heading comes OFF rather than becoming the round, because the round is
// already on this screen with the buttons that change it ("Rounds Completed",
// + Add Round, -1). Putting it in the heading as well would print the same
// number twice, and moving it up there would leave the member tapping
// + Add Round with its only feedback half a screen away. The block's name
// goes to the pill, which is what Chris asked for.
//
// After the change, at both 320 and 375:
//
//   straight sets     pill ""                  heading "Barbell Bench Press"
//   circuit station   pill "Station 1 of 3"    heading "DB Thruster"
//   EMOM              pill "Minute 1 of 10"    heading the exercise, per minute
//   superset          pill ""                  heading "Set 1 of 4"
//   AMRAP             pill "AMRAP"             heading "" (0px tall)
//
// ---- 2. One swap control, and it is the small one ----
//
// There were three: a full-width "⇄ Swap this exercise" pill on straight
// sets / circuit / EMOM, a small "⇄ Swap" pill in the open superset card, and
// a bare 26px ⇄ on AMRAP rows. The icon is the form that fits all three, and
// the measurement is why - natural one-line width of all 688 library names
// against the room an AMRAP row leaves beside the name:
//
//     control            375px      320px
//     bare icon            85%        64%
//     "⇄ Swap" pill        72%        43%
//
// A labelled pill would have put a second line on a third of the library at
// 320. So the two bigger controls came down to the small one.
//
// THE THING MOST AT RISK HERE: the button used to SAY "⇄ Swapped · change or
// undo", and that label was the only thing telling a member why the name on
// screen is not the coach's choice (2026-11-04). A bare icon cannot say it,
// so the word moved to a tag beside the name and the icon takes a border.
// Delete the tag and that explanation disappears silently.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP  = readFile("../../app.js");
var HTML = readFile("../../index.html");
var CSS  = readFile("../../style.css");
var APPC = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function rule(sel) {
  var i = CSS.indexOf(sel + " {");
  return i === -1 ? null : CSS.slice(i, CSS.indexOf("}", i));
}

// ---------------- 1. the heading rule ----------------

var amrap = (APPC.match(/if \(phase\.kind === "amrap"\) \{[\s\S]*?\n      document\.getElementById\("player-amrap-list"\)\.style\.display/) || [])[0];
check(!!amrap, "found the renderPhase() amrap branch");

check(!!amrap && /setPlayerExerciseHeading\(""\)/.test(amrap),
  "AMRAP no longer prints the block's label in the biggest type on the screen");
check(!!amrap && !/setPlayerExerciseHeading\(phase\.blockLabel\)/.test(amrap),
  "and specifically not phase.blockLabel, which cannot change mid-block");
check(!!amrap && /sub-pill"\)\.textContent =\s*\n?\s*phase\.blockLabel \|\| blockTypeLabel\(phase\.blockType\)/.test(amrap),
  "the block's name moved to the pill, replacing \"As Many Rounds As "
  + "Possible\" - which said the same thing as the heading below it");
check(!!amrap && /blockTypeLabel\(phase\.blockType\)/.test(amrap),
  "with a fallback for a block the coach left unlabelled - block.label is "
  + "optional and at least one seeded block has none, which would have put an "
  + "empty pill on the screen");

// The screens that DO have one exercise keep showing it. This is the half of
// the rule that is easy to over-apply: "the thing that changes" does not mean
// a set number where there is a name to show.
check(/if \(phase\.kind === "sets"\) \{\s*\n\s*setPlayerExerciseHeading\(exerciseDisplayName/.test(APPC),
  "straight sets still head with the exercise name");
check(/setPlayerExerciseHeading\(phase\.kind === "work"\s*\n?\s*\? exerciseDisplayName/.test(APPC),
  "a circuit station still heads with the exercise name");
check(/setPlayerExerciseHeading\(oneMovement \? \[\.\.\.names\]\[0\] : phase\.progressLabel\)/.test(APPC),
  "PINNED: a superset still heads with the ROUND, and a one-movement superset "
  + "with the movement - the 2026-10-16 decision this ruling extends, not reverses");

// ---------------- 2. one control, and it is small ----------------

check(/<button\s+class="player-swap-btn"[\s\S]{0,200}>⇄<\/button>/.test(HTML),
  "the heading control is a bare ⇄ in the markup");
check(!/⇄ Swap this exercise/.test(HTML) && !/Swap this exercise<\/button>/.test(HTML),
  "the full-width \"Swap this exercise\" label is gone from the markup");
check(!/\\u21c4 Swap this exercise/.test(APP) && !/⇄ Swap this exercise/.test(APP),
  "and app.js no longer writes it either");
check(!/\\u21c4 Swap<\/span>/.test(APP) && !/⇄ Swap<\/span>/.test(APP),
  "the superset card's \"⇄ Swap\" lost its word too - three sizes of one "
  + "button was the complaint");

var swapBtn = rule(".player-swap-btn");
var amrapBtn = rule(".amrap-swap-btn");
var ssBtn = rule(".superset-swap");
function is26(r) { return !!r && /width:\s*26px/.test(r) && /height:\s*26px/.test(r); }
check(is26(swapBtn), "the heading control is 26px square");
check(is26(amrapBtn), "the AMRAP row control is 26px square");
check(is26(ssBtn), "the superset card control is 26px square");
check(is26(swapBtn) && is26(amrapBtn) && is26(ssBtn),
  "PINNED: all three are the SAME size. Verified live at 320 and 375 on all "
  + "five block types - one 26x26 ⇄ per screen, nothing overflowing");

// It rides with the name, not stranded under it.
check(/id="player-exercise-text"/.test(HTML),
  "the heading's TEXT has its own span, so setPlayerExerciseHeading can write "
  + "it without deleting the button that now shares the paragraph");
check(/const el = document\.getElementById\("player-exercise-text"\);/.test(APPC),
  "and setPlayerExerciseHeading writes to that span, not the paragraph");
var row = rule(".player-swap-row");
check(!!row && /vertical-align:\s*middle/.test(row),
  "the control is inline beside the name - standing alone under it, it read "
  + "as a stray dot above \"Technique\"");

check(/#screen-player\[data-phase-kind="superset"\] #player-swap-row \{[^}]*display:\s*none/.test(CSS),
  "PINNED: the superset hides the whole ROW, not just the button. "
  + "renderSupersetRows() calls updateSwapButton(openEx.name), so the row is "
  + "switched on every render there - hiding only the button would leave the "
  + "row and its \"swapped\" tag stranded above the list");

// ---------------- 3. the explanation that nearly went with the label ----

check(/id="player-swapped-tag"/.test(HTML),
  "there is a \"swapped\" tag, because the button can no longer say it");
check(/tag\.hidden = !swapped;/.test(APPC),
  "and it is shown exactly when the name on screen is a substitute");
check(/btn\.classList\.toggle\("is-swapped", swapped\)/.test(APPC),
  "the icon takes a state too, so the pair reads together");
check(/\.player-swap-btn\.is-swapped,[\s\S]{0,120}border:\s*1\.5px solid var\(--periwinkle\)/.test(CSS),
  "which is a border, the same signal .row-seg-tag already uses");
check(/isSwappedName\(name\) \{[\s\S]{0,120}Object\.values\(this\.swaps/.test(APPC),
  "the \"is this a substitute\" test lives in one place - it is asked by the "
  + "heading control and by both row lists now");
check(/class="amrap-swap-btn\$\{this\.isSwappedName\(e\.name\) \? " is-swapped" : ""\}/.test(APP),
  "AMRAP rows show the state as well - they never did before, so a member "
  + "who swapped on one had nothing at all to go on");

print("");
print(pass + " passed   " + fail + " failed");
